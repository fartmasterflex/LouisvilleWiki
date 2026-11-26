// --- js/coordinates.js ---
// Hardcoded coordinates for map items, keyed by the exact item name in library_data.js.
// The map checks here FIRST and only falls back to a live Nominatim lookup for names not listed.
// Format: "Item Name": [latitude, longitude]   or   null = no single location (no pin, no lookup).
// Last checked: Oct 9, 2026, against OpenStreetMap and the US Census geocoder. Each comment says which.
// Dining Directory pins re-checked Nov 1, 2026 against each restaurant's street address.

export const manualCoords = {

    // ===== LATE NIGHT & 24/7 =====
    "Burger Boy Diner": [38.22654, -85.75514],                 // addr: 1450 S BROOK ST, LOUISVILLE, KY, 40208
    "Burger Girl Diner": [38.25386, -85.67088],                // OSM: Burger Girl Diner, 3334, Frankfort Avenue, Cherokee Garden, Metro Council District 9, Louisville, Jeffers
    "Waffle House": [38.24018, -85.72428],                     // addr: 972 BAXTER AVE, LOUISVILLE, KY, 40204
    "Spinelli's Pizzeria": [38.24570, -85.72862],              // addr: 614 BAXTER AVE, LOUISVILLE, KY, 40204
    "Pizza Donisi": [38.22896, -85.75817],                     // OSM: Pizza Donisi, South 2nd Street, Louisville, Kentucky, 40208
    "Ramen House": [38.25239, -85.71966],                      // addr: 204 S SPRING ST, LOUISVILLE, KY, 40206
    "Mag Bar": [38.22886, -85.75817],                          // OSM: Mag Bar, 1398, South 2nd Street, Louisville, Kentucky, 40208
    "The Outlook Inn": [38.24210, -85.72585],                  // addr: 916 BAXTER AVE, LOUISVILLE, KY, 40204
    "Hideaway Saloon": [38.23057, -85.70397],                  // OSM: Hideaway Saloon, Bardstown Road, Bonnycastle Neighborhood, Highlands, Louisville, Kentucky, 
    "Seidenfaden's": [38.23917, -85.73396],                    // addr: 1134 E BRECKINRIDGE ST, LOUISVILLE, KY, 40204
    "Merle's Whiskey Kitchen": [38.25607, -85.75202],          // addr: 122 W MAIN ST, LOUISVILLE, KY, 40202

    // ===== MUSEUMS & GALLERIES =====
    "Speed Art Museum": [38.21785, -85.76080],                 // OSM: J B Speed Art Museum, 2035, South 3rd Street, Louisville, Kentucky, 40208
    "Frazier History Museum": [38.25785, -85.76447],           // OSM: Frazier History Museum, 827-833, West Main Street, Louisville, Kentucky, 40202, United State
    "Muhammad Ali Center": [38.25830, -85.75999],              // OSM: Muhammad Ali Center, 144, North 6th Street, Louisville, Kentucky, 40202
    "Kentucky Derby Museum": [38.20538, -85.77136],            // OSM: Kentucky Derby Museum, 704, Central Avenue, Louisville, Kentucky, 40208
    "Louisville Slugger Museum & Factory": [38.25686, -85.76371], // OSM: Louisville Slugger Museum & Factory, 800, West Main Street, Louisville, Kentucky, 40202, Uni
    "Roots 101 African American Museum": [38.25715, -85.75154], // OSM: Roots 101 African American Museum, North 1st Street, Louisville, Kentucky, 40202, United Sta
    "KMAC Museum": [38.25736, -85.76220],                      // OSM: KMAC Museum, 715, West Main Street, Louisville, Kentucky, 40202
    "Kentucky Science Center": [38.25765, -85.76256],          // OSM: Kentucky Science Center, 727, West Main Street, Louisville, Kentucky, 40202
    "21c Museum Hotel": [38.25680, -85.76186],                 // OSM: 21c Museum Hotel, 700, West Main Street, Louisville, Kentucky, 40202
    "American Printing House for the Blind": [38.25762, -85.71417], // OSM: American Printing House for the Blind, APH Wellness Team Walking Path, Clifton, Metro Council District 9,
    "Portland Museum": [38.26934, -85.78647],                  // OSM: Portland Museum, 2308, Portland Avenue, Louisville, Kentucky, 40212
    "Thomas Edison House": [38.25554, -85.73905],              // addr: 729 E WASHINGTON ST, LOUISVILLE, KY, 40202
    "Mellwood Art Center": [38.26279, -85.71321],              // OSM: Mellwood Art Center, 1860, Mellwood Avenue, Clifton, Metro Council District 9, Louisville, K
    "Revelry Boutique Gallery": [38.25307, -85.73837],         // OSM: Revelry Boutique Gallery, 742, East Market Street, Louisville, Kentucky, 40202, United State
    "Garner Narrative": [38.25325, -85.74022],                 // OSM: Garner Narrative, South Clay Street, Louisville, Kentucky, 40203
    "Howard Steamboat Museum": [38.27826, -85.72532],          // OSM: Howard Steamboat Museum, 1101, East Market Street, Port Fulton, Jeffersonville, Clark County, Indiana, 47
    "Riverside, the Farnsley-Moremen Landing": [38.09666, -85.89492], // addr: 7410 MOORMAN RD, LOUISVILLE, KY, 40272
    "SAR Education Center & Museum": [38.25742, -85.76334],    // addr: 809 W MAIN ST, LOUISVILLE, KY, 40202
    "AHOY Children's Museum": [38.26934, -85.78647],           // same spot as Portland Museum
    "Louisville Stoneware": [38.24305, -85.73467],             // addr: 731 BRENT ST, LOUISVILLE, KY, 40204

    // ===== ATTRACTIONS & OUTINGS =====
    "The Belle of Louisville": [38.25915, -85.75570],          // OSM: Belle of Louisville, Louisville Loop, Louisville, Kentucky, 40202
    "Louisville Zoo": [38.20499, -85.70522],                   // OSM: Louisville zoo, Taylor Avenue, Louisville-Jefferson County, Louisville, Kentucky, 40213, Uni
    "Waterfront Botanical Gardens": [38.26409, -85.72252],     // OSM: Waterfront Botanical Gardens, 1435, Clifton, Louisville, Kentucky, 40206
    "Cave Hill Cemetery": [38.24368, -85.72626],               // OSM: Cave Hill Cemetery, 701, Louisville, Kentucky, 40204
    "The Big Four Bridge": [38.26526, -85.73889],              // OSM: Big Four Bridge, Louisville, Kentucky, 40202
    "Louisville Mega Cavern": [38.20138, -85.70410],           // OSM: Louisville Mega Cavern, 1841, Taylor Avenue, Louisville-Jefferson County, Louisville, Kentuc
    "Vernon Lanes": [38.25905, -85.72234],                     // OSM: Vernon Lanes, 1575, Story Avenue, Clifton, Louisville, Kentucky, 40206
    "Recbar": [38.19584, -85.56605],                           // OSM: RecBar, Jefferson Street, Jeffersontown, Kentucky, 40299
    "Waterfront Park": [38.26000, -85.74300],                  // manual: the Great Lawn, Waterfront Park
    "Whiskey Row": [38.25660, -85.75300],                      // manual: W Main St 100 block (Whiskey Row)
    "Louisville Slugger Field": [38.25550, -85.74577],         // addr: 401 E MAIN ST, LOUISVILLE, KY, 40202
    "Kentucky Kingdom": [38.19408, -85.73887],                 // addr: 937 PHILLIPS LN, LOUISVILLE, KY, 40209
    "Topgolf": [38.24523, -85.61072],                          // OSM: Topgolf, 301, Oxmoor Lane, Louisville, Jefferson County, Kentucky, 40222, United States
    "GoodBounce Pickleball Yard": [38.26452, -85.72752],       // addr: 1515 RIVER SHORE DR, LOUISVILLE, KY, 40206
    "Iroquois Amphitheater": [38.15952, -85.78007],            // addr: 1080 AMPHLITHEATER RD, LOUISVILLE, KY, 40214

    // ===== THRIFT, VINTAGE & DIGGING =====
    "The Nitty Gritty": [38.23654, -85.72846],                 // OSM: The Nitty Gritty, East Kentucky Street, Louisville, Kentucky, 40204
    "Fat Rabbit Thrift & Vintage": [38.23661, -85.72850],      // OSM: Fat Rabbit Thrift & Vintage, Barret Avenue, Louisville, Kentucky, 40204
    "Acorn Apparel": [38.23057, -85.70483],                    // OSM: Acorn Apparel, 1602, Bardstown Road, Bonnycastle Neighborhood, Highlands, Louisville, Kentuc
    "Hey Tiger": [38.23097, -85.70585],                        // OSM: Hey Tiger, 1572, Bardstown Road, Bonnycastle Neighborhood, Highlands, Louisville, Kentucky, 
    "Barret Babes": [38.23729, -85.72896],                     // addr: 970 BARRET AVE, LOUISVILLE, KY, 40204
    "Fleur de Flea Vintage Urban Market": [38.23974, -85.73673], // OSM: Fleur de Flea Vintage Market, Swan Street, Louisville, Kentucky, 40204
    "Mellwood Antiques & Interiors": [38.26350, -85.71314],    // addr: 1860 MELLWOOD AVE, LOUISVILLE, KY, 40206
    "Tickled Pink Memorabilia Mall": [38.20295, -85.78035],    // addr: 3269 TAYLOR BLVD, LOUISVILLE, KY, 40215
    "Peddler's Malls": [38.13694, -85.65438],                  // OSM: Peddler's Mall Outer Loop, 5718, Outer Loop, Smyrna, Louisville, Kentucky, 40219, United Sta

    // ===== ACTIVE LOUISVILLE =====
    "The Louisville Loop": [38.27658, -85.81829],              // OSM: Louisville Loop, Portland, Louisville, Kentucky, 40212
    "The Parklands of Floyds Fork": [38.21794, -85.47543],     // OSM: Beckley Creek Park, 1411, Louisville, Kentucky, 40245
    "Jefferson Memorial Forest": [38.07717, -85.78052],        // OSM: Jefferson Memorial Forest, Louisville, Kentucky
    "Cherokee Park Loop": [38.24142, -85.69531],               // OSM: Cherokee Park Road, Louisville, Kentucky, 40206
    "David Armstrong Extreme Park": [38.25713, -85.74000],     // OSM: David Armstrong Extreme Park, 531, Louisville, Kentucky, 40202
    "Climb NuLu": [38.25216, -85.73382],                       // OSM: Climb Nulu, 1000, East Market Street, Louisville, Kentucky, 40206
    "Rocksport": [38.20918, -85.55436],                        // OSM: Rocksport, Plantside Drive, Jeffersontown, Kentucky, 40299
    "Louisville Hardcourt Bike Polo": [38.23274, -85.74570],   // OSM: Shelby Park, 600, Germantown, Louisville, Kentucky, 40203
    "Turners Circus": [38.28232, -85.69759],                   // OSM: American Turners of Louisville, 3125, River Road, Metro Council District 9, Louisville, Kent
    "Paddling Floyds Fork": [38.23050, -85.46790],             // North Beckley Paddling Access (kept)
    "Harrods Creek": [38.34229, -85.49386],                    // OSM: South Fork Harrods Creek, Park Lake, Crestwood, Oldham County, Kentucky, 40056
    "Beckley Creek Park": [38.21794, -85.47543],               // OSM: Beckley Creek Park, 1411, Louisville, Jefferson County, Kentucky, 40245, United States

    // ===== CLUBS & ACTIVITIES =====
    "LXC Sports": null,                                        // leagues play all over town
    "Derby City Run Club": null,                               // meets at different breweries
    "Louisville Darts": null,                                  // leagues in bars around town
    "Louisville APA Poolplayers Association": null,            // leagues in bars around town
    "Louisville Roller Derby": null,                           // no fixed home venue confirmed
    "LVL1 Hackerspace": [38.25741, -85.72955],                 // OSM: LVL1, 1205, East Washington Street, Louisville, Kentucky, 40206
    "Falls City Community Bikeworks": [38.24392, -85.73849],   // OSM: Falls City Community BikeWorks, 716, Logan Street, Louisville, Kentucky, 40204, United State
    "Louisville Tool Library": [38.23229, -85.73979],          // OSM: Louisville Tool Library, 1227, Logan Street, Germantown, Louisville, Kentucky, 40204, United
    "Payne Street Pottery": null,                              // unverified
    "Louisville Board Gamers": null,                           // meets at libraries and game shops
    "Zanzabar Pinball League": [38.21737, -85.74613],          // OSM: Zanzabar, 2100, South Preston Street, Germantown, Louisville, Kentucky, 40217
    "Louisville Hiking Club": null,                            // hikes all over
    "Louisville Grotto": null,                                 // caving club, no clubhouse
    "Beckham Bird Club": null,                                 // field trips all over
    "Louisville Grows": null,                                  // gardens all over town
    "Derby City Swing": null,                                  // no fixed venue confirmed
    "Louisville Country Dancers": null,                        // dances at various church halls
    "Louisville Fencing Center": null,                         // no pin: location not verified yet
    "Louisville Chess Club": null,                             // no fixed venue confirmed
    "Waverly Hills Sanatorium": [38.13032, -85.84089],         // OSM: Waverly Hills Sanatorium, 4400, Paralee Drive, Waverly Hills, Louisville, Kentucky, 40272, U
    "YPAL (Young Professionals Association)": null,            // not a single place
    "Neighborhood Associations": null,                         // not a single place
    "Metro Health Harm Reduction": [38.24642, -85.74736],      // addr: 400 E GRAY ST, LOUISVILLE, KY, 40202
    "Louisville Race Club": null,                              // meets around town
    "Iroquois Hill Runners": null,                             // club, no single location
    "Louisville Improvisors": null,                            // troupe, no single venue
    "Louisville TKO Boxing": [38.24128, -85.75404],            // addr: 104 E BRECKINRIDGE ST, LOUISVILLE, KY, 40203
    "Columbia Gym": [38.24364, -85.75888],                     // addr: 824 S 4TH ST, LOUISVILLE, KY, 40203

    // ===== OLDEST RESTAURANTS =====
    "Wagner's Pharmacy": [38.20451, -85.76531],                // OSM: Wagner's Pharmacy, 3113, South 4th Street, Louisville, Kentucky, 40214
    "English Grill at the Brown Hotel": [38.24639, -85.75797], // OSM: The Brown Hotel, 335, West Broadway, Louisville, Kentucky, 40202
    "Mike Linnig's": [38.11908, -85.89727],                    // OSM: Mike Linnig's, 9308, Cane Run Road, Greenwood, Louisville, Kentucky, 40258
    "Jack Fry's": [38.24024, -85.72373],                       // OSM: Jack Fry's Restaurant, 1007, Bardstown Road, Louisville, Kentucky, 40204
    "Check's Cafe": [38.22280, -85.73872],                     // OSM: Check's Cafe, 1101, East Burnett Avenue, Germantown, Louisville, Kentucky, 40217, United Sta
    "Joe's Older Than Dirt": [38.26005, -85.60141],            // addr: 8131 NEW LA GRANGE RD, LOUISVILLE, KY, 40222
    "U.S. Marine Hospital": [38.26912, -85.78437],             // addr: 2215 PORTLAND AVE, LOUISVILLE, KY, 40212
    "Heigold House Facade": [38.26391, -85.72505],             // OSM: Heigold House Facade, Frankfort Avenue, Clifton, Louisville, Kentucky, 40206
    "The Rosewater": [38.18309, -85.76602],                    // addr: 4634 S 3RD ST, LOUISVILLE, KY, 40214
    "Bardstown Road Bicycle Co.": [38.23931, -85.72250],       // addr: 1051 BARDSTOWN RD, LOUISVILLE, KY, 40204
    "Scheller's Fitness & Cycling": [38.13151, -85.68284],    // addr: 8323 PRESTON HWY, LOUISVILLE, KY, 40219
    "Carmichael's Kids": null,                                // no verified address yet: no pin, no lookup
    "Louisville Rowing Club": null,                           // club, launches vary
    "Saraga International Grocery": [38.25024, -85.57870],     // addr: 200 N HURSTBOURNE PKWY, LOUISVILLE, KY, 40222
    "High Foods": [38.14299, -85.62357],                       // addr: 7407 FEGENBUSH LN, LOUISVILLE, KY, 40228
    "The Service Station": [38.22649, -85.75464],              // addr: 208 E BURNETT AVE, LOUISVILLE, KY, 40208
    "Wavy Kitchen": [38.21298, -85.76252],                     // addr: 2520 S 3RD ST, LOUISVILLE, KY, 40208
    "Insomnia Cookies": [38.24097, -85.72495],                 // addr: 948 BAXTER AVE, LOUISVILLE, KY, 40204
    "Highlands Tap Room": [38.23908, -85.72233],               // addr: 1058 BARDSTOWN RD, LOUISVILLE, KY, 40204
    "The Deuce": [38.19301, -85.72848],                        // addr: 4101 PRESTON HWY, LOUISVILLE, KY, 40213
    "Serai": [38.25344, -85.70279],                            // addr: 2311 FRANKFORT AVE, LOUISVILLE, KY, 40206
    "Pide Point": [38.16994, -85.60733],                       // addr: 5412 DELMARIA WAY, LOUISVILLE, KY, 40291
    "El Mundo": [38.22871, -85.70136],                         // addr: 1767 BARDSTOWN RD, LOUISVILLE, KY, 40205
    "Granville Pub": [38.22445, -85.76042],                    // addr: 1601 S 3RD ST, LOUISVILLE, KY, 40208
    "Dizzy Whizz": [38.23721, -85.75756],                      // addr: 217 W SAINT CATHERINE ST, LOUISVILLE, KY, 40203
    "KingFish": [38.28113, -85.69944],                         // OSM: Kingfish Restaurant, 3021, River Road, Metro Council District 9, Louisville, Kentucky, 40207
    "Dairy Del": [38.22421, -85.74273],                        // OSM: Dairy Del, 1516, South Shelby Street, Germantown, Louisville, Kentucky, 40217
    "Pat's Steakhouse": [38.25869, -85.69992],                 // OSM: Pat's Steak House, 2437 Brownsboro Road
    "Twig and Leaf": [38.22459, -85.69440],                    // OSM: Twig and Leaf, 2122, Bardstown Road, Highlands Douglass Neighborhood, Louisville, Kentucky, 
    "Ott's Tavern": [38.18898, -85.81188],                     // addr: 4229 HILLVIEW AVE, LOUISVILLE, KY, 40216
    "Oriental House": [38.25078, -85.63567],                   // OSM: Oriental House, 4302, Shelbyville Road, St. Matthews, Kentucky, 40207
    "Ollie's Trolley": [38.23887, -85.75811],                  // OSM: Ollie's Trolley, 978, South 3rd Street, Louisville, Kentucky, 40203
    "Moby Dick": [38.20992, -85.76354],                        // OSM: Moby Dick Seafood Resturant, 2700, South 3rd Street, Louisville, Kentucky, 40208, United Sta
    "The Old Spaghetti Factory": [38.25531, -85.75487],        // OSM: The Old Spaghetti Factory, 235, West Market Street, Louisville, Kentucky, 40202, United Stat
    "Dairy Kastle": [38.21265, -85.74737],                     // OSM: Dairy Kastle, 575, Eastern Parkway, Louisville, Kentucky, 40217
    "The Bristol Bar & Grille": [38.25081, -85.57896],         // addr: 300 N HURSTBOURNE PKWY, LOUISVILLE, KY, 40222
    "Bearno's Pizza": [38.22263, -85.66580],                    // addr: 2900 Taylorsville Rd, Louisville, KY 40205 (re-checked 2026-11-01)
    "Kern's Korner": [38.22221, -85.68357],                    // OSM: Kern's Korner, 2600, Bardstown Road, Highlands Douglass Neighborhood, Strathmoor Gardens, Louisville, Jef
    "Hungry Pelican": [38.16629, -85.60199],                   // OSM: The Hungry Pelican, 5412, Bardstown Road, Louisville, Kentucky, 40291
    "Frank's Meat and Produce": [38.19878, -85.73241],         // addr: 3342 PRESTON HWY, LOUISVILLE, KY, 40213
    "Impellizzeri's": [38.23360, -85.71211],                   // addr: 1381 BARDSTOWN RD, LOUISVILLE, KY, 40204
    "The Fishery": [38.25144, -85.66096],                      // OSM: The Fishery, 3624, Lexington Road, Cherrywood Village, Metro Council District 9, Louisville,
    "Lee's Korean": [38.20276, -85.68302],                     // addr: 1941 BISHOP LN, LOUISVILLE, KY, 40218
    "The Old Talbott Tavern": [37.80910, -85.46750],           // 107 W Stephen Foster Ave, Bardstown (kept)
    "Cunningham's Creekside": [38.32849, -85.63635],           // OSM: Cunningham's Creekside, River Road, Gulthrie Beach, Goose Creek, Louisville, Kentucky, 40059
    "Mellwood Tavern": [38.26147, -85.71596],                  // addr: 1801 MELLWOOD AVE, LOUISVILLE, KY, 40206
    "Schimpff Confectionery": [38.27238, -85.74089],           // addr: 347 SPRING ST, JEFFERSONVILLE, IN, 47130
    "Heitzman Bakery": [38.24585, -85.57511],                  // OSM: Heitzman Traditional Bakery and Deli, 9426, Shelbyville Road, Louisville, Kentucky, 40222, U
    "Suburban Social Club Fish Fry": [38.20003, -85.76482],    // OSM: Suburban Lodge No. 740 F&AM, 3901 South 3rd Street
    "Muth's Candies": [38.25321, -85.74079],                   // OSM: Muth's Candies, East Market Street, Louisville, Kentucky, 40202
    "Plehn's Bakery": [38.25262, -85.65419],                   // addr: 3940 SHELBYVILLE RD, LOUISVILLE, KY, 40207

    // ===== OLDEST LANDMARKS =====
    "First Public Cemetery": [38.25451, -85.76956],            // OSM: Baxter Square, Louisville, Kentucky
    "Locust Grove": [38.28707, -85.66192],                     // OSM: Locust Grove Historical Home, Blankenbaker Lane, Louisville, Kentucky, 40207
    "Squire Earick House": [38.27562, -85.80277],              // addr: 719 N 34TH ST, LOUISVILLE, KY, 40212
    "Farmington": [38.21306, -85.67264],                       // addr: 3033 BARDSTOWN RD, LOUISVILLE, KY, 40205
    "Christ Church Cathedral": [38.25197, -85.75350],          // OSM: Christ Church Cathedral, 421, South 2nd Street, Louisville, Kentucky, 40202
    "Louisville and Portland Canal": [38.27827, -85.79111],    // OSM: McAlpine Locks and Dam, Louisville, Kentucky, 40212
    "Bank of Louisville": [38.25641, -85.75519],               // addr: 316 W MAIN ST, LOUISVILLE, KY, 40202
    "Louisville Metro Hall": [38.25458, -85.75944],            // OSM: Louisville Metro Hall, 527, West Jefferson Street, Louisville, Kentucky, 40202, United State
    "Eastern Cemetery": [38.24669, -85.72467],                 // OSM: Eastern Cemetery, Clifton, Metro Council District 9, Louisville, Kentucky
    "Cathedral of the Assumption": [38.25184, -85.75852],      // OSM: Cathedral of the Assumption, 443, South 5th Street, Louisville, Kentucky, 40202, United Stat
    "Louisville Water Tower": [38.28060, -85.70120],           // 3005 River Rd (kept: the address geocoder lands ~400 m off the tower)
    "Old Louisville Historic District": [38.23045, -85.76284], // OSM: Central Park, 1340, Louisville, Kentucky, 40208
    "Louisville City Hall": [38.25463, -85.76056],             // OSM: Louisville City Hall, 601, West Jefferson Street, Louisville, Kentucky, 40202
    "Churchill Downs": [38.20227, -85.77076],                  // OSM: Churchill Downs, South 3rd Street, Louisville, Kentucky, 40292
    "Crescent Hill Reservoir": [38.25767, -85.67908],          // OSM: Crescent Hill Reservoir, Metro Council District 9, Louisville, Kentucky
    "Simmons College of Kentucky": [38.23970, -85.76531],      // OSM: Simmons College of Kentucky, 1018, South 7th Street, Louisville, Kentucky, 40203, United Sta
    "St. James Court": [38.22793, -85.76313],                  // OSM: Saint James Court, Louisville, Kentucky, 40208
    "Olmsted Parks Founded": null,                             // a whole park system, not one place
    "Union Station": [38.24673, -85.76875],                    // OSM: Union Station, 1000, West Broadway, Louisville, Kentucky, 40203
    "Conrad-Caldwell House": [38.22917, -85.76369],            // OSM: Conrad-Caldwell House Museum, 1402, Saint James Court, Louisville, Kentucky, 40208, United S
    "Big Four Bridge": [38.26526, -85.73889],                  // OSM: Big Four Bridge, Louisville, Kentucky, 40202
    "Filson Historical Society": [38.23223, -85.75959],        // OSM: Filson Historical Society, 1310, South 3rd Street, Louisville, Kentucky, 40208, United State
    "The Seelbach": [38.25093, -85.75783],                     // OSM: The Seelbach Hilton Hotel, 500, South 4th Street, Louisville, Kentucky, 40202
    "Louisville Free Public Library": [38.24411, -85.75712],   // addr: 301 YORK ST, LOUISVILLE, KY, 40203
    "Belle of Louisville": [38.25915, -85.75570],              // OSM: Belle of Louisville, Louisville Loop, Louisville, Kentucky, 40202
    "The Brown Hotel": [38.24639, -85.75797],                  // OSM: The Brown Hotel, 335, West Broadway, Louisville, Kentucky, 40202
    "The Pendennis Clubhouse": [38.25075, -85.75454],          // addr: 218 W MUHAMMAD ALI BLVD, LOUISVILLE, KY, 40202
    "The Palace Theatre": [38.24805, -85.75781],               // OSM: The Louisville Palace Theater, 623, South 4th Street, Louisville, Kentucky, 40202, United St
    "Louisville Memorial Auditorium": [38.23938, -85.76012],   // OSM: Memorial Auditorium, Baseball Alley, Louisville, Kentucky, 40203
    "Springfield (Zachary Taylor House)": [38.27893, -85.64757], // addr: 5608 APACHE RD, LOUISVILLE, KY, 40207
    "Oxmoor Farm": [38.24335, -85.61308],                      // OSM: Oxmoor Farm Ln (approx.)
    "Brennan House": [38.24820, -85.75962],                    // addr: 631 S 5TH ST, LOUISVILLE, KY, 40202
    "Western Branch Library": [38.24994, -85.76790],           // addr: 604 S 10TH ST, LOUISVILLE, KY, 40203
    "Zachary Taylor National Cemetery": [38.27575, -85.64273], // addr: 4701 BROWNSBORO RD, LOUISVILLE, KY, 40207

    // ===== PARKS =====
    "Algonquin Park": [38.22792, -85.80187],                   // OSM: Algonquin Park, 1614, South Parkland, Louisville, Kentucky, 40210
    "Baxter Square": [38.25451, -85.76956],                    // OSM: Baxter Square, Louisville, Kentucky
    "Bingham Park": [38.25830, -85.70987],                     // OSM: Bingham Park, Clifton, Metro Council District 9, Louisville, Kentucky
    "Boone Square": [38.26138, -85.78185],                     // OSM: Boone Square, Louisville, Kentucky
    "Central Park": [38.23045, -85.76284],                     // OSM: Central Park, 1340, Louisville, Kentucky, 40208
    "Cherokee Park": [38.23746, -85.69698],                    // OSM: Cherokee Park, Cherokee Garden, Metro Council District 9, Louisville, Kentucky, United State
    "Chickasaw Park": [38.24265, -85.83230],                   // OSM: Chickasaw Park, Shawnee, Louisville, Kentucky
    "Elliott Park": [38.25155, -85.79878],                     // OSM: Elliott Square Park, Louisville, Kentucky
    "Iroquois Park": [38.16093, -85.78696],                    // OSM: Iroquois Park, 5216, Parkwood, Louisville, Kentucky, 40214
    "Seneca Park": [38.24074, -85.67457],                      // OSM: Seneca Park, Cherokee Garden, Metro Council District 9, Louisville, Kentucky
    "Shawnee Park": [38.26533, -85.82866],                     // OSM: Shawnee Park, 4501, Portland, Louisville, Kentucky, 40211
    "Shelby Park": [38.23274, -85.74570],                      // OSM: Shelby Park, 600, Germantown, Louisville, Kentucky, 40203
    "Stansbury Park": [38.21516, -85.76296],                   // OSM: Stansbury Park, Louisville, Kentucky
    "Tyler Park": [38.23095, -85.71741],                       // OSM: Tyler Park, Highlands, Louisville, Kentucky
    "Victory Park": [38.24173, -85.79076],                     // OSM: Victory Park, 1051, Louisville, Kentucky, 40210
    "Wayside Park": [38.20133, -85.76489],                     // OSM: Wayside Park, 3190, Louisville, Kentucky, 40214
    "Willow Park": [38.23633, -85.70957],                      // OSM: Willow Park, Highlands, Louisville, Kentucky
    "Parklands of Floyds Fork": [38.21794, -85.47543],         // OSM: Beckley Creek Park, 1411, Louisville, Kentucky, 40245
    "Tom Sawyer State Park": [38.28007, -85.55713],            // OSM: E.P. "Tom" Sawyer State Park, Lakeland, Louisville, Kentucky
    "Waverly Park": [38.13082, -85.82688],                     // OSM: Waverly Park, Waverly Hills, Louisville, Kentucky
    "Caperton Swamp": [38.28863, -85.67935],                   // OSM: Caperton Swamp, Indian Hills, Kentucky
    "Thurman-Hutchins Park": [38.28334, -85.68812],            // OSM: Thurman Hutchins Park, Louisville, Kentucky
    "Bernheim Arboretum & Research Forest": [37.92434, -85.66230], // addr: 2075 CLERMONT RD, CLERMONT, KY, 40110
    "Falls of the Ohio State Park": [38.27534, -85.76288],     // OSM: Falls of the Ohio State Park, Clarksville, Clark County, Indiana
    "Creasey Mahan Nature Preserve": [38.39851, -85.57970],    // addr: 12501 HARMONY LANDING RD, GOSHEN, KY, 40026
    "McNeely Lake Park": [38.09760, -85.63159],                // OSM: McNeely Lake Park, Louisville, Jefferson County, Kentucky, United States
    "Blackacre State Nature Preserve": [38.19343, -85.52433],  // addr: 3200 TUCKER STATION RD, LOUISVILLE, KY, 40299
    "Beargrass Creek State Nature Preserve": [38.21305, -85.70836], // OSM: Beargrass Creek State Nature Preserve, Louisville-Jefferson County, Louisville, Jefferson County, Ke
    "Big Rock": [38.23361, -85.68465],                         // OSM: Big Rock, Park Boundary Road, Highlands Douglass Neighborhood, Louisville, Jefferson County, Kentuck
    "Hogan's Fountain": [38.23943, -85.69645],                 // OSM: Hogan's Fountain, Scenic Loop, Louisville, Jefferson County, Kentucky, 40206, United States
    "Fairmount Falls": [38.09118, -85.57701],                  // OSM: Fairmount Falls Park, Thixton, Louisville, Jefferson County, Kentucky, United States
    "Otter Creek Outdoor Recreation Area": [37.94298, -86.04087], // OSM: Otter Creek Outdoor Recreation Area, Meade County, Kentucky, United States

    // ===== GROCERY =====
    "Lotsa Pasta": [38.25203, -85.66012],                      // addr: 3717 LEXINGTON RD, LOUISVILLE, KY, 40207
    "Paul's Fruit Market": [38.25515, -85.65400],              // addr: 3922 CHENOWETH SQ, LOUISVILLE, KY, 40207
    "Rainbow Blossom": [38.21339, -85.67308],                  // addr: 3046 BARDSTOWN RD, LOUISVILLE, KY, 40205
    "Frank's Meat & Produce": [38.19878, -85.73241],           // addr: 3342 PRESTON HWY, LOUISVILLE, KY, 40213
    "Supermercado Guanajuato": [38.16167, -85.69962],          // addr: 6201 PRESTON HWY, LOUISVILLE, KY, 40219
    "Five Star Halal Grocery": [38.18152, -85.76725],          // OSM: Five Star Halal Meat & Grocery Store, 310, West Woodlawn Avenue, Beechmont, Louisville, Kent
    "Kingsley Meats & Catering": [38.22324, -85.66929],        // OSM: Kingsley Meats & Catering, 2701, Taylorsville Road, Highlands Douglass Neighborhood, Strathmoor Gardens, 
    "Red Hog": [38.25423, -85.69498],                          // OSM: Red Hog, Frankfort Avenue, Metro Council District 9, Louisville, Kentucky, 40207, United Sta
    "Lori's Fish Market": [38.25541, -85.65380],               // addr: 3941 CHENOWETH SQ, LOUISVILLE, KY, 40207
    "Highland Fish Market": [38.24440, -85.53030],              // addr: 12121 Shelbyville Rd, Louisville, KY 40243 (re-checked 2026-11-01)
    "Viet Hoa Food Market": [38.14889, -85.69261],             // addr: 7100 PRESTON HWY, LOUISVILLE, KY, 40219
    "Patel Brothers": [38.22008, -85.58205],                   // addr: 1850 S HURSTBOURNE PKWY, LOUISVILLE, KY, 40220
    "Vietnam Oriental Market": [38.17436, -85.76742],          // addr: 5019 S 3RD ST, LOUISVILLE, KY, 40214
    "Dong Phuong Oriental Market": [38.15942, -85.76276],      // addr: 6705 STRAWBERRY LN, LOUISVILLE, KY, 40214
    "Choi's Asian Food Market": [38.25881, -85.60385],         // addr: 607 LYNDON LN, LOUISVILLE, KY, 40222
    "Anar Food Mart": [38.28060, -85.59162],                   // addr: 8730 WESTPORT RD, LOUISVILLE, KY, 40242
    "Golden Key Market": [38.19669, -85.65554],                // addr: 3821 BARDSTOWN RD, LOUISVILLE, KY, 40218
    "Lanceta Trading": [38.19860, -85.62277],                  // OSM: 'Lanceda', Six Mile Lane (Lanceta Trading Co.)
    "My Tindahan": [38.22343, -85.68275],                      // addr: 2240 TAYLORSVILLE RD (shares space with Mixmix Cafe)
    "Haymarket by Ashbourne Farms": [38.27772, -85.69859],     // addr: 3020 RIVER RD, LOUISVILLE, KY, 40207

    // ===== MUSIC VENUES =====
    "Camp Spaceman": [38.24382, -85.73403],                    // addr: 710 BARRET AVE, LOUISVILLE, KY, 40204
    "Whirling Tiger": [38.25681, -85.72685],                   // OSM: The Whirling Tiger, 1335, Story Avenue, Clifton, Louisville, Kentucky, 40206
    "Zanzabar": [38.21737, -85.74613],                         // OSM: Zanzabar, 2100, South Preston Street, Germantown, Louisville, Kentucky, 40217
    "Portal": [38.26221, -85.77434],                           // addr: 1512 PORTLAND AVE, LOUISVILLE, KY, 40203
    "Headliners": [38.25055, -85.72078],                       // addr: 1386 LEXINGTON RD, LOUISVILLE, KY, 40204
    "Mercury Ballroom": [38.24844, -85.75769],                 // OSM: The Mercury Ballroom, 611, South 4th Street, Louisville, Kentucky, 40202
    "Paristown Hall": [38.24266, -85.73498],                   // OSM: Old Foresters Paristown Hall, 724, Accessibility Ramp, Louisville, Kentucky, 40204, United S
    "KFC Yum! Center": [38.25770, -85.75386],                  // OSM: KFC Yum! Center, 1, Clark Memorial Bridge, Louisville, Jefferson County, Kentucky, 40202, United Sta
    "Stevie Ray's Blues Bar": [38.25577, -85.74927],           // addr: 230 E MAIN ST, LOUISVILLE, KY, 40202

    // ===== THEATRE / THE STAGE =====
    "Actors Theatre of Louisville": [38.25606, -85.75552],     // OSM: Actors Theatre of Louisville, 316, West Main Street, Louisville, Kentucky, 40202, United Sta
    "The Louisville Ballet": [38.25592, -85.74685],            // OSM: Louisville Ballet, East Main Street, Louisville, Kentucky, 40202
    "KY Opera": [38.24645, -85.75747],                         // performs at the Brown Theatre, 315 W Broadway
    "The Brown Theatre": [38.24645, -85.75747],                // OSM: Brown Theatre, 315, West Broadway, Louisville, Kentucky, 40202
    "Louisville Palace Theatre": [38.24805, -85.75781],        // OSM: The Louisville Palace Theater, 623, South 4th Street, Louisville, Kentucky, 40202, United St
    "KY Center for the Performing Arts": [38.25686, -85.75824], // addr: 501 W MAIN ST, LOUISVILLE, KY, 40202
    "Bunbury Theatre": [38.24860, -85.75632],                  // addr: 604 S 3RD ST, LOUISVILLE, KY, 40202
    "Stage One": [38.25686, -85.75824],                        // performs at the Kentucky Center, 501 W Main St
    "Dinner Detective Murder Mystery": null,                   // roaming dinner show
    "Derby Dinner Playhouse": [38.28063, -85.75536],           // OSM: Derby Dinner Playhouse, 525, Marriott Drive, Clarksville, Clark County, Indiana, 47129
    "Belknap Playhouse": [38.22037, -85.76114],                // addr: 1911 S 3RD ST, LOUISVILLE, KY, 40208
    "Thrust Theatre": [38.21437, -85.75578],                   // OSM: Studio Arts/HPES Building/Thrust Theater, 2314, South Floyd Street, Louisville, Kentucky, 40
    "UofL Theatre Arts": [38.21437, -85.75523],                // addr: 2314 S FLOYD ST, LOUISVILLE, KY, 40208
    "Louisville Comedy Club": [38.25282, -85.75712],           // addr: 411 S 4TH ST, LOUISVILLE, KY, 40202
    "Planet of the Tapes": [38.24613, -85.73351],              // OSM: Planet of the Tapes, 640, Barret Avenue, Louisville, Kentucky, 40204
    "Louisville Orchestra": [38.25686, -85.75824],             // same spot as KY Center for the Performing Arts
    "Kentucky Shakespeare": [38.23045, -85.76284],             // same spot as Central Park
    "Pandora Productions": [38.24860, -85.75632],              // addr: 604 S 3RD ST, LOUISVILLE, KY, 40202
    "Commonwealth Theatre Center": [38.24673, -85.72824],      // addr: 1123 PAYNE ST, LOUISVILLE, KY, 40204
    "The Bard's Town": [38.22832, -85.70075],                  // addr: 1801 BARDSTOWN RD, LOUISVILLE, KY, 40205
    "CenterStage": [38.22543, -85.65161],                      // addr: 3600 DUTCHMANS LN, LOUISVILLE, KY, 40205

    // ===== GOLF & DISC GOLF =====
    "Bobby Nichols (Waverly Park)": [38.12616, -85.83683],     // OSM: Bobby Nichols Golf Course, 4301, East Pages Lane, Waverly Hills, Louisville, Kentucky, 40272
    "Charlie Vettiner Park": [38.16842, -85.56794],            // addr: 10207 MARY DELL LN, LOUISVILLE, KY, 40299
    "Crescent Hill Park": [38.26132, -85.67947],               // OSM: Crescent Hill Golf Course, 3110, Brownsboro Road, Metro Council District 9, Louisville, Kent
    "Long Run Park": [38.26672, -85.41848],                    // OSM: Long Run Park, Louisville, Kentucky
    "Quail Chase": [38.10395, -85.62797],                      // OSM: Quail Chase Golf Course, Cooper Chapel Road, Louisville, Kentucky, 40229
    "Sun Valley Park": [38.10576, -85.88849],                  // OSM: Sun Valley Park, Louisville, Kentucky
    "Bullitt County Disc Golf Course": null,                   // no pin: location not verified yet
    "Highview Park Disc Golf Course": [38.13930, -85.62907],   // OSM: Highview Park, Highview, Louisville, Kentucky, 40228
    "Lapping Park": [38.33882, -85.77219],                     // OSM: Lapping Park, Blackiston Village, Clarksville, Clark County, Indiana
    "Louisville Champions Park": [38.26953, -85.70934],        // OSM: Louisville Champions Park, 2050, Clifton, Metro Council District 9, Louisville, Kentucky, 40
    "Ryan's Course at Red Orchard Park": [38.19566, -85.23411], // course coordinates (DG Course Review), Red Orchard Park, Shelbyville
    "Wendell Moore Disc Golf Course": [38.39385, -85.43677],   // OSM: Wendell Moore Park, Buckner, Oldham County, Kentucky
    "Arrowhead Disc Golf Course": [38.07716, -85.90027],       // addr: 7300 SCENIC TRL, LOUISVILLE, KY, 40272

    // ===== BARS =====
    "Air Devils Inn": [38.22278, -85.66814],                   // addr: 2802 TAYLORSVILLE RD, LOUISVILLE, KY, 40205
    "Bambi Bar": [38.22150, -85.68180],                        // 2701 Bardstown Rd (kept: neither geocoder matched)
    "Barret Bar": [38.23612, -85.72804],                       // addr: 1012 BARRET AVE, LOUISVILLE, KY, 40204
    "Bud's Tavern": [38.19835, -85.58871],                     // addr: 9119 GALENE DR, LOUISVILLE, KY, 40299
    "Canary Club": [38.23153, -85.74171],                      // addr: 1247 S SHELBY ST, LOUISVILLE, KY, 40203
    "Dive Bar on Frankfort": [38.25367, -85.70463],            // OSM: dive bar on Frankfort, 2235, Frankfort Avenue, Clifton, Metro Council District 9, Louisville
    "Frankfort Ave Beer Depot": [38.25428, -85.67549],         // addr: 3204 FRANKFORT AVE, LOUISVILLE, KY, 40206
    "High Horse": [38.25310, -85.73778],                       // addr: 810 E MARKET ST, LOUISVILLE, KY, 40206
    "Kaiju": [38.23267, -85.73706],                            // OSM: Kaiju, 1004, East Oak Street, Germantown, Louisville, Kentucky, 40204
    "Left Field Lounge": [38.22405, -85.69131],                // addr: 2282 BARDSTOWN RD, LOUISVILLE, KY, 40205
    "Nachbar": [38.23057, -85.73627],                          // addr: 969 CHARLES ST, LOUISVILLE, KY, 40204
    "Shenanigans": [38.22719, -85.70830],                      // OSM: Shenanigans Bar & Grill, 1611, Norris Place, Highlands, Louisville, Kentucky, 40205, United 
    "Spring Street Bar": [38.25149, -85.71889],                // addr: 300 S SPRING ST, LOUISVILLE, KY, 40206
    "Stooges": [38.14705, -85.73688],                          // addr: 7123 GRADE LN, LOUISVILLE, KY, 40213
    "The Merryweather": [38.22438, -85.73716],                 // OSM: The MerryWeather, 1101, Lydia Street, Germantown, Louisville, Kentucky, 40217
    "The Pearl": [38.22649, -85.73411],                        // addr: 1151 GOSS AVE, LOUISVILLE, KY, 40217
    "Third Street Dive": [38.25123, -85.75592],                // OSM: Third Street Dive, South 3rd Street, Louisville, Kentucky, 40214
    "Big Rock Bar & Brew": [38.22400, -85.69381],              // OSM: Big Rock Bar & Brew, 2120, Bardstown Road, Highlands Douglass Neighborhood, Strathmoor Gardens, Loui
    "Clifton Tavern": [38.25672, -85.71662],                   // addr: 1800 FRANKFORT AVE, LOUISVILLE, KY, 40206
    "21st in Germantown": [38.22521, -85.74200],               // addr: 1481 S SHELBY ST, LOUISVILLE, KY, 40217
    "Bar Vetti": [38.25340, -85.73947],                        // addr: 727 E MARKET ST, LOUISVILLE, KY, 40202
    "Big Bar": [38.23689, -85.71836],                          // addr: 1202 BARDSTOWN RD, LOUISVILLE, KY, 40204
    "Chill Bar Highlands": [38.23810, -85.72029],              // addr: 1117 BARDSTOWN RD, LOUISVILLE, KY, 40204
    "Flanagan's Ale House": [38.24145, -85.72533],             // addr: 934 BAXTER AVE, LOUISVILLE, KY, 40204
    "Four Pegs": [38.22761, -85.73592],                        // addr: 1053 GOSS AVE, LOUISVILLE, KY, 40217
    "Galaxie": [38.25327, -85.73937],                          // addr: 732 E MARKET ST, LOUISVILLE, KY, 40202
    "Garage Bar": [38.25334, -85.73999],                       // addr: 700 E MARKET ST, LOUISVILLE, KY, 40202
    "Holy Grale": [38.23949, -85.72308],                       // addr: 1034 BARDSTOWN RD, LOUISVILLE, KY, 40204
    "Irish Rover": [38.25346, -85.70254],                      // addr: 2319 FRANKFORT AVE, LOUISVILLE, KY, 40206
    "Jimmy Can't Dance": [38.25328, -85.73941],                // addr: 730 E MARKET ST, LOUISVILLE, KY, 40202
    "Merle's Whiskey Kitchen": [38.25607, -85.75202],          // addr: 122 W MAIN ST, LOUISVILLE, KY, 40202
    "Molly Malone's": [38.24167, -85.72534],                   // addr: 933 BAXTER AVE, LOUISVILLE, KY, 40204
    "O'Shea's Irish Pub": [38.24071, -85.72475],               // addr: 956 BAXTER AVE, LOUISVILLE, KY, 40204
    "Sidebar at Whiskey Row": [38.25711, -85.75295],           // addr: 129 N 2ND ST, LOUISVILLE, KY, 40202
    "Zanzabar": [38.21737, -85.74613],                         // OSM: Zanzabar, 2100, South Preston Street, Germantown, Louisville, Kentucky, 40217

    // ===== BREWERIES & DISTILLERIES =====
    "Rabbit Hole Distillery": [38.25204, -85.74002],           // addr: 711 E JEFFERSON ST, LOUISVILLE, KY, 40202
    "Evan Williams Bourbon Experience": [38.25666, -85.75948], // OSM: Evan Williams Bourbon Experience, 528, West Main Street, Louisville, Kentucky, 40202, United
    "Old Forester Distillery": [38.25658, -85.75245],          // OSM: Old Forester Distillery, 119, West Main Street, Louisville, Kentucky, 40202
    "Angel's Envy Distillery": [38.25481, -85.74373],          // OSM: Angel's Envy Distillery, South Jackson Street, Louisville, Kentucky, 40203
    "Michter's Fort Nelson Distillery": [38.25741, -85.76321], // addr: 801 W MAIN ST, LOUISVILLE, KY, 40202
    "Copper & Kings American Brandy": [38.25615, -85.73054],   // addr: 1121 E WASHINGTON ST, LOUISVILLE, KY, 40206
    "Stitzel-Weller Distillery": [38.20960, -85.80871],        // OSM: Stitzel-Weller, 3860, Fitzgerald Road, Louisville, Kentucky, 40216
    "3rd Turn Brewing": [38.19323, -85.56656],                 // OSM: 3rd Turn Brewing, 10408, Watterson Trail, Jeffersontown, Kentucky, 40299
    "Against The Grain Brewery": [38.26597, -85.77661],        // addr: 1800 NORTHWESTERN PKWY, LOUISVILLE, KY, 40203
    "Akasha Brewing Company": [38.25347, -85.73573],           // OSM: Akasha Brewing Company, 909, East Market Street, Louisville, Kentucky, 40202
    "Atrium Brewing": [38.23334, -85.74018],                   // OSM: Atrium Brewing, 1154, Logan Street, Germantown, Louisville, Kentucky, 40204
    "Awry": [38.23606, -85.72758],                             // OSM: Awry Brewing, 1025, Barret Avenue, Louisville, Kentucky, 40204
    "Butchertown Brewing": [38.26350, -85.71314],              // addr: 1860 MELLWOOD AVE, LOUISVILLE, KY, 40206
    "Gallant Fox": [38.25354, -85.70733],                      // OSM: Gallant Fox Brewing Company, 2132, Frankfort Avenue, Clifton, Metro Council District 9, Louisville, Jeffe
    "Gravely Brewing": [38.25448, -85.73544],                  // OSM: Gravely Brewing Co, 905, East Main Street, Louisville, Kentucky, 40206
    "Holsopple Brewing": [38.25937, -85.60573],                // addr: 8023 CATHERINE LN, LOUISVILLE, KY, 40222
    "Hop Atomica": [38.22854, -85.73924],                      // OSM: Hop Atomica, 1318, Mc Henry Street, Germantown, Louisville, Kentucky, 40217
    "Mile Wide Beer Co": [38.24603, -85.73293],                // OSM: Mile Wide Beer Company, 636, Barret Avenue, Louisville, Kentucky, 40204
    "Monnik Beer Company": [38.22256, -85.73938],              // OSM: Monnik Beer Company, 1036, East Burnett Avenue, Germantown, Louisville, Kentucky, 40217, Uni
    "Noble Funk": [38.24033, -85.75609],                       // addr: 922 S 2ND ST, LOUISVILLE, KY, 40203
    "Old Louisville Brewery": [38.22958, -85.76580],           // addr: 625 W MAGNOLIA AVE, LOUISVILLE, KY, 40208
    "TEN20": [38.25480, -85.73253],                            // OSM: Ten20 Brewery Butchertown, 1020, East Washington Street, Louisville, Kentucky, 40206, United
    "Trellis Brewing": [38.24078, -85.73877],                  // addr: 827 LOGAN ST, LOUISVILLE, KY, 40204
    "West Sixth Nulu": [38.25320, -85.73764],                  // addr: 817 E MARKET ST, LOUISVILLE, KY, 40206
    "Kentucky Peerless Distilling": [38.25801, -85.76647],     // addr: 120 N 10TH ST, LOUISVILLE, KY, 40202
    "Brough Brothers Distillery": [38.22940, -85.79025],       // OSM: Brough Brothers Distillery, 1460, Dixie Highway, Louisville, Jefferson County, Kentucky, 40210, Unit
    "Prova Spirits": [38.25039, -85.73570],                    // OSM: Prova Spirits, 917, East Liberty Street, Louisville, Jefferson County, Kentucky, 40204, United State
    "Chicken Cock Tasting Room": [38.25319, -85.73757],        // addr: 821 E MARKET ST, LOUISVILLE, KY, 40206
    "Apocalypse Brew Works": [38.25678, -85.72053],            // addr: 1612 MELLWOOD AVE, LOUISVILLE, KY, 40206
    "Country Boy Brewing Taproom": [38.25265, -85.75393],      // addr: 400 S 2ND ST, LOUISVILLE, KY, 40202
    "Greenside Pizzeria by Gravely": [38.25441, -85.73569],    // addr: 901 E MAIN ST, LOUISVILLE, KY, 40206
    "Shippingport Brewing": [38.25817, -85.77013],             // addr: 1221 W MAIN ST, LOUISVILLE, KY, 40203

    // ===== COFFEE =====
    "Red Hot Roasters": [38.25066, -85.72075],                 // addr: 1399 LEXINGTON RD, LOUISVILLE, KY, 40206
    "Safai Coffee": [38.23007, -85.70318],                     // OSM: Safai Coffee, 1707, Bardstown Road, Bonnycastle Neighborhood, Highlands, Louisville, Kentuck
    "Sunergos Coffee": [38.22501, -85.70642],                  // OSM: Sunergos Coffee, 1647, Norris Place, Highlands, Louisville, Kentucky, 40205
    "Good Folks Coffee": [38.23409, -85.74127],                // addr: 1151 S SHELBY ST, LOUISVILLE, KY, 40203
    "Fante's Coffee": [38.24868, -85.69574],                   // addr: 2501 GRINSTEAD DR, LOUISVILLE, KY, 40206
    "Phalcha Coffee": [38.23403, -85.73696],                   // OSM: Phalcha, Mary Street, Louisville, Kentucky, 40204
    "Bean Roastery and Cafe": [38.22587, -85.73359],           // OSM: Bean, 1138, Goss Avenue, Germantown, Louisville, Kentucky, 40217
    "Hinterhof": [38.23275, -85.73695],                        // OSM: Hinterhof Rösterie Kaffee, 1008, East Oak Street, Germantown, Louisville, Kentucky, 40204, U
    "Bayt Al Mocha": [38.23957, -85.72581],                    // addr: 1541 HIGHLAND AVE, LOUISVILLE, KY, 40204
    "Blackbeard": [38.25714, -85.76185],                       // addr: 718 W MAIN ST, LOUISVILLE, KY, 40202
    "Blak Koffee": [38.25543, -85.77103],                      // addr: 1219 W JEFFERSON ST, LOUISVILLE, KY, 40203
    "Day's Coffee": [38.23295, -85.71119],                     // addr: 1420 BARDSTOWN RD, LOUISVILLE, KY, 40204
    "Full Stop": [38.23425, -85.73226],                        // OSM: Full Stop Station, 1132, East Saint Catherine Street, Louisville, Kentucky, 40204, United St
    "Haraz": [38.24736, -85.75808],                            // addr: 655 S 4TH ST, LOUISVILLE, KY, 40202
    "Haymarket River Rd": [38.27824, -85.69652],               // OSM: Haymarket, 3020, River Road, Metro Council District 9, Louisville, Kentucky, 40207, United S
    "Heine Bros": [38.21506, -85.74145],                       // OSM: Heine Brothers' Coffee, 822, Eastern Parkway, Germantown, Louisville, Kentucky, 40217, Unite
    "La Pana Bakery": [38.23668, -85.73933],                   // addr: 991 LOGAN ST, LOUISVILLE, KY, 40204
    "Ntaba": [38.25854, -85.70189],                            // OSM: Ntaba Coffee Haus, 2407, Brownsboro Road, Metro Council District 9, Louisville, Kentucky, 40
    "Please & Thank You": [38.25298, -85.73792],               // OSM: Please & Thank You, South Shelby Street, Louisville, Kentucky, 40202
    "Quills Coffee": [38.25450, -85.73769],                    // addr: 802 E MAIN ST, LOUISVILLE, KY, 40206
    "The Well": [38.15977, -85.77834],                         // OSM: The Well Coffee Co., 5225, New Cut Road, Kenwood, Louisville, Kentucky, 40214
    "Whirling Tiger Coffee": [38.25681, -85.72685],            // OSM: The Whirling Tiger, 1335, Story Avenue, Clifton, Louisville, Kentucky, 40206
    "Witches Brew": [38.25666, -85.71606],                     // addr: 1813 FRANKFORT AVE, LOUISVILLE, KY, 40206
    "Cup of Joy": null,                                        // Portland; address not verified
    "Elixir Cafe": [38.25455, -85.69332],                      // addr: 2714 FRANKFORT AVE, LOUISVILLE, KY, 40206
    "Lucia's Cafecito y Mas": [38.23275, -85.71056],           // addr: 1433 BARDSTOWN RD, LOUISVILLE, KY, 40204
    "Mixmix Cafe": [38.22343, -85.68275],                      // addr: 2240 TAYLORSVILLE RD, LOUISVILLE, KY, 40205

    // ===== SPORTS =====
    "Bellarmine Knights": [38.21637, -85.70614],               // addr: 2001 NEWBURG RD, LOUISVILLE, KY, 40205
    "Louisville Bats": [38.25645, -85.74362],                  // OSM: Louisville Slugger Field, 401, East Main Street, Louisville, Kentucky, 40202
    "Louisville Cardinals Basketball": [38.25770, -85.75386],  // OSM: KFC Yum! Center, 1, North 2nd Street, Louisville, Kentucky, 40202
    "Louisville Cardinals Football": [38.20602, -85.75877],    // OSM: L&N Federal Credit Union Stadium, South Floyd Street, Louisville, Kentucky, 40292, United St
    "Louisville Cardinals Hockey": [38.26999, -85.56729],      // OSM: Iceland Sports Complex, 1701, UPS Drive, Hurstbourne Green, Keeneland, Lyndon, Kentucky, 402
    "Louisville City FC": [38.25933, -85.73255],               // OSM: Lynn Family Stadium, 350, Adams Street, Clifton, Louisville, Kentucky, 40206
    "Racing Louisville FC": [38.25933, -85.73255],             // OSM: Lynn Family Stadium, 350, Adams Street, Clifton, Louisville, Kentucky, 40206
    "Louisville Kings (UFL)": [38.25933, -85.73255],           // OSM: Lynn Family Stadium, 350, Adams Street, Clifton, Louisville, Kentucky, 40206
    "Louisville Cardinals Baseball": [38.20577, -85.76236],    // OSM: Jim Patterson Stadium, 3015, South 2nd Street, Louisville, Jefferson County, Kentucky, 40208, United
    "Louisville Cardinals Volleyball": [38.21817, -85.75483],  // OSM: L&N Federal Credit Union Arena, South Floyd Street, Louisville, Jefferson County, Kentucky, 40280, U
    "Louisville Cardinals Women's Basketball": [38.25770, -85.75386], // same spot as Louisville Cardinals Basketball

    // ===== EDUCATION =====
    "Bellarmine University": [38.21875, -85.70584],            // OSM: Bellarmine University, 2001, Newburg Road, Louisville-Jefferson County, Louisville, Kentucky
    "Galen College of Nursing": [38.27533, -85.49882],         // addr: 3050 TERRA CROSSING BLVD, LOUISVILLE, KY, 40245
    "Indiana University Southeast": [38.34367, -85.81964],     // OSM: Indiana University Southeast, Countryside Drive, New Albany, Floyd County, Indiana, 47150
    "Jefferson Community & Technical College": [38.24573, -85.75287], // addr: 109 E BROADWAY, LOUISVILLE, KY, 40202
    "Purdue Polytechnic": [38.33878, -85.79875],               // OSM: Purdue University Polytechnic Institute, 3000, Technology Avenue, Purdue Research Park of Southern Indian
    "Spalding University": [38.24219, -85.75785],              // OSM: Spalding University, Library Lane, Louisville, Kentucky, 40203
    "Sullivan University": [38.21103, -85.67397],              // OSM: Sullivan University, Eleanor Avenue, Sherbrooke, Strathmoor Gardens, Louisville, Kentucky, 4
    "University of Louisville": [38.21332, -85.75771],         // OSM: University of Louisville, 2301, South 3rd Street, Louisville, Kentucky, 40292
    "Boyce College": [38.24632, -85.68598],                    // addr: 2825 LEXINGTON RD, LOUISVILLE, KY, 40206
    "Louisville Presbyterian Theological Seminary": [38.23709, -85.68496], // OSM: Louisville Presbyterian Theological Seminary, Chapel Valley Way, Cherokee Garden, Louisville
    "The Southern Baptist Theological Seminary": [38.24842, -85.68774], // OSM: Southern Baptist Theological Seminary, Lexington Road, Cherokee Garden, Metro Council District 9, Louisvi
    "Kentucky School for the Blind": [38.25608, -85.71426],    // addr: 1867 FRANKFORT AVE, LOUISVILLE, KY, 40206
    "Ivy Tech Sellersburg": [38.38967, -85.76535],             // addr: 8204 STATE RD 311, SELLERSBURG, IN, 47172

    // ===== LIBRARIES =====
    "LFPL Main Branch": [38.24411, -85.75712],                 // addr: 301 YORK ST, LOUISVILLE, KY, 40203
    "Bon Air": [38.21518, -85.65519],                          // OSM: Bon Air Regional Branch Library, 2816, Del Rio Place, Bon Air Estates, Bon Air, Louisville, 
    "Crescent Hill": [38.25449, -85.69116],                    // OSM: Crescent Hill Branch Library Louisville Free Public Library, 2762, Frankfort Avenue, Metro Council Distri
    "Fairdale": [38.10622, -85.76054],                         // OSM: Fairdale Library, 10620, West Manslick Road, Fairdale, Louisville, Kentucky, 40118, United S
    "Highlands-Shelby Park": [38.23479, -85.71771],            // OSM: Mid City Mall, 1250, Bardstown Road, Highlands, Louisville, Kentucky, 40204
    "Iroquois": [38.18265, -85.77154],                         // OSM: Iroquois Branch Public Library, 601, West Woodlawn Avenue, Beechmont, Hazelwood, Louisville,
    "Jeffersontown": [38.19786, -85.56180],                    // OSM: Jeffersontown Public Library, 10631;10635, Watterson Trail, Jeffersontown, Kentucky, 40299, 
    "Middletown": [38.24634, -85.52624],                       // addr: 200 JUNEAU DR, LOUISVILLE, KY, 40243
    "Newburg": [38.18132, -85.67066],                          // OSM: Newburg Branch, 4800, Exeter Avenue, Petersburg, Louisville, Kentucky, 40218
    "Northeast Regional": [38.26843, -85.57640],               // OSM: Louisville Free Public Library - Northeast, 15, Bellevoir Circle, Hurstbourne Green, Keeneland, Louisvill
    "Shawnee": [38.24984, -85.81721],                          // OSM: Shawnee Branch, 3912, West Broadway, Shawnee, Louisville, Kentucky, 40211
    "Shively": [38.19467, -85.80642],                          // addr: 3920 DIXIE HWY, LOUISVILLE, KY, 40216
    "South Central Regional": [38.14480, -85.67566],           // OSM: South Central Regional Library, 7300, Jefferson Boulevard, Okolona, Louisville, Kentucky, 40
    "Southwest Regional": [38.11428, -85.85903],               // OSM: Southwest Regional Library, 9725, Dixie Highway, Johnsontown, Louisville, Kentucky, 40272, U
    "St. Matthews": [38.24920, -85.64956],                     // OSM: Saint Matthews Branch Public Library, 3940, Grandview Avenue, Herriston, Broad Fields, Metro Council Dist
    "Western": [38.24982, -85.76809],                          // OSM: Western Branch Library Louisville Free Public Library, 604, West Chestnut Street, Russell, Louisville, Je
    "Fern Creek": null,                                        // new branch opens 2027
    "Parkland": [38.23808, -85.79935],                         // addr: 2743 VIRGINIA AVE, LOUISVILLE, KY, 40211

    // ===== LOCAL BUSINESS =====
    "Better Days Records": [38.23956, -85.73055],              // addr: 921 BARRET AVE, LOUISVILLE, KY, 40204
    "Caufield's Novelty": [38.25768, -85.76679],               // addr: 1006 W MAIN ST, LOUISVILLE, KY, 40202
    "Guestroom Records": [38.25657, -85.71635],                // OSM: Guestroom Records, Frankfort Avenue, Clifton, Metro Council District 9, Louisville, Kentucky
    "Home Skateshop": [38.23389, -85.71264],                   // addr: 1363 BARDSTOWN RD, LOUISVILLE, KY, 40204
    "Idlewild Butterfly Farm": [38.23516, -85.73970],          // addr: 1100 LOGAN ST, LOUISVILLE, KY, 40204
    "Keith's Hardware": [38.23739, -85.71899],                 // addr: 1201 BARDSTOWN RD, LOUISVILLE, KY, 40204
    "Leatherhead": [38.23068, -85.70414],                      // OSM: LeatherHead, 1601, Bardstown Road, Bonnycastle Neighborhood, Highlands, Louisville, Kentucky
    "Logan Street Market": [38.23566, -85.73926],              // OSM: Logan Street Market, Logan Street, Germantown, Louisville, Kentucky, 40217
    "Louisville Antique Market": [38.25175, -85.73736],        // addr: 845 E JEFFERSON ST, LOUISVILLE, KY, 40206
    "Louisville Nature Center": [38.20970, -85.71111],         // OSM: Louisville Nature Center, 3745, Illinois Avenue, Louisville-Jefferson County, Louisville, Ke
    "Mom's Music": [38.26399, -85.71205],                      // OSM: Mom's Music, 1900, Mellwood Avenue, Clifton, Metro Council District 9, Louisville, Kentucky,
    "Natural Mystic": [38.23101, -85.70494],                   // OSM: Natural Mystic, 1581, Bardstown Road, Bonnycastle Neighborhood, Highlands, Louisville, Kentu
    "Oscars Hardware": [38.25433, -85.69497],                  // addr: 2628 FRANKFORT AVE, LOUISVILLE, KY, 40206
    "Preston Arts Center": [38.26290, -85.60767],              // addr: 8101 WARWICK AVE, LOUISVILLE, KY, 40222
    "Surface Noise": [38.24603, -85.72901],                    // OSM: Surface Noise Record Store, 600, Baxter Avenue, Louisville, Kentucky, 40204
    "Swag's Sport Shoes": [38.28746, -85.57705],               // OSM: Swag's Shoes, 9407, Westport Road, Meadow Vale, Kentucky, 40241
    "The Great Escape": [38.22382, -85.68720],                 // OSM: The Great Escape Comics, 2433, Bardstown Road, Highlands Douglass Neighborhood, Strathmoor Gardens, Louis
    "Work the Metal": [38.25556, -85.72911],                   // addr: 1201B STORY AVE (Butchertown Market), LOUISVILLE, KY, 40206
    "Bourbon Barrel Foods": [38.25556, -85.72911],             // same spot as Work the Metal
    "Cellar Door Chocolates": [38.25556, -85.72911],           // same spot as Work the Metal
    "Hadley Pottery": [38.25845, -85.72218],                   // addr: 1570 STORY AVE, LOUISVILLE, KY, 40206
    "Matt Anthony's Record Shop": [38.25352, -85.70114],       // addr: 2354 FRANKFORT AVE, LOUISVILLE, KY, 40206

    // ===== BIKE SHOPS =====
    "Falls City Community BikeWorks!": [38.24392, -85.73849],  // OSM: Falls City Community BikeWorks, 716, Logan Street, Louisville, Kentucky, 40204, United State
    "CycleSmiths": [38.25265, -85.65450],                      // addr: 3928 SHELBYVILLE RD, LOUISVILLE, KY, 40207
    "Grit Cycling": [38.21894, -85.74726],                     // addr: 2020 S PRESTON ST, LOUISVILLE, KY, 40217
    "Middletown Cycling": [38.24525, -85.54362],               // addr: 11519 SHELBYVILLE RD, LOUISVILLE, KY, 40243
    "N+1 Bikes": [38.24868, -85.53473],                        // addr: 12001 SHELBYVILLE RD, LOUISVILLE, KY, 40243
    "On Your Left Cycles": [38.24550, -85.72829],              // addr: 625 BAXTER AVE, LOUISVILLE, KY, 40204
    "Parkside Bikes": [38.23362, -85.71214],                   // addr: 1377 BARDSTOWN RD, LOUISVILLE, KY, 40204
    "Shifty Business Cycleworks": [38.23432, -85.73970],       // addr: 1125 LOGAN ST, LOUISVILLE, KY, 40204
    "Vic's Classic Bikes": [38.20333, -85.73518],              // addr: 3141 PRESTON HWY, LOUISVILLE, KY, 40213
    "Pedal Power": [38.25212, -85.64645],                      // addr: 4100 SHELBYVILLE RD, LOUISVILLE, KY, 40207

    // ===== BOOKSTORES =====
    "A Novel Romance": [38.19465, -85.56475],                  // addr: 10512 WATTERSON TRL, JEFFERSONTOWN, KY, 40299
    "Butcher Cabin Books": [38.23681, -85.72859],              // addr: 990 BARRET AVE, LOUISVILLE, KY, 40204
    "Carmichael's Bookstore": [38.23557, -85.71548],           // OSM: Carmichael's Bookstore, 1295, Bardstown Road, Highlands, Louisville, Kentucky, 40204, United
    "Foxing Bookstore": [38.17950, -85.78375],                 // addr: 1314 BLUEGRASS AVE, LOUISVILLE, KY, 40215
    "Set & Setting": [38.26145, -85.77482],                    // addr: 1535 LYTLE ST, LOUISVILLE, KY, 40203
    "Paul Wheeldon's Second Hand Books": [38.25352, -85.70114], // addr: 2354 FRANKFORT AVE, LOUISVILLE, KY, 40206
    "Yer Mom's Book & Wine Cafe": null,                        // not open yet

    // ===== CINEMA & DRIVE-INS =====
    "Sauerbeck Family Drive-In": [38.39394, -85.40928],        // OSM: Sauerbeck Family Drive In, 3210, D. W. Griffth Lane, Oldham County, Kentucky, 40032
    "Georgetown Drive-In": [38.29630, -85.96074],              // OSM: Georgetown Drive-In, 8200, Main Street, Georgetown, Floyd County, Indiana, 47122
    "Speed Cinema": [38.21788, -85.76157],                     // addr: 2035 S 3RD ST, LOUISVILLE, KY, 40208
    "Xscape Blankenbaker 14": [38.22227, -85.53155],           // OSM: Xscape Theatres Blankenbaker 16, 12450, Sycamore Station Place, Louisville, Kentucky, 40299,
    "Cinemark Tinseltown": [38.30203, -85.55784],              // OSM: Cinemark Tinseltown, 4400, Towne Center Drive, Springhurst Towne Center, Freys Hill, Louisville, Jefferso
    "Cinemark Mall St. Matthews": [38.24806, -85.62457],       // OSM: Cinemark Mall St. Matthews and XD;Cinemark St. Matthews, 5000, Shelbyville Road, Louisville,
    "Cinemark Preston Crossings": [38.10833, -85.67176],       // OSM: Cinemark Preston Crossings 16, 9700, Preston Crossing Boulevard, Louisville, Kentucky, 40229
    "AMC Stonybrook": [38.21042, -85.59635],                   // OSM: AMC Stonybrook 20 + IMAX, 2745, South Hurstbourne Parkway, Louisville, Kentucky, 40220, Unit
    "Floyd Theater": [38.21763, -85.75522],                    // OSM: Swain Student Activities Center, 2100, South Floyd Street, Louisville, Jefferson County, Kentucky, 4

    // ===== DAY TRIPS =====
    "Bardstown": [37.80925, -85.46690],                        // OSM: Bardstown, Nelson County, Kentucky, 40004
    "Jim Beam American Stillhouse": [37.92882, -85.65369],     // addr: 526 HAPPY HOLLOW RD, CLERMONT, KY, 40110
    "Taylorsville Lake": [38.02952, -85.25104],                // OSM: Taylorsville Lake State Park, Spencer County, Kentucky
    "Corydon, IN": [38.21293, -86.12539],                      // OSM: Corydon, Harrison County, Indiana
    "Mammoth Cave National Park": [37.18702, -86.10128],       // OSM: Mammoth Cave National Park Visitor Center, 1, Edmonson County, Kentucky, 42259
    "Red River Gorge & Natural Bridge": [37.76820, -83.69698], // OSM: Natural Bridge State Resort Park, 2135, Powell County, Kentucky, 40376
    "Lexington, KY": [38.04641, -84.49704],                    // OSM: Lexington, Fayette County, Kentucky
    "Buffalo Trace & Woodford Reserve": [38.21574, -84.86905], // OSM: Buffalo Trace Distillery, Free House Road, Franklin County, Kentucky, 40601
    "Cincinnati, OH": [39.10128, -84.51274],                   // OSM: Cincinnati, Hamilton County, Ohio
    "Nashville, TN": [36.16228, -86.77430],                    // OSM: Nashville, Davidson County, Middle Tennessee, Tennessee
    "Land Between the Lakes": [36.74550, -88.03917],           // OSM: Land Between the Lakes National Recreation Area, Trigg County, Middle Tennessee, Kentucky, 37157, United 
    "Huber's Orchard & Winery": [38.42287, -85.92891],         // addr: 19816 HUBER RD, STARLIGHT, IN, 47106
    "Kentucky Highland Renaissance Festival": [38.37007, -85.18051], // OSM: Eminence, KY (approx.)
    "Maker's Mark Distillery": [37.64683, -85.34899],          // OSM: Maker's Mark Distillery, 3350, Burkes Spring Road, Burkes Spring, Loretto, Marion County, Kentucky, 
    "Four Roses Distillery": [37.97345, -84.89644],            // addr: 1224 BONDS MILL RD, LAWRENCEBURG, KY, 40342
    "Wild Turkey Distillery": [38.04040, -84.85411],           // OSM: Wild Turkey Distillery, US 62, Anderson County, Kentucky, United States
    "Abbey of Gethsemani": [37.66466, -85.52911],              // OSM: Abbey of Gethsemani, 3642, Monks Road, Gethsemane, Nelson County, Kentucky, 40051, United States
    "Abraham Lincoln Birthplace": [37.61179, -85.64278],       // OSM: Abraham Lincoln Birthplace National Historical Park, Larue County, Kentucky, United States
    "Shaker Village of Pleasant Hill": [37.83030, -84.75332],  // OSM: Shaker Village of Pleasant Hill, Mercer County, Kentucky, United States
    "Keeneland": [38.04750, -84.60800],                        // manual: Keeneland Race Course, Lexington
    "Madison, IN & Clifty Falls": [38.75423, -85.41971],       // OSM: Clifty Falls State Park, Madison, Jefferson County, Indiana, United States
    "Marengo Cave": [38.37552, -86.33950],                     // OSM: Marengo Cave, 400, Crystal Palace, Marengo, Crawford County, Indiana, 47140, United States
    "French Lick & West Baden Springs": [38.56731, -86.61848], // OSM: West Baden Springs, West Baden Avenue, West Baden Springs, Orange County, Indiana, 47469, United Sta
    "Holiday World & Splashin' Safari": [38.12272, -86.91058], // OSM: Holiday World & Splashin' Safari, 425, East County Road 1600 North, Santa Claus, Spencer County, Ind
    "National Corvette Museum": [37.00422, -86.37445],         // OSM: National Corvette Museum, 350, Corvette Drive, Bowling Green, Warren County, Kentucky, 42101, United

    // ===== FARMERS MARKETS =====
    "Bardstown Road Farmers Market": [38.22909, -85.70218],    // addr: 1722 BARDSTOWN RD, LOUISVILLE, KY, 40205
    "Douglass Loop Farmers Market": [38.22472, -85.69380],     // addr: 2005 DOUGLASS BLVD, LOUISVILLE, KY, 40205
    "St. Matthews Farmers Market": [38.25212, -85.64645],      // addr: 4100 SHELBYVILLE RD, LOUISVILLE, KY, 40207
    "Jeffersontown Farmers Market": [38.19341, -85.56669],     // addr: 10434 WATTERSON TRL, JEFFERSONTOWN, KY, 40299
    "Old Louisville Farmers Market": [38.23045, -85.76284],    // OSM: Central Park, 1340, Louisville, Kentucky, 40208
    "South End Community & Artisan Market": [38.15996, -85.78098], // addr: 2120 RUNDILL RD, LOUISVILLE, KY, 40214
    "East End Farmers Market": [38.28782, -85.50867],          // addr: 13060 FACTORY LN, LOUISVILLE, KY, 40245
    "Phoenix Hill/NuLu Farmers Market": [38.25140, -85.73409], // addr: 1007 E JEFFERSON ST, LOUISVILLE, KY, 40206
    "Crescent Hill Community Market": [38.25284, -85.69776],   // addr: 201 S PETERSON AVE, LOUISVILLE, KY, 40206
    "Gray Street Farmers Market": [38.24791, -85.74886],       // addr: 316 E CHESTNUT ST, LOUISVILLE, KY, 40202
    "West End Farmers Market": [38.24027, -85.78190],          // OSM: California Park, 1104, Louisville, Kentucky, 40210
    "Riverside Farmers Market": [38.09666, -85.89492],         // addr: 7410 MOORMAN RD, LOUISVILLE, KY, 40272
    "Beulah Church Farmers Market": [38.14985, -85.58729],     // addr: 6704 BARDSTOWN RD, LOUISVILLE, KY, 40291

    // ===== CHURCH PICNICS & FISH FRIES =====
    "Ascension Picnic": [38.23322, -85.61764],                 // addr: 4600 LYNNBROOK DR, LOUISVILLE, KY, 40220
    "St. Edward Picnic": [38.19481, -85.58112],                // addr: 9608 SUE HELEN DR, JEFFERSONTOWN, KY, 40299
    "St. Peter the Apostle Picnic": [38.12158, -85.86805],     // addr: 5431 JOHNSONTOWN RD, LOUISVILLE, KY, 40272
    "St. Bernard Picnic": [38.14701, -85.62281],               // addr: 7500 TANGELO DR, LOUISVILLE, KY, 40228
    "Most Blessed Sacrament Picnic": [38.19590, -85.78292],    // addr: 3509 TAYLOR BLVD, LOUISVILLE, KY, 40215
    "Our Lady of Mount Carmel Picnic": [38.14565, -85.77515],  // addr: 5505 NEW CUT RD, LOUISVILLE, KY, 40214
    "St. Lawrence Picnic": [38.17297, -85.83198],              // addr: 1925 LEWISTON DR, LOUISVILLE, KY, 40216
    "St. Paul Picnic": [38.14969, -85.83632],                  // OSM: Saint Paul Catholic Church, 6901, Dixie Highway, Louisville
    "St. Raphael Picnic": [38.21532, -85.67709],               // addr: 2141 LANCASHIRE AVE, LOUISVILLE, KY, 40205
    "St. Albert the Great Picnic": [38.27121, -85.62161],      // addr: 1395 GIRARD DR, LOUISVILLE, KY, 40222
    "Holy Family Picnic": [38.20249, -85.71063],               // addr: 3926 POPLAR LEVEL RD, LOUISVILLE, KY, 40213
    "St. Martha Picnic": [38.20184, -85.64142],                // addr: 2825 KLONDIKE LN, LOUISVILLE, KY, 40218
    "St. Gabriel Picnic": [38.16566, -85.60001],               // addr: 5505 BARDSTOWN RD, LOUISVILLE, KY, 40291
    "St. Agnes Picnic": [38.22098, -85.71024],                 // addr: 1920 NEWBURG RD, LOUISVILLE, KY, 40205
    "St. Rita Picnic": [38.12621, -85.67997],                  // addr: 8709 PRESTON HWY, LOUISVILLE, KY, 40219
    "Holy Trinity Picnic": [38.26365, -85.65352],              // addr: 501 CHERRYWOOD RD, LOUISVILLE, KY, 40207
    "St. Joe's Picnic": [38.25481, -85.69030],                 // addr: 2823 FRANKFORT AVE, LOUISVILLE, KY, 40206
    "Good Shepherd Picnic": [38.27617, -85.80516],             // addr: 3511 RUDD AVE, LOUISVILLE, KY, 40212
    "St. Agnes Fish Fry": [38.22098, -85.71024],               // same spot as St. Agnes Picnic
    "St. Albert the Great Fish Fry": [38.27121, -85.62161],    // same spot as St. Albert the Great Picnic
    "Ascension Fish Fry": [38.23322, -85.61764],               // same spot as Ascension Picnic
    "St. Athanasius Fish Fry": [38.13856, -85.65234],          // addr: 5915 OUTER LOOP, LOUISVILLE, KY, 40219
    "St. Augustine Fish Fry": [38.24776, -85.77348],           // addr: 1310 W BROADWAY, LOUISVILLE, KY, 40203
    "Holy Family Fish Fry": [38.20249, -85.71063],             // same spot as Holy Family Picnic
    "LPM's Fish Frynder": null,                                // online guide, no single location

    // ===== WEIRD LOUISVILLE =====
    "The Witches' Tree": [38.23178, -85.76427],                // OSM: node where S 6th St meets W Park Ave
    "Pope Lick Trestle": [38.19196, -85.48836],                // OSM: Norfolk Southern viaduct over Pope Lick Creek
    "Hunter S. Thompson's Boyhood Home": [38.23976, -85.71073], // addr: 2437 RANSDELL AVE, LOUISVILLE, KY, 40204
    "Gallopalooza Horses": null,                               // scattered around town
    "The World's Largest Bat": [38.25686, -85.76371],          // same spot as Louisville Slugger Museum & Factory
    "Caufield's Vampire Bat": [38.25768, -85.76679],           // addr: 1006 W MAIN ST, LOUISVILLE, KY, 40202
    "The Thinker": [38.21505, -85.76015],                      // OSM: Grawemeyer Hall, 2301 South 3rd Street
    "Daniel Boone Statue": [38.23554, -85.70365],              // OSM: Daniel Boone statue (artwork), Cherokee Park
    "Lincoln Memorial at Waterfront Park": [38.26206, -85.73967], // OSM: Lincoln Memorial, Louisville Loop
    "Cave Hill's Famous Graves": [38.24368, -85.72626],        // same spot as Cave Hill Cemetery

    // ===== GOLDEN HOUR & NIGHT SKY =====
    "Iroquois Park North Overlook": [38.16739, -85.78582],     // OSM: North Scenic Overlook, Iroquois Park
    "Big Four Bridge at Sunset": [38.26526, -85.73889],        // same spot as The Big Four Bridge
    "Big Four Station Park": [38.27087, -85.74212],            // OSM: Big Four Station, Jeffersonville, IN
    "Shawnee Park Riverbank": [38.26533, -85.82866],           // OSM: Shawnee Park, 4501
    "Louisville Astronomical Society Star Parties": [38.28007, -85.55713], // OSM: E.P. "Tom" Sawyer State Park

    // ===== SNOW DAY =====
    "Dog Hill (Cherokee Park)": [38.23939, -85.70391],          // OSM: where Alexander Rd meets Scenic Loop
    "Joe Creason Park": [38.21030, -85.70325],                 // addr: 1297 TREVILIAN WAY, LOUISVILLE, KY, 40213
    "George Rogers Clark Park": [38.21570, -85.73000],         // addr: 1024 THRUSTON AVE, LOUISVILLE, KY, 40217

    // ===== ADDED 2026-10-30 =====
    "Tha Drippin Crab": [38.25568, -85.77069],                 // 1219 W Jefferson St (listing coordinates; spot-check)


    // ===== DINING DIRECTORY =====
    // Every open restaurant gets a pin here so the map never guesses by name.
    // addr: street address from the restaurant's own site or listing, placed with the US Census geocoder.
    // OSM: matched by name and street in OpenStreetMap. Multi-location chains are pinned at one store.
    "Selena's at Willow Lake Tavern": [38.26992, -85.55249],    // OSM: Selena's at Willow Lake Tavern, 10609, La Grange Road, Lakeland, Louisville
    "koko + rae": [38.23184, -85.70862],                        // OSM: koko+rAe, 1511, Bardstown Road, Highlands, Louisville
    "Lee's Korean Restaurant": [38.20276, -85.68302],           // addr: 1941 Bishop Ln, Louisville, KY 40218
    "Kingsley Meats": [38.22324, -85.66929],                    // OSM: Kingsley Meats & Catering, 2701, Taylorsville Road, Highlands Douglass Neighborh
    "Le Relais": [38.22352, -85.66623],                         // OSM: Bistro Le Relais, 2817, Taylorsville Road, Highlands Douglass Neighborhood, Stra
    "Shady Lane Cafe": [38.27783, -85.63662],                   // OSM: Shady Lane Cafe, Rudy Lane, Windy Hills
    "Mesh": [38.26413, -85.67141],                              // OSM: Mesh, 3608, Brownsboro Road
    "Jasmin Bakery European Bread": [38.19758, -85.65701],      // addr: 2205 Steier Ln, Louisville, KY 40218
    "Las Gorditas": [38.17951, -85.62394],                      // addr: 4756 Bardstown Rd, Louisville, KY 40218
    "Aljazzar Meats & Grill": [38.18839, -85.64000],            // addr: 4213 Bardstown Rd, Louisville, KY 40218
    "Eden & Kissi": [38.16293, -85.66004],                      // addr: 6006 Shepherdsville Rd, Louisville, KY 40228
    "Momo House": [38.19417, -85.65109],                        // addr: 3952 Bardstown Rd, Louisville, KY 40218
    "Bellissimo": [38.19768, -85.65683],                        // addr: 2217 Steier Ln, Louisville, KY 40218
    "Pizza Lupo": [38.25947, -85.72223],                        // OSM: Pizza Lupo, 1540, Frankfort Avenue, Clifton, Louisville
    "Decade": [38.25579, -85.73078],                            // OSM: Decade, 1076, East Washington Street, Louisville
    "Yachtsea": [38.25427, -85.73366],                          // addr: 111 N Wenzel St, Louisville, KY 40206
    "Caffe Classico": [38.25352, -85.70625],                    // OSM: Caffe Classico, 2144, Frankfort Avenue, Clifton
    "SmashD": [38.25418, -85.70829],                            // addr: 2113 Frankfort Ave, Louisville, KY 40206
    "The Irish Rover": [38.25371, -85.70247],                   // OSM: The Irish Rover, 2319, Frankfort Avenue
    "Ciao Ristorante": [38.24724, -85.72731],                   // OSM: Ciao Ristorante, 1201, Payne Street, Clifton
    "The Manhattan Project": [38.25443, -85.70817],             // OSM: TMP The Manhattan Project, Vernon Avenue, Clifton
    "Morning Fork": [38.25735, -85.71853],                      // addr: 1722 Frankfort Ave, Louisville, KY 40206
    "Time 4 Thai": [38.25347, -85.70571],                       // OSM: Time 4 Thai, Frankfort Avenue, Clifton
    "CM Chicken of Louisville": [38.25361, -85.70522],          // OSM: CM Chicken, 2221, Frankfort Avenue, Clifton
    "Volare Italian Ristorante": [38.25331, -85.70311],         // addr: 2300 Frankfort Ave, Louisville, KY 40206
    "Bourbons Bistro": [38.25350, -85.70403],                   // OSM: Bourbons Bistro, 2255, Frankfort Avenue, Clifton
    "Crave Cafe": [38.25334, -85.70430],                        // addr: 2250 Frankfort Ave, Louisville, KY 40206
    "Chicken King": [38.24522, -85.74183],                      // OSM: Chicken King, 639, East Broadway, Louisville
    "Safier Mediterranean Deli": [38.24760, -85.75798],         // OSM: Safier Mediterranean Deli, 641, South 4th Street, Louisville
    "Abyssinia": [38.24953, -85.75965],                         // OSM: Abyssinia, 554, South 5th Street, Louisville
    "Old Spaghetti Factory": [38.25531, -85.75487],             // OSM: The Old Spaghetti Factory, 235, West Market Street, Louisville
    "Doc Crow's": [38.25635, -85.75276],                        // OSM: Doc Crow's, West Main Street, Louisville
    "Troll Pub Under the Bridge": [38.25689, -85.75289],        // OSM: Troll Pub Under the Bridge, 150, West Washington Street, Louisville
    "Porch Kitchen & Bar": [38.25329, -85.75495],               // OSM: Porch Kitchen & Bar, 280, West Jefferson Street, Louisville
    "Brown Hotel Lobby Bar & Grill": [38.24606, -85.75731],     // addr: 335 W Broadway, Louisville, KY 40202
    "Vincenzo's": [38.25562, -85.75869],                        // OSM: Vincenzo's Italian Restaurant, 150, South 5th Street, Louisville
    "Proof on Main": [38.25699, -85.76182],                     // OSM: Proof on Main, South 7th Street, Louisville
    "Jeff Ruby's Steakhouse": [38.25679, -85.75561],            // OSM: Jeff Ruby's Steakhouse - Louisville, 325, West Main Street, Louisville
    "Brendon's Catch 23": [38.25071, -85.75735],                // OSM: Brendon's Catch 23, 505, South 4th Street, Louisville
    "Repeal Oak-Fired Steakhouse": [38.25630, -85.75190],       // OSM: Repeal Oak-Fired Steakhouse, 101, West Main Street, Louisville
    "Swizzle Dinner & Drinks": [38.25747, -85.75637],           // addr: 140 N 4th St, Louisville, KY 40202
    "Wild Swann": [38.25704, -85.75990],                        // addr: 601 W Main St, Louisville, KY 40202
    "Shreeji Indian Vegetarian Street Food": [38.21765, -85.58657], // addr: 1987 S Hurstbourne Pkwy, Louisville, KY 40220
    "Take Thai": [38.28891, -85.51142],                         // addr: 12908 Factory Ln, Louisville, KY 40245
    "Born 2 Bagel": [38.24168, -85.54618],                      // addr: 231 Blankenbaker Pkwy, Louisville, KY 40243
    "Tandoori Fusion": [38.30931, -85.56614],                   // addr: 4600 Chamberlain Ln, Louisville, KY 40241
    "Cask Southern Kitchen": [38.22582, -85.57399],             // addr: 9980 Linn Station Rd, Louisville, KY 40223
    "Brasserie Provence": [38.24935, -85.57828],                // addr: 150 N Hurstbourne Pkwy, Louisville, KY 40222
    "Bahn Thai": [38.12989, -85.57689],                         // addr: 8125 Bardstown Rd, Louisville, KY 40291
    "Blue Dog Bakery": [38.25462, -85.68760],                   // addr: 2868 Frankfort Ave, Louisville, KY 40206
    "Frankfort Avenue Beer Depot": [38.25428, -85.67549],       // addr: 3204 Frankfort Ave, Louisville, KY 40206
    "Osaka Japanese Restaurant": [38.25457, -85.70955],         // addr: 2039 Frankfort Ave, Louisville, KY 40206
    "Con Huevos": [38.25364, -85.70149],                        // OSM: Con Huevos, 2339, Frankfort Avenue
    "Porcini": [38.25459, -85.69233],                           // OSM: Porcini, 2734, Frankfort Avenue
    "Nord's Bakery": [38.21678, -85.74544],                     // OSM: Nord's Bakery, 2118, South Preston Street, Germantown, Louisville
    "Hauck's Corner": [38.22764, -85.73642],                    // OSM: Hauck's Corner, 1000, Goss Avenue, Germantown, Louisville
    "Jays Burgers": [38.23474, -85.72997],                      // addr: 1241 E Oak St, Louisville, KY 40204
    "Come Back Inn": [38.23913, -85.73657],                     // addr: 909 Swan St, Louisville, KY 40204
    "Hammerheads": [38.23855, -85.73655],                       // OSM: Hammerheads, East Caldwell Street, Louisville
    "TANA": [38.23295, -85.73530],                              // addr: 983 Goss Ave, Louisville, KY 40217 (approx)
    "The Post": [38.22768, -85.73539],                          // OSM: The Post, 1045, Goss Avenue, Germantown, Louisville
    "Monnik Beer Co.": [38.22256, -85.73938],                   // OSM: Monnik Beer Company, 1036, East Burnett Avenue, Germantown, Louisville
    "Sarino": [38.22694, -85.73553],                            // OSM: Sarino, 1030, Goss Avenue, Germantown, Louisville
    "North of Bourbon": [38.22945, -85.73885],                  // addr: 935 Goss Ave, Louisville, KY 40217
    "Morris' Deli": [38.22315, -85.68351],                      // OSM: Morris' Liquors and Deli, Taylorsville Road, Highlands Douglass Neighborhood, St
    "Wiltshire Bakery": [38.24026, -85.73103],                  // OSM: Wiltshire Pantry Bakery and Cafe, 901, Barret Avenue, Louisville
    "Yummy Pollo": [38.20002, -85.68610],                       // addr: 4222 Bishop Ln, Louisville, KY 40218
    "Banh Mi & Pho Lounge": [38.23672, -85.71778],              // addr: 1237 Bardstown Rd, Louisville, KY 40204
    "Kebab House": [38.24089, -85.72471],                       // addr: 969 Baxter Ave, Louisville, KY 40204
    "Syrian Grill": [38.20694, -85.66764],                      // addr: 3325 Bardstown Rd, Louisville, KY 40218
    "La Suerte": [38.22502, -85.69502],                         // addr: 2116 Bardstown Rd, Louisville, KY 40205
    "M. Peppers": [38.23501, -85.71492],                        // addr: 1306 Bardstown Rd, Louisville, KY 40204
    "80/20 at Kaelin's": [38.22292, -85.71059],                 // addr: 1801 Newburg Rd, Louisville, KY 40205
    "Impellizzeri's Pizza": [38.23360, -85.71211],              // addr: 1381 Bardstown Rd, Louisville, KY 40204
    "Uptown Cafe": [38.23017, -85.70398],                       // OSM: Uptown Cafe, 1624, Bardstown Road, Bonnycastle Neighborhood, Highlands, Louisvil
    "Ditto's": [38.23791, -85.72055],                           // OSM: Ditto's Grill, 1114, Bardstown Road, Louisville
    "Stevens & Stevens Deli": [38.23807, -85.72048],            // addr: 1114 Bardstown Rd, Louisville, KY 40204
    "Ramsi's Cafe on the World": [38.23573, -85.71554],         // OSM: Ramsi's Cafe On the World, 1293, Bardstown Road, Highlands, Louisville
    "Kashmir Indian Restaurant": [38.23590, -85.71629],         // addr: 1277 Bardstown Rd, Louisville, KY 40204
    "Sapporo Japanese Grill": [38.22985, -85.70335],            // addr: 1706 Bardstown Rd, Louisville, KY 40205
    "Queen of Sheba": [38.22257, -85.66772],                    // OSM: Queen of Sheba, 2804, Taylorsville Road, Highlands Douglass Neighborhood, Strath
    "Cafe Lou Lou": [38.22393, -85.69373],                      // addr: 2216 Dundee Rd, Louisville, KY 40205
    "Dragon King's Daughter": [38.23146, -85.70700],            // OSM: Dragon King's Daughter, 1543, Bardstown Road, Bonnycastle Neighborhood, Highland
    "Heart & Soy / Roots": [38.23667, -85.71794],               // addr: 1216 Bardstown Rd, Louisville, KY 40204
    "Bunz Burgerz": [38.24322, -85.73498],                      // addr: 712 Brent St, Louisville, KY 40204
    "Gralehaus": [38.23914, -85.72314],                         // OSM: Gralehaus, 1001, Baxter Avenue, Louisville
    "The Eagle": [38.23476, -85.71473],                         // OSM: The Eagle, 1314, Bardstown Road, Highlands, Louisville
    "Oskar's Slider Bar": [38.20575, -85.71280],                // OSM: Oskar's Slider Bar, 3799, Poplar Level Road, Germantown, Louisville
    "Noche Mexican BBQ": [38.22740, -85.69989],                 // OSM: Noche Mexican BBQ, 1838, Bardstown Road, Bonnycastle Neighborhood, Highlands, Lo
    "Palermo's": [38.24128, -85.72520],                         // addr: 938 Baxter Ave, Louisville, KY 40204
    "The Black Italian": [38.24040, -85.72415],                 // addr: 2009 Highland Ave, Louisville, KY 40204
    "Wheated Pizza": [38.23129, -85.70640],                     // addr: 1553 Bardstown Rd, Louisville, KY 40205
    "Seviche A Latin Restaurant": [38.23133, -85.70710],        // addr: 1538 Bardstown Rd, Louisville, KY 40205
    "The Fat Lamb": [38.23900, -85.72088],                      // OSM: The Fat Lamb, 2011, Grinstead Drive, Louisville
    "ROC": [38.23498, -85.71424],                               // OSM: ROC, 1327, Bardstown Road, Highlands, Louisville
    "Yi Sushi Omakase": [38.23473, -85.71415],                  // addr: 1331 Bardstown Rd, Louisville, KY 40204
    "Bristol Bar & Grille": [38.25081, -85.57896],              // addr: 300 N Hurstbourne Pkwy, Louisville, KY 40222
    "Wick's Pizza Parlor": [38.24078, -85.72463],               // addr: 975 Baxter Ave, Louisville, KY 40204
    "Havana Rumba": [38.22430, -85.69339],                      // addr: 2210 Bardstown Rd, Louisville, KY 40205
    "Highland Morning": [38.23284, -85.71117],                  // OSM: Highland Morning, 1416, Bardstown Road, Highlands, Louisville
    "Soupys": [38.21888, -85.62539],                            // addr: 3027 Hunsinger Ln, Louisville, KY 40220
    "Grassa Gramma": [38.28321, -85.63195],                     // OSM: Grassa Gramma, Holiday Manor Center, Northfield
    "The Charcoal Restaurant": [38.28601, -85.57032],           // OSM: The Charcoal Restaurant, 2805, North Hurstbourne Parkway, The Meadow, Louisville
    "Yen Ching Chinese": [38.22008, -85.58205],                 // addr: 1850 S Hurstbourne Pkwy, Louisville, KY 40220
    "Shalimar Indian Restaurant": [38.22021, -85.58180],        // addr: 1820 S Hurstbourne Pkwy, Louisville, KY 40220
    "Payne Street Bakehouse": [38.25185, -85.71877],            // OSM: Payne Street Bakehouse, 225, South Spring Street, Clifton
    "Spring Street Bar and Grill": [38.25614, -85.72316],       // addr: 300 N Spring St, Louisville, KY 40206
    "Buds Tavern": [38.19835, -85.58871],                       // addr: 9119 Galene Dr, Louisville, KY 40299
    "Passtime Fish House": [38.20431, -85.55706],               // OSM: Passtime Fish House, 10801, Locust Road, Jeffersontown
    "Mussel & Burger Bar": [38.21226, -85.58746],               // addr: 9200 Taylorsville Rd, Louisville, KY 40299
    "Sichuan House": [38.14627, -85.69097],                     // addr: 7309 Preston Hwy, Louisville, KY 40219
    "Al Watan": [38.20962, -85.63919],                          // addr: 3711 Klondike Ln, Louisville, KY 40218
    "Game": [38.24580, -85.70471],                              // OSM: Game, 2295, Lexington Avenue
    "Le Moo": [38.24517, -85.70331],                            // OSM: Le Moo, 2300, Lexington Road
    "The Goose Eatery & Hangout": [38.26344, -85.60835],        // addr: 812 Lyndon Ln, Louisville, KY 40222
    "Danny Mac's Pizza": [38.26350, -85.71314],                 // addr: 1860 Mellwood Ave, Louisville, KY 40206
    "VinBun": [38.24598, -85.52576],                            // addr: 12422 Shelbyville Rd, Louisville, KY 40243
    "Clay Oven": [38.24566, -85.52210],                         // OSM: Clay Oven Indian Restaurant, 12567, Shelbyville Road, Middletown
    "Skyline": [38.24226, -85.57853],                           // addr: 340 Whittington Pkwy, Louisville, KY 40222
    "Lee's Chicken": null,                                      // chain with several stores; no single pin
    "Homemade Ice Cream and Pie Kitchen": [38.23961, -85.72267], // OSM: Homemade Ice Cream and Pie Kitchen, 1041, Bardstown Road, Louisville
    "Carali's Rotisserie Chicken": [38.24454, -85.52258],       // addr: 12531 Shelbyville Rd, Louisville, KY 40243
    "I love Tacos": [38.25265, -85.75393],                      // addr: 400 S 2nd St, Louisville, KY 40202
    "Mark's Feed Store": [38.23149, -85.70854],                 // OSM: Mark's Feed Store, 1514, Bardstown Road, Bonnycastle Neighborhood, Highlands, Lo
    "Shiraz Grill": [38.23124, -85.70570],                      // OSM: Shiraz Mediterranead Grill, 1565, Bardstown Road, Bonnycastle Neighborhood, High
    "Martin's Bar-B-Que Joint": [38.29488, -85.55264],          // addr: 3408 Indian Lake Dr, Louisville, KY 40241
    "Malone's": [38.30812, -85.57595],                          // addr: 4370 Summit Plaza Dr, Louisville, KY 40241
    "Mayan Cafe": [38.25330, -85.73741],                        // OSM: Mayan Cafe, East Market Street, Louisville
    "Grind Burger Kitchen": [38.25347, -85.73659],              // OSM: Grind Burger Kitchen, 829, East Market Street, Louisville
    "Feast BBQ": [38.25310, -85.73545],                         // OSM: Feast BBQ, 909, East Market Street, Louisville
    "Royals Hot Chicken": [38.25293, -85.73862],                // OSM: Royals Hot Chicken, 736, East Market Street, Louisville
    "Emmy Squared": [38.25318, -85.73749],                      // addr: 825 E Market St, Louisville, KY 40206
    "Biscuit Belly": [38.25429, -85.73570],                     // addr: 900 E Main St, Louisville, KY 40206
    "Lou Lou on Market": [38.25309, -85.73774],                 // addr: 812 E Market St, Louisville, KY 40206
    "Mashup Food Hall": [38.25166, -85.73864],                  // OSM: Mashup Food Hall, 750, East Jefferson Street, Louisville
    "Pasta Garage": [38.25361, -85.74244],                      // addr: 552 E Market St, Louisville, KY 40202
    "MeeshMeesh": [38.25348, -85.74131],                        // addr: 636 E Market St, Louisville, KY 40202
    "Agave & Rye": [38.24843, -85.73074],                       // addr: 426 Baxter Ave, Louisville, KY 40204
    "Bar Genevieve": [38.25298, -85.73910],                     // OSM: Bar Genevieve, 730, East Market Street, Louisville
    "Cold Smoke Bagels": [38.25185, -85.73928],                 // addr: 750 E Jefferson St, Louisville, KY 40202
    "El Pastorcito": [38.21915, -85.58380],                     // addr: 2060 S Hurstbourne Pkwy, Louisville, KY 40220
    "Old Louisville Tavern": [38.22509, -85.76214],             // addr: 1532 S 4th St, Louisville, KY 40208
    "Burger Boy": [38.22654, -85.75514],                        // addr: 1450 S Brook St, Louisville, KY 40208
    "Sam's Gyros": [38.20384, -85.76203],                       // OSM: Sam's Gyros, 3123, South 2nd Street, Wilder Park, Louisville
    "610 Magnolia": [38.22937, -85.76540],                      // OSM: 610 Magnolia, West Magnolia Avenue, Louisville
    "Buck's Restaurant": [38.23323, -85.76209],                 // OSM: Buck's, 425, West Ormsby Avenue, Louisville
    "Martini Italian Bistro": [38.30796, -85.57752],            // OSM: Martini Italian Bistro, 4021, Summit Plaza Drive, Paddock Shops, Louisville
    "The Cafe": [38.24305, -85.73467],                          // addr: 731 Brent St, Louisville, KY 40204
    "Maya Bagel Express": [38.21343, -85.72240],                // addr: 3029 Poplar Level Rd, Louisville, KY 40213
    "Kum's Cafe & Arirang": [38.18530, -85.70038],              // addr: 4544 Poplar Level Rd, Louisville, KY 40213
    "Open Caribbean Kitchen": [38.17582, -85.68799],            // addr: 4735 Poplar Level Rd, Louisville, KY 40213
    "Louie's Hot Chicken": [38.19885, -85.70804],               // addr: 4222 Poplar Level Rd, Louisville, KY 40213
    "Veronica's Mexican": [38.16443, -85.67973],                // addr: 5044 Poplar Level Rd, Louisville, KY 40219
    "La Tropicana": [38.17317, -85.71109],                      // addr: 5215 Preston Hwy, Louisville, KY 40213
    "La Rosita": [38.17476, -85.71277],                         // addr: 5059 Preston Hwy, Louisville, KY 40213
    "Panchitos": [38.13446, -85.68462],                         // addr: 8118 Preston Hwy, Louisville, KY 40219
    "Tacolandia": [38.17039, -85.70900],                        // addr: 5400 Preston Hwy, Louisville, KY 40213
    "Mirage Mediterranean": [38.19274, -85.72847],              // addr: 4100 Preston Hwy, Louisville, KY 40213
    "Koreana Restaurant III": [38.17523, -85.71326],            // addr: 5009 Preston Hwy, Louisville, KY 40213
    "Captain's Quarters Riverside Grille": [38.32845, -85.64422], // addr: 5700 Captains Quarters Rd, Louisville, KY 40059
    "River House Restaurant and Raw Bar": [38.27847, -85.69778], // addr: 3015 River Rd, Louisville, KY 40207
    "Franny's Seafood": [38.22783, -85.73649],                  // addr: 998 Goss Ave, Louisville, KY 40217
    "Shirley Mae's Cafe": [38.24149, -85.74219],                // addr: 802 S Clay St, Louisville, KY 40203
    "Toastys Tavern": [38.23133, -85.74190],                    // addr: 1258 S Shelby St, Louisville, KY 40203
    "Foko": [38.23617, -85.73938],                              // addr: 1001 Logan St, Louisville, KY 40204
    "Perso": [38.23363, -85.74158],                             // OSM: Perso, 741, East Oak Street, Germantown, Louisville
    "Daddy Vic's Soul Food": [38.18237, -85.81509],             // addr: 4404 Dixie Hwy, Louisville, KY 40216
    "Christi's Cafe": [38.07005, -85.88496],                    // addr: 12810 Dixie Hwy, Louisville, KY 40272
    "Rubbies": [38.15725, -85.76458],                           // addr: 6905 Southside Dr, Louisville, KY 40214
    "Vietnam Kitchen": [38.17110, -85.77057],                   // addr: 5339 Mitscher Ave, Louisville, KY 40214
    "A Chau Restaurant": [38.17298, -85.76766],                 // addr: 5103 S 3rd St, Louisville, KY 40214
    "DaLat's Cafe": [38.15712, -85.76459],                      // addr: 6915 Southside Dr, Louisville, KY 40214
    "La Chiquita Bakery": null,                                 // two different addresses listed online; no pin until confirmed
    "La Torta Loca": [38.17319, -85.71111],                     // addr: 5213 Preston Hwy, Louisville, KY 40213
    "Kathmandu Kitchen": [38.19664, -85.65546],                 // addr: 3825 Bardstown Rd, Louisville, KY 40218
    "Sam's Chicago Grill": [38.19514, -85.84278],               // addr: 4501 Cane Run Rd, Louisville, KY 40216
    "Weekend Burger": [38.14932, -85.76178],                    // addr: 5600 National Turnpike, Louisville, KY 40214
    "Caribbean Cafe": [38.18188, -85.76739],                    // OSM: Caribbean Cafe, 317, West Woodlawn Avenue, Beechmont, Louisville
    "Tumbleweed": [38.11516, -85.86012],                        // OSM: Tumbleweed, 9701, Dixie Highway, Johnsontown, Louisville
    "Tuscany Italian": [38.12665, -85.78258],                   // addr: 165 Outer Loop, Louisville, KY 40214
    "El Molcajete": [38.20656, -85.76561],                      // OSM: El Molcajete, 2932, South 4th Street, Louisville
    "Anko Sushi": [38.18157, -85.76676],                        // addr: 304 W Woodlawn Ave, Louisville, KY 40214
    "Jamaican Jerk Center": [38.19922, -85.65961],              // addr: 2220 Hikes Ln, Louisville, KY 40218
    "Parkway Diner": [38.21192, -85.74767],                     // addr: 570 Eastern Pkwy, Louisville, KY 40217
    "Plehns Bakery": [38.25262, -85.65419],                     // addr: 3940 Shelbyville Rd, Louisville, KY 40207
    "W.W. Cousins": [38.23486, -85.63990],                      // OSM: W.W.Cousins, 900, Dupont Road, Springlee, St. Matthews
    "Maira": [38.23351, -85.63521],                             // addr: 4000 Dutchmans Ln, Louisville, KY 40207
    "Ricky B's Club Cafe": [38.26010, -85.68806],               // addr: 2901 Brownsboro Rd, Louisville, KY 40206
    "Shawarma Shack": [38.25076, -85.62994],                    // addr: 4600 Shelbyville Rd, Louisville, KY 40207
    "Bruegger's Bagels": [38.25217, -85.65473],                 // addr: 119 Breckenridge Ln, Louisville, KY 40207
    "Wild Eggs": [38.23400, -85.63453],                         // OSM: Wild Eggs, 3985, Dutchmans Lane, Springlee, St. Matthews
    "Nam Nam Cafe": [38.25186, -85.65760],                      // OSM: Nam Nam Cafe, 318, Wallace Avenue, Breckenridge Villa, Broad Fields
    "Coals Artisan Pizza": [38.25320, -85.65979],               // addr: 3730 Frankfort Ave, Louisville, KY 40207
    "Momma's Mustard Pickles & BBQ": [38.25286, -85.66226],     // OSM: Momma's Mustard, Pickles & BBQ, 102, Bauer Avenue, Cherrywood Village
    "Joella's Hot Chicken": [38.25378, -85.66990],              // OSM: Joella's Hot Chicken, 3400, Frankfort Avenue
    "Silvio's Italian Restaurant": [38.25221, -85.65143],       // addr: 104 Fairfax Ave, Louisville, KY 40207
    "Mojito in Havana": [38.25287, -85.65435],                  // addr: 3939 Shelbyville Rd, Louisville, KY 40207
    "Taco Choza": [38.25350, -85.65460],                        // OSM: Taco Choza, 3922, Westport Road, Cherrywood Village
    "District 6": [38.25264, -85.65445],                        // addr: 3930 Shelbyville Rd, Louisville, KY 40207
    "Bourbon and Burgers": [38.25357, -85.65237],               // addr: 117 St Matthews Ave, Louisville, KY 40207
    "Indi's Chicken": [38.17452, -85.76739],                    // addr: 5009 S 3rd St, Louisville, KY 40214
    "Lucretia's Kitchen": [38.23559, -85.76456],                // OSM: Lucretia's Kitchen, 617, West Oak Street, Louisville
    "La Rosita Sol": [38.28060, -85.59162],                     // addr: 8730 Westport Rd, Louisville, KY 40242
    "Jade Palace": [38.26728, -85.61243],                       // OSM: Jade Palace, Herr Lane, St. Matthews
    "Osteria Italian Seafood": [38.26848, -85.61258],           // OSM: Osteria Italian Seafood, 1215, Herr Lane, Graymoor-Devondale
    "Comfy Cow": [38.26824, -85.61379],                         // addr: 1301 Herr Ln, Louisville, KY 40222
    "El Rey Market": [38.13933, -85.75428],                     // OSM: El Rey Market, 7600, National Turnpike, Louisville
    "Cipollini": [38.23062, -85.70462],                         // addr: 1606 Bardstown Rd, Louisville, KY 40205
    "Mill Iron 4": [38.25699, -85.71744],                       // addr: 1758 Frankfort Ave, Louisville, KY 40206
    "OMA": [38.23465, -85.73978],                               // addr: 1116 Logan St, Louisville, KY 40204
    "Sweet Colada": [38.23473, -85.73962],                      // addr: 1113 Logan St, Louisville, KY 40204
    "Jaymar Japanese Grill": [38.22661, -85.73662],             // addr: 1039 Ash St, Louisville, KY 40217
    "Murray's Creole Pub": [38.23098, -85.70559],               // addr: 1576 Bardstown Rd, Louisville, KY 40205
    "Prado 264": [38.23165, -85.70850],                         // addr: 1514 Bardstown Rd, Louisville, KY 40205
    "Mimi's Ethiopian": [38.23136, -85.70723],                  // addr: 1534 Bardstown Rd, Louisville, KY 40205
    "Hurry for Curry": [38.23093, -85.70541],                   // addr: 1582 Bardstown Rd, Louisville, KY 40205
    "Classico Pizzeria": [38.25538, -85.74579],                 // addr: 400 E Main St, Louisville, KY 40202
    "Secret Recipe": [38.25525, -85.75745],                     // addr: 438 W Market St, Louisville, KY 40202
    "La Guanaquita 2": [38.24492, -85.74350],                   // addr: 600 E Broadway, Louisville, KY 40202
    "Sweet Peaches": [38.25364, -85.78075],                     // addr: 1800 W Muhammad Ali Blvd, Louisville, KY 40203
    "Gigi's Kitchen": [38.25884, -85.78896],                    // addr: 2300 W Market St, Louisville, KY 40212
    "Acai-Ville Cafe": [38.25604, -85.80128],                   // addr: 3029 W Muhammad Ali Blvd, Louisville, KY 40212
    "Imanka": [38.24552, -85.76515],                            // addr: 737 S 8th St, Louisville, KY 40203
    "Unice's Kitchen": [38.19147, -85.66060],                   // addr: 3800 Shepherdsville Rd, Louisville, KY 40218
    "Turmeric Indian Bistro": [38.17974, -85.62436],            // addr: 4742 Bardstown Rd, Louisville, KY 40218
    "TOGO India": [38.19171, -85.64613],                        // addr: 4109 Bardstown Rd, Louisville, KY 40218
    "Zila Indian Kitchen": [38.25232, -85.65926],               // addr: 3733 Lexington Rd, Louisville, KY 40207
    "Peru Peruvian": [38.24657, -85.52693],                     // addr: 12338 Shelbyville Rd, Louisville, KY 40243
    "Trujillo": [38.12857, -85.68092],                          // addr: 4413 St Rita Dr, Louisville, KY 40219
    "Beechmont Bakeshop": [38.17950, -85.78375],                // addr: 1314 Bluegrass Ave, Louisville, KY 40215
    "Annie's Pizza": [38.27071, -85.78914],                     // addr: 2520 Portland Ave, Louisville, KY 40212
    "Aladdin's": [38.28355, -85.82065],                         // addr: 37 Bank St, New Albany, IN 47150
    "Red Yeti": [38.27182, -85.74016],                          // OSM: Red Yeti, 256, Spring Street, Jeffersonville, Clark County, Indiana, 47130
    "The Exchange Pub + Kitchen": [38.28349, -85.82382],        // OSM: The Exchange Pub + Kitchen, 118, West Main Street, New Albany Downtown Historic 
};
