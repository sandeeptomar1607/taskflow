# TaskFlow — Task Management Application

A full-stack Task Management Application built with **FastAPI** (backend) and **React.js** (frontend).

---

## 🗂 Project Structure

```
taskapp/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py       # App settings (JWT secret, DB URL)
│   │   │   └── security.py     # Password hashing, JWT creation/validation
│   │   ├── routers/
│   │   │   ├── auth.py         # Register, Login, Me endpoints
│   │   │   └── tasks.py        # CRUD + pagination endpoints
│   │   ├── database.py         # SQLAlchemy engine & session
│   │   ├── models.py           # User & Task ORM models
│   │   ├── schemas.py          # Pydantic request/response schemas
│   │   └── main.py             # FastAPI app, CORS, router registration
│   ├── requirements.txt
│   └── start.sh
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── axios.js        # Axios instance with JWT interceptor
    │   ├── components/
    │   │   ├── ProtectedRoute.jsx
    │   │   └── TaskModal.jsx    # Create/Edit task modal
    │   ├── context/
    │   │   └── AuthContext.jsx  # Auth state management
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   └── Dashboard.jsx   # Main task management UI
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    └── start.sh
```

---

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+

### 1. Start the Backend

```
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend runs at: **http://localhost:8000**  
Swagger UI: **http://localhost:8000/docs**  
ReDoc: **http://localhost:8000/redoc**

### 2. Start the Frontend

```
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## Authentication

| Endpoint | Method | Description |
|---|---|---|
| `/api/auth/register` | POST | Register new user |
| `/api/auth/login` | POST | Login, returns JWT token |
| `/api/auth/me` | GET | Get current user (protected) |

**Token Usage:** All task endpoints require `Authorization: Bearer <token>` header.

---

## Task APIs

All task endpoints are protected and scoped to the authenticated user.

| Endpoint | Method | Description |
|---|---|---|
| `/api/tasks/` | GET | Get all tasks (paginated, filterable) |
| `/api/tasks/` | POST | Create new task |
| `/api/tasks/{id}` | GET | Get single task |
| `/api/tasks/{id}` | PUT | Update task |
| `/api/tasks/{id}` | DELETE | Delete task |

**Query Parameters for GET /api/tasks/:**
- `page` — page number (default: 1)
- `per_page` — items per page (default: 10, max: 50)
- `status` — filter by `Pending` or `Completed`

---

## Task Fields

| Field | Type | Description |
|---|---|---|
| `id` | int | Auto-generated |
| `title` | string | Required |
| `description` | string | Optional |
| `status` | enum | `Pending` / `Completed` |
| `due_date` | datetime | Optional ISO 8601 |
| `created_at` | datetime | Auto-generated |

---

## Frontend Pages

| Page | Route | Description |
|---|---|---|
| Login | `/login` | JWT login form |
| Register | `/register` | User registration |
| Dashboard | `/dashboard` | Task list, stats, CRUD actions |

### Dashboard Features
- **Stats panel** — Total / Pending / Completed counts
- **Sidebar navigation** — Filter by All / Pending / Completed
- **Task cards** — One-click status toggle, edit, delete
- **Task modal** — Create or edit with title, description, status, due date
- **Pagination** — 8 tasks per page with page navigation
- **Overdue indicator** — Red highlight for past-due pending tasks
- **Responsive** — Mobile-friendly layout

---

## Database

Uses **SQLite** by default (`taskapp.db` auto-created on first run).

To use **PostgreSQL**, update `DATABASE_URL` in `backend/app/core/config.py`:
```python
DATABASE_URL: str = "postgresql://user:password@localhost:5432/taskapp"
```

And install: `pip install psycopg2-binary`

---

## Security Notes

- Passwords hashed with `bcrypt`
- JWT tokens expire after 24 hours
- All task endpoints enforce user ownership (no cross-user data access)
- CORS configured for localhost dev (update for production)
- Change `SECRET_KEY` in `config.py` before deploying

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | FastAPI, SQLAlchemy, Pydantic v2 |
| Auth | python-jose (JWT), passlib (bcrypt) |
| Database | SQLite (dev) / PostgreSQL (prod) |
| Frontend | React 18, React Router v7 |
| HTTP Client | Axios |
| Build Tool | Vite |
