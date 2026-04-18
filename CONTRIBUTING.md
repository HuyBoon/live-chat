# Contributing to HB-Chat

Welcome! We are excited that you want to contribute to the next generation of real-time communication.

## 🌿 Git Strategy

We follow a structured branching model to maintain production stability.

- **`main`**: The pristine production branch. Tagged for releases (e.g., `v1.0.0`).
- **`develop`**: The primary working branch. Features merge here after verification.
- **`feat/`**: Dedicated branches for new features.
- **`fix/`**: Dedicated branches for bug fixes.

### Workflow
1. Branch from `develop`.
2. Commit using [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).
3. Pull Request into `develop`.
4. Release merge into `main`.

---

## 💻 Coding Standards

### Frontend (React/Tailwind)
- **Component Atomicism**: Keep components small, reusable, and single-purpose.
- **Strict Typing**: Use TypeScript interfaces for all props and API responses.
- **Aesthetics**: Follow the "Deep Glass" motif. Use `backdrop-blur`, `glass-border`, and `mesh-gradient` utilities.

### Backend (NestJS/MongoDB)
- **Modularity**: Every feature must reside in its own NestJS module.
- **Dto Validation**: Use `class-validator` and `ValidationPipe` for all incoming requests.
- **Service Isolation**: Controllers should only handle routing; all logic stays in Services.

---

## 🚦 Local Development
1. Ensure Docker is running.
2. Run `docker-compose up --build` for the full environment.
3. Access the API at `localhost:3000` and Frontend at `localhost:5173`.

---
*Thank you for contributing to HB-Chat!*
