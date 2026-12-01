# TariffFlow AI Frontend v4 (`aiml_capstone-frontend_v4`)

Standalone **React 19 + Vite** web interface for **TariffFlow AI v4**, featuring the landing page, login page (demo credentials + Firebase Google Sign-In), multi-turn customs classification chat with document uploads, and an interactive Indian Customs Duty Calculator.

![TariffFlow AI Frontend Preview](./docs/tariffflow-ui-preview.jpg)

---

## Prerequisites

- **Node.js** `18+` and **npm** `9+` (see `requirements.txt` and `package.json` for package versions)
- Running **TariffFlow AI Backend Gateway v4** at `http://127.0.0.1:4000`

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   # Windows: copy .env.example .env
   # macOS / Linux: cp .env.example .env
   ```
   For local development with the Vite dev server proxy, leave `VITE_API_BASE_URL` empty (Vite automatically proxies `/api` and `/health` to `http://127.0.0.1:4000`).

3. **Run in development mode**
   ```bash
   npm run dev -- --host
   ```
   Open `http://localhost:5173`.

4. **Production build & lint**
   ```bash
   npm run lint
   npm run build
   npm run preview
   ```

---

## Firebase & Google Auth Frontend Setup

Local email/password login (`demo@example.com` / `Demo@123`) works out of the box without Firebase. To enable **Sign in with Google** in `src/lib/firebase.js`:

1. Create or open a project in the [Firebase Console](https://console.firebase.google.com/).
2. Navigate to **Build → Authentication → Sign-in method**, enable the **Google** provider, set a support email, and save.
3. Under **Authentication → Settings → Authorized domains**, ensure `localhost` and `127.0.0.1` are authorized (plus your deployment domain if hosting remotely).
4. Go to **Project settings (gear icon) → General → Your apps**, register a **Web (`</>`)** app, and copy the Firebase SDK config into `aiml_capstone-frontend_v4/.env`:
   ```env
   VITE_FIREBASE_API_KEY=your-firebase-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
   VITE_FIREBASE_APP_ID=your-web-app-id
   ```
5. Also copy the **Web API Key** into `aiml_capstone-backend_v4/.env` (`FIREBASE_WEB_API_KEY`) so the backend verifies the Firebase ID token returned after Google Sign-In.
6. *(Optional)* If using `@react-oauth/google` directly, set `VITE_GOOGLE_CLIENT_ID` from Google Cloud Console.

---

## Backend API Expectations

- **Dev Proxy**: `vite.config.js` proxies `/api/*` and `/health` to `http://127.0.0.1:4000` when `VITE_API_BASE_URL` is blank.
- **Auth**: `POST /api/auth/login` (email/password) and `POST /api/auth/google` (Firebase ID token)
- **Chat**: `POST /api/chat` (`multipart/form-data` with `Authorization: Bearer <token>`, `message`, and optional `files`)
- **Demo Request**: `POST /api/request-demo`

---

## Project Structure

```text
aiml_capstone-frontend_v4/
├── public/
├── src/
│   ├── assets/
│   ├── components/         # ChatMessageBubble, TariffCalculatorModal, ThemeToggle
│   ├── config/             # appConfig.js, chatConfig.js
│   ├── context/            # ThemeContext
│   ├── data/               # Static UI copy & presets
│   ├── lib/firebase.js     # Firebase Web Auth + Google popup/redirect helpers
│   ├── pages/              # HomePage, LoginPage, ChatPage, RequestDemoPage
│   ├── services/           # authApi, chatApi, demoApi, traceClient
│   ├── App.jsx
│   └── main.jsx
├── .env                    # Placeholder config (gitignored)
├── .env.example            # Environment template
├── .gitignore
├── .oxlintrc.json
├── index.html
├── package.json
├── package-lock.json
├── requirements.txt        # Node.js prerequisite & npm dependency summary
├── vite.config.js
└── README.md
```
