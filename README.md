# Full-Stack Web Application

Two complete projects in one repository.

---

## Project 1 — Task Manager (Flask + MySQL)

A production-ready task management app with user authentication and full CRUD.

### Stack
- Backend: Python Flask
- Database: MySQL
- Frontend: HTML + CSS + Vanilla JavaScript
- Auth: JWT tokens + bcrypt password hashing

### Folder Structure
```
├── main.py           ← Flask entry point
├── config/           ← DB connection + JWT auth
├── models/           ← User and Task models
├── routes/           ← /signup /login /logout /tasks
├── static/           ← CSS and JS files
├── templates/        ← index.html + dashboard.html
├── database/         ← MySQL schema
└── setup_db.py       ← One-time DB setup script
```

### Setup & Run
```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Configure database
# Edit .env with your MySQL credentials

# 3. Initialize database
python setup_db.py

# 4. Run the app
python main.py
```
Open: http://localhost:5000

---

## Project 2 — Hugging Face Space (FastAPI + Docker)

A minimal full-stack app ready to deploy on Hugging Face Spaces.

### Stack
- Backend: FastAPI
- Frontend: HTML + JavaScript (fetch API)
- Deployment: Docker on Hugging Face Spaces (port 7860)

### Folder Structure
```
hf-space/
├── app.py            ← FastAPI backend
├── requirements.txt  ← Dependencies
├── Dockerfile        ← Docker config
└── templates/
    └── index.html    ← Frontend UI
```

### Run Locally
```bash
cd hf-space
pip install -r requirements.txt
uvicorn app:app --host 0.0.0.0 --port 7860
```
Open: http://localhost:7860

### Deploy to Hugging Face Spaces
1. Go to https://huggingface.co/new-space
2. Select SDK: **Docker**
3. Upload all files from `hf-space/` folder
4. HF auto-builds and deploys

### API Endpoints
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/` | Serves frontend HTML |
| POST | `/api` | Accepts `{"name":"..."}` returns greeting |
| GET | `/health` | Returns `{"status":"ok"}` |

---

## Environment Variables

Create a `.env` file in the root (never commit this):
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=taskmanager
JWT_SECRET=your_secret_key
```
