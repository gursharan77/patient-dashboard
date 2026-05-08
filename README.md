# Patient Dashboard — Full-Stack Application

A full-stack Patient Registration Dashboard built with **Angular 19** (standalone components, signals), **Node.js + TypeScript** (Express.js REST API), **MongoDB** (via Mongoose), and **PrimeNG** for UI.

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Frontend | Angular (standalone, signals) | 19.x |
| UI / Styling | PrimeNG + SCSS | 17.x |
| Backend | Node.js + Express.js | 24 LTS |
| Language | TypeScript (strict mode) | 5.x |
| Database | MongoDB (Atlas Free or Community) | Latest |
| ODM | Mongoose | 8.x |
| Charts | PrimeNG `p-chart` (Chart.js) | Latest |

---

## Project Structure

```
patient-dashboard/
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── patients.routes.ts
│   │   │   └── stats.routes.ts
│   │   ├── models/
│   │   │   └── patient.model.ts
│   │   ├── data/
│   │   │   └── seed.ts
│   │   └── index.ts
│   ├── .env.example
│   ├── tsconfig.json
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── pages/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── patient-form/
│   │   │   │   └── patient-detail/
│   │   │   ├── shared/
│   │   │   │   ├── components/
│   │   │   │   │   ├── spinner/
│   │   │   │   │   └── status-badge/
│   │   │   │   └── services/
│   │   │   │       └── patient.service.ts
│   │   │   ├── models/
│   │   │   │   └── patient.model.ts
│   │   │   ├── app.component.ts
│   │   │   ├── app.config.ts
│   │   │   └── app.routes.ts
│   │   ├── styles.scss
│   │   ├── index.html
│   │   └── main.ts
│   ├── angular.json
│   ├── tsconfig.json
│   └── package.json
│
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (v24 LTS recommended)
- **npm** v9+
- **MongoDB** — choose one:
  - [MongoDB Atlas](https://www.mongodb.com/atlas) (free tier — recommended)
  - [MongoDB Community Server](https://www.mongodb.com/try/download/community) (local install)

---

## Environment Setup

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/patient-dashboard.git
cd patient-dashboard
```

### 2. Configure the backend `.env`

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and fill in your MongoDB connection string:

```env
# MongoDB Atlas example:
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/patient-dashboard?retryWrites=true&w=majority

# Local MongoDB example:
MONGODB_URI=mongodb://localhost:27017/patient-dashboard

PORT=3000
```

> ⚠️ **Never commit `.env` to version control.** It is already in `.gitignore`.

---

## Running the Backend

```bash
# From the project root:
cd backend

# Install dependencies
npm install

# Seed the database with 20 sample patients
npm run seed

# Start the development server (with hot-reload)
npm run dev
```

The API will be available at **http://localhost:3000**.

### Available API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/patients` | List patients (supports `?search=`, `?status=`, `?page=`, `?pageSize=`) |
| `GET` | `/api/patients/:id` | Get a single patient by ID |
| `POST` | `/api/patients` | Create a new patient |
| `PUT` | `/api/patients/:id` | Update patient status |
| `GET` | `/api/stats` | Get dashboard statistics |
| `GET` | `/health` | Health check |

### Build for production

```bash
npm run build
npm start
```

---

## Running the Frontend

Open a **new terminal** (keep the backend running):

```bash
# From the project root:
cd frontend

# Install dependencies
npm install

# Start the Angular dev server
npm start
```

The app will be available at **http://localhost:4200**.

> The Angular dev server is configured with a proxy (`src/proxy.conf.json`) so that `/api` requests are forwarded to the backend on port 3000 — no CORS issues during development.

### Build for production

```bash
npm run build
```

Output is placed in `dist/patient-dashboard-frontend/`.

---

## Features

### Dashboard (`/dashboard`)
- **Summary cards** — Total, Active, Pending, Inactive patient counts
- **Pie chart** — Visual breakdown of patient statuses using PrimeNG `p-chart`
- **Searchable, filterable, paginated table** — search by name/email, filter by status, page sizes: 5 / 10 / 25
- **Loading spinner** overlay on all API calls
- **Error toasts** for failed requests
- **+ Add Patient** button navigating to the registration form

### Add Patient (`/patients/new`)
- Reactive Form with full validation:
  - All fields required
  - Email format validated
  - Date of birth must be a past date
- Inline validation messages appear on submit attempt
- Success → navigates back to dashboard with a success toast
- API error → toast shown, form stays populated
- Submit button shows a spinner while the request is in flight

### Patient Detail (`/patients/:id`)
- Read-only card displaying all patient information
- Calculates and displays patient age
- Status dropdown — saving happens automatically on change (calls `PUT /api/patients/:id`)
- Loading spinner while fetching; error toast on failure
- Back button returns to the dashboard

---

## Design Decisions

- **Standalone components** — no `NgModule` used anywhere; all components use `standalone: true`
- **Angular signals** (`signal()`, `computed()`) for all local component state
- **`PatientService`** handles all HTTP calls — components never use `HttpClient` directly
- **Typed Observables** — all service methods declare explicit return types
- **Lazy-loaded routes** — each page is code-split using `loadComponent`
- **Reactive Forms** for the Add Patient form with meaningful validators
- **TypeScript strict mode** — `noImplicitAny`, `strictNullChecks`, no `any` types used
- **Debounced search** — 400ms debounce on the search input to avoid excessive API calls

---

## Seeding the Database

The seed script populates 20 realistic patient records across all three statuses:

```bash
cd backend
npm run seed
```

> Running the seed again will **clear** existing patients before re-seeding.

---

## Git Workflow

Commit history follows logical, feature-based increments:

1. `chore: scaffold backend and frontend project structure`
2. `feat(backend): add Patient Mongoose model with typed interfaces`
3. `feat(backend): implement GET/POST/PUT /api/patients endpoints`
4. `feat(backend): implement GET /api/stats endpoint`
5. `feat(backend): add database seed script with 20 sample patients`
6. `feat(frontend): configure Angular app with standalone components and lazy routes`
7. `feat(frontend): add PatientService with typed HTTP methods`
8. `feat(frontend): implement Dashboard page with stats, chart, and paginated table`
9. `feat(frontend): implement Add Patient form with Reactive Forms validation`
10. `feat(frontend): implement Patient Detail page with status update`
11. `style: add global SCSS styles and PrimeNG theme`
12. `docs: add README with full setup instructions`

---

## Troubleshooting

**MongoDB connection failed**
- Verify `MONGODB_URI` in `backend/.env` is correct
- For Atlas: ensure your IP is whitelisted in Network Access
- For local: ensure `mongod` service is running

**Port already in use**
- Backend default: `3000` — change `PORT` in `.env`
- Frontend default: `4200` — use `npm start -- --port 4201`

**`npm install` fails**
- Ensure Node.js 18+ is installed: `node --version`
- Clear cache: `npm cache clean --force` then retry
