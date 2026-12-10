/* Travel log for index.html (chapter 08).
   Edit this list by hand; the page builds the rows, counts and maps from it.

   TRAVEL_LOG entry (newest first)
     place      where you went
     region     shown under the name
     country    "Bangladesh" unless abroad
     districts  Bangladesh districts this trip covered (names as in assets/bd-map.js), lights them up on the map
     date       "2025-12" (year-month) or "2025"
     note       one short line (optional)
     photos     files in assets/img/travel/ (and thumbs/), without ".jpg" (optional)

   HOME_DISTRICTS are marked on the map but not listed as trips.
*/

window.HOME_DISTRICTS = ["Chattogram", "Dhaka"];

window.TRAVEL_LOG = [
  { place: "Sundarbans", region: "Khulna division", districts: ["Bagerhat"], date: "2025-12", note: "Spotted deer at the forest camps and a smoky orange sun over the river.", photos: ["sundarban-1", "sundarban-2", "sundarban-3"] },
  { place: "Bandarban", region: "Chattogram Hill Tracts", districts: ["Bandarban"], date: "2025-04", note: "Ridge-top viewpoints, a carved stream bed and hills fading blue at dusk.", photos: ["bandarban25-1", "bandarban25-2", "bandarban25-3"] },
  { place: "Sajek Valley", region: "Rangamati", districts: ["Rangamati"], date: "2024-06", note: "Monsoon clouds sitting in the valleys, and a rainbow over the ridge.", photos: ["sajek-1", "sajek-2", "sajek-3"] },
  { place: "Cox's Bazar", region: "Visited again and again since 2008", districts: ["Cox's Bazar"], date: "2024-05", note: "The longest beach I know, more than ten trips and counting.", photos: ["cox22-2", "cox22-1"] },
  { place: "Rangamati", region: "Kaptai Lake", districts: ["Rangamati"], date: "2023-12", note: "Islands in the lake, a winter sunset and one very patient butterfly.", photos: ["rangamati-1", "rangamati-2", "rangamati-3"] },
  { place: "Tanguar Haor", region: "Sunamganj", districts: ["Sunamganj"], date: "2023-10", note: "Boats on the haor at sunset, green hills on the border, paddy to the horizon.", photos: ["tanguar-1", "tanguar-2", "tanguar-3"] },
  { place: "North Bengal", region: "Bogura · Dinajpur · Rangpur", districts: ["Bogura", "Dinajpur", "Rangpur"], date: "2023-03", note: "Ramsagar, Kantajew, Tajhat Zamindar Bari and Mahasthangarh in four days.", photos: ["ramsagar-1", "ramsagar-2"] },
  { place: "Saint Martin's Island", region: "Cox's Bazar", districts: ["Cox's Bazar"], date: "2022-12", note: "Coral rocks at low tide and fishing boats against the sunset.", photos: ["stmartin-1", "stmartin-2", "stmartin-3"] },
  { place: "Bandarban", region: "Chattogram Hill Tracts", districts: ["Bandarban"], date: "2022-08", note: "Boulders in the river and clouds rolling over the hills in the rain.", photos: ["bandarban22-1", "bandarban22-2", "bandarban22-3"] },
  { place: "Kuakata", region: "Patuakhali", districts: ["Patuakhali"], date: "2022-07", note: "Sun rays through storm clouds over the beach. First visit was in 2015.", photos: ["kuakata-1", "kuakata-2", "kuakata-3"] },
  { place: "Sylhet", region: "Sylhet · Habiganj", districts: ["Sylhet", "Habiganj"], date: "2021-12", note: "Hills across the border, river crossings and sunsets on the water.", photos: ["sylhet21-1", "sylhet21-2", "sylhet21-3"] },
  { place: "Thailand", region: "Bangkok · Pattaya · Phuket", country: "Thailand", date: "2019-12", note: "Coral Island, Phi Phi and the limestone towers of James Bond Island.", photos: ["jamesbond-1", "jamesbond-2", "jamesbond-3"] },
  { place: "Singapore", region: "Marina Bay", country: "Singapore", date: "2019-06", note: "Cloud Forest, the Merlion and water lilies in the gardens.", photos: ["sg-1", "sg-2"] },
  { place: "Sylhet and Sreemangal", region: "Sylhet · Moulvibazar", districts: ["Sylhet", "Moulvibazar"], date: "2017-12", note: "Stones and clear water at Bichanakandi, then the tea gardens.", photos: ["bichanakandi-1", "bichanakandi-2"] },
  { place: "Malaysia", region: "Langkawi · Kuala Lumpur", country: "Malaysia", date: "2017-04", note: "Island hopping in Langkawi, then the Petronas Towers.", photos: ["langkawi-1", "langkawi-2", "langkawi-3"] },
  { place: "Kaptai", region: "Rangamati", districts: ["Rangamati"], date: "2017-03", note: "Day trip to the lake from Chattogram." },
];
