# Step-by-step implementation guide

## Step 1 — Understand the requirement
A free user can download one video per UTC calendar day. Premium plan limits are stored in one central configuration file. The server, not the browser, makes the decision.

## Step 2 — Set up tools
Install Node.js 20+, Visual Studio Code, Git, and MongoDB Community Server or create a MongoDB Atlas cluster. In VS Code open this folder and use the integrated terminal.

## Step 3 — Install packages
Run `npm install`. Express creates the API server; Mongoose connects MongoDB; bcrypt hashes passwords; JWT authenticates requests; Helmet adds security headers; express-rate-limit limits API request bursts.

## Step 4 — Configure secrets
Copy `.env.example` to `.env`. Add your MongoDB URI and long random secrets. Never share or commit `.env`.

## Step 5 — Understand the database
`User` stores account and plan. `Video` stores published video metadata and its server-controlled source URL. `DailyUsage` stores the daily counter. `Download` stores the download history including the plan used at the time.

## Step 6 — Understand the quota service
`src/services/downloadService.js` reserves a daily slot using an atomic conditional MongoDB update. The unique index on `(user, dateKey)` prevents duplicate daily counter documents. If the quota is full, the service throws a 429 limit error.

## Step 7 — Understand the API
The browser sends a download request to `POST /api/downloads/:videoId`. JWT middleware identifies the account. The controller checks the video, asks the service to reserve a slot, writes the history row, and returns a short-lived signed URL.

## Step 8 — Run the app
Run `npm run seed`, then `npm run dev`, then visit `http://localhost:5000`. Register or use the demo login.

## Step 9 — Verify the free limit
Download one video. It should appear under My downloads. Attempt another video on the same UTC day. The server should reject it with HTTP 429.

## Step 10 — GitHub
Initialize Git, commit the project, create a GitHub repository and push `main`. Check that `.env` is ignored.

## Step 11 — Deploy
Create MongoDB Atlas database, deploy the Node app, set environment variables in the host dashboard, seed sample videos once, and test the deployed URL.

## What to explain to your internship mentor
- Why plan limits must be checked on the backend.
- Why passwords are hashed.
- How JWT identifies a logged-in user.
- How the unique index and atomic update prevent concurrent quota bypass.
- Why download history stores the plan and timestamp.
- Why media should be stored privately and served with short-lived signed URLs in production.

## Step 12 — Test premium limits
Register a second user, then use the trusted local terminal to assign `premium_basic`:

`node scripts/set-plan.js seconduser@example.com premium_basic`

That account should be allowed up to five downloads per UTC day. Do not create a public endpoint that lets users set their own plan.
