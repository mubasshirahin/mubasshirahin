/* Travel log for travel.html.
   Edit this list by hand; the page builds the cards, counts, the 3D Bangladesh map and the globe from it.
   Dates are checked against the photo metadata in the trip folders.

   TRAVEL_LOG entry (newest first)
     place      where you went
     region     shown under the name
     country    "Bangladesh" unless abroad
     districts  Bangladesh districts this trip covered (names as in assets/bd-map.js), lights them up on the map
     date       "2025-12" (year-month) or "2025"
     visits     earlier trips to the same place, oldest first (optional)
     note       one short line (optional)
     photos     files in assets/img/travel/ (and thumbs/), without ".jpg"; the first one is the cover

   HOME_DISTRICTS are marked on the map but not listed as trips.
   PLACES gives each country a [lon, lat] for the globe pins and flight arcs; add "left" to put its label on the left.
*/

window.HOME_DISTRICTS = ["Chattogram", "Dhaka"];

window.TRAVEL_HOME = { name: "Chattogram", at: [91.83, 22.36] };

window.TRAVEL_PLACES = {
  Japan: [138.7, 35.6],
  Thailand: [100.5, 13.75],
  Singapore: [103.82, 1.35],
  Malaysia: [101.69, 3.14, "left"], // label on the left, clear of Singapore
};

window.TRAVEL_LOG = [
  { place: "Japan", region: "Tokyo · Hakone · Fuji Five Lakes", country: "Japan", date: "2026-10", note: "Fuji over the lakes, steam vents at Owakudani, Shibuya from above and a bamboo grove on a clear day.", photos: ["japan-1", "japan-2", "japan-4", "japan-8", "japan-6", "japan-3", "japan-5", "japan-7", "japan-9", "japan-10", "japan-11"] },
  { place: "Sundarbans", region: "Khulna division", districts: ["Bagerhat"], date: "2025-12", note: "Spotted deer at the forest camps, a watch tower over the mangroves and a smoky orange sun over the river.", photos: ["sundarban-5", "sundarban-1", "sundarban-4", "sundarban-2", "sundarban-6", "sundarban-3"] },
  { place: "Bandarban", region: "Chattogram Hill Tracts", districts: ["Bandarban"], date: "2025-04", note: "Ridge-top viewpoints, a carved stream bed and hills fading blue at dusk.", photos: ["bandarban25-6", "bandarban25-5", "bandarban25-3", "bandarban25-4", "bandarban25-1", "bandarban25-2", "bandarban25-7"] },
  { place: "Sajek Valley", region: "Rangamati", districts: ["Rangamati"], date: "2024-06", note: "Monsoon clouds sitting in the valleys, and a rainbow over the ridge.", photos: ["sajek-1", "sajek-5", "sajek-4", "sajek-6", "sajek-2", "sajek-3"] },
  { place: "Cox's Bazar", region: "The longest beach I know", districts: ["Cox's Bazar"], date: "2024-05", visits: ["2008-10", "2010-03", "2011-03", "2013-10", "2015", "2016-09", "2018-04", "2021-03", "2022-10", "2022-12"], note: "Eleven trips since 2008, from family holidays to a day in the surf with friends.", photos: ["cox22-1", "cox18-1", "cox24-1", "cox21-1", "cox22-2", "cox24-2", "cox18-2", "cox22-3", "cox21-2", "cox24-3"] },
  { place: "Rangamati", region: "Kaptai Lake", districts: ["Rangamati"], date: "2023-12", visits: ["2017-03"], note: "Islands in the lake, a kayak in the morning mist and one very patient butterfly. First came here on a day trip to Kaptai in 2017.", photos: ["rangamati-6", "rangamati-5", "rangamati-1", "rangamati-7", "rangamati-2", "rangamati-4", "rangamati-3"] },
  { place: "Tanguar Haor", region: "Sunamganj", districts: ["Sunamganj"], date: "2023-10", note: "Boats on the haor at sunset, a swamp forest, green hills on the border and paddy to the horizon.", photos: ["tanguar-1", "tanguar-4", "tanguar-5", "tanguar-3", "tanguar-6", "tanguar-2"] },
  { place: "North Bengal", region: "Bogura · Dinajpur · Rangpur", districts: ["Bogura", "Dinajpur", "Rangpur"], date: "2023-03", note: "Ramsagar, Kantajew, Tajhat Zamindar Bari and Mahasthangarh in four days.", photos: ["ramsagar-3", "ramsagar-1", "ramsagar-4", "ramsagar-5", "ramsagar-2"] },
  { place: "Saint Martin's Island", region: "Cox's Bazar", districts: ["Cox's Bazar"], date: "2022-12", note: "Coral rocks at low tide, a bicycle on the beach and fishing boats against the sunset.", photos: ["stmartin-1", "stmartin-4", "stmartin-3", "stmartin-5", "stmartin-2", "stmartin-6"] },
  { place: "Bandarban", region: "Chattogram Hill Tracts", districts: ["Bandarban"], date: "2022-08", note: "Boulders in the river, a boat on the Sangu and clouds rolling over the hills in the rain.", photos: ["bandarban22-1", "bandarban22-4", "bandarban22-5", "bandarban22-3", "bandarban22-6", "bandarban22-2"] },
  { place: "Kuakata", region: "Patuakhali", districts: ["Patuakhali"], date: "2022-07", visits: ["2015-12"], note: "Sun rays through storm clouds over the beach. First visit was in December 2015.", photos: ["kuakata-1", "kuakata-2", "kuakata-4", "kuakata-5", "kuakata-3", "kuakata-6"] },
  { place: "Sylhet", region: "Sylhet · Habiganj", districts: ["Sylhet", "Habiganj"], date: "2021-12", note: "Hills across the border, river crossings and sunsets on the water.", photos: ["sylhet21-1", "sylhet21-4", "sylhet21-3", "sylhet21-5", "sylhet21-6", "sylhet21-2"] },
  { place: "Thailand", region: "Bangkok · Pattaya · Phuket", country: "Thailand", date: "2019-12", note: "The Rama VIII bridge at night, Coral Island, Phi Phi and the limestone towers of James Bond Island.", photos: ["jamesbond-1", "jamesbond-4", "jamesbond-2", "jamesbond-5", "jamesbond-3", "jamesbond-6"] },
  { place: "Singapore", region: "Marina Bay", country: "Singapore", date: "2019-06", note: "Marina Bay after dark, the Merlion, Cloud Forest and water lilies in the gardens.", photos: ["sg-3", "sg-4", "sg-1", "sg-5", "sg-6", "sg-2"] },
  { place: "Sylhet and Sreemangal", region: "Sylhet · Moulvibazar", districts: ["Sylhet", "Moulvibazar"], date: "2017-12", note: "Stones and clear water at Bichanakandi, then the tea gardens.", photos: ["bichanakandi-1", "bichanakandi-2", "bichanakandi-4", "bichanakandi-3"] },
  { place: "Malaysia", region: "Langkawi · Kuala Lumpur", country: "Malaysia", date: "2017-04", note: "Island hopping in Langkawi, the eagle at Dataran Lang, then the Petronas Towers.", photos: ["langkawi-5", "langkawi-4", "langkawi-1", "langkawi-2", "langkawi-7", "langkawi-3", "langkawi-6"] },
];
