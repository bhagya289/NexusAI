# 🤖 NexusAI - Enterprise Full-Stack AI Chatbot, Multimodal Media Studio & RAG Workspace

> A full-stack developer major project modeled after **ChatGPT**, built with **React 18**, **Tailwind CSS**, **Node.js**, **Express.js**, and **MongoDB**. NexusAI features real-time conversational streaming, AI Image Generation, AI Video Creation, Hands-Free Voice Assistant mode, PDF/Document RAG Q&A, JWT security, and a real-time analytics dashboard.

---

## 🌟 Key Features

### 🎨 ChatGPT-Inspired Frontend & Multimodal Studio (React + Tailwind CSS)
- **Modern Glassmorphism UI**: High-contrast, pixel-perfect UI with smooth transitions and dark/light theme toggle.
- **🎙️ Hands-Free Conversational Voice Assistant Mode**:
  - Continuous voice dialogue: listens to your spoken prompt, queries the AI, reads out the answer via Speech Synthesis, and automatically listens for your next question!
  - Pulsing audio visualizer orb with live transcript status.
- **🎨 AI Text-to-Image Creation Studio**:
  - Generate high-definition AI artwork directly from prompts or using the dedicated Image Studio.
  - Custom Art Styles (Photorealistic 8K, Anime, 3D Render, Cyberpunk, Cinematic, Oil Painting).
  - Aspect Ratio selection (`16:9`, `1:1`, `9:16`).
  - Image cards rendered in chat history with instant preview & one-click download buttons.
- **🎬 AI Text-to-Video Creation Studio**:
  - Render cinematic 60FPS AI video clips from text prompts or using the Video Studio.
  - Camera Motion options (Drone Flyover, 360° Orbit, Slow Motion 120FPS, Cinematic Pan).
  - HTML5 video player cards rendered directly inside chat bubbles with playback controls and download option.
- **Dynamic Sidebar & Conversation Management**:
  - Create new chats with one click or keyboard shortcut (`⌘K`).
  - Real-time instant conversation search filter.
  - History list with active state indicators, pin top chats, inline rename modal, and delete functionality.
- **Rich Message Stream**:
  - Full **Markdown rendering** with GitHub Flavored Markdown (tables, task lists, code syntax highlighting, one-click copy code).
  - **Text-to-Speech (TTS)**: Listen to any AI response read aloud.
  - **Response Regeneration** & live typing/streaming animation.
- **📄 PDF Document RAG Upload**:
  - Drag & drop PDF/TXT files (up to 10MB) to attach document context to chats for AI question answering.

### 🛡️ Secure Backend Architecture (Node.js + Express + JWT)
- **Authentication**: JWT token-based auth with `bcryptjs` password hashing, token validation middleware, and user profiles.
- **Multimodal AI Engine**:
  - Integrated **Google Gemini API** (`@google/generative-ai` SDK).
  - Image Generation & Video Creation payload processing.
  - **Intelligent Fallback Engine**: If no API key is provided, NexusAI automatically handles chat queries, generates AI art preview URLs, and renders AI video clips with 100% demo uptime!
- **Document Intelligence (RAG Pipeline)**:
  - `multer` file upload stream + `pdf-parse` for text extraction.
- **Security & Performance**:
  - `express-rate-limit` for rate limiting API endpoints against abuse.
  - `helmet` security headers & CORS policies.

### 🗄️ Database & Analytics (MongoDB + Recharts)
- **MongoDB Schemas**: Mongoose models for `User`, `Conversation`, `Message` (with `media` image/video schema), and `Document`.
- **Analytics Dashboard**: Real-time visual metrics dashboard displaying total conversations, message volumes, uploaded documents count, token consumption, and weekly activity charts.

---

## 📂 Project Folder Structure

```
ai-chatbot-app/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection & fallback setup
│   ├── controllers/
│   │   ├── authController.js     # User registration, login, JWT issuance
│   │   ├── chatController.js     # Conversation, message, image & video APIs
│   │   ├── documentController.js # PDF upload & text parsing (RAG)
│   │   └── dashboardController.js# System metrics & usage statistics
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT bearer token verification
│   │   ├── uploadMiddleware.js   # Multer file upload handler
│   │   ├── rateLimiter.js        # Express rate limiting
│   │   └── errorHandler.js       # Global error handling
│   ├── models/
│   │   ├── User.js               # User schema with hashed password
│   │   ├── Conversation.js       # Conversation metadata & references
│   │   ├── Message.js            # Message history, media payload & RAG sources
│   │   └── Document.js           # Extracted text & document metadata
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth endpoints
│   │   ├── chatRoutes.js         # /api/chat endpoints
│   │   ├── documentRoutes.js     # /api/documents endpoints
│   │   └── dashboardRoutes.js    # /api/dashboard endpoints
│   ├── services/
│   │   └── aiService.js          # Gemini SDK, Image/Video generators & fallbacks
│   ├── .env.example              # Environment variables template
│   ├── server.js                 # Express server entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/             # AuthModal for Login/Register
│   │   │   ├── chat/             # Sidebar, ChatArea, MessageItem, InputBox, DocumentUploader, VoiceInput, VoiceAssistantModal, RenameModal
│   │   │   ├── media/            # ImageGeneratorModal, VideoGeneratorModal
│   │   │   ├── dashboard/        # AnalyticsDashboard & Recharts charts
│   │   │   └── common/           # Navbar, ThemeToggle, Toast
│   │   ├── context/
│   │   │   ├── AuthContext.jsx   # Global JWT & user state
│   │   │   ├── ChatContext.jsx   # Active chat, messages, media & RAG state
│   │   │   └── ThemeContext.jsx  # Dark/Light theme state
│   │   ├── services/
│   │   │   └── api.js            # Fetch API client with JWT interceptor & demo fallback
│   │   ├── styles/
│   │   │   └── index.css         # Tailwind directives & Markdown custom CSS
│   │   ├── App.jsx               # Main application shell
│   │   └── main.jsx              # React DOM root
│   ├── index.html                # Entry HTML with Google Fonts
│   ├── tailwind.config.js        # Custom theme colors & animations
│   ├── vite.config.js            # Vite build setup & API proxy
│   └── package.json
└── README.md                     # Project documentation
```

---

## 🛠️ Tech Stack

| Domain | Technology |
| :--- | :--- |
| **Frontend Framework** | React 18, Vite |
| **Styling & Icons** | Tailwind CSS v3, Lucide React, Glassmorphism CSS |
| **Multimodal Features** | Web Speech Recognition & Synthesis, Image Pollinations API, Canvas HTML5 Video |
| **Markdown & Code** | `react-markdown`, `remark-gfm` |
| **Data Visualization** | `recharts` |
| **Backend Runtime** | Node.js, Express.js |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Database & ODM** | MongoDB, Mongoose |
| **File Processing** | `multer`, `pdf-parse` |
| **AI LLM API** | Google Gemini API (`@google/generative-ai`) |

---

## 💻 Quick Start Guide

### 1. Clone & Setup Backend
```bash
cd backend
npm install
npm run dev
# Backend server runs on http://localhost:5000
```

### 2. Setup Frontend
```bash
cd frontend
npm install
npm run dev
# Frontend app runs on http://localhost:5173
```

---

## 📜 License
This project is open-source and available under the **MIT License**.
