// Turn GeoJSON boundaries into small SVG paths for the travel maps.
//
//   node tools/build-maps.js bd    path/to/districts.geojson
//   node tools/build-maps.js world path/to/ne_110m_admin_0_countries.geojson
//
// bd:    github.com/nuhil/bangladesh-geocode, geojson/districts.geojson (MIT, OCHA / BBS boundaries)
//        -> assets/bd-map.js    (window.BD_MAP)
// world: github.com/nvkelso/natural-earth-vector, geojson/ne_110m_admin_0_countries.geojson (public domain)
//        -> assets/world-map.js (window.WORLD_MAP)

const fs = require("fs");
const path = require("path");

const [kind, src] = process.argv.slice(2);
if (!["bd", "world"].includes(kind) || !src) {
  console.error("Usage: node tools/build-maps.js bd|world path/to/file.geojson");
  process.exit(1);
}

/* ---------- geometry helpers ---------- */

function simplify(points, tol) {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = points[a];
    const [bx, by] = points[b];
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    let best = -1, far = 0;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * points[i][0] - dx * points[i][1] + bx * ay - by * ax) / len;
      if (d > far) { far = d; best = i; }
    }
    if (far > tol) {
      keep[best] = 1;
      stack.push([a, best], [best, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

// closed rings start and end on the same point, so split at the far point first
function simplifyRing(ring, tol) {
  const [x0, y0] = ring[0];
  const dist = ([x, y]) => Math.hypot(x - x0, y - y0);
  let far = 0;
  ring.forEach((p, i) => { if (dist(p) > dist(ring[far])) far = i; });
  if (far === 0) return [];
  return simplify(ring.slice(0, far + 1), tol).concat(simplify(ring.slice(far), tol).slice(1));
}

const area = (pts) => Math.abs(pts.reduce((s, [x, y], i) => {
  const [nx, ny] = pts[(i + 1) % pts.length];
  return s + x * ny - nx * y;
}, 0)) / 2;

const round = (v) => Math.round(v * 10) / 10;
const polygons = (g) => (g.type === "Polygon" ? [g.coordinates] : g.coordinates);

function toPath(geometry, project, tol, minArea) {
  let d = "";
  let biggest = null, biggestArea = 0;
  polygons(geometry).forEach((poly) =>
    poly.forEach((ring, j) => {
      const pts = simplifyRing(ring.map(project), tol);
      const a = pts.length >= 4 ? area(pts) : 0;
      if (a < minArea) return;
      d += "M" + pts.map(([x, y]) => round(x) + " " + round(y)).join("L") + "Z";
      if (j === 0 && a > biggestArea) { biggestArea = a; biggest = pts; }
    })
  );
  let label = null;
  if (biggest) {
    const xs = biggest.map((p) => p[0]), ys = biggest.map((p) => p[1]);
    label = [round((Math.min(...xs) + Math.max(...xs)) / 2), round((Math.min(...ys) + Math.max(...ys)) / 2)];
  }
  return { d, label };
}

/* ---------- build ---------- */

const geo = JSON.parse(fs.readFileSync(src, "utf8"));
let out, name, data;

if (kind === "bd") {
  const RENAME = {
    Bogra: "Bogura", Chittagong: "Chattogram", Comilla: "Cumilla", Barisal: "Barishal",
    Jessore: "Jashore", Maulvibazar: "Moulvibazar", Nawabganj: "Chapainawabganj", Brahamanbaria: "Brahmanbaria",
  };
  const DIVISION_RENAME = { Chittagong: "Chattogram", Barisal: "Barishal" };
  const WIDTH = 400;

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  geo.features.forEach((f) => polygons(f.geometry).forEach((poly) => poly.forEach((ring) => ring.forEach(([lon, lat]) => {
    minX = Math.min(minX, lon); maxX = Math.max(maxX, lon);
    minY = Math.min(minY, lat); maxY = Math.max(maxY, lat);
  }))));
  const k = Math.cos((((minY + maxY) / 2) * Math.PI) / 180);
  const scale = WIDTH / ((maxX - minX) * k);
  const project = ([lon, lat]) => [(lon - minX) * k * scale, (maxY - lat) * scale];

  const districts = geo.features.map((f) => {
    const { d } = toPath(f.geometry, project, 0.9, 6);
    return {
      name: RENAME[f.properties.ADM2_EN] || f.properties.ADM2_EN,
      division: DIVISION_RENAME[f.properties.ADM1_EN] || f.properties.ADM1_EN,
      d,
    };
  }).sort((a, b) => a.name.localeCompare(b.name));

  name = "BD_MAP";
  out = "bd-map.js";
  data = { w: WIDTH, h: Math.ceil((maxY - minY) * scale), districts };
} else {
  // equirectangular, Antarctica and the far south cropped
  const WIDTH = 800, MIN_LON = -169, MAX_LON = 191, MAX_LAT = 84, MIN_LAT = -57;
  const scale = WIDTH / (MAX_LON - MIN_LON);
  const project = ([lon, lat]) => [((lon < MIN_LON ? lon + 360 : lon) - MIN_LON) * scale, (MAX_LAT - lat) * scale];

  // countries too small for the 110m set, with a rough centre for the marker
  const SMALL = { Singapore: [103.82, 1.35], Maldives: [73.5, 4.2], Bahrain: [50.55, 26.07], Qatar: [51.2, 25.3], "Hong Kong": [114.17, 22.3] };

  const countries = geo.features
    .filter((f) => f.properties.ADM0_A3 !== "ATA")
    .map((f) => {
      const { d, label } = toPath(f.geometry, project, 0.6, 0.4);
      return { name: f.properties.NAME, d, at: label };
    })
    .filter((c) => c.d)
    .sort((a, b) => a.name.localeCompare(b.name));
  Object.entries(SMALL).forEach(([n, ll]) => {
    if (!countries.some((c) => c.name === n)) countries.push({ name: n, d: "", at: project(ll).map(round) });
  });

  name = "WORLD_MAP";
  out = "world-map.js";
  data = { w: WIDTH, h: Math.ceil((MAX_LAT - MIN_LAT) * scale), countries };
}

const file = path.join(__dirname, "..", "assets", out);
const header = "/* Generated by tools/build-maps.js (" + kind + "). Do not edit by hand. */\n";
fs.writeFileSync(file, header + "window." + name + " = " + JSON.stringify(data) + ";\n");
console.log("wrote assets/" + out, (fs.statSync(file).size / 1024).toFixed(1) + " KB", data.w + "x" + data.h);
