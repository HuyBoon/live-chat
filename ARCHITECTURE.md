# System Architecture: HB-Chat

HB-Chat is built on a distributed, event-driven architecture designed to handle high-concurrency real-time communication while maintaining data integrity and security.

---

## 🏗️ Layered Overview

### 1. Presentation Layer (React 19)
- **State Management**: Distributed through React Context (`AuthContext`, `SocketContext`).
- **Communication**: Mix of REST hooks (via Axios) for persistence and WebSocket events (via Socket.io-client) for real-time reactivity.
- **Visual System**: Atomic component architecture using Tailwind CSS and Framer Motion for micro-interactions.

### 2. Business Logic Layer (NestJS)
- **Modular Design**: Separated into domain-specific modules (`Auth`, `Users`, `Chat`, `Forum`).
- **Dependency Injection**: Utilized throughout to decouple services from their controllers and database implementations.

### 3. Messaging & Event Infrastructure
- **WebSocket Engine**: [Socket.io](https://socket.io/) integration for full-duplex communication.
- **Distributed Pub/Sub**: [Redis Pub/Sub](https://redis.io/docs/manual/pubsub/) adapter. When a message is sent to instance A, Redis broadcasts it to instance B, ensuring all connected clients receive updates regardless of which node they are connected to.
- **Clustering Strategy**: Vertical scaling via Node clustering and horizontal scaling via the Redis adapter.

---

## 🔒 Security Architecture

### Authentication
- **Protocol**: JSON Web Token (JWT) with RSA-256 equivalent security.
- **Handshake**: Socket connections are authenticated during the initial `connection` event via a custom `JwtAuthGuard` applied to the WebSocket gateway.
- **Persistence**: Passwords are salted and hashed using `bcrypt` (10-12 rounds) before storage.

### Authorization
- **RBAC**: Role-Based Access Control logic implemented via NestJS Guards.
- **Scope**: Private messaging is accessible only to participants; forum threads are public for viewing but require authentication for contribution.

---

## 💾 Data Modeling

### User Entity
- **Hybrid Storage**: Profiles and credentials in MongoDB; avatars stored as managed file assets in `backend/uploads`.

### Chat Entities
- **Conversations**: Aggregate participants and store reference to the `lastMessage` for high-performance sidebar rendering.
- **Messages**: Immutable message history with `seenBy` arrays for read-tracking.

### Forum Entities
- **Threads**: Community-driven content with upvote counters and tag indexing.
- **Comments**: Hierarchical interaction related to threads.

---

## 🚀 Performance Optimizations
- **Mongoose Indexing**: Strategic indexes on `username`, `email`, and `conversationId`.
- **Stateless API**: The NestJS server remains stateless, delegating session knowledge to the JWT and Redis clusters.
- **Gzip/Brotli**: Standard compression for all static asset delivery.
