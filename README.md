# CausalFunnel User Analytics Application

A full-stack user analytics solution that tracks user interactions (`page_view` and `click` events) in real-time and displays them in a visual admin dashboard.

This application consists of:
1. **Client-side Event Tracker (`tracker.js`)**: A vanilla JavaScript tracker that monitors page views (including SPA routing changes) and click coordinates.
2. **Backend API (`backend/`)**: A Node.js Express server connected to MongoDB using Mongoose, handling event capture, session aggregation, and heatmap retrieval.
3. **Frontend Dashboard (`frontend/`)**: A Next.js App Router application styled with premium custom Vanilla CSS (dark theme) featuring a Sessions journey explorer and interactive coordinates heatmaps.
4. **Interactive Demo Site (`frontend/src/app/demo`)**: A mock SaaS landing page embedded in the frontend app, using the tracking script to record live events.

---

## Technical Stack

- **Frontend**: Next.js (React), Lucide Icons
- **Backend**: Node.js, Express, CORS, Mongoose
- **Database**: MongoDB (Local service running on port `27017`)
- **Styling**: Vanilla CSS (Sleek dark theme)

---

## Directory Structure

```
casualfunnel/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   │   └── Event.js      # MongoDB event schema
│   │   ├── routes/
│   │   │   └── api.js        # Event, Session, Heatmap APIs
│   │   └── server.js         # Server setup, database connection
│   ├── public/
│   │   └── tracker.js        # Served static tracking script
│   ├── .env                  # Environment variables
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.js     # Shared shell layout with navigation
│   │   │   ├── page.js       # Analytics Dashboard UI
│   │   │   ├── globals.css   # Main dark-mode styling stylesheet
│   │   │   └── demo/
│   │   │       └── page.js   # SaaS landing page used to test tracking
│   │   └── package.json
└── README.md
```

---

## Setup & Running Locally

### 1. Prerequisites
- **Node.js**: `v22.x` or later.
- **MongoDB**: A running instance (defaults to `mongodb://localhost:27017/casualfunnel`).

### 2. Start the Backend Server
Navigate to the `backend/` folder, install dependencies, and run in development mode:
```bash
cd backend
npm install
npm run dev
```
The server will start on `http://localhost:5000`. The static tracker script will be hosted at `http://localhost:5000/static/tracker.js`.

### 3. Start the Frontend Server
Navigate to the `frontend/` folder, install dependencies, and run in development mode:
```bash
cd ../frontend
npm install
npm run dev
```
The application will launch on `http://localhost:3000`.

### 4. Optional: Populate Mock Analytics Data
To explore the visual dashboard and click heatmaps immediately with populated coordinate layouts:
- Open a third terminal inside the root workspace and run:
  ```bash
  node "C:\Users\gagan\.gemini\antigravity-ide\brain\3ce0cda3-a193-40ff-8c73-4b2ff5c93bc9\scratch\generate_mock_data.js"
  ```
  This seeds **54 mock events** representing coordinates clusters, user flows, and conversion metrics in the MongoDB database.

---

## Verifying the Event Tracking Flow

1. Open the **Interactive Demo Page**: `http://localhost:3000/demo` in a browser.
2. Click elements, switch between features tabs, expand FAQs, and fill out the newsletter form. These client actions trigger click coordinates tracking and SPA page views automatically.
3. Open the **Dashboard**: `http://localhost:3000/`.
4. Observe the session lists update in real-time, inspect user path history, and open the **Click Heatmaps** tab to see clicks overlay on top of the layout preview.

---

## Backend API Documentation

### `POST /api/events`
Receives and records events (supports single event or an array of events).
- **Body Schema**:
  ```json
  {
    "sessionId": "cf_sess_example123",
    "eventType": "click",
    "url": "http://localhost:3000/demo",
    "timestamp": "2026-06-22T07:00:00Z",
    "clickX": 540,
    "clickY": 280,
    "screenWidth": 1200,
    "screenHeight": 900,
    "elementSelector": "button#hero-btn-start",
    "elementText": "Start Free Trial"
  }
  ```

### `GET /api/sessions`
Returns list of unique sessions sorted by last activity, with event breakdowns and time spans.

### `GET /api/sessions/:sessionId/events`
Returns all chronological events for a specific session.

### `GET /api/heatmap?url=<encoded-url>`
Retrieves click events containing coordinates and element selectors for the specified page URL.

---

## Assumptions & Design Choices

- **Iframe Coordinates Alignment**: The click coordinates (`clickX`/`clickY`) are captured relative to the document top-left (`pageX`/`pageY`). To render these accurately on our dashboard preview, we load the page in an `iframe` set to `1200px` width, overlay an absolute layer, and scale the wrapper down using CSS `transform: scale()`. This allows all coordinate dots to align with page elements on any viewport size.
- **SPA Tracking (Single Page Apps)**: The tracker hooks into the browser history methods (`pushState` / `replaceState` / `popstate`). It automatically tracks page views when standard SPAs navigate, avoiding duplicate page view logs.
- **Session Duration**: The tracker stores the session ID in `localStorage` with a 30-minute inactivity expiration. Any new interaction during this window resets the timer.
