# ResumeAI — AI Resume Analyzer & Job Matcher (Frontend)

ResumeAI is a modern, high-performance, and responsive React web application designed for intelligent resume parsing, visualization, and ML-ready candidate matching. Built with a sleek, minimalist AI SaaS design system, it provides a seamless document upload and preview experience.

---

## 🚀 Features

- **Modern SaaS Aesthetics**: Sleek dark/light contrast with custom typography, responsive cards, glassmorphism headers, and smooth micro-animations.
- **Authentication System**: Full Login and Registration flow with email/password validation, inline error messaging, show/hide password toggles, and session persistence.
- **Protected Dashboard**: Secured routes ensuring `/dashboard` is accessible only after successful user authentication.
- **Strict PDF-Only Upload**: Multi-layered validation enforcing `.pdf` extensions, `application/pdf` MIME types, and maximum file size limits (default 10 MB).
- **Complete PDF Document Viewer**: Powered by `react-pdf` and PDF.js. Displays original multi-page PDFs with interactive controls:
  - Page navigation (`Previous`, `Next`, `Page X of Y`)
  - Zoom controls (`Zoom In`, `Zoom Out`, reset zoom percentage)
  - Responsive scale fitting across desktop, tablet, and mobile views.
- **Dynamic File Management**: Seamless resume replacement without page reloads, and removal with confirmation dialogs.
- **AI Analysis Preview**: Interactive simulation modal displaying candidate match scores, detected skills, skill gap suggestions, and top job match recommendations.

---

## 🛠️ Tech Stack

- **Core**: React 18, JavaScript (ES6+), Vite 5
- **Routing**: React Router DOM 6
- **Styling**: Tailwind CSS, PostCSS, Autoprefixer
- **Icons**: Lucide React
- **PDF Engine**: `react-pdf` v9 & `pdfjs-dist` v4

---

## 📁 Project Structure

```text
ai-resume-analyzer/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── AnalysisModal.jsx
│   │   ├── ConfirmModal.jsx
│   │   ├── FileInfo.jsx
│   │   ├── Navbar.jsx
│   │   ├── PdfUploader.jsx
│   │   ├── PdfViewer.jsx
│   │   └── ProtectedRoute.jsx
│   ├── data/
│   │   └── users.json
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Login.jsx
│   │   ├── NotFound.jsx
│   │   └── Register.jsx
│   ├── utils/
│   │   ├── auth.js
│   │   └── fileUtils.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── README.md
```

---

## 🔐 Authentication Flow

1. **Initial Seed**: Initial demo credentials are standardly loaded from `src/data/users.json`.
2. **Local Registrations**: New user registrations dynamically update local browser storage (`localStorage`) to support full offline client testing without backend reliance.
3. **Session Persistence**: Active user state is stored in `localStorage` (`resume_ai_session_user`).
4. **Route Guards**: `ProtectedRoute.jsx` checks session state before granting access to `/dashboard`, auto-redirecting unauthenticated users to `/login`.

---

## 📄 PDF Upload & Validation Flow

- **Strict Input Accept**: File input element uses `accept="application/pdf,.pdf"`.
- **JavaScript Inspection**: Checks file extension, MIME type, and size (`MAX_FILE_SIZE_MB = 10`).
- **Drag & Drop**: Interactive drop zone with visual hover states and clear file constraint badges.
- **Memory Management**: PDF object URLs are instantiated via `URL.createObjectURL(file)` and revoked upon removal/unmount to prevent memory leaks.

---

## 🔑 Demo Credentials

To test the application immediately, use the following pre-configured demo user:

- **Email**: `demo@example.com`
- **Password**: `demo123`

You can also register a new account on the `/register` page.

---

## ⚠️ Security Disclaimer

> **IMPORTANT**: This authentication system is intended for demonstration and frontend prototype purposes only. Credentials stored or validated on the client side are not suitable for production security. A production deployment must connect to a secure backend API with encrypted session/JWT management.

---

## 🔮 Future Python ML Backend Integration

The frontend architecture is engineered for direct connection to a Python machine learning backend. When fully connected, the data pipeline flows as follows:

```text
React Frontend (PDF Upload)
            ↓
    HTTP POST (FormData)
            ↓
  Python FastAPI / Flask
            ↓
   PyMuPDF (Text & Vector Extraction)
            ↓
 NLP & TF-IDF Vectorizer
            ↓
 Cosine Similarity Scoring
            ↓
    Job Matching JSON Response
```

---

## ⚡ Running the Project

Follow these steps to run the application locally:

```bash
# 1. Navigate to the project directory
cd ai-resume-analyzer

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

The application will be accessible at `http://localhost:3000`.
