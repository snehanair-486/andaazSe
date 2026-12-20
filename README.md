# Andaaz Se

> *Every family recipe has a story. Now it has a format.*

**Andaaz Se** is an AWS-oriented, AI-powered family recipe preservation and management platform. It transforms grandparents' and family members' spoken cooking instructions into structured, beginner-friendly digital recipes—preserving ingredients, step-by-step directions, family tips, original voice recordings, and dish-accurate cover imagery across a unified cookbook experience.

Built with multilingual Indian home kitchens in mind (**English**, **Hindi**, and **Tamil**), Andaaz Se captures traditional expressions such as *"ek mutthi"*, *"thoda ghee"*, *"andaaz se"*, and *"konjam"* accurately without inventing unstated measurements or cooking times.

> **Implementation & Deployment Scope Note:** This repository contains the complete, working **local full-stack prototype** (React + Vite frontend, Node.js + Express backend, SQLite database, local media storage, and live Groq AI integration). The **AWS Cloud Architecture** documented below defines the platform's target cloud-native design and deployment topology using all nine core AWS services; **none of these AWS resources are currently provisioned or deployed**, and no live AWS endpoints, ARNs, resource IDs, or cloud credentials are included in this repository.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement](#problem-statement)
- [Key Features](#key-features)
- [System Architecture (AWS Cloud Design)](#system-architecture-aws-cloud-design)
- [End-to-End Application Workflow](#end-to-end-application-workflow)
- [Cloud Infrastructure Overview](#cloud-infrastructure-overview)
- [AWS Technology Stack & Service Roles](#aws-technology-stack--service-roles)
- [Application Technology Stack](#application-technology-stack)
- [AI Integration Using Groq](#ai-integration-using-groq)
- [Project Folder Structure](#project-folder-structure)
- [REST API Endpoints](#rest-api-endpoints)
- [Prerequisites](#prerequisites)
- [Installation Instructions](#installation-instructions)
- [Environment Variables](#environment-variables)
- [Running Frontend and Backend](#running-frontend-and-backend)
- [Database Configuration](#database-configuration)
- [Security Considerations](#security-considerations)
- [Screenshots](#screenshots)
- [Future Enhancements](#future-enhancements)
- [Contributors](#contributors)

---

## Project Overview

**Andaaz Se** combines conversational voice capture, fast AI speech-to-text and recipe structuring, dish-relevant photography matching, and a persistent digital cookbook into a cohesive platform. Rather than forcing older family members to type rigid recipe forms, the system listens to natural storytelling, preserves the original audio and transcript, flags ambiguous details for clarification, and stores approved recipes in a clean, searchable archive equipped with a hands-free **Cooking Mode**.

From a systems perspective, Andaaz Se is designed around an **AWS-oriented multi-tier architecture** separating edge delivery, API management, backend compute, asynchronous media processing, relational data persistence, object storage, identity governance, and observability.

---

## Problem Statement

Family recipes are rarely recorded in standardized formats. Instead, they are passed down verbally during kitchen conversations filled with approximate visual cues, regional terminology, and unmeasured intuition. As a result:

1. **Knowledge loss:** Spoken family dishes, tips, and stories disappear when they are never documented.
2. **Beginner barrier:** Informal instructions like *"add sugar according to taste"* or *"cook until fragrant"* leave newer cooks uncertain about proportions and timing.
3. **Multilingual friction:** Most recipe apps assume typed English input rather than spoken Hindi, Tamil, or code-mixed family speech.
4. **Media mismatch:** Generic recipe templates often pair dishes with unrelated stock photos and separate the written recipe from the storyteller's voice.

Andaaz Se solves these problems with a voice-first workflow backed by Groq AI and a scalable AWS-oriented cloud architecture.

---

## Key Features

- **Voice Recording & Audio Upload (`/record`)**
  - Browser-native microphone recording via the **MediaRecorder API** with live timer, animated waveform indicator, playback preview, and re-record controls.
  - Drag-and-drop audio file upload supporting `MP3`, `WAV`, `M4A`, `WebM`, `OGG`, `FLAC`, and `AAC` (up to `25 MB`).
  - Language selection for **English**, **Hindi**, and **Tamil**.
- **Real Speech-to-Text Transcription**
  - Transcribes uploaded recordings through **Groq Whisper** (`whisper-large-v3-turbo`) via the backend API.
  - Preserves spoken language and lets users review, edit, or retry transcription without re-uploading audio.
- **AI-Powered Structured Recipe Extraction (`/processing`)**
  - Extracts structured JSON via **Groq Chat Completions** (`qwen/qwen3.8-27b`) with schema validation and automatic retry on malformed output.
  - Strictly avoids hallucinating unstated ingredients, numeric quantities, prep/cook times, or serving sizes.
  - Surfaces **`uncertainDetails`** and polite **`clarificationQuestions`** to verify with the cook.
  - Requires explicit user review and confirmation before persisting a recipe.
- **Dish-Relevant Cover Image Selection**
  - Resolves accurate cover photos from the recipe title, cuisine, ingredients, and description (prioritizing verified local dishes, then **TheMealDB** and **Wikipedia `pageimages`** with strict relevance scoring).
  - Validates downloaded image MIME types, magic bytes, and dimensions before caching persistently.
  - Falls back to a clean default placeholder (`image: null`) rather than showing an unrelated food photo.
- **Unified Cookbook, Search & Filtering (`/`, `/dashboard`, `/cookbook`)**
  - Shared backend data source across Home, Dashboard, Cookbook, and Recipe Details.
  - Pre-seeded once on an empty local database with six classic family recipes (*Gajar Ka Halwa*, *Aloo Paratha*, *Paneer Butter Masala*, *South Indian Sambar*, *Grandma's Special Kheer*, and *Ghar Ki Dal Tadka*).
  - Live search across title, ingredients, contributor, category, region, and transcript, plus language filter pills with counts.
- **Recipe Details, Audio Playback & Cooking Mode (`/recipe/:id`)**
  - Checkable ingredients list with copy-to-clipboard and print support.
  - Embedded audio playback alongside the original transcript.
  - Full-screen **Cooking Mode** with large readable typography, keyboard navigation (`←` / `→` / `Esc`), and an ingredients side drawer.
  - Full edit and delete workflows with unsaved-edit preservation on API failure.

---

## System Architecture (AWS Cloud Design)

The **Andaaz Se** architecture separates static frontend delivery, API routing, server-side orchestration, asynchronous media handling, relational storage, object storage, access control, and telemetry across nine AWS services alongside external Groq AI inference:

```mermaid
flowchart TB
    User["User Browser<br/>(Desktop & Mobile)"]

    subgraph Edge["Frontend Hosting & Edge Delivery"]
        Amplify["AWS Amplify<br/>(React + Vite Build & Deployment)"]
        CloudFront["Amazon CloudFront<br/>(Global CDN for Frontend & Media)"]
    end

    subgraph API["API Management"]
        APIGW["Amazon API Gateway<br/>(REST Routing, Throttling & Validation)"]
    end

    subgraph Compute["Backend Compute & Async Processing"]
        EC2["Amazon EC2<br/>(Node.js + Express Backend Server)"]
        Lambda["AWS Lambda<br/>(Async Image Optimization & Media Tasks)"]
    end

    subgraph AI["External AI Inference"]
        GroqSTT["Groq Audio API<br/>(whisper-large-v3-turbo)"]
        GroqLLM["Groq Chat API<br/>(qwen/qwen3.8-27b)"]
        ImgAPIs["TheMealDB & Wikipedia APIs<br/>(Dish Photo Lookup)"]
    end

    subgraph Data["Data & Media Storage"]
        RDS[("Amazon RDS<br/>(Relational Recipe, Ingredient & Account Store)")]
        S3[("Amazon S3<br/>(Recipe Images, Food Uploads & Audio Recordings)")]
    end

    subgraph Ops["Security & Observability"]
        IAM["AWS IAM<br/>(Least-Privilege Roles & Service Policies)"]
        CW["Amazon CloudWatch<br/>(Logs, Metrics, Alarms & Error Tracking)"]
    end

    User --> CloudFront
    Amplify -. "Deploy Static SPA" .-> CloudFront
    CloudFront --> S3
    User -- "HTTPS /api/*" --> APIGW
    APIGW --> EC2

    EC2 -- "Speech-to-Text" --> GroqSTT
    EC2 -- "Recipe JSON Structuring" --> GroqLLM
    EC2 -- "Metadata & CRUD SQL" --> RDS
    EC2 -- "Store / Fetch Audio & Media" --> S3
    S3 -- "Object Event Trigger" --> Lambda
    Lambda -- "Dish Photo Lookup & Processing" --> ImgAPIs
    Lambda -- "Write Optimized Covers" --> S3
    Lambda -- "Update Image Metadata" --> RDS

    IAM -. "Controls Access" .-> EC2
    IAM -. "Controls Access" .-> Lambda
    IAM -. "Policies" .-> S3
    IAM -. "Access Policy" .-> RDS

    EC2 -. "App Logs & Metrics" .-> CW
    Lambda -. "Execution Logs" .-> CW
    APIGW -. "API Access & Error Logs" .-> CW
```

> **Architecture vs. Local Prototype:** In the current local workspace, the browser connects directly to the Express server (`localhost:5000`), which uses `better-sqlite3` (`backend/data/andaaz_se.db`) in place of **Amazon RDS**, `backend/uploads/` in place of **Amazon S3**, in-process `recipeImageService.js` in place of **AWS Lambda**, `.env` configuration in place of **AWS IAM** roles, and console logs in place of **Amazon CloudWatch**. All Groq AI calls run live against the Groq API when `GROQ_API_KEY` is configured.

---

## End-to-End Application Workflow

1. **User Interaction & Frontend Delivery**
   - Users access the React SPA built and deployed through **AWS Amplify** and served globally over HTTPS via **Amazon CloudFront** *(locally served by Vite on `http://localhost:5173`)*.
2. **API Communication & Request Management**
   - Every frontend request (`/api/audio/*`, `/api/recipes/*`, `/api/images/*`) is routed through **Amazon API Gateway** for centralized endpoint management, request validation, CORS enforcement, and rate limiting before forwarding to the **Amazon EC2** backend.
3. **Audio Recording, Upload & Secure Media Storage**
   - The user records a recipe using the browser's `MediaRecorder` API or uploads an audio file (`≤ 25 MB`). The **Amazon EC2** Express backend validates MIME type, extension, and file size, assigns a unique UUID filename, and stores the audio inside **Amazon S3** *(locally stored in `backend/uploads/`)*.
4. **AI Speech-to-Text Transcription**
   - The backend streams the audio to **Groq Whisper** (`whisper-large-v3-turbo`), preserving the spoken language (English, Hindi, or Tamil), and returns the raw transcript for user review and editing before extraction.
5. **AI Recipe Extraction & Structuring**
   - Once approved by the user, the transcript is sent to **Groq Chat Completions** (`qwen/qwen3.8-27b`) with the careful family-archivist system prompt. The service validates the returned JSON schema, keeps vague measurements intact, avoids hallucinated times/servings, and surfaces `uncertainDetails` and `clarificationQuestions`.
6. **Background Image Resolution & Optimization**
   - In the cloud architecture, **AWS Lambda** handles asynchronous image retrieval, validation (content type, magic bytes, file size), resizing/optimization, and writing dish-relevant cover photographs into **Amazon S3**—updating the recipe's persisted cover key in **Amazon RDS**. *(Locally, `recipeImageService.js` performs matching, validation, and caching in `backend/uploads/images/` synchronously during generation.)*
7. **Structured Persistence**
   - After the user edits and confirms the draft, the backend executes parameterized SQL writes to store the recipe, contributor details, ingredients, step-by-step instructions, family tips, metadata, and media references in **Amazon RDS** *(locally stored in SQLite at `backend/data/andaaz_se.db`)*.
8. **Recipe Retrieval, Media Delivery & Monitoring**
   - Dashboard, Cookbook, and Recipe Details query **Amazon RDS** via the API so the exact same persisted recipes and cover images appear everywhere. **Amazon CloudFront** serves cached cover images from **Amazon S3** with low latency.
   - **AWS IAM** governs least-privilege communication between EC2, Lambda, S3, and RDS, while **Amazon CloudWatch** aggregates backend logs, API latency, Lambda execution telemetry, and error tracking across the entire lifecycle.

---

## Cloud Infrastructure Overview

| Layer | Architectural Component | Local Prototype Equivalent | Operational Responsibility |
| --- | --- | --- | --- |
| **Presentation & CI/CD** | AWS Amplify + Amazon CloudFront | Vite dev server / `dist/` | Automated frontend builds, SPA hosting, HTTPS, and low-latency edge caching |
| **API Edge** | Amazon API Gateway | Express routing + CORS middleware | Unified REST gateway, request throttling, CORS policy, and API monitoring |
| **Core Compute** | Amazon EC2 | Local Node.js (`backend/src/server.js`) | Runs the Express API, Multer validation, Groq orchestration, and CRUD logic |
| **Background Compute** | AWS Lambda | In-process `recipeImageService.js` | Event-driven image matching, validation, thumbnail generation, and cleanup |
| **Relational Data** | Amazon RDS | SQLite (`better-sqlite3`, WAL mode) | Durable relational storage for recipes, ingredients, metadata, and future user accounts |
| **Object Storage** | Amazon S3 | `backend/uploads/` & `uploads/images/` | Scalable storage for voice recordings, uploaded food images, and cached covers |
| **Identity & Access** | AWS IAM | `backend/.env` & local OS permissions | Least-privilege roles, scoped S3/RDS policies, and credential-free compute access |
| **Observability** | Amazon CloudWatch | Console logging & `/api/health` | Centralized log streams, error alarms, latency dashboards, and uptime tracking |

---

## AWS Technology Stack & Service Roles

| AWS Service | Role in Andaaz Se | Feature / Workflow Supported | Why It Was Selected |
| --- | --- | --- | --- |
| **Amazon EC2** | Backend hosting and server-side application execution | Hosts the Node.js + Express REST API, Groq SDK orchestration, and audio upload validation | Full control over the Node.js runtime, persistent connections, and long-running transcription requests without strict serverless cold-start or request-size friction |
| **Amazon S3** | Recipe image storage, uploaded food images, and media management | Persists recorded audio clips (`.webm`, `.mp3`, `.wav`, `.m4a`), user-uploaded dish photos, and cached cover images | Highly durable, cost-effective object storage that decouples binary media from the relational database and integrates natively with CloudFront and Lambda events |
| **Amazon RDS** | Structured storage of user accounts, recipes, ingredients, and recipe metadata | Backs `/api/recipes` CRUD persistence, ingredient/instruction records, language filters, and future multi-user account tables | Provides transactional integrity, indexed relational queries, automated backups, and seamless evolution from the local SQLite schema |
| **AWS IAM** | Secure access management and permissions between cloud services | Grants EC2 and Lambda least-privilege access to specific S3 buckets, RDS endpoints, and CloudWatch log groups | Eliminates static embedded credentials inside application code and enforces strict service-to-service security boundaries |
| **Amazon CloudFront** | Fast delivery of recipe images and static frontend assets | Caches and accelerates React SPA bundles (`dist/`) and recipe cover photos worldwide with HTTPS | Reduces page load latency and origin load on S3/Amplify while providing secure TLS termination and edge caching for immutable cover images |
| **Amazon CloudWatch** | Backend monitoring, application logs, and error tracking | Captures Express API logs, Groq failure diagnostics, API Gateway 4xx/5xx rates, and Lambda image-job metrics | Centralizes observability across compute and API layers so transcription errors, malformed AI responses, and storage issues can be diagnosed quickly |
| **AWS Lambda** | Background processing and asynchronous image-handling operations | Triggered by S3 events or async queues to validate, resize, optimize, and match dish-accurate cover photos and clean up orphaned media | Offloads CPU/network-heavy media work from the main Express request cycle with pay-per-execution efficiency and automatic scaling |
| **Amazon API Gateway** | API communication and request management | Fronts `/api/audio/*`, `/api/recipes/*`, and `/api/images/*` endpoints between the frontend and EC2 backend | Centralizes CORS configuration, request validation, throttling, TLS, and API versioning behind a single managed HTTPS entry point |
| **AWS Amplify** | Frontend hosting and deployment | Builds and deploys the Vite + React frontend directly from Git branches with preview environments | Streamlines CI/CD for single-page React applications with zero manual static-server administration and tight integration with CloudFront |

---

## Application Technology Stack

### Frontend (Implemented)
| Technology | Purpose |
| --- | --- |
| **React 19** | Component-based UI architecture and state hooks |
| **Vite 6** | Fast dev server and optimized production builds |
| **JavaScript (ES Modules)** | Application logic |
| **Tailwind CSS v4** | Warm cookbook design system and responsive layouts |
| **React Router DOM v7** | Client-side navigation across all six pages |
| **Lucide React** | Clean, lightweight iconography |
| **MediaRecorder API** | Live browser audio capture |

### Backend (Implemented)
| Technology | Purpose |
| --- | --- |
| **Node.js & Express 4** | REST API server, routing, and middleware pipeline |
| **better-sqlite3 (v13)** | Embedded SQLite database with WAL journaling |
| **Multer (v2)** | Multipart audio uploads with MIME/extension & size validation |
| **groq-sdk (v1)** | Official Groq Node.js SDK for audio transcription and chat completions |
| **cors** | Origin-restricted cross-origin requests |
| **dotenv** | Loads local environment configuration from `backend/.env` |

### External AI & Media Services (Implemented)
| Service | Purpose |
| --- | --- |
| **Groq API (`whisper-large-v3-turbo`)** | Multilingual speech-to-text transcription |
| **Groq API (`qwen/qwen3.8-27b`)** | Structured recipe JSON extraction & image query expansion |
| **TheMealDB API** *(free, no key)* | Curated dish photography lookup |
| **Wikipedia Action API (`pageimages`)** *(free, no key)* | Broad dish photography lookup with relevance scoring |

---

## AI Integration Using Groq

All AI processing runs exclusively on the backend through the official `groq-sdk` package. API keys are never exposed to the browser.

1. **Audio Transcription (`backend/src/services/groqTranscriptionService.js`)**
   - Uses `GROQ_TRANSCRIPTION_MODEL` (default: `whisper-large-v3-turbo`).
   - Streams validated local audio recordings to Groq with `response_format: 'verbose_json'` and `temperature: 0`.
   - Passes ISO-639-1 hints (`en`, `hi`, `ta`) when selected, preserving the original spoken language.
   - Rejects empty recordings and blank transcripts with clear HTTP error codes.

2. **Structured Recipe Extraction (`backend/src/services/groqRecipeService.js` & `recipePrompt.js`)**
   - Uses `GROQ_MODEL` (configured in `backend/.env` as `qwen/qwen3.8-27b`).
   - Requests strict JSON output (`response_format: { type: 'json_object' }`) following the canonical schema:
     ```json
     {
       "recipeName": "",
       "contributorName": "",
       "originalTranscript": "",
       "transcriptLanguage": "",
       "ingredients": [{ "name": "", "quantity": "", "notes": "" }],
       "instructions": [{ "step": 1, "description": "" }],
       "preparationTime": null,
       "cookingTime": null,
       "servings": null,
       "familyTips": [],
       "uncertainDetails": [],
       "clarificationQuestions": []
     }
     ```
   - Automatically retries once if the model produces malformed JSON, and validates the payload before returning it to the frontend.

3. **Dish-Accurate Image Query Expansion (`backend/src/services/recipeImageService.js`)**
   - Uses `GROQ_MODEL` (with deterministic heuristic fallback) to turn recipe titles, ingredients, and context into canonical visual dish queries (e.g., vegetarian butter/milk/cheese/garlic pasta → `Fettuccine Alfredo` / `White Sauce Pasta`) while avoiding mismatched sauces or meat dishes.
   - Queries TheMealDB and Wikipedia `pageimages`, scores candidates strictly, validates downloaded bytes, and caches the winning image locally (or returns `null` if no reliable match exists).

---

## Project Folder Structure

```text
andaazSe/
├── .env.example                  # Optional frontend API URL template
├── .gitignore                    # Excludes .env, node_modules, dist, DB & uploads
├── index.html                    # Vite HTML entry point & Google Fonts
├── package.json                  # Frontend dependencies & scripts
├── vite.config.js                # Vite & Tailwind v4 plugins
├── README.md                     # Project & AWS architecture documentation
├── public/
│   └── images/                   # Verified local Indian food & hero images
├── src/
│   ├── App.jsx                   # Shared layout & React Router routes
│   ├── index.css                 # Tailwind v4 design tokens & animations
│   ├── main.jsx                  # React entry & context providers
│   ├── components/
│   │   ├── AudioRecorder.jsx     # MediaRecorder & file upload dropzone
│   │   ├── CategoryFilter.jsx    # Horizontal filter pill rail with counts
│   │   ├── CookingMode.jsx       # Full-screen step-by-step cooking overlay
│   │   ├── Footer.jsx            # Site footer
│   │   ├── Navbar.jsx            # Sticky header & mobile navigation drawer
│   │   ├── ProgressSteps.jsx     # Processing pipeline status list
│   │   ├── RecipeCard.jsx        # Recipe card with clean placeholder fallback
│   │   ├── RecipeEditorModal.jsx # Modal editor for ingredients, steps & metadata
│   │   ├── RecipeGrid.jsx        # Responsive card grid
│   │   ├── SearchBar.jsx         # Clearable live search input
│   │   └── ToastBanner.jsx       # Status toast notifications
│   ├── context/
│   │   └── RecipeContext.jsx     # Shared SQLite-backed state & workflow context
│   ├── data/
│   │   └── mockRecipes.js        # Language definitions, categories & hero/story image refs
│   ├── pages/
│   │   ├── LandingPage.jsx       # Hero, How It Works, Andaaz preview & featured recipes
│   │   ├── Dashboard.jsx         # Welcome banner, stats, recently added & search
│   │   ├── RecordRecipe.jsx      # Record/upload → transcribe → review transcript
│   │   ├── ProcessingPage.jsx    # Groq extraction, uncertain details & save review
│   │   ├── RecipeDetails.jsx     # Full recipe view, audio player & Cooking Mode
│   │   └── Cookbook.jsx          # Saved family cookbook with edit/delete actions
│   ├── services/
│   │   ├── api.js                # Fetch client for backend REST endpoints
│   │   └── recipeProcessor.js    # Stage descriptions for extraction UI
│   └── utils/
│       └── recipeAdapter.js      # Canonical API/UI normalization & image URL resolver
└── backend/
    ├── .env.example              # Backend environment variable template
    ├── package.json              # Backend dependencies & scripts
    ├── data/                     # Auto-created SQLite database (gitignored)
    │   └── .gitkeep
    ├── uploads/                  # Local audio & cached cover images (gitignored)
    │   └── .gitkeep
    └── src/
        ├── app.js                # Express app, CORS, routes & error middleware
        ├── server.js             # Entry point, DB init & graceful shutdown
        ├── config/
        │   ├── database.js       # SQLite schema, safe column migrations & one-time seed
        │   ├── env.js            # dotenv loader & configuration diagnostics
        │   └── groq.js           # Groq SDK client & model validators
        ├── controllers/
        │   ├── audioController.js
        │   └── recipeController.js
        ├── data/
        │   └── seedRecipes.js    # 6 initial Indian family recipes (seeded once)
        ├── middleware/
        │   ├── errorHandler.js   # Centralized JSON error responses
        │   └── upload.js         # Multer upload rules & path-traversal checks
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
            ├── recipePrompt.js   # Archivist system prompt & prompt builder
            └── validators.js     # Payload normalization & validation helpers
```

---

## REST API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Checks Express, SQLite connectivity, and Groq config status (no secrets exposed) |
| `POST` | `/api/audio/upload` | Validates and saves recorded/uploaded audio in `backend/uploads/` |
| `POST` | `/api/audio/transcribe` | Transcribes an `audioId` or uploaded file via Groq Whisper |
| `GET` | `/api/audio/:fileName` | Streams a stored audio file with strict UUID filename checks |
| `GET` | `/api/images/:fileName` | Serves a cached recipe cover image with immutable cache headers |
| `POST` | `/api/recipes/generate` | Calls Groq to extract structured recipe JSON and resolves a cover image (does not auto-save) |
| `POST` | `/api/recipes` | Validates and persists an approved recipe in SQLite |
| `GET` | `/api/recipes` | Lists all saved recipes ordered newest first |
| `GET` | `/api/recipes/:id` | Retrieves a single recipe by `recipeId` |
| `PUT` | `/api/recipes/:id` | Updates a saved recipe |
| `POST` | `/api/recipes/:id/refresh-image` | Explicitly re-matches a saved recipe's cover photo and updates the database |
| `DELETE` | `/api/recipes/:id` | Deletes a recipe and removes its associated uploaded audio file |

---

## Prerequisites

- **Node.js** `v18+` *(verified with `v24.13.0`)*
- **npm** `v9+`
- **Groq API Key** from [console.groq.com](https://console.groq.com/) for live audio transcription and recipe extraction
- *(Optional for cloud deployment)* An AWS account with permissions to provision the documented services

---

## Installation Instructions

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
Copy the example file into `backend/.env`:
```bash
cp backend/.env.example backend/.env
```
*(Windows PowerShell: `Copy-Item backend/.env.example backend/.env`)*

Configure the variables:
```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=qwen/qwen3.8-27b
GROQ_TRANSCRIPTION_MODEL=whisper-large-v3-turbo
PORT=5000
FRONTEND_URL=http://localhost:5173
```

| Variable | Required | Description |
| --- | --- | --- |
| `GROQ_API_KEY` | Yes (for AI features) | Groq API key read strictly on the backend |
| `GROQ_MODEL` | Yes (for extraction) | Active Groq chat model for recipe structuring (e.g., `qwen/qwen3.8-27b`) |
| `GROQ_TRANSCRIPTION_MODEL` | No (default `whisper-large-v3-turbo`) | Groq Whisper speech-to-text model |
| `PORT` | No (default `5000`) | Express server port |
| `FRONTEND_URL` | No (default `http://localhost:5173`) | Allowed CORS origin for the frontend |

> Keep `backend/.env` out of Git (already listed in `.gitignore`). Never place `GROQ_API_KEY` in frontend code or `VITE_` variables.

### Frontend (`.env`, optional)
Only required if overriding the default backend base URL:
```env
VITE_API_URL=http://localhost:5000
```

---

## Running Frontend and Backend

Open **two terminals** from the project root:

**Terminal 1 — Backend API (`http://localhost:5000`)**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend App (`http://localhost:5173`)**
```bash
npm run dev
```

To verify a production build of the frontend:
```bash
npm run build
npm run preview
```

---

## Database Configuration

- **Local Development Engine:** Embedded SQLite via `better-sqlite3`, auto-initialized at `backend/data/andaaz_se.db` (WAL mode) when the backend starts—no manual setup required.
- **Schema Overview:**
  - `recipes`: `recipeId` (PK), `recipeName`, `contributorName`, `originalTranscript`, `transcriptLanguage`, `ingredients` (JSON), `instructions` (JSON), `preparationTime`, `cookingTime`, `servings`, `familyTips` (JSON), `uncertainDetails` (JSON), `clarificationQuestions` (JSON), `audioFileName`, optional metadata (`subtitle`, `category`, `relation`, `region`, `storyNote`, `image`), `createdAt`, `updatedAt`.
  - `app_meta`: Stores the `initial_seed_v1` marker so the six starter Indian family recipes are seeded exactly once when the database is empty and never overwrite or resurrect deleted user records.
- **Cloud Migration Path (Amazon RDS):** All queries are isolated inside `backend/src/services/recipeService.js` using parameterized statements, enabling straightforward migration to **Amazon RDS** (e.g., PostgreSQL or MySQL) when deploying to **Amazon EC2**.

---

## Security Considerations

- Backend-only secret handling (`GROQ_API_KEY` read via `process.env`; never logged or sent to clients).
- `.env`, `backend/.env`, SQLite database files, and uploaded recordings are excluded via `.gitignore`.
- Audio uploads enforce allowed MIME types/extensions, a `25 MB` file-size limit, and server-generated UUID filenames.
- Both `/api/audio/:fileName` and `/api/images/:fileName` apply strict filename regex and directory-boundary checks to prevent path traversal.
- Parameterized SQL queries protect against SQL injection.
- CORS is restricted to `FRONTEND_URL`.
- In the target AWS architecture, **AWS IAM** least-privilege roles replace static credentials for service-to-service access across EC2, Lambda, S3, and RDS.

---

## Screenshots

> *Add captured screenshots under `docs/screenshots/` and link them below.*

| Screen | Placeholder |
| --- | --- |
| Landing Page (`/`) | `![Landing Page](docs/screenshots/landing.png)` |
| Dashboard (`/dashboard`) | `![Dashboard](docs/screenshots/dashboard.png)` |
| Record & Transcribe (`/record`) | `![Record Recipe](docs/screenshots/record.png)` |
| Review & Save Extracted Recipe (`/processing`) | `![Review Recipe](docs/screenshots/review.png)` |
| Recipe Details & Cooking Mode (`/recipe/:id`) | `![Recipe Details](docs/screenshots/details.png)` |
| My Family Cookbook (`/cookbook`) | `![My Cookbook](docs/screenshots/cookbook.png)` |

---

## Future Enhancements

- Provision and deploy the documented **AWS Cloud Architecture** (Amplify, CloudFront, API Gateway, EC2, Lambda, S3, RDS, IAM, and CloudWatch).
- Multi-user authentication and private shared family cookbooks backed by Amazon RDS.
- Asynchronous S3-triggered AWS Lambda pipeline for WebP image compression, resizing, and moderation.
- Custom dish image upload directly inside the recipe editor.
- Audio timestamps synced with individual Cooking Mode steps.
- Printable heirloom PDF cookbook exports and expanded regional language support.

---

## Contributors

- Add contributor names, roles, and GitHub profile links here before submission.
