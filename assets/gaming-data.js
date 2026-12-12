/* Gaming page data. Edit by hand; gaming.html builds everything from it.

   GAMING_PROFILES  accounts shown at the top
   GAMING_MOBILE    games played on the phone
   STEAM_TOP        most played on Steam in 2025 (Steam Replay 2025), share of playtime
   STEAM_GAMES      every game played on Steam: [app id, name, kind, years played]
                    from Steam Replay 2024 and 2025 and the profile's recent activity (2026).
                    The cover comes from the Steam store using the app id.
   OTHER_GAMES      games played outside this Steam account: [steam app id or null, name, kind, status, link]
                    The app id is only used for the cover art; null shows the name instead.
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
  { name: "Steam", handle: "FuriousLichi", url: "https://steamcommunity.com/id/AHi9/", meta: ["Level 13", "49 games played", "Chattogram, Bangladesh"] },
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
  [1665460, "eFootball", "Sports", [2026, 2025, 2024]],
  [578080, "PUBG: BATTLEGROUNDS", "Battle royale", [2026]],
  [1180660, "Tell Me Why", "Story", [2026]],
  [1449690, "The Walking Dead: The Telltale Definitive Series", "Story", [2025]],
  [1426210, "It Takes Two", "Co-op", [2025]],
  [298110, "Far Cry 4", "Action", [2025, 2024]],
  [1577120, "The Quarry", "Story", [2025]],
  [1225570, "Unravel Two", "Co-op", [2025, 2024]],
  [291550, "Brawlhalla", "Fighting", [2025]],
  [620, "Portal 2", "Puzzle", [2025]],
  [287390, "Metro Last Light Redux", "Shooter", [2025]],
  [960990, "Beyond: Two Souls", "Story", [2025]],
  [550, "Left 4 Dead 2", "Co-op", [2025]],
  [863550, "Hitman 2", "Stealth", [2025]],
  [204450, "Call of Juarez: Gunslinger", "Shooter", [2025]],
  [2051620, "Enlisted", "Shooter", [2025]],
  [2084050, "Unsolved Case", "Puzzle", [2025]],
  [319630, "Life is Strange", "Story", [2025]],
  [990630, "The Last Campfire", "Adventure", [2025]],
  [300380, "Road Redemption", "Racing", [2025]],
  [2590150, "Faaast Penguin", "Party", [2025]],
  [236390, "War Thunder", "Vehicles", [2025]],
  [1815780, "Asphalt Legends", "Racing", [2025]],
  [728880, "Overcooked! 2", "Co-op", [2025]],
  [601360, "Portal: Revolution", "Puzzle", [2025]],
  [1234400, "Handy Dandy", "Puzzle", [2025]],
  [1301720, "Escape Room: Der kranke Kollege", "Puzzle", [2025]],
  [413150, "Stardew Valley", "Farming", [2025]],
  [1186640, "Pumpkin Jack", "Platformer", [2025]],
  [242760, "The Forest", "Survival", [2025]],
  [2795000, "The WereCleaner", "Stealth", [2025]],
  [3002090, "Rally Mechanic Simulator", "Simulation", [2025]],
  [2692570, "Sonder", "Indie", [2025]],
  [203770, "Crusader Kings II", "Strategy", [2025]],
  [203160, "Tomb Raider", "Action", [2024]],
  [286690, "Metro 2033 Redux", "Shooter", [2024]],
  [1677740, "Stumble Guys", "Party", [2024]],
  [1568400, "Sheepy: A Short Adventure", "Platformer", [2024]],
  [220, "Half-Life 2", "Shooter", [2024]],
  [341800, "Keep Talking and Nobody Explodes", "Co-op", [2024]],
  [320, "Half-Life 2: Deathmatch", "Shooter", [2024]],
  [866440, "What Never Was", "Puzzle", [2024]],
  [730, "Counter-Strike 2", "Shooter", [2024]],
  [1655140, "Alpaca Stacka", "Puzzle", [2024]],
  [1516240, "Mitoza", "Indie", [2024]],
  [40990, "Mafia", "Action", [2024]],
  [1938090, "Call of Duty", "Shooter", [2024]],
  [1469280, "SuchArt: Creative Space", "Simulation", [2024]],
  [2456070, "Motorbike Evolution 2024", "Racing", [2024]],
];

window.OTHER_GAMES = [
  [220240, "Far Cry 3", "Action", "Completed", "https://store.steampowered.com/app/220240/"],
  [203160, "Tomb Raider", "Action adventure", "Completed", "https://store.steampowered.com/app/203160/"],
  [1174180, "Red Dead Redemption 2", "Open world", "Played", "https://store.steampowered.com/app/1174180/"],
  [1888930, "The Last of Us", "Story", "Played", "https://store.steampowered.com/app/1888930/"],
  [2215430, "Ghost of Tsushima", "Open world", "Played", "https://store.steampowered.com/app/2215430/"],
  [2358720, "Black Myth: Wukong", "Action RPG", "Played", "https://store.steampowered.com/app/2358720/"],
  [null, "Valorant", "Shooter", "Played", "https://playvalorant.com/"],
];

window.ESPORTS = [
  { img: "pubg-23", event: "AUST CSE Carnival 4.0, esports (PUBG), Fall 2023 semester", result: "3rd place", team: "Team Stormlike", tier: "podium", date: "2025-03", kind: "certificate" },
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
