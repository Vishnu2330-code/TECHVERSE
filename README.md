# TECHVERSE

> IT Company ERP Enterprise Monorepo

TECHVERSE is a modern, full-stack enterprise resource planning (ERP) platform engineered for IT organizations. It unifies operations across departments including project delivery, human resources, financials, client contracts, and resource management.

---

## Architecture & Monorepo Structure

```
TECHVERSE/
├── apps/
│   ├── api/          # Express + MongoDB backend service with JWT auth & Mongoose
│   ├── web/          # React + Vite + Tailwind CSS + Framer Motion frontend
│   └── mobile/       # React Native + Expo cross-platform mobile app
├── packages/
│   └── contracts/    # Shared TypeScript types, interfaces & Zod validation schemas
├── package.json      # Monorepo workspaces definition and root scripts
└── tsconfig.base.json # Shared TypeScript configuration
```

---

## Tech Stack

- **Backend**: Node.js, Express, TypeScript, Mongoose, MongoDB, Zod, JWT, bcryptjs
- **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion, Lucide React
- **Mobile**: Expo SDK 52, React Native 0.76, TypeScript
- **Shared**: Zod schemas, TypeScript contracts

---

## Getting Started

### Prerequisites

- Node.js (v18 or newer)
- npm (v9 or newer)
- MongoDB instance (running locally at `mongodb://127.0.0.1:27017` or remote URI)

### Setup & Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Vishnu2330-code/TECHVERSE.git
   cd TECHVERSE
   ```

2. **Install all workspace dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   ```bash
   cp apps/api/.env.example apps/api/.env
   ```
   Update `apps/api/.env` with your MongoDB URI, JWT secrets, and port as needed.

4. **Seed Database (Optional)**:
   ```bash
   npm run bootstrap
   npm run seed
   ```

---

## Available Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| **`dev:api`** | `npm run dev:api` | Starts backend API with hot-reload (`tsx watch`) |
| **`dev:web`** | `npm run dev:web` | Starts web application in Vite dev mode |
| **`dev:mobile`** | `npm run dev:mobile` | Starts Expo dev server for iOS/Android/Web |
| **`build`** | `npm run build` | Builds all packages and applications |
| **`test`** | `npm run test` | Runs unit tests across workspaces |

---

## License

Private & Confidential - TECHVERSE Enterprise.
