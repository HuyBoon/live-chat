# 💬 HB-Chat Architecture (v1.0.0)

[![Release](https://img.shields.io/badge/Release-v1.0.0--stable-blueviolet?style=for-the-badge)](https://github.com/HuyBoon/live-chat/releases/tag/v1.0.0)
[![Next.js](https://img.shields.io/badge/Built%20With-React%20%26%20NestJS-blue?style=for-the-badge)](https://nestjs.com/)
[![Aesthetics](https://img.shields.io/badge/Design-Deep%20Glass-FF69B4?style=for-the-badge)](https://tailwindcss.com/)

**HB-Chat** is a premium, production-ready real-time communication platform built on a scalable architecture. Designed for performance and visual excellence, it features a distributed WebSocket engine and a stunning "Deep Mesh Glass" user interface.

[Explore Architecture Docs](ARCHITECTURE.md) • [View Changelog](CHANGELOG.md) • [Contribution Guide](CONTRIBUTING.md)

---

## 🌟 High-Impact Features

### ⚡ Real-Time Ecosystem
- **Distributed Messaging**: Powered by Socket.io with a Redis Pub/Sub adapter for horizontal clustering.
- **Dynamic Presence**: Instant status synchronization (Online/Away/Busy) across the entire network.
- **Seen States**: Real-time read indicators for enhanced user engagement.

### 🏛️ Community Intelligence
- **Flagship Board System**: A thread-based forum for public discussions, ideas, and feature requests.
- **Social Profiles**: Rich user identities with markdown-friendly bios and customizable avatars.
- **Global User Search**: Instantly discover and connect with other members of the community.

### 🎨 Creative UI/UX
- **Deep Glass Aesthetic**: A stunning interface using mesh gradients, backdrop blurs, and parallax effects.
- **Layout Morphing**: Fluid, physical animations between authentication states powered by Framer Motion.
- **Flagship Landing Page**: A cinematic entry point designed for high-conversion and brand impact.

---

## 🛠️ Technical Stack

| Core | Technologies |
| :--- | :--- |
| **Backend** | [NestJS](https://nestjs.com/), [TypeScript](https://www.typescriptlang.org/), [Socket.io](https://socket.io/), [Redis](https://redis.io/) |
| **Frontend** | [React 19](https://react.dev/), [Vite](https://vitejs.dev/), [Tailwind CSS](https://tailwindcss.com/), [Framer Motion](https://www.framer.com/motion/) |
| **Persistence** | [MongoDB Atlas](https://www.mongodb.com/atlas), [Mongoose](https://mongoosejs.com/) |
| **Infrastructure** | [Docker](https://www.docker.com/), [Docker Compose](https://docs.docker.com/compose/) |

---

## 🚦 Getting Started

### 1. Prerequisites
- **Node.js** (v20+ recommended)
- **Docker & Docker Compose** (Recommended for local dev)
- **MongoDB Atlas Connection String**
- **Upstash Redis or Local Redis Server**

### 2. Automatic Setup (Docker)
The easiest way to launch the entire ecosystem:
```bash
docker-compose up --build
```

### 3. Manual Installation

#### Backend
```bash
cd backend
npm install
cp .env.example .env # Configure your MongoDB and Redis URLs
npm run start:dev
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 📑 API & Services

### Swagger Documentation
The backend natively generates interactive OpenAPI documentation.
- **URL**: `http://localhost:3000/api/docs`
- **Authenticaton**: Authorize via the "Bearer" token retrieved during login.

### Distributed Scaling
HB-Chat is designed for the cloud. The WebSocket adapter uses Redis Pub/Sub to allow multiple backend instances to share the message load seamlessly.

---

## 👤 Author
Developed and maintained as a showcase of modern, scalable web architecture.
**Visit: [HuyBoon/live-chat](https://github.com/HuyBoon/live-chat)**

---
*© 2026 HB-Chat Architecture. Built for communities, designed for humans.*
