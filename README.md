 # 🌐 Community Discussion Forum with Real-Time Chat

A modern, production-ready full-stack community forum application that balances persistent discussion threads with instant, low-latency communication rooms. This platform mirrors the modular layout patterns found in enterprise social hubs like Reddit and Discord.

---

## 📸 Platform User Interface Screenshots

### 🔑 User Authentication Core Paths

| 📝 Account Registration View | 🔐 Secure Profile Sign-In View |
|---|---|
| ![Registration Screen](docs/01_Register_Form.png) | ![Login Screen](docs/02_Login_Form.png) |

### 📊 Central Community Forum Workspace Layout
![Platform Dashboard Workspace](docs/03_Dashboard.png)

---

## 🚀 Key Architectural Features

*   **User Security Layer:** Secure account signup and authentication pipelines utilizing cryptographic password hashing via `bcryptjs` paired with stateless session tickets via JSON Web Tokens (JWT).
*   **Persistent Forum Feeds:** Full database-backed discussion categories and chronological comment streams managed via relational document modeling.
*   **Real-Time Sub-Second Communications:** Stateful, bidirectional messaging infrastructure utilizing `Socket.IO` to coordinate active chat rooms mapped cleanly onto discussion IDs.
*   **Three-Column Workplace UI:** An intuitive, single-page interface architecture engineered in React.js that allows users to create threads, post permanent commentary, and view real-time chat feeds side-by-side.

---

## 🛠️ Technology Stack Ecosystem

### Backend Architecture Engine
*   **Runtime Environment:** Node.js
*   **Web Framework:** Express.js (v5.x / CommonJS)
*   **Database Interface:** Mongoose ORM
*   **Cloud Cloud Database:** MongoDB Atlas Cluster Shards
*   **Real-Time Gateway:** Socket.IO Server Engine

### Frontend Client Interface
*   **UI Core Engine:** React.js (Functional Components & Hooks)
*   **Build System Tool:** Vite (Ultra-fast Hot Module Replacement)
*   **Browser Routing Hub:** React Router DOM (v6)
*   **API Network Client:** Axios HTTP Library

---

## 📂 System Folder Structure

```text
Community-Discussion-Forum-RealTime-Chat/
│
├── client/                      # React Frontend Interface Workspace
│   ├── src/
│   │   ├── components/          # Reusable UI presentation layers
│   │   ├── pages/               # Stateful views (Login, Register, Dashboard)
│   │   ├── services/            # Axios API endpoints interaction scripts
│   │   ├── sockets/             # Socket.IO Client configuration connector
│   │   ├── App.jsx              # Central Browser Router Hub
│   │   └── main.jsx             # Entry script compiling React virtual DOM
│   └── package.json             # Frontend system scripts and libraries
│
├── server/                      # Node.js Core Backend Engine
│   ├── config/                  # MongoDB Cloud connection bridges
│   ├── controllers/             # Business logic handlers (Auth, CRUD feeds)
│   ├── middleware/              # JWT secure session authorization gatekeepers
│   ├── models/                  # Mongoose Strict-Type Data Schemas
│   ├── routes/                  # Express endpoint paths (/api/auth, /api/discussions)
│   ├── sockets/                 # Real-Time WebSocket server event routers
│   └── server.js                # Core entry application initialization hub
│
├── .gitignore                   # Safety array blocking private variables from GitHub
└── README.md                    # Primary portfolio technical manual
```

---

## 📡 Core API Endpoint Specification Matrix

### 🔐 User Authorization Routes (`/api/auth`)
*   `POST /register` -> Registers a clean user profile. Cryptographically hashes input credentials.
*   `POST /login` -> Evaluates account matches. Returns user metadata and a secure signed JWT session token.

### 📌 Discussion Index Paths (`/api/discussions`)
*   `POST /` -> Spins up a new discussion topic. **[Protected route - requires JWT header]**
*   `GET /` -> Pulls back an index list of all active platform threads, sorted with the newest first.
*   `GET /:id` -> Resolves details for a single specific discussion thread.

### 💬 Comment System Paths (`/api/comments`)
*   `POST /` -> Appends permanent chronological commentary onto a topic. **[Protected route - requires JWT header]**
*   `GET /:discussionId` -> Pulls back the historical comment records for that specific thread.

---

## 🔌 Socket.IO Real-Time Communication Mapping

The application bypasses repetitive HTTP polling by opening an event-driven WebSocket pipeline:

1.  `join_room` (Client $\rightarrow$ Server) $\rightarrow$ Packs the active client connection into an isolated communication room using the unique `discussionId`.
2.  `send_message` (Client $\rightarrow$ Server) $\rightarrow$ Accepts instant chat messages, writes the text block directly into the database, and flags the payload for broadcasting.
3.  `receive_message` (Server $\rightarrow$ Client) $\rightarrow$ Instantly projects the incoming chat bubble to everyone active in that matching discussion thread room within fractions of a second.

---

## ⚙️ Quick Local Execution Guide

### 1. Configure the Core Engine Backend
Open your Windows terminal, navigate into the server directory, and set up your variables:
```cmd
cd server
npm install
```

Create a private `.env` text file inside your `server/` directory:
```text
PORT=5000
MONGO_URI=your_standard_mongodb_connection_string_here/forumDB
JWT_SECRET=your_long_private_token_signing_key_string
```

Launch your backend connection engine:
```cmd
npm start
```

### 2. Configure the Client UI Frontend
Open a separate terminal window, step inside your client directory, and run the development environment:
```cmd
cd client
npm install
npm run dev
```

Open your browser and navigate to **`http://localhost:5173/`** to interact with the running platform!

