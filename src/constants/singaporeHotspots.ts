import { HotspotBase, SurgeEvent } from '../types/crowd';

// Helper to create smooth 24-hour curves (00:00 .. 23:00)
const CBD_WEEKDAY = [
  18, 12, 10, 10, 14, 24, 48, 76, 86, 74, 52, 56, 68, 62, 50, 52, 66, 88, 92, 82, 62, 46, 36, 26,
];
const CBD_WEEKEND = [
  24, 18, 12, 10, 10, 12, 18, 24, 30, 38, 46, 54, 62, 64, 60, 58, 62, 70, 74, 72, 64, 54, 42, 32,
];

const AIRPORT_WEEKDAY = [
  78, 72, 58, 44, 42, 56, 74, 82, 80, 70, 62, 58, 60, 66, 74, 78, 80, 76, 72, 74, 82, 88, 90, 86,
];
const AIRPORT_WEEKEND = [
  82, 76, 60, 46, 44, 60, 78, 84, 82, 74, 68, 66, 68, 74, 80, 82, 84, 82, 78, 80, 86, 92, 92, 88,
];

const MALL_WEEKDAY = [
  14, 10, 8, 8, 8, 12, 20, 34, 42, 48, 56, 64, 72, 68, 64, 66, 72, 78, 82, 80, 74, 66, 44, 24,
];
const MALL_WEEKEND = [
  20, 14, 10, 8, 8, 12, 18, 28, 40, 54, 68, 78, 84, 86, 86, 86, 88, 90, 88, 86, 82, 74, 52, 30,
];

const NIGHTLIFE_WEEKDAY = [
  64, 52, 38, 24, 14, 10, 12, 18, 22, 24, 28, 36, 44, 40, 36, 38, 46, 60, 70, 76, 80, 82, 84, 78,
];
const NIGHTLIFE_WEEKEND = [
  88, 84, 74, 52, 26, 14, 12, 16, 20, 24, 30, 40, 50, 48, 46, 50, 58, 72, 82, 88, 92, 94, 96, 94,
];

const TOURIST_WEEKDAY = [
  32, 20, 14, 10, 10, 14, 22, 32, 44, 58, 68, 74, 76, 74, 72, 74, 78, 82, 84, 86, 84, 78, 62, 46,
];
const TOURIST_WEEKEND = [
  42, 28, 18, 12, 10, 14, 22, 34, 48, 64, 76, 84, 86, 86, 84, 86, 88, 90, 92, 92, 90, 86, 72, 54,
];

const HUB_WEEKDAY = [
  16, 10, 8, 8, 12, 26, 58, 78, 76, 56, 48, 52, 58, 54, 50, 54, 64, 78, 82, 76, 64, 50, 36, 24,
];
const HUB_WEEKEND = [
  22, 14, 10, 8, 10, 16, 28, 42, 54, 64, 72, 76, 78, 76, 74, 76, 78, 80, 78, 74, 68, 58, 44, 30,
];

const CHECKPOINT_WEEKDAY = [
  30, 22, 18, 22, 38, 64, 82, 86, 78, 60, 50, 48, 50, 52, 54, 62, 74, 84, 86, 80, 70, 58, 46, 38,
];
const CHECKPOINT_WEEKEND = [
  44, 34, 26, 24, 36, 56, 74, 84, 88, 84, 78, 74, 70, 68, 70, 76, 82, 86, 88, 86, 80, 72, 62, 52,
];

const SUPPER_WEEKDAY = [
  74, 66, 54, 38, 24, 16, 18, 24, 30, 36, 42, 52, 60, 56, 48, 48, 54, 64, 74, 80, 84, 86, 86, 82,
];
const SUPPER_WEEKEND = [
  86, 82, 74, 56, 36, 22, 18, 24, 34, 44, 52, 62, 68, 66, 60, 60, 66, 74, 82, 88, 92, 94, 94, 90,
];

const HOSPITAL_WEEKDAY = [
  24, 18, 14, 14, 18, 30, 54, 76, 84, 82, 76, 74, 72, 70, 74, 76, 80, 82, 74, 64, 54, 44, 34, 28,
];
const HOSPITAL_WEEKEND = [
  24, 18, 14, 14, 16, 24, 36, 50, 60, 66, 70, 74, 76, 74, 72, 72, 74, 76, 72, 66, 56, 44, 34, 28,
];

const ZOO_WEEKDAY = [
  16, 10, 8, 8, 8, 10, 14, 24, 42, 58, 68, 72, 74, 76, 78, 80, 82, 78, 66, 64, 74, 82, 76, 48,
];
const ZOO_WEEKEND = [
  22, 12, 8, 8, 8, 10, 14, 26, 48, 66, 78, 82, 84, 86, 88, 90, 90, 84, 72, 70, 80, 88, 82, 54,
];

export const SINGAPORE_CENTER = {
  latitude: 1.335,
  longitude: 103.845,
};

export const SINGAPORE_HOTSPOTS: HotspotBase[] = [
  {
    id: 'mbs',
    name: 'Marina Bay Sands',
    shortName: 'MBS',
    district: 'Marina Bay',
    neaArea: 'Downtown Core',
    category: 'tourist',
    latitude: 1.2834,
    longitude: 103.8607,
    pickupTip: 'Tower 3 / Casino Driveway or Bayfront Ave',
    mrtCodes: ['CE1', 'DT16'],
    avgFareSgd: [18, 34],
    weekdayCurve: TOURIST_WEEKDAY,
    weekendCurve: TOURIST_WEEKEND,
  },
  {
    id: 'changi-t1',
    name: 'Changi Airport Terminal 1',
    shortName: 'Changi T1',
    district: 'Changi',
    neaArea: 'Changi',
    category: 'airport',
    latitude: 1.3644,
    longitude: 103.9915,
    pickupTip: 'Arrival Pick-up Doors 1–4 (check flight wave)',
    mrtCodes: ['CG2'],
    avgFareSgd: [26, 44],
    weekdayCurve: AIRPORT_WEEKDAY,
    weekendCurve: AIRPORT_WEEKEND,
  },
  {
    id: 'changi-t3',
    name: 'Changi Airport Terminal 3',
    shortName: 'Changi T3',
    district: 'Changi',
    neaArea: 'Changi',
    category: 'airport',
    latitude: 1.3555,
    longitude: 103.9869,
    pickupTip: 'B1 Arrival Pick-up Bay (SQ long-haul hub)',
    mrtCodes: ['CG2'],
    avgFareSgd: [26, 45],
    weekdayCurve: AIRPORT_WEEKDAY,
    weekendCurve: AIRPORT_WEEKEND,
  },
  {
    id: 'jewel-t2',
    name: 'Jewel Changi & Terminal 2',
    shortName: 'Jewel / T2',
    district: 'Changi',
    neaArea: 'Changi',
    category: 'airport',
    latitude: 1.3602,
    longitude: 103.9898,
    pickupTip: 'Jewel B2 Pick-up Bay or T2 Arrival North',
    mrtCodes: ['CG2'],
    avgFareSgd: [24, 42],
    weekdayCurve: AIRPORT_WEEKDAY,
    weekendCurve: AIRPORT_WEEKEND,
  },
  {
    id: 'orchard-ion',
    name: 'Orchard Road (ION / Ngee Ann)',
    shortName: 'Orchard ION',
    district: 'Orchard',
    neaArea: 'Orchard',
    category: 'mall',
    latitude: 1.304,
    longitude: 103.8318,
    pickupTip: 'ION Paterson Rd Driveway / Takashimaya',
    mrtCodes: ['NS22', 'TE14'],
    avgFareSgd: [15, 28],
    weekdayCurve: MALL_WEEKDAY,
    weekendCurve: MALL_WEEKEND,
  },
  {
    id: 'raffles-mbfc',
    name: 'Raffles Place / MBFC',
    shortName: 'Raffles / MBFC',
    district: 'CBD',
    neaArea: 'Downtown Core',
    category: 'cbd',
    latitude: 1.2804,
    longitude: 103.854,
    pickupTip: 'MBFC Tower 2 / One Raffles Quay Driveway',
    mrtCodes: ['NS26', 'EW14', 'DT17'],
    avgFareSgd: [16, 30],
    weekdayCurve: CBD_WEEKDAY,
    weekendCurve: CBD_WEEKEND,
  },
  {
    id: 'tanjong-pagar',
    name: 'Tanjong Pagar / Guoco Tower',
    shortName: 'Tanjong Pagar',
    district: 'CBD',
    neaArea: 'Outram',
    category: 'cbd',
    latitude: 1.2764,
    longitude: 103.8458,
    pickupTip: 'Wallich St Pick-up / 100 AM Mall',
    mrtCodes: ['EW15'],
    avgFareSgd: [15, 28],
    weekdayCurve: CBD_WEEKDAY,
    weekendCurve: CBD_WEEKEND,
  },
  {
    id: 'clarke-quay',
    name: 'Clarke Quay / Robertson Quay',
    shortName: 'Clarke Quay',
    district: 'Singapore River',
    neaArea: 'Singapore River',
    category: 'nightlife',
    latitude: 1.2906,
    longitude: 103.8465,
    pickupTip: 'River Valley Rd Taxi Stand / Central Mall',
    mrtCodes: ['NE5', 'DT20'],
    avgFareSgd: [17, 32],
    weekdayCurve: NIGHTLIFE_WEEKDAY,
    weekendCurve: NIGHTLIFE_WEEKEND,
  },
  {
    id: 'sports-hub',
    name: 'National Stadium / Sports Hub',
    shortName: 'Sports Hub',
    district: 'Kallang',
    neaArea: 'Kallang',
    category: 'event',
    latitude: 1.3044,
    longitude: 103.8744,
    pickupTip: 'Stadium Walk / Kallang Wave Mall Drop-off',
    mrtCodes: ['CC6'],
    avgFareSgd: [18, 35],
    weekdayCurve: MALL_WEEKDAY,
    weekendCurve: TOURIST_WEEKEND,
  },
  {
    id: 'vivocity-sentosa',
    name: 'VivoCity / HarbourFront / Sentosa',
    shortName: 'VivoCity',
    district: 'HarbourFront',
    neaArea: 'Bukit Merah',
    category: 'tourist',
    latitude: 1.2644,
    longitude: 103.8222,
    pickupTip: 'VivoCity Lobby F / Seah Im Taxi Stand',
    mrtCodes: ['NE1', 'CC29'],
    avgFareSgd: [17, 31],
    weekdayCurve: TOURIST_WEEKDAY,
    weekendCurve: TOURIST_WEEKEND,
  },
  {
    id: 'suntec',
    name: 'Suntec City / Convention Centre',
    shortName: 'Suntec City',
    district: 'Marina Centre',
    neaArea: 'Downtown Core',
    category: 'event',
    latitude: 1.2935,
    longitude: 103.8572,
    pickupTip: 'Tower 1 or Tower 5 Driveway (Temasek Blvd)',
    mrtCodes: ['CC3', 'DT15'],
    avgFareSgd: [16, 29],
    weekdayCurve: CBD_WEEKDAY,
    weekendCurve: MALL_WEEKEND,
  },
  {
    id: 'bugis',
    name: 'Bugis Junction / Haji Lane',
    shortName: 'Bugis',
    district: 'Bugis',
    neaArea: 'Rochor',
    category: 'mall',
    latitude: 1.2994,
    longitude: 103.8555,
    pickupTip: 'Victoria St / Bugis+ Taxi Stand',
    mrtCodes: ['EW12', 'DT14'],
    avgFareSgd: [14, 25],
    weekdayCurve: MALL_WEEKDAY,
    weekendCurve: MALL_WEEKEND,
  },
  {
    id: 'jurong-east',
    name: 'Jurong East (JEM / Westgate)',
    shortName: 'Jurong East',
    district: 'West Region',
    neaArea: 'Jurong East',
    category: 'hub',
    latitude: 1.3331,
    longitude: 103.7422,
    pickupTip: 'Venture Ave / Westgate Pick-up Point',
    mrtCodes: ['EW24', 'NS1'],
    avgFareSgd: [16, 30],
    weekdayCurve: HUB_WEEKDAY,
    weekendCurve: HUB_WEEKEND,
  },
  {
    id: 'tampines',
    name: 'Tampines Regional Centre',
    shortName: 'Tampines',
    district: 'East Region',
    neaArea: 'Tampines',
    category: 'hub',
    latitude: 1.3532,
    longitude: 103.9452,
    pickupTip: 'Tampines Mall / Our Tampines Hub Driveway',
    mrtCodes: ['EW2', 'DT32'],
    avgFareSgd: [15, 28],
    weekdayCurve: HUB_WEEKDAY,
    weekendCurve: HUB_WEEKEND,
  },
  {
    id: 'woodlands-ciq',
    name: 'Woodlands Checkpoint / Causeway',
    shortName: 'Woodlands CIQ',
    district: 'North Region',
    neaArea: 'Woodlands',
    category: 'checkpoint',
    latitude: 1.4469,
    longitude: 103.7689,
    pickupTip: 'Woodlands Train Checkpoint / Marsiling Rd',
    mrtCodes: ['NS9', 'TE2'],
    avgFareSgd: [20, 36],
    weekdayCurve: CHECKPOINT_WEEKDAY,
    weekendCurve: CHECKPOINT_WEEKEND,
  },
  {
    id: 'sg-expo',
    name: 'Singapore Expo / Changi Biz Park',
    shortName: 'SG Expo',
    district: 'Changi South',
    neaArea: 'Changi',
    category: 'event',
    latitude: 1.3347,
    longitude: 103.9614,
    pickupTip: 'Expo Hall 1 or Hall 6 Pick-up Bay',
    mrtCodes: ['CG1', 'DT35'],
    avgFareSgd: [18, 34],
    weekdayCurve: CBD_WEEKDAY,
    weekendCurve: MALL_WEEKEND,
  },
  {
    id: 'one-north',
    name: 'One-North / Star Vista / Biopolis',
    shortName: 'One-North',
    district: 'Buona Vista',
    neaArea: 'Queenstown',
    category: 'cbd',
    latitude: 1.3005,
    longitude: 103.7874,
    pickupTip: 'Star Vista Driveway / Fusionopolis Way',
    mrtCodes: ['CC23', 'EW21'],
    avgFareSgd: [15, 27],
    weekdayCurve: CBD_WEEKDAY,
    weekendCurve: MALL_WEEKEND,
  },
  {
    id: 'novena',
    name: 'Novena / Square 2 / TTSH',
    shortName: 'Novena',
    district: 'Novena',
    neaArea: 'Novena',
    category: 'hub',
    latitude: 1.3204,
    longitude: 103.8438,
    pickupTip: 'Sinaran Dr / Velocity Pick-up Point',
    mrtCodes: ['NS20'],
    avgFareSgd: [14, 24],
    weekdayCurve: HUB_WEEKDAY,
    weekendCurve: HUB_WEEKEND,
  },
  {
    id: 'paya-lebar',
    name: 'Paya Lebar Quarter (PLQ)',
    shortName: 'Paya Lebar',
    district: 'Geylang',
    neaArea: 'Geylang',
    category: 'hub',
    latitude: 1.3176,
    longitude: 103.8926,
    pickupTip: 'PLQ Mall Taxi Stand (Paya Lebar Rd)',
    mrtCodes: ['EW8', 'CC9'],
    avgFareSgd: [14, 25],
    weekdayCurve: HUB_WEEKDAY,
    weekendCurve: HUB_WEEKEND,
  },
  {
    id: 'holland-v',
    name: 'Holland Village / One Holland V',
    shortName: 'Holland V',
    district: 'Bukit Timah',
    neaArea: 'Queenstown',
    category: 'nightlife',
    latitude: 1.3113,
    longitude: 103.7962,
    pickupTip: 'Holland Ave / One Holland V Drop-off',
    mrtCodes: ['CC21'],
    avgFareSgd: [16, 28],
    weekdayCurve: NIGHTLIFE_WEEKDAY,
    weekendCurve: NIGHTLIFE_WEEKEND,
  },
  {
    id: 'serangoon-nex',
    name: 'Serangoon NEX',
    shortName: 'Serangoon NEX',
    district: 'North-East',
    neaArea: 'Serangoon',
    category: 'hub',
    latitude: 1.3508,
    longitude: 103.8722,
    pickupTip: 'NEX Level 1 Taxi Stand (Serangoon Central)',
    mrtCodes: ['NE12', 'CC13'],
    avgFareSgd: [14, 24],
    weekdayCurve: HUB_WEEKDAY,
    weekendCurve: HUB_WEEKEND,
  },
  {
    id: 'gardens-bay',
    name: 'Gardens by the Bay',
    shortName: 'Gardens Bay',
    district: 'Marina South',
    neaArea: 'Downtown Core',
    category: 'tourist',
    latitude: 1.2816,
    longitude: 103.8636,
    pickupTip: 'Main Entrance Arrival Pick-up Bay',
    mrtCodes: ['TE22'],
    avgFareSgd: [17, 30],
    weekdayCurve: TOURIST_WEEKDAY,
    weekendCurve: TOURIST_WEEKEND,
  },
  {
    id: 'mbcc',
    name: 'Marina Bay Cruise Centre',
    shortName: 'Cruise Centre',
    district: 'Marina South',
    neaArea: 'Downtown Core',
    category: 'event',
    latitude: 1.2663,
    longitude: 103.8603,
    pickupTip: 'Marina Coastal Dr Ground Floor Pick-up',
    mrtCodes: ['NS28'],
    avgFareSgd: [20, 38],
    weekdayCurve: TOURIST_WEEKDAY,
    weekendCurve: TOURIST_WEEKEND,
  },
  {
    id: 'boat-quay',
    name: 'Boat Quay / Circular Road',
    shortName: 'Boat Quay',
    district: 'CBD / River',
    neaArea: 'Downtown Core',
    category: 'nightlife',
    latitude: 1.2874,
    longitude: 103.8492,
    pickupTip: 'South Bridge Rd / Circular Rd Entrance',
    mrtCodes: ['EW14', 'NE5'],
    avgFareSgd: [16, 30],
    weekdayCurve: NIGHTLIFE_WEEKDAY,
    weekendCurve: NIGHTLIFE_WEEKEND,
  },
  // --- Pack 1: Heartland Malls & Regional Hubs ---
  {
    id: 'amk-hub',
    name: 'AMK Hub (Ang Mo Kio)',
    shortName: 'AMK Hub',
    district: 'Ang Mo Kio',
    neaArea: 'Ang Mo Kio',
    category: 'hub',
    latitude: 1.3691,
    longitude: 103.8485,
    pickupTip: 'AMK Hub Taxi Stand / Ang Mo Kio Ave 3',
    mrtCodes: ['NS16'],
    avgFareSgd: [14, 24],
    weekdayCurve: HUB_WEEKDAY,
    weekendCurve: HUB_WEEKEND,
  },
  {
    id: 'junction-8',
    name: 'Junction 8 (Bishan)',
    shortName: 'Bishan J8',
    district: 'Bishan',
    neaArea: 'Bishan',
    category: 'hub',
    latitude: 1.3505,
    longitude: 103.8485,
    pickupTip: 'Bishan Place Driveway / J8 Taxi Stand',
    mrtCodes: ['NS17', 'CC15'],
    avgFareSgd: [14, 25],
    weekdayCurve: HUB_WEEKDAY,
    weekendCurve: HUB_WEEKEND,
  },
  {
    id: 'northpoint-yishun',
    name: 'Northpoint City (Yishun)',
    shortName: 'Northpoint',
    district: 'Yishun',
    neaArea: 'Yishun',
    category: 'hub',
    latitude: 1.4294,
    longitude: 103.8359,
    pickupTip: 'Yishun Ave 2 / South Wing Pick-up Bay',
    mrtCodes: ['NS13'],
    avgFareSgd: [16, 29],
    weekdayCurve: HUB_WEEKDAY,
    weekendCurve: HUB_WEEKEND,
  },
  {
    id: 'waterway-point',
    name: 'Waterway Point (Punggol)',
    shortName: 'Waterway Pt',
    district: 'Punggol',
    neaArea: 'Punggol',
    category: 'hub',
    latitude: 1.4067,
    longitude: 103.9022,
    pickupTip: 'Punggol Central West Wing Drop-off',
    mrtCodes: ['NE17'],
    avgFareSgd: [16, 30],
    weekdayCurve: HUB_WEEKDAY,
    weekendCurve: HUB_WEEKEND,
  },
  {
    id: 'compass-one',
    name: 'Compass One (Sengkang)',
    shortName: 'Compass One',
    district: 'Sengkang',
    neaArea: 'Sengkang',
    category: 'hub',
    latitude: 1.3924,
    longitude: 103.8951,
    pickupTip: 'Sengkang Square Pick-up / Taxi Stand',
    mrtCodes: ['NE16'],
    avgFareSgd: [15, 27],
    weekdayCurve: HUB_WEEKDAY,
    weekendCurve: HUB_WEEKEND,
  },
  {
    id: 'bedok-mall',
    name: 'Bedok Mall / Bedok Central',
    shortName: 'Bedok Mall',
    district: 'Bedok',
    neaArea: 'Bedok',
    category: 'hub',
    latitude: 1.3247,
    longitude: 103.9295,
    pickupTip: 'New Upper Changi Rd / Bedok Mall Driveway',
    mrtCodes: ['EW5'],
    avgFareSgd: [14, 25],
    weekdayCurve: HUB_WEEKDAY,
    weekendCurve: HUB_WEEKEND,
  },
  {
    id: 'parkway-parade',
    name: 'Parkway Parade (Marine Parade)',
    shortName: 'Parkway',
    district: 'Marine Parade',
    neaArea: 'Marine Parade',
    category: 'mall',
    latitude: 1.3014,
    longitude: 103.9052,
    pickupTip: 'Marine Parade Rd / Parkway Taxi Stand',
    mrtCodes: ['TE26'],
    avgFareSgd: [15, 27],
    weekdayCurve: MALL_WEEKDAY,
    weekendCurve: MALL_WEEKEND,
  },
  // --- Pack 2: Airport T4 & Checkpoints ---
  {
    id: 'changi-t4',
    name: 'Changi Airport Terminal 4',
    shortName: 'Changi T4',
    district: 'Changi',
    neaArea: 'Changi',
    category: 'airport',
    latitude: 1.3382,
    longitude: 103.9838,
    pickupTip: 'T4 Arrival Pick-up Doors 1–5 (budget & regional flights)',
    mrtCodes: ['CG2'],
    avgFareSgd: [24, 42],
    weekdayCurve: AIRPORT_WEEKDAY,
    weekendCurve: AIRPORT_WEEKEND,
  },
  {
    id: 'tuas-ciq',
    name: 'Tuas Checkpoint / Second Link',
    shortName: 'Tuas CIQ',
    district: 'Tuas / West',
    neaArea: 'Tuas',
    category: 'checkpoint',
    latitude: 1.349,
    longitude: 103.6363,
    pickupTip: 'Tuas Link MRT / Jalan Ahmad Ibrahim Drop-off',
    mrtCodes: ['EW33'],
    avgFareSgd: [24, 42],
    weekdayCurve: CHECKPOINT_WEEKDAY,
    weekendCurve: CHECKPOINT_WEEKEND,
  },
  {
    id: 'tmft',
    name: 'Tanah Merah Ferry Terminal',
    shortName: 'TM Ferry',
    district: 'Changi South',
    neaArea: 'Changi',
    category: 'checkpoint',
    latitude: 1.3137,
    longitude: 103.9883,
    pickupTip: 'Main Arrival Driveway (Batam / Bintan ferry arrivals)',
    mrtCodes: ['EW4'],
    avgFareSgd: [22, 38],
    weekdayCurve: TOURIST_WEEKDAY,
    weekendCurve: TOURIST_WEEKEND,
  },
  // --- Pack 3: Supper, Nightlife & Tourist Dining ---
  {
    id: 'mustafa-little-india',
    name: 'Mustafa Centre / Little India',
    shortName: 'Mustafa 24h',
    district: 'Little India',
    neaArea: 'Rochor',
    category: 'nightlife',
    latitude: 1.3098,
    longitude: 103.8556,
    pickupTip: 'Syed Alwi Rd / Serangoon Rd (24-hr shopper rides)',
    mrtCodes: ['NE8', 'DT12'],
    avgFareSgd: [15, 28],
    weekdayCurve: SUPPER_WEEKDAY,
    weekendCurve: SUPPER_WEEKEND,
  },
  {
    id: 'chinatown',
    name: 'Chinatown / Maxwell / Smith St',
    shortName: 'Chinatown',
    district: 'Chinatown',
    neaArea: 'Outram',
    category: 'tourist',
    latitude: 1.2845,
    longitude: 103.8439,
    pickupTip: 'New Bridge Rd / Chinatown Point Taxi Stand',
    mrtCodes: ['NE4', 'DT19'],
    avgFareSgd: [15, 27],
    weekdayCurve: TOURIST_WEEKDAY,
    weekendCurve: TOURIST_WEEKEND,
  },
  {
    id: 'geylang-supper',
    name: 'Geylang Supper Belt (Lor 9–29)',
    shortName: 'Geylang',
    district: 'Geylang',
    neaArea: 'Geylang',
    category: 'nightlife',
    latitude: 1.3127,
    longitude: 103.8819,
    pickupTip: 'Geylang Rd Lor 11–21 (strong late-night supper crowd)',
    mrtCodes: ['EW9', 'EW10'],
    avgFareSgd: [16, 29],
    weekdayCurve: SUPPER_WEEKDAY,
    weekendCurve: SUPPER_WEEKEND,
  },
  {
    id: 'dempsey-hill',
    name: 'Dempsey Hill Dining Cluster',
    shortName: 'Dempsey Hill',
    district: 'Tanglin',
    neaArea: 'Tanglin',
    category: 'nightlife',
    latitude: 1.3039,
    longitude: 103.8096,
    pickupTip: 'Dempsey Rd Blk 8/13 (high-fare dining & expat rides)',
    mrtCodes: ['TE13'],
    avgFareSgd: [18, 32],
    weekdayCurve: NIGHTLIFE_WEEKDAY,
    weekendCurve: NIGHTLIFE_WEEKEND,
  },
  {
    id: 'katong-joo-chiat',
    name: 'Katong / Joo Chiat / i12',
    shortName: 'Joo Chiat',
    district: 'East Coast',
    neaArea: 'Marine Parade',
    category: 'nightlife',
    latitude: 1.3059,
    longitude: 103.9022,
    pickupTip: 'East Coast Rd / i12 Katong Driveway',
    mrtCodes: ['TE26'],
    avgFareSgd: [16, 28],
    weekdayCurve: SUPPER_WEEKDAY,
    weekendCurve: SUPPER_WEEKEND,
  },
  {
    id: 'east-coast-park',
    name: 'East Coast Park (Lagoon / Parkland)',
    shortName: 'East Coast Pk',
    district: 'East Coast',
    neaArea: 'Marine Parade',
    category: 'tourist',
    latitude: 1.3069,
    longitude: 103.9347,
    pickupTip: 'Car Park E2 Lagoon Food Village / Parkland Green',
    mrtCodes: ['TE28'],
    avgFareSgd: [18, 32],
    weekdayCurve: TOURIST_WEEKDAY,
    weekendCurve: TOURIST_WEEKEND,
  },
  // --- Pack 4: Hospitals, Business Parks & Attractions ---
  {
    id: 'sgh-outram',
    name: 'SGH / Outram Medical Campus',
    shortName: 'SGH Outram',
    district: 'Outram',
    neaArea: 'Outram',
    category: 'hub',
    latitude: 1.2795,
    longitude: 103.8355,
    pickupTip: 'Outram Rd / SGH Block 4 & National Heart Centre',
    mrtCodes: ['EW16', 'NE3', 'TE17'],
    avgFareSgd: [15, 27],
    weekdayCurve: HOSPITAL_WEEKDAY,
    weekendCurve: HOSPITAL_WEEKEND,
  },
  {
    id: 'nuh-nus',
    name: 'NUH / Kent Ridge / NUS',
    shortName: 'NUH / NUS',
    district: 'Kent Ridge',
    neaArea: 'Queenstown',
    category: 'hub',
    latitude: 1.2939,
    longitude: 103.7831,
    pickupTip: 'Lower Kent Ridge Rd / NUH Medical Centre Driveway',
    mrtCodes: ['CC24'],
    avgFareSgd: [16, 29],
    weekdayCurve: HOSPITAL_WEEKDAY,
    weekendCurve: HOSPITAL_WEEKEND,
  },
  {
    id: 'mapletree-mbc',
    name: 'Mapletree Business City (MBC)',
    shortName: 'Mapletree BC',
    district: 'Pasir Panjang',
    neaArea: 'Bukit Merah',
    category: 'cbd',
    latitude: 1.2744,
    longitude: 103.7995,
    pickupTip: 'Pasir Panjang Rd Blk 20/30 Corporate Drop-off',
    mrtCodes: ['CC27'],
    avgFareSgd: [17, 30],
    weekdayCurve: CBD_WEEKDAY,
    weekendCurve: CBD_WEEKEND,
  },
  {
    id: 'mandai-zoo',
    name: 'Singapore Zoo / Mandai Wildlife',
    shortName: 'Mandai Zoo',
    district: 'Mandai',
    neaArea: 'Mandai',
    category: 'tourist',
    latitude: 1.4043,
    longitude: 103.793,
    pickupTip: 'Mandai Lake Rd Coach & PHV Pick-up Bay (Night Safari exit!)',
    mrtCodes: ['NS14'],
    avgFareSgd: [24, 42],
    weekdayCurve: ZOO_WEEKDAY,
    weekendCurve: ZOO_WEEKEND,
  },
  {
    id: 'clementi-mall',
    name: 'Clementi Mall / Central',
    shortName: 'Clementi',
    district: 'Clementi',
    neaArea: 'Clementi',
    category: 'hub',
    latitude: 1.315,
    longitude: 103.7643,
    pickupTip: 'Commonwealth Ave West / Clementi Mall Taxi Stand',
    mrtCodes: ['EW23'],
    avgFareSgd: [15, 27],
    weekdayCurve: HUB_WEEKDAY,
    weekendCurve: HUB_WEEKEND,
  },
  {
    id: 'bukit-panjang',
    name: 'Bukit Panjang Plaza / Hillion',
    shortName: 'Bt Panjang',
    district: 'Bukit Panjang',
    neaArea: 'Bukit Panjang',
    category: 'hub',
    latitude: 1.3799,
    longitude: 103.7644,
    pickupTip: 'Jelebu Rd / Hillion Mall Pick-up Bay',
    mrtCodes: ['DT1'],
    avgFareSgd: [16, 29],
    weekdayCurve: HUB_WEEKDAY,
    weekendCurve: HUB_WEEKEND,
  },
  {
    id: 'ntu',
    name: 'NTU (Nanyang Technological Univ.)',
    shortName: 'NTU',
    district: 'Jurong West',
    neaArea: 'Jurong West',
    category: 'hub',
    latitude: 1.3483,
    longitude: 103.6831,
    pickupTip: 'North Spine Plaza / Nanyang Ave Hall Pick-up Bays',
    mrtCodes: ['EW27', 'EW28'],
    avgFareSgd: [18, 34],
    weekdayCurve: CBD_WEEKDAY,
    weekendCurve: HUB_WEEKEND,
  },
  {
    id: 'causeway-point',
    name: 'Causeway Point (Woodlands)',
    shortName: 'Causeway Pt',
    district: 'Woodlands',
    neaArea: 'Woodlands',
    category: 'mall',
    latitude: 1.436,
    longitude: 103.786,
    pickupTip: 'Woodlands Square / Causeway Point Taxi Stand',
    mrtCodes: ['NS9', 'TE2'],
    avgFareSgd: [16, 29],
    weekdayCurve: MALL_WEEKDAY,
    weekendCurve: MALL_WEEKEND,
  },
  {
    id: 'white-sands',
    name: 'White Sands (Pasir Ris)',
    shortName: 'White Sands',
    district: 'Pasir Ris',
    neaArea: 'Pasir Ris',
    category: 'mall',
    latitude: 1.3724,
    longitude: 103.9498,
    pickupTip: 'Pasir Ris Central St 3 / White Sands Taxi Stand',
    mrtCodes: ['EW1'],
    avgFareSgd: [16, 29],
    weekdayCurve: MALL_WEEKDAY,
    weekendCurve: MALL_WEEKEND,
  },
  {
    id: 'west-mall',
    name: 'West Mall (Bukit Batok)',
    shortName: 'West Mall',
    district: 'Bukit Batok',
    neaArea: 'Bukit Batok',
    category: 'mall',
    latitude: 1.3499,
    longitude: 103.7493,
    pickupTip: 'Bukit Batok Central Link / West Mall Taxi Stand',
    mrtCodes: ['NS2'],
    avgFareSgd: [15, 27],
    weekdayCurve: MALL_WEEKDAY,
    weekendCurve: MALL_WEEKEND,
  },
];

interface RecurringWindowTemplate {
  id: string;
  title: string;
  venue: string;
  hotspotId: string;
  category: SurgeEvent['category'];
  /** 0 = Sun, 1 = Mon, ..., 6 = Sat (in Singapore time UTC+8) */
  days: number[];
  /** Start time in minutes since midnight SGT (0..1439) */
  startMin: number;
  /** End time in minutes since midnight SGT (0..1439; > startMin within same day) */
  endMin: number;
  surgeEstimate: string;
  tip: string;
}

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const WEEKDAYS = [1, 2, 3, 4, 5];
const WEEKENDS = [0, 6];
const FRI_SAT = [5, 6];
const SAT_SUN = [0, 6];

const SG_DAILY_WINDOWS: RecurringWindowTemplate[] = [
  // Late-night / Early-morning (00:00 – 03:30)
  {
    id: 'win-cq-late',
    title: 'Clarke Quay & Boat Quay Club Closing Wave',
    venue: 'Clarke Quay / Singapore River',
    hotspotId: 'clarke-quay',
    category: 'nightlife',
    days: SAT_SUN,
    startMin: 0,
    endMin: 180, // 12:00 AM – 3:00 AM (Fri/Sat night rolling into Sat/Sun AM)
    surgeEstimate: '1.8x – 2.5x',
    tip: 'Stage along River Valley Rd or Central Mall taxi bay for instant high-surge pings.',
  },
  {
    id: 'win-supper-late',
    title: 'Geylang & Mustafa 24h Late Supper Wave',
    venue: 'Geylang Lor 9–29 & Little India',
    hotspotId: 'geylang-supper',
    category: 'supper',
    days: ALL_DAYS,
    startMin: 0,
    endMin: 165, // 12:00 AM – 2:45 AM
    surgeEstimate: '1.4x – 1.9x',
    tip: 'Consistent late-night rides from Geylang Lor 11–21 and Syed Alwi Rd (Mustafa).',
  },
  {
    id: 'win-changi-redeye',
    title: 'Changi T1 & T3 Red-Eye & Early Arrival Wave',
    venue: 'Changi Airport Terminals 1 & 3',
    hotspotId: 'changi-t3',
    category: 'flight_wave',
    days: ALL_DAYS,
    startMin: 300,
    endMin: 525, // 5:00 AM – 8:45 AM
    surgeEstimate: '1.5x – 2.0x',
    tip: 'Heavy European & Australian arrivals; check T3 B1 and T1 Arrival doors 1–4.',
  },
  // Morning Peak (06:30 – 09:30)
  {
    id: 'win-ciq-am',
    title: 'Woodlands & Tuas Morning Commuter Rush',
    venue: 'Woodlands CIQ / Causeway',
    hotspotId: 'woodlands-ciq',
    category: 'rush',
    days: WEEKDAYS,
    startMin: 390,
    endMin: 510, // 6:30 AM – 8:30 AM
    surgeEstimate: '1.5x – 2.0x',
    tip: 'Cross-border workers heading to industrial estates & CBD; fast pings near Marsiling.',
  },
  {
    id: 'win-cbd-am',
    title: 'CBD & Raffles Place Morning Office Peak',
    venue: 'Raffles Place / MBFC / Tanjong Pagar',
    hotspotId: 'raffles-mbfc',
    category: 'rush',
    days: WEEKDAYS,
    startMin: 450,
    endMin: 570, // 7:30 AM – 9:30 AM
    surgeEstimate: '1.6x – 2.2x',
    tip: 'Heartland-to-CBD drop-offs followed by short high-surge CBD hops.',
  },
  // Midday & Afternoon
  {
    id: 'win-cbd-lunch',
    title: 'CBD & Tanjong Pagar Lunch Peak',
    venue: 'Tanjong Pagar / MBFC / Orchard',
    hotspotId: 'tanjong-pagar',
    category: 'rush',
    days: WEEKDAYS,
    startMin: 720,
    endMin: 840, // 12:00 PM – 2:00 PM
    surgeEstimate: '1.2x – 1.5x',
    tip: 'Quick corporate lunch rides between CBD, Bugis, and Orchard.',
  },
  {
    id: 'win-changi-pm',
    title: 'Changi T1 & T3 Afternoon Long-Haul Arrivals',
    venue: 'Changi Airport Terminals 1, 2 & 3',
    hotspotId: 'changi-t1',
    category: 'flight_wave',
    days: ALL_DAYS,
    startMin: 840,
    endMin: 990, // 2:00 PM – 4:30 PM
    surgeEstimate: '1.4x – 1.8x',
    tip: 'Steady regional & long-haul landings heading into city hotels.',
  },
  {
    id: 'win-zoo-pm',
    title: 'Singapore Zoo & Bird Paradise Closing Wave',
    venue: 'Mandai Wildlife Reserve',
    hotspotId: 'mandai-zoo',
    category: 'attraction',
    days: WEEKENDS,
    startMin: 990,
    endMin: 1110, // 4:30 PM – 6:30 PM
    surgeEstimate: '1.6x – 2.1x',
    tip: 'High-fare family rides (~S$24–42) back to city hotels & heartlands.',
  },
  // Evening Peak & Daily Singapore Shows
  {
    id: 'win-cbd-pm',
    title: 'CBD, MBFC & One-North Evening Knock-Off Rush',
    venue: 'Raffles Place / MBFC / One-North',
    hotspotId: 'raffles-mbfc',
    category: 'rush',
    days: WEEKDAYS,
    startMin: 1050,
    endMin: 1185, // 5:30 PM – 7:45 PM
    surgeEstimate: '1.8x – 2.4x',
    tip: 'Strongest weekday surge window; stage near MBFC Tower 2 or Wallich St.',
  },
  {
    id: 'win-wings-1',
    title: 'Sentosa Wings of Time & Beach Crowd Exit (Show 1)',
    venue: 'VivoCity / HarbourFront / Sentosa',
    hotspotId: 'vivocity-sentosa',
    category: 'show',
    days: ALL_DAYS,
    startMin: 1180,
    endMin: 1225, // 7:40 PM – 8:25 PM
    surgeEstimate: '1.5x – 1.9x',
    tip: 'First show ends ~8:00 PM; strong tourist rides at VivoCity Lobby F & Sentosa Gateway.',
  },
  {
    id: 'win-gbtb-1',
    title: 'Gardens by the Bay — Garden Rhapsody Exit (7:45 PM)',
    venue: 'Gardens by the Bay (Supertree Grove)',
    hotspotId: 'gardens-bay',
    category: 'show',
    days: ALL_DAYS,
    startMin: 1185,
    endMin: 1230, // 7:45 PM – 8:30 PM
    surgeEstimate: '1.5x – 2.0x',
    tip: 'Show ends 8:00 PM; stage at Main Entrance Arrival Bay before crowd streams out.',
  },
  {
    id: 'win-mbs-1',
    title: 'Marina Bay Sands — Spectra Light Show Exit (8:00 PM)',
    venue: 'Marina Bay Sands Event Plaza',
    hotspotId: 'mbs',
    category: 'show',
    days: ALL_DAYS,
    startMin: 1200,
    endMin: 1245, // 8:00 PM – 8:45 PM
    surgeEstimate: '1.6x – 2.1x',
    tip: 'Tower 3 driveway fills fast; Bayfront Ave taxi bay clears quicker.',
  },
  {
    id: 'win-gbtb-2',
    title: 'Gardens by the Bay — Garden Rhapsody Exit (8:45 PM)',
    venue: 'Gardens by the Bay (Supertree Grove)',
    hotspotId: 'gardens-bay',
    category: 'show',
    days: ALL_DAYS,
    startMin: 1245,
    endMin: 1290, // 8:45 PM – 9:30 PM
    surgeEstimate: '1.6x – 2.1x',
    tip: 'Second nightly show ends 9:00 PM; high hotel-bound tourist demand.',
  },
  {
    id: 'win-mbs-2',
    title: 'Marina Bay Sands — Spectra Light Show Exit (9:00 PM)',
    venue: 'Marina Bay Sands Event Plaza',
    hotspotId: 'mbs',
    category: 'show',
    days: ALL_DAYS,
    startMin: 1260,
    endMin: 1305, // 9:00 PM – 9:45 PM
    surgeEstimate: '1.7x – 2.2x',
    tip: 'Combines Spectra exit + MBS Theatre & Shoppes dinner crowd.',
  },
  {
    id: 'win-mbs-3',
    title: 'Marina Bay Sands — Weekend Spectra Finale (10:00 PM)',
    venue: 'Marina Bay Sands Event Plaza',
    hotspotId: 'mbs',
    category: 'show',
    days: FRI_SAT,
    startMin: 1320,
    endMin: 1365, // 10:00 PM – 10:45 PM (Fri & Sat only)
    surgeEstimate: '1.8x – 2.3x',
    tip: 'Fri/Sat 10 PM finale + mall closing rush — instant pings at Tower 3.',
  },
  {
    id: 'win-changi-night',
    title: 'Changi T3 & T1 Late-Night Arrival Wave',
    venue: 'Changi Airport Terminals 1, 2 & 3',
    hotspotId: 'changi-t3',
    category: 'flight_wave',
    days: ALL_DAYS,
    startMin: 1260,
    endMin: 1425, // 9:00 PM – 11:45 PM
    surgeEstimate: '1.6x – 2.2x',
    tip: 'Peak evening arrivals right as MRT frequency drops; high airport-to-city fares.',
  },
  {
    id: 'win-nightsafari',
    title: 'Night Safari Closing Exit Wave',
    venue: 'Mandai Wildlife Reserve',
    hotspotId: 'mandai-zoo',
    category: 'attraction',
    days: ALL_DAYS,
    startMin: 1290,
    endMin: 1410, // 9:30 PM – 11:30 PM
    surgeEstimate: '1.7x – 2.3x',
    tip: 'Tourists stranded far from MRT — high fares (~S$26–42) back to Orchard/Marina Bay.',
  },
  {
    id: 'win-cq-evening',
    title: 'Clarke Quay, Boat Quay & Dempsey Nightlife Wave',
    venue: 'Clarke Quay / Dempsey Hill',
    hotspotId: 'clarke-quay',
    category: 'nightlife',
    days: FRI_SAT,
    startMin: 1350,
    endMin: 1439, // 10:30 PM – 11:59 PM
    surgeEstimate: '1.7x – 2.3x',
    tip: 'Pre-midnight dinner & bar crowd heading out; continues past midnight into club wave.',
  },
];

function formatSgtMinutes(totalMins: number): string {
  const normalized = ((totalMins % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/**
 * Computes real clock-accurate Singapore daily show & peak crowd windows in SGT (UTC+8).
 * Only returns windows that are ACTIVE NOW or starting within the next 4 hours.
 */
export function buildScheduledCrowdWindows(now: Date): SurgeEvent[] {
  // Shift to Singapore Time (UTC+8) deterministically regardless of host timezone
  const sgtMs = now.getTime() + 8 * 60 * 60_000;
  const sgtDate = new Date(sgtMs);
  const todayDay = sgtDate.getUTCDay();
  const tomorrowDay = (todayDay + 1) % 7;
  const nowMin = sgtDate.getUTCHours() * 60 + sgtDate.getUTCMinutes();

  const horizonMins = 240; // Show active windows + upcoming within next 4 hours
  const results: SurgeEvent[] = [];

  for (const tpl of SG_DAILY_WINDOWS) {
    // Check today's occurrence
    if (tpl.days.includes(todayDay)) {
      if (nowMin >= tpl.startMin && nowMin <= tpl.endMin) {
        results.push({
          id: tpl.id,
          title: tpl.title,
          venue: tpl.venue,
          hotspotId: tpl.hotspotId,
          category: tpl.category,
          timeWindowLabel: `${formatSgtMinutes(tpl.startMin)} – ${formatSgtMinutes(tpl.endMin)}`,
          minutesToPeak: 0,
          isActiveNow: true,
          surgeEstimate: tpl.surgeEstimate,
          tip: tpl.tip,
        });
        continue;
      }
      const minsUntil = tpl.startMin - nowMin;
      if (minsUntil > 0 && minsUntil <= horizonMins) {
        results.push({
          id: tpl.id,
          title: tpl.title,
          venue: tpl.venue,
          hotspotId: tpl.hotspotId,
          category: tpl.category,
          timeWindowLabel: `${formatSgtMinutes(tpl.startMin)} – ${formatSgtMinutes(tpl.endMin)}`,
          minutesToPeak: minsUntil,
          isActiveNow: false,
          surgeEstimate: tpl.surgeEstimate,
          tip: tpl.tip,
        });
        continue;
      }
    }

    // Check tomorrow early morning occurrence (when current time is late evening, e.g. 10 PM – 11:59 PM)
    if (tpl.days.includes(tomorrowDay)) {
      const minsUntilTomorrow = 1440 - nowMin + tpl.startMin;
      if (minsUntilTomorrow > 0 && minsUntilTomorrow <= horizonMins) {
        results.push({
          id: `${tpl.id}-next`,
          title: tpl.title,
          venue: tpl.venue,
          hotspotId: tpl.hotspotId,
          category: tpl.category,
          timeWindowLabel: `${formatSgtMinutes(tpl.startMin)} – ${formatSgtMinutes(tpl.endMin)}`,
          minutesToPeak: minsUntilTomorrow,
          isActiveNow: false,
          surgeEstimate: tpl.surgeEstimate,
          tip: tpl.tip,
        });
      }
    }
  }

  return results.sort((a, b) => {
    if (a.isActiveNow !== b.isActiveNow) return a.isActiveNow ? -1 : 1;
    return a.minutesToPeak - b.minutesToPeak;
  });
}
