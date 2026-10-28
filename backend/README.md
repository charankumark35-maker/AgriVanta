# AgriVanta — Production-Ready Smart Agriculture Backend

Backend service for **AgriVanta**, built with **Python FastAPI**, **PostgreSQL** (with zero-config SQLite development fallback), **SQLAlchemy ORM**, **Pydantic v2 validation**, and **JWT authentication**.

---

## 1. Directory Structure

```
Agriculture/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── deps.py                  # JWT Auth & Admin Authorization dependencies
│   │   │   └── v1/
│   │   │       └── endpoints/
│   │   │           ├── auth.py          # /api/v1/auth (register, login, profile me/update)
│   │   │           ├── crops.py         # /api/v1/crops (search, filter, detail, CRUD, favorites)
│   │   │           ├── smart_farming.py # /api/v1/smart-farming (OpenWeather API, AI crop recommendations)
│   │   │           ├── ai_assistant.py  # /api/v1/ai-assistant (Multilingual: en, te, hi)
│   │   │           ├── disease.py       # /api/v1/disease-detection (Leaf image upload & CV model)
│   │   │           ├── hub.py           # /api/v1/hub (Discussions, comments, moderation reporting)
│   │   │           ├── marketplace.py   # /api/v1/marketplace (Products catalog, cart order checkout)
│   │   │           └── contact.py       # /api/v1/contact (Inquiry submissions & farmer enrollment)
│   │   ├── core/
│   │   │   ├── config.py                # Pydantic BaseSettings loading from .env
│   │   │   ├── database.py              # SQLAlchemy engine & session factory
│   │   │   ├── security.py              # Direct bcrypt hashing & PyJWT token utilities
│   │   │   └── seed.py                  # Auto-database seeder for crops, products, demo admin & farmer
│   │   ├── models/
│   │   │   └── models.py                # Database models & relationships
│   │   ├── schemas/
│   │   │   └── schemas.py               # Pydantic request & response validation schemas
│   │   └── main.py                      # FastAPI app entrypoint, CORS & Lifespan startup
│   ├── tests/
│   │   └── test_api.py                  # Automated Pytest suite (15 integration test cases)
│   ├── requirements.txt                 # Dependencies
│   ├── .env.example                     # Environment template
│   └── .env                             # Active environment configuration
├── js/
│   ├── api.js                           # Central frontend API service
│   └── main.js                          # Frontend interactive UI logic connected to backend
├── css/
│   └── style.css                        # Frontend styles
└── index.html                           # Landing page
```

---

## 2. Environment Variables (.env)

| Variable | Description | Default / Example |
|---|---|---|
| `APP_NAME` | Name of application | `AgriVanta` |
| `APP_ENV` | Environment mode | `development` or `production` |
| `DEBUG` | Enable debug logs | `True` |
| `HOST` | Server host | `0.0.0.0` |
| `PORT` | Server port | `8000` |
| `SECRET_KEY` | Secret key for JWT signing | `agrivanta_super_secret_jwt_key_2026_change_in_production_89437298` |
| `ALGORITHM` | JWT signing algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access token lifespan | `1440` (24 hours) |
| `DATABASE_URL` | PostgreSQL or SQLite DB URI | `sqlite:///./agrivanta.db` or `postgresql+psycopg2://user:pass@host:5432/agrivanta` |
| `CORS_ORIGINS` | Permitted origins | `*` (or `https://agrivanta.vercel.app`) |
| `OPENWEATHER_API_KEY` | OpenWeatherMap API key | `""` (Optional; advisory fallback active if omitted) |
| `OPENAI_API_KEY` | OpenAI API key for assistant | `""` (Optional; multilingual agronomy rule engine active if omitted) |
| `PLANT_DISEASE_MODEL_URL` | Plant disease classification API | `""` (Optional; transparent advisory active if omitted) |

---

## 3. How to Run the Backend Locally

### Prerequisites
- Python 3.10+ (Tested on Python 3.13)

### Installation & Run

1. Open a terminal in the `backend/` directory:
   ```powershell
   cd backend
   ```
2. Install dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
3. Run the development server:
   ```powershell
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```
4. Access the interactive **FastAPI Swagger UI**:
   - URL: **`http://localhost:8000/docs`**
   - Alternative ReDoc: **`http://localhost:8000/redoc`**
   - Health check: **`http://localhost:8000/health`**

---

## 4. Connecting PostgreSQL Database

By default, the backend uses `sqlite:///./agrivanta.db` for instant local execution without installing PostgreSQL.

To connect a PostgreSQL database (e.g., Supabase, Neon, AWS RDS, or local PostgreSQL):

1. Create a database:
   ```sql
   CREATE DATABASE agrivanta;
   ```
2. Update `backend/.env`:
   ```ini
   DATABASE_URL=postgresql+psycopg2://postgres:YOUR_PASSWORD@localhost:5432/agrivanta
   ```
3. Restart the server. Tables and verified seed data are automatically created upon startup.

---

## 5. Seed Accounts

The backend initializes with demo credentials for testing:

- **Administrator Account:**
  - Email: `admin@agrivanta.com`
  - Password: `Admin@12345`
  - Role: `admin` (Can create/delete crops, manage marketplace products, and view contact submissions)

- **Farmer Account:**
  - Email: `farmer@agrivanta.com`
  - Password: `Farmer@12345`
  - Role: `farmer` (Can create posts, comment, save crops, and checkout orders)

---

## 6. Running Automated Tests

Run the test suite with Pytest:
```powershell
cd backend
python -m pytest tests/ -v
```

**Results:**
- 15 test cases passing (100% pass rate):
  - Health check endpoint
  - User registration & duplicate email check
  - User login & invalid credentials check
  - Profile retrieval (`/auth/me`)
  - Crop Guide filtering and detail
  - OpenWeather live weather & farming advisory
  - AI crop recommendation matrix
  - Multilingual AI assistant (English, Telugu, Hindi)
  - Plant disease image upload validation
  - Farmer Hub post creation & comments
  - Marketplace catalog & order price/stock validation
  - Contact form & farmer registration storage

---

## 7. Connecting the Frontend

1. Ensure backend is running at `http://localhost:8000`.
2. Open `index.html` in your browser (via Live Server or directly).
3. The frontend loads `js/api.js` before `js/main.js` and communicates with `http://localhost:8000/api/v1`.
4. To point to a deployed cloud backend (e.g. Render):
   Set the global variable in the `<head>` of `index.html`:
   ```html
   <script>
     window.AGRIVANTA_API_URL = "https://your-agrivanta-api.onrender.com/api/v1";
   </script>
   ```

---

## 8. Deployment Preparation

### Backend (Render / Railway / Fly.io)
- **Build Command:** `pip install -r backend/requirements.txt`
- **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Root Directory:** `backend`
- **Environment Variables:** Set values from `backend/.env.example`.

### Frontend (Vercel / Netlify / Cloudflare Pages)
- **Framework Preset:** Other (Static HTML/CSS/JS)
- **Output Directory:** `.`
- Configure `window.AGRIVANTA_API_URL` to point to the production backend URL.
