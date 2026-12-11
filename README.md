# Vanilla Marketplace — Farm-Grown Vanilla, Spices & Ice Cream Recipes (React + FastAPI)

A full-stack e-commerce and culinary showcase built with **React 18 (Vite)** and **FastAPI + SQLAlchemy (SQLite)** featuring real farm-grown botanical photography, interactive vanilla pairing explorer, **20 storefront products across 9 categories**, **5 complete Ice Cream & Kulfi recipes with interactive ingredient checklists**, live cart & checkout workflows, separate User Login and Admin Login portals, order tracking, customer reviews, blog journal, embedded YouTube processing documentaries, contact/B2B forms, and a live-DB Botanical Chatbot.

## Demo Accounts & Promo Codes

- **User Login (`/login`):** `customer@vanillamarketplace.in` / `Customer@1234`
- **Admin Login (`/admin-login`):** `admin@vanillamarketplace.in` / `Admin@1234` (unlocks `/admin`)
- **Promo Codes:** `VANILLA10` (`10%` off orders ₹399+), `ORGANIC15` (`15%` off orders ₹999+)

## How to Run the Full Stack in VS Code

Open **`c:\Users\shrin\OneDrive\Desktop\Full stack project`** in **VS Code** (`File -> Open Folder...`):

### Option A: One-Command Launch (Easiest)
Open one VS Code terminal (`Ctrl + ~`) and run:
```powershell
.\start-app.ps1
```
This opens FastAPI (`http://127.0.0.1:8000`) in its own window and starts the React Vite server (`http://localhost:5173`) right in your VS Code terminal.

### Option B: Two Separate VS Code Terminals
- **Terminal 1 (FastAPI Backend — must run first):**
  ```powershell
  cd backend
  .\.venv\Scripts\python.exe -m pytest -v
  .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
  ```
- **Terminal 2 (React Frontend):**
  ```powershell
  cd frontend
  npm run build
  npm run dev
  ```

Open **`http://localhost:5173/`** in your browser (Swagger API Docs: `http://127.0.0.1:8000/docs`).
