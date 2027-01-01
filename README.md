# SurgePulse

**SurgePulse** is a Singapore Private Hire Vehicle (PHV) crowd and surge intelligence app built with **Expo (React Native + TypeScript)**. Designed for Grab, Gojek, Tada, and Ryde drivers, it combines live Singapore public transport and weather feeds with peak-hour demand modeling to pinpoint the highest-earning hotspots across the island in real time.

Runs on **iOS**, **Android** (Expo Go & standalone APK), and **Web**.

---

## Features

- **Interactive Singapore OneMap Night Radar Map**
  - Unified **Leaflet + SLA OneMap Night** dark street map across Web, iOS, and Android (no Google Maps API key required).
  - Displays 46 curated Singapore PHV hotspots with live composite crowd scores, radius heat halos, pulsing driver GPS location, and up to 300 evenly sampled live empty taxis islandwide.
  - Floating `+` / `−` / **My Location** / **Full SG** controls, top-hotspot quick-jump bar, and one-tap **Google Maps**, **Waze**, or **Apple Maps** navigation with exact pickup driveway tips.
- **Hotspots Near Me**
  - Ranked list of all 46 Singapore hotspots with search, category filters (`Surge Only`, `Rain Boost`, `Airport`, `CBD`, `Malls`, `Nightlife`, `Events`, `Tourist`, `Heartland`, `Checkpoint`), and 3 sort modes:
    - **Best Earning/ETA** (`score - etaMinutes × 1.1`)
    - **Hottest Score**
    - **Nearest**
- **Surge Predictors**
  - **NEA 2-Hr Rain Surge Zones:** Live rainy and thundery areas across Singapore with one-tap navigation to nearby hotspots.
  - **Upcoming Crowd Dispersals:** Countdown schedule for major crowd exits (Sports Hub, Changi Airport arrival waves, Singapore Expo, MBS, Suntec, Marina Bay Cruise Centre) with staging tips and estimated surge ranges.
- **Data Sources & Driver Setup**
  - Live connection status for Data.gov.sg Taxi Availability, NEA Weather, and optional LTA DataMall MRT Crowd Density.
  - Toggle between **Hybrid Live + Smart AI** and **Simulated Demo Only** mode, choose preferred navigation app, switch between live GPS and simulated Singapore base locations, and customize auto-refresh intervals (`1`, `3`, or `5` mins).

---

## Live Data Sources

| Source | Purpose | API Key Required? |
| :--- | :--- | :---: |
| **Data.gov.sg Taxi Availability** | Real-time empty taxi positions islandwide & 1.5 km supply gap near each hotspot | No (Free) |
| **Data.gov.sg NEA 2-Hour Weather** | Live area-by-area rain & thunderstorm forecasts across Singapore | No (Free) |
| **SLA OneMap Night Tiles** | Dark Singapore street map with expressways, roads, and MRT stations | No (Free) |
| **LTA DataMall (`PCDRealTime`)** | Real-time MRT station crowd density (`NSL`, `EWL`, `CCL`, `DTL`, `NEL`, `TEL`) | Optional (`AccountKey`) |

> **Web CORS Proxy:** On Web, LTA DataMall requests route through the built-in Expo Router API route (`/api/lta-crowd`) so requests stay same-origin with zero browser CORS errors. On iOS/Android, LTA DataMall is called directly.

---

## Demand Levels & Scoring Engine

Each hotspot receives a composite score from **12 to 99** calculated in `src/services/crowdEngine.ts`:

| Level | Score | Est. Surge | Meaning |
| :--- | :---: | :---: | :--- |
| **SURGE** | `82 – 99` | `1.6x – 2.6x` | Peak demand & strong surge potential |
| **BUSY** | `65 – 81` | `1.1x – 1.6x` | Steady back-to-back pings expected |
| **MODERATE** | `45 – 64` | `1.0x – 1.3x` | Normal flow, short waiting time |
| **QUIET** | `12 – 44` | `1.0x Base` | Off-peak / slow — consider repositioning |

**Score inputs:**
1. **Singapore Hourly Baseline:** Weekday vs. weekend (Fri 6 PM – Sun) 24-hour curves per hotspot category.
2. **Live Rain Boost (NEA):** `+20` for heavy rain / thundery showers, `+12` for light / moderate rain.
3. **Live Empty Taxi Supply Gap (Data.gov.sg):** `+10` when `≤ 8` empty taxis are within 1.5 km of a busy zone; `-5` when `≥ 35` empty taxis are queuing nearby.
4. **LTA MRT Station Crowd (optional):** `+10` for High (`h`), `+4` for Moderate (`m`).
5. **Upcoming Dispersal Window:** `+18` if peaking within 35 mins, `+11` within 65 mins.

---

## Tech Stack

- **Framework:** Expo SDK 58, React Native 0.88, React 19, TypeScript
- **Navigation:** Expo Router (file-based bottom tabs + server API route)
- **Maps:** Leaflet + SLA OneMap Night tiles (direct on Web, `react-native-webview` on iOS/Android)
- **Location & Persistence:** `expo-location`, `@react-native-async-storage/async-storage`
- **Icons:** `@expo/vector-icons` (Ionicons)

---

## Project Structure

```text
crowd-checker/
├── app.json                            # Expo config (SurgePulse, web server output, location permissions)
├── package.json
└── src/
    ├── app/
    │   ├── _layout.tsx                 # Root stack + CrowdProvider
    │   ├── api/
    │   │   └── lta-crowd+api.ts        # Server-side LTA DataMall CORS proxy for Web
    │   └── (tabs)/
    │       ├── _layout.tsx             # Bottom tab bar (Radar Map, Hotspots, Predictors, Sources)
    │       ├── index.tsx               # Radar Map screen
    │       ├── hotspots.tsx            # Ranked Hotspots Near Me screen
    │       ├── predictors.tsx          # NEA Rain Surge Zones & Crowd Dispersals screen
    │       └── settings.tsx            # Data Sources, Nav App, GPS & Refresh settings
    ├── components/
    │   ├── HotspotCard.tsx             # Hotspot summary card with 50/50 Google Maps & Waze buttons
    │   ├── HotspotMap.tsx              # Mobile Leaflet + OneMap Night WebView map (iOS/Android)
    │   ├── HotspotMap.web.tsx          # Web Leaflet + OneMap Night interactive map
    │   └── ScoreBadge.tsx              # Circular color-coded crowd score badge
    ├── constants/
    │   ├── singaporeHotspots.ts        # 46 Singapore PHV hotspots, hourly curves & event templates
    │   └── theme.ts                    # Dark cockpit palette & demand level metadata
    ├── context/
    │   └── CrowdContext.tsx            # Live data fetching, GPS, auto-refresh & settings state
    ├── services/
    │   ├── crowdEngine.ts              # Composite crowd scoring, trends & ETA calculations
    │   ├── liveApis.ts                 # Data.gov.sg Taxi, NEA Weather & LTA DataMall clients
    │   ├── navigation.ts               # Deep links for Google Maps, Waze & Apple Maps
    │   └── storage.ts                  # AsyncStorage settings persistence
    └── types/
        ├── crowd.ts                    # Domain TypeScript types
        └── css.d.ts                    # CSS import type declaration for Web
```

---

## Getting Started

### Prerequisites
- Node.js 20+ and npm
- Optional: **Expo Go** installed on your iOS or Android phone

### Install & Run Locally

```bash
# Install dependencies
npm install

# Start Expo dev server (scan QR code in Expo Go)
npm start

# Or launch a specific target directly
npm run web
npm run ios
npm run android
```

### Optional: Configure LTA DataMall API Key (Developer-Managed)
Drivers never need to enter an API key in the app. Configure your LTA DataMall `AccountKey` via environment variables (see `.env.example`):

- **Local development (`.env.development`):**
  ```bash
  LTA_API_KEY=your_lta_account_key
  # Optional if testing mobile via Expo Go without a hosted proxy:
  EXPO_PUBLIC_LTA_API_KEY=your_lta_account_key
  ```
- **Production (EAS Hosting / EAS Build):**
  Set `LTA_API_KEY` as a secret in your Expo project dashboard (`expo.dev` → Environment Variables), and set `EXPO_PUBLIC_API_BASE_URL=https://your-app.expo.app` so both Web and Mobile route MRT crowd lookups cleanly through `/api/lta-crowd` without exposing your key in the mobile binary.

---

## Verification & Production Web Build

```bash
# TypeScript check
npx tsc --noEmit

# ESLint check
npx eslint src/

# Export production Web client + server API route (/api/lta-crowd)
npx expo export --platform web

# Preview production Web build locally (with /api/lta-crowd active)
npx expo serve
```

---

## Sharing with Other PHV Drivers for Testing

1. **Instant Web App (EAS Hosting — zero installs, iOS & Android):**
   ```bash
   npx eas-cli@latest login
   npx eas-cli@latest init
   npx expo export --platform web
   npx eas-cli@latest deploy
   ```
2. **Standalone Android APK (EAS Build — no Google Maps key required):**
   ```bash
   npx eas-cli@latest build:configure
   npx eas-cli@latest build --platform android --profile preview
   ```
3. **Quick Expo Go Tunnel (while your computer is running):**
   ```bash
   npx expo start --tunnel
   ```

---

## License

See [LICENSE](./LICENSE).
