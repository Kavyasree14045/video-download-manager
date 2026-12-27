<<<<<<< HEAD
# StreamVault — Controlled Video Download Manager

A full-stack internship project demonstrating authenticated video downloads, server-enforced daily quotas, subscription-based limits, and a user's download history.

## Features

- Register and log in using JWT authentication.
- Passwords are hashed with bcrypt.
- Free plan: **1 successful download per UTC day**.
- Premium Basic: **5 downloads per UTC day** (configurable).
- Premium Pro: **20 downloads per UTC day** (configurable).
- The server checks the authenticated user's plan; clients cannot choose their own limit.
- Daily usage is reserved atomically in MongoDB, with a unique `(user, dateKey)` index to prevent concurrent requests from exceeding the limit.
- Each approved request creates a download history record with user, video, plan, and timestamp.
- Download history is shown in the profile-style “My downloads” section.
- Short-lived signed download links; the destination URL is read from the server-side video record.
- Helmet security headers, API rate limiting, input validation, and responsive UI.

## Technology

- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Node.js, Express
- Database: MongoDB + Mongoose
- Authentication: JWT + bcrypt
- Tests: Node.js built-in test runner

## Requirements

- Node.js 20+
- MongoDB local instance or MongoDB Atlas database

## Run locally (Windows / VS Code)

1. Extract the ZIP file.
2. Open the `video-download-manager` folder in Visual Studio Code.
3. Open **Terminal → New Terminal**.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Create your environment file by copying `.env.example` to `.env`.

   PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   Command Prompt:

   ```cmd
   copy .env.example .env
   ```

6. Edit `.env` and set `MONGODB_URI`, `JWT_SECRET`, and `DOWNLOAD_TOKEN_SECRET`. Use long random secrets; never commit `.env`.
7. Make sure MongoDB is running, or paste your MongoDB Atlas connection string into `MONGODB_URI`.
8. Seed sample videos and a demo account:

   ```bash
   npm run seed
   ```

9. Start the server:

   ```bash
   npm run dev
   ```

10. Open `http://localhost:5000`.

### Demo account

- Email: `demo@example.com`
- Password: `DemoPass123!`

The demo account is a free user. Its daily quota is one download. You can also register another account.

## Assign a premium plan (admin / local demo only)

The browser cannot upgrade its own account. After a user has registered, an administrator can change the plan from the project terminal:

```bash
node scripts/set-plan.js user@example.com premium_basic
```

Allowed plan keys are `free`, `premium_basic`, and `premium_pro`. This script is intended for a trusted administrator in the local internship demo. In a real paid product, update plans only after verifying a payment provider webhook or an authenticated admin action.

## Test the project

Run:

```bash
npm test
```

The included automated tests verify the configured plan limits and UTC date handling. Also perform these manual integration tests with the running MongoDB database:

1. Register a new account.
2. Download one video. Confirm the download is approved and appears under **My downloads**.
3. Attempt a second download on the same UTC date. The API should return HTTP `429`.
4. Check `GET /api/downloads/usage`; it should show `used: 1`, `limit: 1`, `remaining: 0`.
5. Check `GET /api/downloads/history`; the record should include the video, plan, and date.
6. Verify a logged-out user cannot request a download (HTTP `401`).

## API reference

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| POST | `/api/auth/register` | No | Create a free account |
| POST | `/api/auth/login` | No | Log in |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/videos` | No | List published videos |
| POST | `/api/downloads/:videoId` | Yes | Check quota and approve a download |
| GET | `/api/downloads/usage` | Yes | Today's plan usage |
| GET | `/api/downloads/history` | Yes | Download history |
| GET | `/api/downloads/file/:token` | Token | Validate short-lived download link and redirect |

Send the JWT as `Authorization: Bearer <token>` for protected endpoints.

## How the restriction works

1. The backend loads the user from the verified JWT. It does not trust a plan or limit sent by the browser.
2. The plan configuration in `src/config/plans.js` supplies the daily limit.
3. The backend calculates a UTC date key.
4. `DailyUsage` stores one counter per user and UTC date. The unique compound index ensures one counter row per user per day.
5. A conditional atomic MongoDB update increments the counter only when it is below the plan limit. Concurrent requests cannot both claim the final available slot.
6. If a slot is reserved, the backend creates a `Download` history record and issues a short-lived signed token.
7. If the limit has been reached, the backend responds with HTTP `429 Too Many Requests`.

### Change premium limits

Edit `src/config/plans.js`:

```js
premium_basic: { label: "Premium Basic", dailyLimit: 5 },
premium_pro: { label: "Premium Pro", dailyLimit: 20 }
```

The sample premium plans are configuration examples. The task brief only specifies that premium limits depend on the user's plan; replace these example numbers with the values given by your internship provider.

## Important production notes

- The included demo video sources are external sample media. Use only videos you own or have permission to distribute.
- For production, store media in private object storage (for example, an S3-compatible bucket) and stream through short-lived signed URLs. Do not expose private storage URLs.
- Premium plan assignment must be connected to a verified payment/subscription provider or an admin-only workflow. This demo intentionally does not let users upgrade themselves from the browser.
- The quota resets at 00:00 UTC. If the product requires India time, update `src/utils/date.js` and use one consistent timezone on every server instance.
- The app records an approved download when the server issues the authorized link. If a user closes the browser before the file transfer completes, the quota remains consumed. This is a deliberate simple policy for the internship demo; production systems may track transfer completion separately.
- The redirect-based demo delivery sends the browser to the configured sample source. For private video files, replace this with authenticated streaming/object-storage signed URL delivery.
- Add HTTPS, secure cookie/session strategy, monitoring, backups, and stricter production CORS before launch.

## Project structure

```text
video-download-manager/
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── scripts/
│   └── seed.js
├── src/
│   ├── config/
│   │   ├── db.js
│   │   └── plans.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── utils/
├── storage/videos/
├── tests/
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

## GitHub upload

Create a new public or private repository named `video-download-manager`. From the project folder run:

```bash
git init
git add .
git commit -m "Build controlled video download manager"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/video-download-manager.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username. Confirm that `.env` and `node_modules` are not uploaded.

## Deployment overview

Deploy the Node/Express app to Render or another Node hosting service, and use MongoDB Atlas for the database. Configure the environment variables in the hosting dashboard:

- `MONGODB_URI`
- `JWT_SECRET`
- `DOWNLOAD_TOKEN_SECRET`
- `DOWNLOAD_TOKEN_TTL`
- `CLIENT_ORIGIN`

Build command: `npm install`

Start command: `npm start`

After deployment, run the seed script once against the production database if you want the sample videos. Do not expose database credentials or JWT secrets in GitHub.
=======
# video-download-manager
A video download manager using Node.js, Express and MongoDB
>>>>>>> 50d89f04a7214e76b1197baa411d1d695bf9d93f
