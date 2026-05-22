# 🔐 EmojiAuth – Creative Authentication System

> A full-stack MERN application that replaces traditional passwords with a memorable **emoji sequence** as your secret key.

![Tech Stack](https://img.shields.io/badge/stack-MERN-blueviolet)
![Auth](https://img.shields.io/badge/auth-JWT%20%2B%20bcrypt-green)
![Creative](https://img.shields.io/badge/login-Emoji%20Pattern-orange)

---

## 🌈 Creative Authentication Concept

Instead of typing a password, users **choose a sequence of 4 emojis** from a curated grid of 50 emojis organized into 5 categories (Animals, Food, Nature, Objects, Faces). This sequence becomes their secret key.

**Why emoji patterns?**
- More memorable than random character passwords
- Visual and fun interaction
- Resistant to shoulder-surfing (emojis look similar at a glance)
- Still securely hashed with bcrypt before storage

---

## ✅ Features

| Feature | Implementation |
|---------|---------------|
| User Registration | Username, email, emoji sequence (4 emojis), avatar color |
| Creative Login | Emoji grid picker — tap 4 emojis in sequence |
| Password Hashing | bcrypt with cost factor 12 |
| Session Management | JWT tokens (7-day expiry), stored in localStorage |
| Protected Routes | React Router + JWT middleware |
| MongoDB Storage | Mongoose ODM with schema validation |
| Modern UI | Dark theme (Catppuccin Mocha palette), animated interactions |
| Toast Notifications | react-hot-toast for user feedback |

---

## 🏗️ Project Structure

```
creative-auth/
├── backend/                  # Node.js + Express API
│   ├── models/
│   │   └── User.js           # Mongoose user schema
│   ├── routes/
│   │   └── auth.js           # /register, /login, /me endpoints
│   ├── middleware/
│   │   └── auth.js           # JWT verification middleware
│   ├── server.js             # Express app entry point
│   └── .env.example          # Environment variable template
│
└── frontend/                 # React + Vite application
    └── src/
        ├── context/
        │   ├── AuthContext.jsx         # Auth state provider
        │   ├── authContextInstance.js  # Context object
        │   └── useAuth.js             # useAuth hook
        ├── components/
        │   ├── Navbar.jsx             # Navigation bar
        │   ├── Navbar.css
        │   ├── EmojiPicker.jsx        # ✨ Creative emoji sequence picker
        │   └── EmojiPicker.css
        └── pages/
            ├── Login.jsx              # Sign-in with emoji sequence
            ├── Register.jsx           # 2-step account creation
            ├── Dashboard.jsx          # Protected user dashboard
            └── Dashboard.css
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone & Install

```bash
git clone <repo-url>
cd creative-auth

# Install all dependencies
npm run install:all
```

### 2. Configure Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

**.env**:
```
MONGO_URI=mongodb+srv://<username>:<password>@authentication.92xezd7.mongodb.net/creative-auth?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key_here
PORT=5001
CLIENT_URL=http://localhost:3000
```

Note: If your MongoDB password contains special characters (like `@`), URL-encode them. Example: `@` becomes `%40`.

### 3. Run the App

```bash
# Option A: Run both servers concurrently (from root)
npm install
npm start

# Option B: Run separately
# Terminal 1 – backend
cd backend && npm run dev

# Terminal 2 – frontend
cd frontend && npm run dev
```

The app will be available at **http://localhost:3000** (frontend), with the API on **http://localhost:5001**.

---

## 🔒 Security Design

### Emoji Sequence Hashing
The emoji array (e.g. `["🦊","🌈","🎸","🍕"]`) is serialized to a JSON string and hashed with `bcrypt` (cost factor 12) before being stored in MongoDB. The original sequence is **never stored**.

```js
// Registration
const sequenceString = JSON.stringify(emojiSequence) // '["🦊","🌈","🎸","🍕"]'
user.emojiSequence = await bcrypt.hash(sequenceString, 12)

// Login verification
const isMatch = await bcrypt.compare(sequenceString, user.emojiSequence)
```

### JWT Token Management
- Tokens expire after 7 days
- Stored in localStorage (cleared on logout)
- Verified server-side on every protected request via `Authorization: Bearer <token>` header

### User Enumeration Prevention
Login responses use a generic error message for both wrong username and wrong emoji sequence, preventing user enumeration attacks.

---

## 📡 API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/auth/register` | Public | Create new account |
| `POST` | `/api/auth/login` | Public | Sign in with emoji sequence |
| `GET` | `/api/auth/me` | 🔒 JWT | Get current user profile |
| `POST` | `/api/auth/verify-token` | 🔒 JWT | Validate token |
| `GET` | `/api/health` | Public | Server health check |

### Register Request Body
```json
{
  "username": "starfox99",
  "email": "user@example.com",
  "emojiSequence": ["🦊", "🌈", "🎸", "🍕"],
  "displayName": "Star Fox",
  "avatarColor": "#cba6f7"
}
```

### Login Request Body
```json
{
  "username": "starfox99",
  "emojiSequence": ["🦊", "🌈", "🎸", "🍕"]
}
```

---

## 🎨 UI Highlights

- **Dark theme** using the Catppuccin Mocha palette
- **2-step registration**: profile info → emoji sequence selection + confirmation
- **Animated emoji grid**: 50 emojis across 5 categories with hover effects
- **Progress bar** shows sequence completion in real-time
- **Sequence display slots**: visual placeholders fill as emojis are selected
- **Protected dashboard** showing user info, security stats, and auth facts

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, React Router, react-hot-toast |
| Backend | Node.js, Express 4 |
| Database | MongoDB, Mongoose 8 |
| Auth | JWT (jsonwebtoken), bcryptjs |
| HTTP Client | Axios |

---
## 📹 Demontration walkthrough video link

https://drive.google.com/file/d/1rpqL7w7Zj66b26EwbJxacl845Nuogpyr/view?usp=sharing
