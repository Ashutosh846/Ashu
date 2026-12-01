# Polyground-Inspired MERN Personal Portfolio & CMS

A full-stack, production-ready personal portfolio platform built with the **MERN Stack** (MongoDB Atlas, Express.js, React + Vite, Node.js), **Cloudinary** media management, **Framer Motion + GSAP** animations, and a complete **`/admin`** Content Management System.

## Highlights

- **Strict Design System**: `#FFD23F` canvas yellow, `#FFFFFF` surfaces, `#14213D` navy primary text & borders, hard-offset shadows (`2px`, `4px`, `5px`, and `8px 8px 0 #FF5A1F`), `Anton` display typography + `Bricolage Grotesque` body typography, and strict border-radius tokens (`8px`, `11.2px`, `14.4px`, `17.6px`).
- **Zero Hardcoded Content**: Every section (Navigation, Hero, About, Skills, Projects, Experience, Education, Certifications, Services, Social Links, Footer, and SEO Settings) is dynamically fetched from MongoDB via REST APIs.
- **Complete Admin CMS (`/admin`)**:
  - JWT + HTTP-only cookie authentication with bcrypt hashing (no public registration).
  - Live MongoDB overview metrics.
  - Full CRUD across all 13 modules (Profile, Hero, About, Skills, Projects + Galleries, Experience, Education, Certifications, Services, Social Links, Messages Inbox, Website/SEO Settings, and Cloudinary Media Library).
- **Media Pipeline**: Backend Multer + Cloudinary upload/delete with Media Library tracking to avoid orphaned assets.
- **Security & SEO**: Helmet, CORS, Express rate-limiting, Joi request validation, Zod client validation, honeypot spam protection, dynamic React Helmet meta tags, `/sitemap.xml`, and `/robots.txt`.

---

## Project Structure

```text
portfolio/
├── backend/
│   ├── config/         # Env, MongoDB Atlas, Cloudinary setup
│   ├── controllers/    # REST controllers & CRUD factory
│   ├── middleware/     # Auth, Multer, rate limits, Joi validation, error handler
│   ├── models/         # 14 Mongoose schemas
│   ├── routes/         # Modular REST API routes (/api/*)
│   ├── scripts/        # setupAdmin.js & optional seed.js
│   ├── services/       # Cloudinary & Nodemailer SMTP services
│   ├── validators/     # Joi validation schemas
│   ├── app.js
│   └── server.js
└── frontend/
    ├── public/
    └── src/
        ├── admin/      # Complete /admin CMS & Media Library picker
        ├── animations/ # Framer Motion variants
        ├── components/ # Navbar, Footer, Preloader, Dialogs, States
        ├── context/    # AuthContext & PortfolioContext
        ├── layouts/    # PublicLayout with SEO Helmet
        ├── pages/      # HomePage, ProjectsPage, ProjectDetailPage, NotFound
        ├── sections/   # Hero, About, Skills, Projects, Experience, Services, Contact
        ├── services/   # Axios client & API methods
        ├── styles/     # CSS Design Tokens & global rules
        └── utils/      # Icon registry & Cloudinary responsive URL helper
```

---

## Installation & Setup

### 1. Prerequisites
- Node.js 20+
- MongoDB Atlas cluster URI
- Cloudinary account (for image & resume uploads)

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` with your credentials:
- `MONGODB_URI`
- `JWT_SECRET`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `FRONTEND_URL=http://localhost:5173`
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
- Optional SMTP settings (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`) for contact email notifications.

Create the initial admin account:
```bash
npm run setup-admin
```

(Optional) Seed editable starter portfolio content in MongoDB:
```bash
npm run seed
```

Start the backend API server:
```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open:
- Public Portfolio: `http://localhost:5173`
- Admin CMS: `http://localhost:5173/admin`

### 4. Production Build

```bash
cd frontend
npm run build
```
