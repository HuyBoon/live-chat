# 💬 Real-Time scalable Chat Application

Welcome to the Real-Time Chat Application! This project is a modern, scalable, production-ready chat service architecture supporting multiple concurrent users with real-time websocket updates.

## 🌟 Features

- **Real-time Messaging**: Instant message delivery using WebSocket (Socket.IO).
- **Horizontal Scalability**: Redis Pub/Sub adapter to allow multi-instance Node/NestJS deployment.
- **Robust Backend**: Built on **NestJS** using TypeScript for maintainability and robust design patterns.
- **Data Persistence**: **MongoDB** (Atlas) schema designed via Mongoose.
- **Authentication**: Secure **JWT-based** authentication strategy.
- **Containerization**: Readily deployable with Docker and `docker-compose.yml`.

## 🏗 System Architecture

- **Frontend**: React application (`/frontend`).
- **Backend API**: NestJS Application (`/backend`).
- **Database**: MongoDB (Persistent storage).
- **In-Memory Store/PubSub**: Upstash Redis (Websocket clustering & session handling).

---

## 🚦 Getting Started

### Prerequisites
- Node.js (v20+)
- MongoDB Atlas Cluster or Local Instance
- Upstash Redis or Local Redis Server

### Setup Instructions

1. **Clone the repository && navigate to the backend:**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Configuration:**
   Copy the `.env.example` file to `.env` in the `backend/` directory and populate your variables:
   ```bash
   cp .env.example .env
   ```

3. **Start the Development Server:**
   ```bash
   npm run start:dev
   ```

---

## 🌿 Git Strategy & Branch Rules

We follow a structured branching model to maintain production stability and isolated feature development.

### Core Branches
- **`main`**: The pristine production branch. It must always be stable and deployable. Code can only be merged into `main` via Pull Request from `develop` and must pass CI/CD checks. Direct commits are strictly **forbidden**.
- **`develop`**: The primary working branch. All feature branches merge into here. Once stable, it is merged into `main` for release.

### Temporary Branches
- **`feat/<feature-name>`**: New features. Branched from `develop`, merged back to `develop`.
- **`fix/<bug-name>`**: Bug fixes and patches. Branched from `develop`, merged back to `develop`.
- **`hotfix/<issue>`**: Critical production fixes. Branched directly from `main`, merged into **both** `main` and `develop`.

### Commit Message Guidelines
Use the conventional commit format:
- `feat: add real-time messaging`
- `fix: resolve jwt malformed error`
- `docs: update README`
- `chore: update dependencies`
- `refactor: simplify socket adapter`

---

## 📄 API Documentation
NestJS natively generates Swagger Documentation. Assuming your server runs on `http://localhost:3000`, you can access the interactive API docs here:
`http://localhost:3000/api/docs`

## 👤 Author
Developed and maintained for real-time web application learning and infrastructure deployment.
