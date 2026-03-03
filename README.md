# CodeSPY — AI Among Coders 🕵️

**AWS AI for Bharat Hackathon 2025**

A real-time multiplayer coding game where you code, spy, and survive.

---

## 📁 Project Structure

```
codesus/
├── index.html              ← Main game application (SPA)
├── website.html            ← Interactive marketing site with mini-games
├── README.md               ← This file
│
├── css/
│   ├── main.css            ← Global styles, variables, buttons, forms
│   ├── screens.css         ← Per-screen layout styles
│   └── animations.css      ← Keyframes & animation utilities
│
└── js/
    ├── app.js              ← Screen controller, keyboard shortcuts, init
    ├── gameManager.js      ← Core game logic, state, timers, bot AI
    │
    ├── utils/
    │   ├── starfield.js    ← Animated star background canvas
    │   ├── toast.js        ← Toast notification system
    │   └── helpers.js      ← Utilities: room codes, timer, confetti, etc.
    │
    └── data/
        ├── challenges.js   ← 10 coding challenges (easy/medium/hard)
        └── aiSubmissions.js← Pre-written AI-style code for each challenge
```

---

## 🚀 Quick Start

### Option 1: Open Directly
```bash
# Just open index.html in a browser (Chrome recommended)
open index.html
```

### Option 2: Local Server
```bash
# Python
python3 -m http.server 8080

# Node.js (npx serve)
npx serve .
```

Then visit: `http://localhost:8080`

---

## 🎮 How to Play

1. **Create or Join** — Host creates a room, shares 6-char code with friends
2. **Coding Phase** — Everyone solves the same challenge in 3 minutes
3. **Bot Injection** — An AI secretly submits a perfectly-formatted solution
4. **Spy Phase** — All submissions shown anonymously. Vote for the AI!
5. **Results** — +100 pts for correct AI identification. Leaderboard updates.

---

## 🏗️ Architecture

- **Frontend**: Vanilla JS SPA (no frameworks)
- **Real-time**: Socket.io WebSocket (simulated locally for prototype)
- **Hosting**: AWS S3 + CloudFront
- **Backend**: Node.js + Express + Socket.io (EC2/Lambda)

---

## ☁️ AWS Deployment

```bash
# Build & deploy to S3
aws s3 sync . s3://your-bucket-name --exclude "*.md"

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id YOUR_ID --paths "/*"
```

---

## 🔧 Adding Real Multiplayer (Backend)

Replace `js/gameManager.js` socket calls with:

```javascript
const socket = io('wss://your-backend.com');
socket.emit('createRoom', { name, roomCode });
socket.on('roomUpdate', (data) => updateLobby(data));
```

Backend repo: `codespy-server/` (Node.js + Socket.io)

---

## 📊 Game Screens

| Screen | Description |
|--------|-------------|
| Home | Landing with Create/Join/How-to-Play |
| Create | Generate room code, invite friends |
| Join | Enter 6-digit code to join room |
| Lobby | Player list, wait for host to start |
| Coding | Challenge + code editor + 3-min timer |
| Voting | Anonymous submissions, vote for AI |
| Results | Leaderboard + code analysis reveal |

---

## 🌐 Files to Deploy

- `index.html` — Game app
- `website.html` — Marketing/demo site  
- `css/` — All stylesheets
- `js/` — All JavaScript

**Built for AWS AI for Bharat Hackathon 2025** 🏆
