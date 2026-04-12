# Courzes 

A cloud-based course management web app built with Node.js, Express, and EJS — deployed on IBM Cloud.  
Students can track all their enrolled, ongoing, and completed courses in one place.

---

## Features

- **Authentication** — Sign up / log in with username & password. Google OAuth supported as a bonus.
- **Dashboard** — Shows all courses currently enrolled marked as *Ongoing*.
- **All Courses** — Full list of every course with Add, Edit, Delete, and View actions.
- **Course Status Toggle** — Switch any course between `Enroll`, `Ongoing`, and `Completed`.
- **Search** — Filter courses by name in real time.
- **Profile** — View and edit your details (name, branch, semester, register number, password).
- **REST API** — Five clean endpoints for full CRUD on courses (testable via Postman).
- **Session Storage** — Course changes persist per session; seed data loaded from JSON file.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Templating | EJS |
| Auth | express-session + bcryptjs + passport.js |
| Google OAuth | passport-google-oauth20 |
| Storage | JSON files + session |
| Deployment | IBM Cloud Foundry |

---

## Project Structure

```
courzes/
├── app.js                        # Express server entry point
├── manifest.yml                  # IBM Cloud config
├── package.json
├── .env.example                  # Environment variable template
│
├── middleware/
│   ├── auth.js                   # Session guard (ensureAuthenticated / ensureGuest)
│   └── passport.js               # Local + Google OAuth strategies
│
├── routes/
│   ├── auth.js                   # Signup, login, logout, profile, Google OAuth
│   ├── courses.js                # REST API + page routes
│   ├── courseStore.js            # Session-based course storage
│   └── userStore.js              # JSON file-based user persistence
│
├── data/
│   ├── courses.json              # Seed course data (pre-loaded on first session)
│   └── users.json                # Registered users (grows on signup)
│
├── views/                        # EJS templates
│   ├── index.ejs                 # Splash / landing page
│   ├── login.ejs
│   ├── signup.ejs
│   ├── dashboard.ejs             # Enrolled (Ongoing) courses
│   ├── all-courses.ejs           # All courses with CRUD UI
│   ├── profile.ejs
│   ├── 404.ejs
│   └── partials/
│       ├── head.ejs
│       ├── topbar.ejs
│       ├── sidenav.ejs
│       └── course-modal.ejs      # Shared Add / Edit / View / Delete modals
│
└── public/
    ├── css/
    │   ├── style.css             # Main stylesheet
    │   └── splash.css            # Landing page styles
    └── js/
        ├── main.js               # Sidenav, search, flash messages
        └── courses.js            # All course CRUD interactions + API calls
```

---

## Local Setup

### Prerequisites

- Node.js v18 or higher
- npm

### 1. Clone the repo

```bash
git clone https://us-south.git.cloud.ibm.com/23bcs030/Group32FinalProject
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Add `.env`:

```
SESSION_SECRET=any-long-random-string
PORT=3000

GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
```

### 4. Run the app

```bash
node app.js
# or for auto-reload during development:
npx nodemon app.js
```

Open **http://localhost:3000** in your browser.

---

## Google OAuth Setup

### Step 1 — Google Cloud Console

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project (e.g. `Courzes`)
3. Navigate to **APIs & Services → OAuth consent screen**
   - User type: **External**
   - Fill in App name, support email, developer email
   - Add your Google account as a **Test user** under Audience
4. Navigate to **APIs & Services → Credentials**
   - Click **+ Create Credentials → OAuth client ID**
   - Application type: **Web application**
   - Add Authorized redirect URIs:
     - `http://localhost:3000/auth/google/callback` (local)
     - `https://your-app.mybluemix.net/auth/google/callback` (IBM Cloud)
5. Copy the **Client ID** and **Client Secret**

### Step 2 — Add to your project

Paste into your `.env` file:

```
GOOGLE_CLIENT_ID=paste-here
GOOGLE_CLIENT_SECRET=paste-here
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
```

The **Continue with Google** button appears automatically once these are set.

---

## REST API Reference

All endpoints require the user to be logged in (session-authenticated).  
Base URL: `http://localhost:3000`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/courses` | Return all courses in session |
| `GET` | `/api/course/:id` | Return a single course by ID |
| `POST` | `/api/course` | Add a new course |
| `PUT` | `/api/course/:id` | Edit an existing course |
| `DELETE` | `/api/course/:id` | Delete a course |

### Course Object

```json
{
  "id": "uuid-string",
  "title": "Cloud Computing",
  "code": "CS401",
  "professor": "Dr. Ramesh Kumar",
  "branch": "CSE",
  "semester": "7",
  "credits": 4,
  "details": "Course description...",
  "status": "ongoing"
}
```

`status` must be one of: `enroll` | `ongoing` | `completed`

### Example Postman Requests

**Add a course (POST /api/course)**
```json
{
  "title": "Artificial Intelligence",
  "code": "CS501",
  "professor": "Dr. Sample",
  "branch": "CSE",
  "semester": "8",
  "credits": 4,
  "details": "AI fundamentals and applications.",
  "status": "enroll"
}
```

**Edit a course (PUT /api/course/:id)**
```json
{
  "status": "ongoing"
}
```

> Note: You must first log in via the browser to establish a session, then use Postman with that same session cookie.

---

## Pages Overview

| Route | Description |
|---|---|
| `/` | Splash / landing page |
| `/signup` | Create a new account |
| `/login` | Log in (username/password or Google) |
| `/dashboard` | Home — shows Ongoing courses |
| `/courses` | All courses with Add/Edit/Delete |
| `/profile` | View and edit your profile |
| `/logout` | Signs out and destroys session |

---

## Notes

- Course data is stored **per session**. Seed courses from `data/courses.json` are loaded into your session on first login. Changes (add/edit/delete) persist for the duration of the session.
- User accounts in `data/users.json` **do** persist across server restarts.

---

### Team members

23bcs030 Bhoomika Mannur
23bec044 Saagarika Ural