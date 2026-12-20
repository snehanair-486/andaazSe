# Andaaz Se

> *Every family recipe has a story. Now it has a format.*

**Andaaz Se** is a full-stack, AI-powered family recipe preservation platform designed to transform spoken cooking instructions from grandparents and loved ones into structured, beginner-friendly digital recipes. Built with multilingual Indian home cooking in mind (English, Hindi, and Tamil), it preserves both the organized recipe card and the original voice recording and transcript behind it.

---

## Table of Contents

- [Overview & Problem Statement](#overview--problem-statement)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Folder Structure](#project-folder-structure)
- [API Endpoints](#api-endpoints)
- [Installation & Local Setup](#installation--local-setup)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Database & Storage](#database--storage)
- [AWS Services Used](#aws-services-used)
- [Proposed AWS Architecture](#proposed-aws-architecture)
- [Security Measures](#security-measures)
- [Screenshots](#screenshots)
- [Future Enhancements](#future-enhancements)
- [Contributors](#contributors)

---

## Overview & Problem Statement

Traditional family recipes rarely exist as neat checklists. They live in informal conversations filled with intuitive measurements such as *"ek mutthi"*, *"thoda ghee"*, *"andaaz se"*, or *"konjam"*. When elders pass on cooking knowledge verbally, beginners often struggle to recreate the dish accurately—and over time, those unwritten recipes and voice memories risk being lost.

**Andaaz Se** bridges that gap by allowing families to:
1. Record or upload someone explaining a recipe naturally in their preferred language.
2. Transcribe the recording directly into editable text using **Groq Whisper**.
3. Structure the narration into clean ingredients, step-by-step instructions, family tips, uncertain details, and follow-up clarification questions using a **Groq Chat Completions** model—without inventing unstated quantities or cooking times.
4. Match a dish-accurate cover photograph (or fall back to a clean cookbook placeholder rather than an unrelated photo).
5. Save, browse, edit, search, and cook recipes hands-free in a persistent **SQLite** family cookbook.

---

## Key Features

- **Voice Recording & Audio Upload (`/record`)**
  - Live browser recording via the **MediaRecorder API** with timer, animated waveform feedback, playback preview, and re-record controls.
  - Drag-and-drop upload for `MP3`, `WAV`, `M4A`, `WebM`, `OGG`, `FLAC`, and `AAC` audio files (up to `25 MB`).
  - Language selector supporting **English**, **Hindi**, and **Tamil**.
- **Real Speech-to-Text Transcription**
  - Sends uploaded recordings to Groq's Whisper model (`whisper-large-v3-turbo`) through the Express backend.
  - Displays the returned transcript for review and manual editing before recipe extraction, with retry support without re-uploading.
- **AI Recipe Archivist & Structured Extraction (`/processing`)**
  - Uses Groq Chat Completions (`GROQ_MODEL`, configured as `qwen/qwen3.8-27b`) with JSON object mode and schema validation.
  - Preserves vague expressions verbatim instead of hallucinating quantities, times, or servings.
  - Flags `uncertainDetails` and generates `clarificationQuestions` to ask the cook next time.
  - Lets users review and edit every field before explicitly saving to SQLite.
- **Dish-Relevant Cover Image Selection**
  - Matches exact verified local dish images where available (`public/images/`).
  - For all other dishes, expands descriptive search queries from the recipe title, ingredients, and description, then queries **TheMealDB** and **Wikipedia `pageimages`** with strict relevance scoring (filtering out mismatched sauces, meat dishes for vegetarian recipes, non-food entries, and branded/logo-heavy plates).
  - Downloads and caches validated images locally in `backend/uploads/images/` and serves them at `/api/images/:fileName` so every page displays the exact same saved cover image.
  - Falls back to a clean default placeholder (`image: null`) instead of assigning a random food photo.
- **Persistent Family Cookbook & Dashboard (`/`, `/dashboard`, `/cookbook`)**
  - Single SQLite-backed source of truth across Landing Page, Dashboard, Cookbook, and Recipe Details.
  - Pre-seeded once with 6 sample Indian family recipes (*Gajar Ka Halwa*, *Aloo Paratha*, *Paneer Butter Masala*, *South Indian Sambar*, *Grandma's Special Kheer*, and *Ghar Ki Dal Tadka*) using an idempotent migration marker so existing user data is never overwritten.
  - Live search (by title, ingredients, contributor, category, region, or transcript) and language filter pills with counts.
- **Recipe Details & Hands-Free Cooking Mode (`/recipe/:id`)**
  - Checkable ingredient list with copy-to-clipboard and print support.
  - Original transcript viewer with embedded audio playback for recorded recipes.
  - Full-screen **Cooking Mode** with large typography, keyboard navigation (`←` / `→` / `Esc`), and collapsible ingredients drawer.
  - Full edit and delete workflows connected to SQLite (keeping unsaved modal edits open if an API request fails).

---

## Technology Stack

### Frontend
| Technology | Purpose |
| --- | --- |
| **React 19** | Component-based UI and hooks |
| **Vite 6** | Dev server and production bundler |
| **JavaScript (ES Modules)** | Application logic |
| **Tailwind CSS v4** | Utility-first responsive styling |
| **React Router DOM v7** | Client-side routing |
| **Lucide React** | UI icons |
| **MediaRecorder API** | Browser-native microphone audio recording |

### Backend
| Technology | Purpose |
| --- | --- |
| **Node.js & Express 4** | REST API server and middleware |
| **better-sqlite3 (v13)** | Embedded local SQLite database with WAL mode |
| **Multer (v2)** | Audio upload handling, MIME/extension validation, and size limits |
| **groq-sdk (v1)** | Official Groq Node.js SDK for speech-to-text and chat completions |
| **cors** | Local frontend origin access control |
| **dotenv** | Environment variable loading from `backend/.env` |

### External APIs
| Service | Purpose |
| --- | --- |
| **Groq API (`whisper-large-v3-turbo`)** | Multilingual audio transcription |
| **Groq API (`qwen/qwen3.8-27b`)** | Structured recipe JSON extraction and image query expansion |
| **TheMealDB API** *(free, no key)* | Food photography lookup for exact matching dishes |
| **Wikipedia Action API (`pageimages`)** *(free, no key)* | Broad dish photography lookup with relevance scoring |

---

## System Architecture

```mermaid
flowchart LR
    User["User (Browser)"] --> FE["React + Vite Frontend<br/>(localhost:5173)"]
    FE -- "REST API (JSON / Multipart Audio)" --> BE["Express.js Backend<br/>(localhost:5000)"]
    BE -- "Read / Write (Parameterized SQL)" --> DB[("SQLite Database<br/>backend/data/andaaz_se.db")]
    BE -- "Audio & Cached Cover Images" --> FS[("Local Filesystem<br/>backend/uploads/")]
    BE -- "Speech-to-Text (whisper-large-v3-turbo)" --> GroqSTT["Groq Audio API"]
    BE -- "Recipe Structuring (qwen/qwen3.8-27b)" --> GroqLLM["Groq Chat API"]
    BE -- "Dish Photo Search" --> ImgAPIs["TheMealDB & Wikipedia APIs"]
```

---

## Project Folder Structure

```text
andaazSe/
├── .env.example                 # Optional frontend API base URL template
├── .gitignore                   # Excludes .env, node_modules, dist, DB & uploads
├── index.html                   # HTML entry point & Google Fonts
├── package.json                 # Frontend dependencies & scripts
├── vite.config.js               # Vite & Tailwind v4 configuration
├── README.md                    # Project documentation
├── public/
│   └── images/                  # Verified local Indian food & hero photographs
├── src/
│   ├── App.jsx                  # App shell & React Router routes
│   ├── index.css                # Tailwind v4 theme tokens & cookbook styles
│   ├── main.jsx                 # React root & providers
│   ├── components/
│   │   ├── AudioRecorder.jsx    # MediaRecorder capture & file upload dropzone
│   │   ├── CategoryFilter.jsx   # Filter pill rail with counts
│   │   ├── CookingMode.jsx      # Full-screen step-by-step cooking view
│   │   ├── Footer.jsx           # Site footer
│   │   ├── Navbar.jsx           # Responsive header & mobile drawer
│   │   ├── ProgressSteps.jsx    # Extraction progress indicator
│   │   ├── RecipeCard.jsx       # Reusable recipe card with placeholder fallback
│   │   ├── RecipeEditorModal.jsx# Modal editor for ingredients, steps & metadata
│   │   ├── RecipeGrid.jsx       # Responsive card grid
│   │   ├── SearchBar.jsx        # Clearable search input
│   │   └── ToastBanner.jsx      # Transient status notifications
│   ├── context/
│   │   └── RecipeContext.jsx    # Shared SQLite-backed recipe state & workflow state
│   ├── data/
│   │   └── mockRecipes.js       # Language options, category list & hero/story image refs
│   ├── pages/
│   │   ├── LandingPage.jsx      # Hero, How It Works, Andaaz preview & featured recipes
│   │   ├── Dashboard.jsx        # Archive stats, recently added, search & filters
│   │   ├── RecordRecipe.jsx     # Record/upload → transcribe → review transcript
│   │   ├── ProcessingPage.jsx   # Groq extraction, uncertain details & save review
│   │   ├── RecipeDetails.jsx    # Full recipe view, audio playback & Cooking Mode
│   │   └── Cookbook.jsx         # Saved family cookbook with edit/delete actions
│   ├── services/
│   │   ├── api.js               # Typed fetch wrapper for backend REST endpoints
│   │   └── recipeProcessor.js   # Processing stage labels
│   └── utils/
│       └── recipeAdapter.js     # API payload & display URL normalization
└── backend/
    ├── .env.example             # Backend environment variable template
    ├── package.json             # Backend dependencies & scripts
    ├── data/                    # Auto-created SQLite DB (gitignored)
    │   └── .gitkeep
    ├── uploads/                 # Local audio files & cached cover images (gitignored)
    │   └── .gitkeep
    └── src/
        ├── app.js               # Express app, CORS, routes & error handlers
        ├── server.js            # Startup, DB initialization & graceful shutdown
        ├── config/
        │   ├── database.js      # SQLite schema, non-destructive migrations & seed marker
        │   ├── env.js           # dotenv loader & configuration diagnostics
        │   └── groq.js          # Groq SDK client & model validation
        ├── controllers/
        │   ├── audioController.js
        │   └── recipeController.js
        ├── data/
        │   └── seedRecipes.js   # Initial 6 family recipes (seeded once on empty DB)
        ├── middleware/
        │   ├── errorHandler.js  # Centralized Multer/Groq/AppError JSON responses
        │   └── upload.js        # Multer storage, format checks & path-traversal guard
        ├── routes/
        │   ├── audioRoutes.js
        │   ├── imageRoutes.js
        │   └── recipeRoutes.js
        ├── services/
        │   ├── groqRecipeService.js
        │   ├── groqTranscriptionService.js
        │   ├── recipeImageService.js
        │   └── recipeService.js
        └── utils/
            ├── recipePrompt.js  # Archivist system prompt & user prompt builder
            └── validators.js    # Input normalization & schema validation
```

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Returns backend, SQLite, and Groq configuration status (never exposes keys) |
| `POST` | `/api/audio/upload` | Validates and stores uploaded/recorded audio locally in `backend/uploads/` |
| `POST` | `/api/audio/transcribe` | Transcribes an uploaded file or `audioId` via Groq Whisper |
| `GET` | `/api/audio/:fileName` | Streams a stored audio recording (strict UUID filename validation) |
| `GET` | `/api/images/:fileName` | Serves a locally cached recipe cover image (path-traversal protected) |
| `POST` | `/api/recipes/generate` | Extracts structured recipe JSON via Groq and resolves a cover image (does not auto-save) |
| `POST` | `/api/recipes` | Validates and saves an approved recipe into SQLite |
| `GET` | `/api/recipes` | Retrieves all saved recipes ordered newest first |
| `GET` | `/api/recipes/:id` | Retrieves a single recipe by `recipeId` |
| `PUT` | `/api/recipes/:id` | Updates an existing saved recipe |
| `POST` | `/api/recipes/:id/refresh-image` | Re-runs cover image matching for a saved recipe and updates SQLite |
| `DELETE` | `/api/recipes/:id` | Deletes a recipe and removes its associated uploaded audio file |

---

## Installation & Local Setup

### Prerequisites
- **Node.js** `v18+` (developed and tested on `v24.13.0`)
- **npm** `v9+`
- A free **Groq API key** from [console.groq.com](https://console.groq.com/) (required for live transcription and recipe extraction)

### 1. Clone the repository
```bash
git clone https://github.com/snehanair-486/andaazSe.git
cd andaazSe
```

### 2. Install frontend dependencies
```bash
npm install
```

### 3. Install backend dependencies
```bash
cd backend
npm install
cd ..
```

---

## Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:
```bash
cp backend/.env.example backend/.env
```
*(On Windows PowerShell: `Copy-Item backend/.env.example backend/.env`)*

Then fill in your values:
```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=qwen/qwen3.8-27b
GROQ_TRANSCRIPTION_MODEL=whisper-large-v3-turbo
PORT=5000
FRONTEND_URL=http://localhost:5173
```

| Variable | Required | Description |
| --- | --- | --- |
| `GROQ_API_KEY` | Yes (for AI features) | Groq API key read exclusively by the backend |
| `GROQ_MODEL` | Yes (for extraction) | Groq chat model used for recipe structuring (`qwen/qwen3.8-27b` or another active model on your Groq account) |
| `GROQ_TRANSCRIPTION_MODEL` | Yes (defaults to `whisper-large-v3-turbo`) | Groq speech-to-text model |
| `PORT` | No (default `5000`) | Port for the Express server |
| `FRONTEND_URL` | No (default `http://localhost:5173`) | Allowed CORS origin for the Vite frontend |

> **Security note:** Never place `GROQ_API_KEY` in frontend code or `VITE_`-prefixed variables. `backend/.env` is excluded via `.gitignore`.

### Frontend (`.env`, optional)
Only needed if your backend runs on a non-default URL. Copy `.env.example` to `.env`:
```env
VITE_API_URL=http://localhost:5000
```

---

## Running the Application

Open **two terminals** from the project root:

**Terminal 1 — Backend API (`http://localhost:5000`)**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend UI (`http://localhost:5173`)**
```bash
npm run dev
```

To create a production build of the frontend:
```bash
npm run build
npm run preview
```

---

## Database & Storage

- **SQLite Database:** Automatically created at `backend/data/andaaz_se.db` (WAL mode enabled) when the backend starts.
  - Tables: `recipes` (primary recipe storage with JSON-serialized arrays for `ingredients`, `instructions`, `familyTips`, `uncertainDetails`, and `clarificationQuestions`, plus optional metadata such as `subtitle`, `category`, `relation`, `region`, `storyNote`, and `image`) and `app_meta` (one-time seed tracking).
  - Parameterized SQL queries are used for all reads and writes.
- **Audio Uploads:** Stored locally in `backend/uploads/` using UUID filenames (`recipe-<uuid>.<ext>`). Original uploaded filenames are never used as filesystem paths.
- **Cached Cover Images:** Downloaded dish photos are validated (MIME type, magic bytes, file size) and stored locally in `backend/uploads/images/cover-<hash>.<ext>`.

Both `backend/data/*.db*` and `backend/uploads/*` are ignored by Git so personal recordings and local runtime data are never committed.

---

## AWS Services Used

**None currently integrated.** In its current local academic prototype state, **Andaaz Se** does **not** use or deploy any AWS services (no Amazon EC2, S3, Lambda, RDS, DynamoDB, CloudFront, IAM, API Gateway, CloudWatch, or AWS Amplify). It runs entirely locally using Node.js/Express, SQLite, local filesystem storage, and the Groq API.

---

## Proposed AWS Architecture

To deploy and scale **Andaaz Se** in a cloud environment as an AWS-based production system, each local component maps cleanly to a managed AWS service:

```mermaid
flowchart LR
    User["Users<br/>(Desktop & Mobile)"] --> CF["Amazon CloudFront<br/>+ AWS Amplify / S3 Hosting"]
    CF -- "HTTPS REST API" --> APIGW["Amazon API Gateway"]
    APIGW --> Lambda["AWS Lambda / Amazon EC2<br/>(Node.js + Express API)"]
    Lambda --> S3["Amazon S3<br/>(Audio Recordings &<br/>Cached Cover Images)"]
    Lambda --> DB[("Amazon DynamoDB<br/>or Amazon RDS (PostgreSQL)")]
    Lambda --> Transcribe["AI Transcription & Extraction<br/>(Groq API or Amazon Transcribe<br/>+ Amazon Bedrock)"]
    Lambda --> CW["Amazon CloudWatch<br/>(Logs, Metrics & Alarms)"]
    IAM["AWS IAM<br/>(Least-Privilege Roles)"] -. "Access Control" .-> Lambda
    IAM -. "Policies" .-> S3
    IAM -. "Policies" .-> DB
```

| Current Local Component | Proposed AWS Equivalent | Purpose at Scale |
| --- | --- | --- |
| Vite static build (`dist/`) | **AWS Amplify Hosting** or **Amazon S3 + CloudFront** | Global HTTPS delivery with CDN caching for the React SPA |
| Express REST API (`backend/`) | **Amazon API Gateway + AWS Lambda** *(or **Amazon EC2**)* | Managed serverless or containerized API execution |
| Local audio & image storage (`backend/uploads/`) | **Amazon S3** | Durable, encrypted object storage for family voice notes and cover photos with pre-signed URLs |
| Embedded SQLite (`backend/data/andaaz_se.db`) | **Amazon DynamoDB** *(NoSQL)* or **Amazon RDS (PostgreSQL)** | Multi-user persistent database with automated backups |
| `backend/.env` secrets | **AWS Secrets Manager / Systems Manager Parameter Store** | Secure rotation and injection of API keys without `.env` files |
| Service permissions | **AWS IAM** | Least-privilege execution roles between API, storage, and database |
| Console logs | **Amazon CloudWatch** | Centralized request logs, latency metrics, error alarms, and monitoring |
| Groq Whisper & Chat API | **Groq API** *(external)* or **Amazon Transcribe + Amazon Bedrock** | Scalable multilingual speech-to-text and structured recipe generation |

---

## Security Measures

- API keys (`GROQ_API_KEY`) are read only on the backend via `process.env` and never exposed to frontend code, logs, or API responses.
- `.env` and `backend/.env` are excluded from version control via `.gitignore`.
- Audio uploads enforce MIME type, extension, and `25 MB` size limits with UUID filenames and path-traversal validation (`path.basename` + regex + resolved directory boundary check).
- Image serving validates strict filename patterns and directory boundaries.
- All SQLite operations use parameterized queries to prevent SQL injection.
- CORS is restricted to the configured `FRONTEND_URL` origin during development.

---

## Screenshots

> *Screenshots coming soon — add captures from your running local app inside `docs/screenshots/` and update the paths below.*

| Page | Preview |
| --- | --- |
| Landing Page (`/`) | `![Landing Page](docs/screenshots/landing.png)` |
| Dashboard (`/dashboard`) | `![Dashboard](docs/screenshots/dashboard.png)` |
| Record & Transcribe (`/record`) | `![Record Recipe](docs/screenshots/record.png)` |
| Review Extracted Recipe (`/processing`) | `![Review Recipe](docs/screenshots/review.png)` |
| Recipe Details & Cooking Mode (`/recipe/:id`) | `![Recipe Details](docs/screenshots/details.png)` |
| My Family Cookbook (`/cookbook`) | `![My Cookbook](docs/screenshots/cookbook.png)` |

---

## Future Enhancements

- Multi-user authentication and private shared family cookbooks.
- In-app cover image picker / custom image upload directly from the editor modal.
- Audio playback timestamps linked to individual cooking steps.
- PDF cookbook export and printable heirloom recipe cards.
- Additional regional Indian language support (e.g., Malayalam, Telugu, Marathi, Bengali, Punjabi).
- Cloud deployment using the [Proposed AWS Architecture](#proposed-aws-architecture).

---

## Contributors

- Add contributor names, roles, and GitHub profile links here before publishing.
