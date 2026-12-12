/* Gaming page data. Edit by hand; gaming.html builds everything from it.

   GAMING_PROFILES  accounts shown at the top
   GAMING_MOBILE    games played on the phone
   STEAM_TOP        most played on Steam in 2025 (Steam Replay 2025), share of playtime
   STEAM_GAMES      everything played on Steam (from Steam Replay 2025 and recent activity)
   ESPORTS          PUBG Mobile certificates and result posters in assets/img/gaming/
     img     file name without ".jpg" (thumbs/ has the small copy)
     event   tournament or scrim
     result  what the team got
     team    team name as printed on it
     tier    "win" | "podium" | "final" | "award"
     date    "2021-03" when the certificate has a date, otherwise left out
     kind    "certificate" or "poster"
     same    img of another entry from the same event, so the counts don't take it twice
*/

window.GAMING_PROFILES = [
  { name: "Steam", handle: "FuriousLichi", url: "https://steamcommunity.com/id/AHi9/", meta: ["Level 13", "25 games", "Chattogram, Bangladesh"] },
];

window.GAMING_MOBILE = [
  { name: "PUBG Mobile", note: "Played scrims and leagues with BDRL Royal in 2020 and 2021" },
  { name: "eFootball", note: "On the phone and on Steam" },
  { name: "Clash of Clans", note: "The long game" },
  { name: "Clash Royale", note: "Quick matches" },
];

window.STEAM_TOP = [
  ["The Walking Dead: The Telltale Definitive Series", 52],
  ["It Takes Two", 8],
  ["Far Cry 4", 7],
];

window.STEAM_GAMES = [
  "eFootball", "PUBG: BATTLEGROUNDS", "Tell Me Why", "The Quarry", "Unravel Two", "Brawlhalla",
  "Portal 2", "Metro Last Light Redux", "Beyond: Two Souls", "Left 4 Dead 2", "Hitman 2",
  "Call of Juarez: Gunslinger", "Enlisted", "Unsolved Case", "Life is Strange", "The Last Campfire",
  "Road Redemption", "Faaast Penguin", "War Thunder", "Asphalt Legends", "Overcooked! 2",
  "Portal: Revolution", "Handy Dandy", "Stardew Valley", "Pumpkin Jack", "The Forest",
  "The WereCleaner", "Rally Mechanic Simulator", "Sonder", "Crusader Kings II",
];

window.ESPORTS = [
  { img: "pubg-08", event: "LDS Elite League, week 23", result: "Champions", team: "Lofty Royal Army", tier: "win", kind: "poster" },
  { img: "pubg-16", event: "3 Match Scrim Season 1, super day qualifiers", result: "1st place", team: "Lofty Royal Army", tier: "win", kind: "poster" },
  { img: "pubg-19", event: "Bangladesh Competitive Championship Season 2", result: "Fan Favourite Award", team: "BDRL Royal", tier: "award", date: "2021-02", kind: "certificate" },
  { img: "pubg-20", event: "Night Battle Stars Weekly Scrim S1", result: "1st runner-up", team: "BDRL Royal Army", tier: "podium", date: "2021-07", kind: "certificate" },
  { img: "pubg-21", same: "pubg-20", event: "Night Battle Stars Weekly Scrim S1", result: "1st runner-up", team: "BDRL Royal Army", tier: "podium", kind: "poster" },
  { img: "pubg-05", event: "Lofty Champions Battle League S1, T1 scrims", result: "2nd place", team: "BDRL Royal", tier: "podium", kind: "certificate" },
  { img: "pubg-14", same: "pubg-05", event: "LCBL T1 scrims, top 5", result: "2nd place, 87 kills", team: "BDRL Royal", tier: "podium", kind: "poster" },
  { img: "pubg-11", event: "Lofty Weekly Battle, week 2", result: "2nd place, 83 kills", team: "BDRL Royal", tier: "podium", kind: "poster" },
  { img: "pubg-07", event: "BDF Esports Weekly Scrim", result: "2nd place", team: "BDRL Royal Army", tier: "podium", kind: "certificate" },
  { img: "pubg-04", same: "pubg-07", event: "BDF Esports Weekly Scrim", result: "Runners-up", team: "BDRL Royal Army", tier: "podium", kind: "poster" },
  { img: "pubg-03", event: "TSB Bloody Hell Night Scrims, week 4", result: "3rd place", team: "BDRL Royal", tier: "podium", date: "2021-03", kind: "certificate" },
  { img: "pubg-06", event: "BDRL Super Scrim Season 3", result: "3rd place", team: "Royal Army", tier: "podium", date: "2021-05", kind: "certificate" },
  { img: "pubg-09", event: "RPS, week 2", result: "2nd runner-up", team: "BDRL Royal Army", tier: "podium", date: "2021-07", kind: "certificate" },
  { img: "pubg-18", event: "Bangladesh Competitive Championship S1, CBL T2 qualifier final", result: "2nd runner-up", team: "BDRL Royal", tier: "podium", date: "2020-11", kind: "certificate" },
  { img: "pubg-01", event: "PUBG Mobile Pro Tournament 2021", result: "Grand finalist", team: "BDRL Royal Army", tier: "final", date: "2021", kind: "poster" },
  { img: "pubg-02", event: "69 Pro League Season 1", result: "One of 16 finalists", team: "BDRL Royal", tier: "final", kind: "poster" },
  { img: "pubg-10", same: "pubg-02", event: "69 Pro League", result: "Finalist", team: "BDRL Royal", tier: "final", kind: "poster" },
  { img: "pubg-22", event: "National Pro League", result: "Finalist", team: "BDRL Royal Army", tier: "final", kind: "poster" },
  { img: "pubg-17", same: "pubg-22", event: "National Pro League", result: "Semi-final, group A", team: "BDRL Royal Army", tier: "final", kind: "poster" },
  { img: "pubg-12", event: "Lofty New Year Challenge Season 1", result: "Grand finalist", team: "Lofty Royal Army", tier: "final", kind: "poster" },
  { img: "pubg-13", event: "MES Weekly Scrims Season 3", result: "Final team", team: "BDRL Royal Army", tier: "final", kind: "poster" },
  { img: "pubg-15", event: "PMRGL", result: "Finalist", team: "BDRL Royal", tier: "final", kind: "poster" },
];
