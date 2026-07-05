# Trọ Tốt — Nền tảng cho thuê nhà

A full-stack rental platform that connects landlords and tenants directly. Built to the PRD tech stack:

| Layer | Technology |
|---|---|
| Backend | Python + FastAPI |
| Frontend | React + TypeScript (Vite) |
| Database | MySQL |
| ORM | SQLAlchemy 2.0 |
| Migrations | Alembic |
| Auth | JWT (JSON Web Token) |

Features: register/login (tenant or landlord), search & filter listings, listing detail with gallery/amenities/map, save favorites, book a viewing, and full landlord management (create / edit / delete listings, toggle availability, approve/reject viewing requests). Ships with demo data.

---

## Project structure

```
Tro tot main/
├─ backend/                 FastAPI + SQLAlchemy + Alembic
│  ├─ app/
│  │  ├─ main.py            FastAPI app + CORS + routers
│  │  ├─ config.py          Settings (reads .env)
│  │  ├─ database.py        SQLAlchemy engine/session
│  │  ├─ models.py          Tables: users, properties, property_images, bookings, favorites
│  │  ├─ schemas.py         Pydantic request/response models
│  │  ├─ security.py        Password hashing + JWT
│  │  ├─ deps.py            Auth dependencies (current user / role guards)
│  │  ├─ seed.py            Demo data seeder
│  │  └─ routers/           auth, properties, favorites, bookings
│  ├─ alembic/              Migration environment + versions/0001_initial.py
│  ├─ requirements.txt
│  ├─ railway.json          Railway start command
│  └─ .env.example
└─ frontend/                React + TypeScript (Vite)
   ├─ src/
   │  ├─ App.tsx            App shell + routing between screens
   │  ├─ lib/               api client, types, theme, formatters
   │  ├─ components/        Header, PropertyCard, BookingModal, Toast, EmptyState
   │  └─ screens/           Auth, Search, Detail, Favorites, MyBookings,
   │                        LandlordListings, LandlordEditor, LandlordBookings
   ├─ package.json
   ├─ railway.json
   └─ .env.example
```

## Demo accounts (password `123456`)

- **Tenant:** `an@demo.vn`
- **Landlord:** `hanh@demo.vn` (and `dung@demo.vn`)

On the login screen you can also click the **“dùng thử nhanh”** demo buttons.

---

# Part 1 — Test it locally in VS Code

### Prerequisites (install once)

1. **[VS Code](https://code.visualstudio.com/)**
2. **[Python 3.11+](https://www.python.org/downloads/)** — during install on Windows, tick **“Add Python to PATH”**.
3. **[Node.js 20+](https://nodejs.org/)** (includes `npm`).
4. **A MySQL database.** You have two options:
   - **Easy (recommended):** create the free MySQL on Railway now (see Part 2, Step 2) and use its **public** connection URL for local testing too — no local install needed.
   - **Local install:** [MySQL Community Server](https://dev.mysql.com/downloads/mysql/) or [XAMPP](https://www.apachefriends.org/). Then create an empty database named `trotot`.

Open the `Tro tot main` folder in VS Code: **File → Open Folder…**. Then open a terminal with **Terminal → New Terminal**.

> Tip: install the VS Code extensions **Python** (Microsoft) and **ESLint** for a smoother experience.

### Step 1 — Start the backend (FastAPI)

In a terminal, from the `backend` folder:

```bash
cd backend

# 1. Create and activate a virtual environment
python -m venv .venv
# Windows (PowerShell):
.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Create your .env from the example, then edit DATABASE_URL + JWT_SECRET
copy .env.example .env        # Windows
# cp .env.example .env        # macOS/Linux
```

Open `backend/.env` and set:

```
DATABASE_URL=mysql+pymysql://USER:PASSWORD@HOST:PORT/DBNAME
JWT_SECRET=<paste a long random string>
CORS_ORIGINS=*
```

Generate a secret with: `python -c "import secrets; print(secrets.token_hex(32))"`

Then create the tables, load demo data, and run the server:

```bash
# 4. Create database tables
alembic upgrade head

# 5. Load demo data (users, listings, bookings)
python -m app.seed

# 6. Run the API
uvicorn app.main:app --reload
```

The API is now at **http://localhost:8000**. Open **http://localhost:8000/docs** to see and try every endpoint (interactive Swagger UI). Leave this terminal running.

### Step 2 — Start the frontend (React)

Open a **second** terminal (**＋** in the VS Code terminal panel), from the `frontend` folder:

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Create your .env
copy .env.example .env        # Windows  (cp on macOS/Linux)
```

`frontend/.env` should contain:

```
VITE_API_URL=http://localhost:8000
```

Then start it:

```bash
npm run dev
```

Open the URL it prints (usually **http://localhost:5173**). Log in with a demo account and click around — searching, saving, booking, and (as a landlord) posting/editing listings all talk to your local FastAPI backend.

### Step 3 — Quick checklist to confirm it works

- Log in as **Tenant** (`an@demo.vn`) → browse listings, use the filters, save one to **Tin đã lưu**, open a listing → **Đặt lịch xem nhà** → it appears in **Lịch xem của tôi**.
- Log out, log in as **Landlord** (`hanh@demo.vn`) → **Tin đăng của tôi** → **＋ Đăng tin mới**, then check **Yêu cầu xem** to approve/reject the tenant's booking.

If something fails, check the two terminals for red error text — that usually points at the cause (most often a wrong `DATABASE_URL` or the backend not running).

---

# Part 2 — Deploy on Railway

Railway will host **three** things in one project: a **MySQL** database, the **backend** (FastAPI), and the **frontend** (React). Push the code to GitHub first, then wire it up.

### Step 0 — Put the code on GitHub

1. Create a free account at **[github.com](https://github.com/)** and a new **empty** repository (e.g. `tro-tot`).
2. In VS Code terminal, from the `Tro tot main` folder:
   ```bash
   git init
   git add .
   git commit -m "Trọ Tốt full-stack app"
   git branch -M main
   git remote add origin https://github.com/<your-username>/tro-tot.git
   git push -u origin main
   ```

### Step 1 — Create a Railway project

1. Sign up at **[railway.com](https://railway.com/)** (log in with GitHub).
2. **New Project → Deploy from GitHub repo →** pick your `tro-tot` repo. Authorize Railway to access it if asked.

### Step 2 — Add the MySQL database

1. In your project, click **＋ New / Create → Database → Add MySQL**.
2. Railway provisions a MySQL instance. Click it → **Variables** tab: you'll see `MYSQL_URL` (and host/port/user/password). You don't need to copy anything by hand — you'll *reference* it in the next step.

### Step 3 — Configure the backend service

Railway may have created one service from your repo. Set it up as the **backend**:

1. Open the service → **Settings**:
   - **Root Directory:** `backend`
   - (Nixpacks auto-detects Python from `requirements.txt`; the start command is already defined in `backend/railway.json`.)
2. Open **Variables** and add:
   - `DATABASE_URL` = `${{MySQL.MYSQL_URL}}`  ← type this exactly; Railway substitutes the real MySQL URL. (The app auto-converts `mysql://` to the `mysql+pymysql://` driver form.)
   - `JWT_SECRET` = a long random string (run `python -c "import secrets; print(secrets.token_hex(32))"` locally to make one).
   - `CORS_ORIGINS` = `*`  (you'll tighten this in Step 5).
3. **Settings → Networking → Generate Domain** to get a public backend URL, e.g. `https://tro-tot-backend-production.up.railway.app`. **Copy it.**
4. Railway redeploys automatically. The start command runs `alembic upgrade head` (creates tables), then `python -m app.seed` (loads demo data), then starts the API. Check the **Deploy logs** for `Application startup complete`. Visit `https://<your-backend-url>/docs` to confirm.

### Step 4 — Add the frontend service

1. In the project: **＋ Create → GitHub Repo →** select the **same** repo again (this creates a second service).
2. Open it → **Settings**:
   - **Root Directory:** `frontend`
   - (Start command lives in `frontend/railway.json` — it builds and serves the static site.)
3. **Variables** → add:
   - `VITE_API_URL` = your backend URL from Step 3 (e.g. `https://tro-tot-backend-production.up.railway.app`).
   > ⚠️ Vite bakes this value in **at build time**, so it must be set **before** the build. If you change it later, trigger a redeploy.
4. **Settings → Networking → Generate Domain** to get your public app URL. Open it — the app should load and talk to the backend.

### Step 5 — Lock down CORS (recommended)

Back in the **backend** service → **Variables**, change `CORS_ORIGINS` from `*` to your frontend domain, e.g.:

```
CORS_ORIGINS=https://tro-tot-frontend-production.up.railway.app
```

Save → the backend redeploys. Done — your app is live. 🎉

---

## Common issues & fixes

| Symptom | Fix |
|---|---|
| Frontend loads but every action fails / “Không tải được” | `VITE_API_URL` is wrong or missing. Set it to the backend URL and **redeploy the frontend** (value is compiled in at build). |
| Backend deploy fails at `alembic upgrade head` | `DATABASE_URL` isn't set. Use `${{MySQL.MYSQL_URL}}` in the backend Variables. |
| Browser console shows a CORS error | Set `CORS_ORIGINS` on the backend to your exact frontend URL (or `*` while testing). |
| Login works but data is empty | The seeder only runs on the **first** deploy (it skips if users already exist). To reseed, drop the tables in MySQL and redeploy. |
| Local: `ModuleNotFoundError` | Make sure the virtual environment is activated and you ran `pip install -r requirements.txt`. |

## Notes

- **Alembic** manages schema changes. After editing `app/models.py`, create a new migration with
  `alembic revision --autogenerate -m "describe change"` and apply it with `alembic upgrade head`.
- **Prefer Vercel for the frontend?** You can host the `frontend` folder on Vercel instead of Railway: set the project's **Root Directory** to `frontend`, framework **Vite**, and add the `VITE_API_URL` environment variable pointing at your Railway backend. The backend + MySQL stay on Railway.
