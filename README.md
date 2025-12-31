# BeyondChats Article Enhancer System

A full-stack system that scrapes blog articles from BeyondChats, enhances them using Google Search results and LLM rewriting, and displays them in a modern React application.

## 🚀 Project Overview

This project consists of three main components:
1.  **Backend (Node.js/Express)**: Manages the database (SQLite) and exposes REST APIs. Includes a scraper service to fetch the oldest articles from BeyondChats.
2.  **Automation Worker (Node.js Script)**: A background process that picks up scraped articles, searches Google for relevant high-ranking content, scrapes those references, and uses an LLM (OpenAI) to rewrite and improve the original article.
3.  **Frontend (React + TailwindCSS)**: A clean, responsive web interface to browse articles and compare the Original vs. Enhanced versions.

## 🛠 Tech Stack

-   **Backend**: Node.js, Express, Sequelize, SQLite3, Cheerio (Scraping).
-   **Worker**: Node.js, OpenAI API, SerpApi (Google Search), Cheerio.
-   **Frontend**: React (Vite), TailwindCSS, React Router, Axios.

## 📂 Directory Structure

```
/assign
  /backend       # Express Server & API
  /worker        # Automation Script
  /frontend      # React UI
```

## ⚙️ Local Setup Instructions

### Prerequisites
- Node.js (v16+) installed.
- API Keys for **OpenAI** and **SerpApi** (optional, mock mode will run without them).

### 1. Setup Backend
```bash
cd backend
npm install
npm start
```
*The server will start on `http://localhost:3000` and create `database.sqlite` automatically.*

### 2. Trigger Initial Scrape
Once the backend is running, you can trigger the scraping of the 5 oldest articles via an API call (e.g., using Postman or Curl), or simply rely on the default empty state until you do so.
```bash
# Windows PowerShell
Invoke-RestMethod -Method Post -Uri "http://localhost:3000/api/scrape"
```
*This fetches articles from BeyondChats and saves them to the DB with status 'scraped'.*

### 3. Run Automation Worker
Create a `.env` file in the `worker` directory with your keys (optional):
```env
OPENAI_API_KEY=sk-...
SERPAPI_KEY=...
BACKEND_URL=http://localhost:3000/api
```
Run the worker:
```bash
cd worker
npm install # if not already done
npm start
```
*The worker will process pending articles, enhance them, and update the backend.*

### 4. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```
*Access the UI at `http://localhost:5173`.*

## 🔄 Data Flow Architecture

```mermaid
graph TD
    User[User / Client] -->|View| Frontend[React Frontend]
    Frontend -->|REST API| Backend[Express Server]
    Backend -->|Read/Write| DB[(SQLite Database)]
    
    Trigger[Admin / Cron] -->|Start| Scraper[Scraper Service]
    Scraper -->|Scrape| BeyondChats[BeyondChats Blog]
    Scraper -->|Save| Backend
    
    Worker[Automation Worker] -->|Fetch Pending| Backend
    Worker -->|1. Search| Google[Google Search API]
    Worker -->|2. Scrape References| TopResults[Top Ranking Blogs]
    Worker -->|3. Enhance| LLM[OpenAI LLM]
    Worker -->|4. Update| Backend
```

## 🔗 Live Demo / Links
- Frontend Local: http://localhost:5173
- Backend Local: http://localhost:3000

## 🧪 Testing Edge Cases
- **No Search Results**: Worker skips enhancement.
- **No API Keys**: System falls back to "Mock" mode, simulating the enhancement process with dummy text to ensure the flow is demonstrable.
- **Scraping Errors**: Handled gracefully with error logging.

---
*Built with ❤️ for the Internship Assessment.*
