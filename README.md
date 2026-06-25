# DeutscheReading parallel text learning application

An interactive parallel reading web application designed for learning German through synchronized side-by-side lyrics/text highlights.

## Technologies
- **Frontend**: React (Vite, Tailwind CSS, Lucide icons)
- **Backend**: Python (FastAPI, Uvicorn, Psycopg2-binary)
- **Database**: PostgreSQL (JSONB format for pre-generated token mappings)
- **DevOps**: Docker, GitHub Actions CI

---

## Setup & Running Locally

Follow these steps to run the application on your system:

### 1. Initialize environment file
```bash
cp .env.example .env
```

### 2. Build and spin up the containers
This launches the PostgreSQL database, FastAPI backend, and React/Vite dev server:
```bash
docker compose up --build -d
```

Wait a few seconds for the database and services to initialize fully.

### 3. Run the database seed script
Populate the database with the pre-mapped lyrics for "O Tannenbaum":
```bash
docker compose exec backend python /app/db-init/seed.py
```

### 4. Open the Web Application
Access the app in your browser:
- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## Interacting with the Parallel Reader
- **Desktop (Hover)**: Hover over any German word or English word to see its translation highlighted instantly in yellow in the opposite column.
- **Mobile (Tap)**: Tap on any word to toggle its highlight.
- **Responsive Layout**: On mobile and tablet screens, the layout shifts from side-by-side columns to stacked blocks.
