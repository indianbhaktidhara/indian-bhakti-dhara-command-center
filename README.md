# Indian Bhakti Dhara — Creator Command Center & Visual Prompt Studio

A real full-stack starter implementation for the channel `UCzzSIieprFvZI8Tt2_1joQQ`.

## Stack
- React + TypeScript + Vite + Tailwind CSS + Recharts
- Node.js + Express + TypeScript
- Firebase Authentication + Cloud Firestore
- Firebase Admin SDK on the server
- Gemini API on the server
- YouTube Data API v3 + YouTube Analytics API v2

## Important integration notes
1. Google AI Studio Build mode can provision/link Firebase through its native integration. This repository includes Firebase client wiring and Firestore rules, but provisioning must be confirmed in the AI Studio interface or your Firebase project.
2. No YouTube OAuth client ID, client secret, or redirect URI is used. Firebase Google popup sign-in requests YouTube scopes. The returned Google access token is kept in React memory and is never persisted.
3. Local backend Firestore access uses Application Default Credentials. In AI Studio's Firebase-enabled environment, use the generated Firebase configuration/credentials. For local development, authenticate the Firebase Admin SDK using an appropriate local ADC setup. Never commit credentials.
4. YouTube Data API v3 and YouTube Analytics API v2 may need to be enabled in the Firebase-linked Google Cloud project. The UI shows activation links when Google reports a disabled API.
5. Free-tier quotas and Gemini availability are subject to Google account, project, model, and region eligibility. This app does not promise unlimited free use.
6. The app deliberately does not fabricate analytics. Empty states appear until the real channel connection succeeds.

## Run locally
Requirements: Node.js 20+ and npm.

```bash
npm install
cp server/.env.example server/.env
cp client/.env.example client/.env.local
npm run dev
```

Open the Vite URL shown in the terminal. Configure Firebase client values in `client/.env.local`, and configure `GEMINI_API_KEY` plus Firebase Admin credentials for the backend in `server/.env`.

## Firebase
- Enable Google provider in Firebase Authentication.
- Enable Cloud Firestore.
- Apply `firestore.rules`.
- In AI Studio, use the native Firebase integration to link/provision the project and let the builder inject its supported configuration.
- The Firebase Google sign-in popup requires the current app domain to be in Firebase Authentication's authorized domains.

## APIs
Enable as needed:
- YouTube Data API v3: https://console.cloud.google.com/apis/library/youtube.googleapis.com
- YouTube Analytics API: https://console.cloud.google.com/apis/library/youtubeAnalytics.googleapis.com
- Gemini API access: https://aistudio.google.com/app/apikey

## Safety model
- Backend verifies Firebase ID tokens.
- Google OAuth access token is sent only in an HTTPS request header to the backend.
- No OAuth access token is written to localStorage, sessionStorage, Firestore, or logs.
- Live SEO updates fetch current snippet/status, save an immutable Firestore rollback backup, then update YouTube.
- Every live mutation requires an explicit UI confirmation.
- Comment replies and thumbnail changes are confirmation-gated.
- Client Firestore rules isolate users. Backups are written by the trusted backend and client mutation is denied.

## Current implementation boundaries
Implemented:
- Installable PWA metadata, browser install control, branded app icon, and offline app-shell caching for same-origin static assets. API responses and authenticated data are excluded from the service-worker cache.
- Existing `client/index.html` is the web entry point; the production client build emits a deployable static HTML app plus bundled assets, manifest, icon, and service worker.
- Eight-tab responsive creator workspace; the Visual Prompt Studio and Ultra-Pro Visual & Motion Prompt Director work without sign-in or API credentials.
- Ultra-Pro Prompt Director: choose one of five channel brands, enter a topic, and generate exactly three image, four video, and three five-slide carousel prompts. Each has a dedicated copy action; combined export contains exactly ten fenced text blocks.
- Prompt and metadata pack builder based on the IBD Sovereign Edition brief: 41 deity/shrine profiles, five visual-engine profiles, four formats and ratios, ten playlists, 19 locked cover titles, sequence frame plans, and platform-specific prompt headers.
- AI-rendered-text and clean-cover prompt modes, plus exportable YouTube titles, descriptions, suggested chapters, hashtags and asset paths.
- Browser-local PNG cover compositor with 16:9, 9:16, 4:5 and 2.39:1 export canvases. Images stay in the browser; it stamps text/branding but does not generate artwork or verify iconography.
- Searchable content library.
- 7/28/90-day analytics trends, selectable metrics, daily performance table, and CSV export using returned YouTube Analytics data.
- Firebase Google popup sign-in with YouTube scopes.
- In-memory Google access token session.
- Backend Firebase ID-token verification middleware.
- Channel verification and uploads-playlist video inventory.
- Analytics query endpoint and estimated quota ledger foundation; unavailable reports remain explicitly empty rather than simulated.
- Gemini channel summary and SEO generation endpoints.
- SEO backup-before-update and restore endpoints.
- Comment fetch/reply endpoints.
- Thumbnail upload endpoint.
- Firestore security rules.

The Visual Prompt Studio generates prompts and draft metadata; it does not call external image/video-generation platforms. Chapters and narrative copy are suggestions and should be checked against the finished video before publishing.
PWA installation and service workers require HTTPS in deployment (localhost is allowed for development). Offline operation is available after the app shell and static assets have been cached during an online visit; YouTube/API actions remain online-only.

## GitHub Pages
The `main` branch has a GitHub Actions workflow that builds the HTML/PWA client and deploys it to GitHub Pages. It does not require the Express API or Firebase credentials for the Visual Prompt Studio and PNG compositor. Live YouTube features still require the separately hosted API and Firebase configuration.

Requires live project setup and end-to-end validation for YouTube features:
- Firebase project provisioning and provider enablement.
- YouTube API enablement and channel/account permissions.
- Gemini API/model availability.
- Analytics metrics availability, monetization access, CSV imports, festival source verification, and image-generation model availability.
- YouTube title experiments may lock title updates; the server reports this without destructive retries.

Do not consider live YouTube features production-ready until credentials, API access, channel permissions, and live mutations have been tested on a non-critical video.
