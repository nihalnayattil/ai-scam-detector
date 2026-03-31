# 🛡️ DeepShield AI

> **Real-time AI-powered cybersecurity threat detection — protecting users from scams, phishing, deepfakes, and fake news.**

---

## 🚨 Problem Statement

The internet is flooded with increasingly sophisticated threats — phishing URLs, scam messages, AI-generated deepfakes, and misinformation. Most users lack the technical knowledge to identify these threats before it's too late, resulting in financial fraud, identity theft, and spread of false information.

**DeepShield AI solves this by giving everyone an intelligent, real-time threat scanner that works like a personal cybersecurity expert — no technical knowledge required.**

---

## 💡 Project Description

DeepShield AI is a full-stack MERN web application that lets users instantly analyze any suspicious URL, message, image, or news article for cyber threats. It uses **Google Gemini 2.5 Flash AI** to perform deep contextual analysis and returns a structured threat report with:

- ✅ **Risk Level** — Safe / Suspicious / Dangerous
- 📊 **Trust Score** — 0–100 confidence rating
- 🔍 **Threat Type** — Phishing, Scam, Deepfake, Spam, Misinformation
- 🧠 **AI Explanation** — Human-readable breakdown of detected threats
- 🎯 **Key Indicators** — Specific red flags found in the content
- 💼 **Recommended Action** — What the user should do next

The platform includes a **Chrome Extension** that lets users scan any page without leaving their browser.

---

## 🤖 Google AI Usage

### Tools / Models Used
- **Google Gemini 2.5 Flash** (`gemini-2.5-flash`) via the Generative Language REST API

### How Google AI Was Used

Google Gemini AI is the core intelligence engine of DeepShield. Every scan triggers a structured AI prompt that:

1. **Receives user input** — URL, message text, image, or news content
2. **Applies a specialized cybersecurity system prompt** — crafted to make Gemini think like a threat analyst
3. **Generates a structured JSON threat report** — with risk level, trust score, threat type, indicators, and recommended action
4. **Returns the analysis** to the React frontend for visual display

The AI integration is handled securely on the **Node.js backend**, ensuring the API key is never exposed to the client.

```
User Input → React Frontend → Node.js API → Google Gemini AI → Threat Report → UI Display
```

---

## 📸 Proof of Google AI Usage

Screenshots showing AI-powered analysis results stored in `/proof` folder:

![AI Proof](./proof/screenshot1.png)

---

## 🖼️ Screenshots

| Home Page | Threat Scanner | Analysis Result |
|-----------|----------------|-----------------|
| ![Home](./assets/screenshot1.png) | ![Scanner](./assets/screenshot2.png) | ![Result](./assets/screenshot3.png) |

---

## 🎥 Demo Video

Watch the full demo (under 3 minutes):

[▶️ Watch Demo on Google Drive](#)

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js + Vite |
| Backend | Node.js + Express.js |
| Database | MongoDB (local) |
| AI Engine | Google Gemini 2.5 Flash |
| Browser Extension | Chrome Manifest V3 |
| Styling | CSS (Glassmorphism / Dark Mode) |

---

## ⚙️ Installation Steps

### Prerequisites
- Node.js v18+
- MongoDB running locally (`mongod`)
- A Google Gemini API Key from [Google AI Studio](https://aistudio.google.com/app/apikey)

```bash
# 1. Clone the repository
git clone https://github.com/nihalnayattil/ai-scam-detector.git

# 2. Go to project folder
cd deepshield-ai

# 3. Create environment file
cp .env.example .env
# Then open .env and add your GEMINI_API_KEY

# 4. Install backend dependencies
cd backend
npm install

# 5. Install frontend dependencies
cd ../frontend
npm install

# 6. Go back to root and start both servers
cd ..
npm start
```

### 🔑 Environment Variables (`.env`)

```env
GEMINI_API_KEY=your_google_gemini_api_key_here
PORT=5000
MONGODB_URI=mongodb://localhost:27017/deepshield
```

---

## 🚀 Running the App

```bash
# Start both backend and frontend simultaneously
npm start

# Backend runs at:  http://localhost:5000
# Frontend runs at: http://localhost:3000
```

---

## 🔌 Chrome Extension Setup

1. Open Chrome → go to `chrome://extensions/`
2. Enable **Developer Mode** (top right toggle)
3. Click **"Load unpacked"**
4. Select the `deepshield-ai/extension/` folder
5. The DeepShield icon will appear in your toolbar — click to scan any page instantly!

---

## 🛡️ Scan Modes

| Mode | What it Analyzes |
|------|-----------------|
| 🔗 URL Scanner | Checks for phishing, fake domains, typosquatting |
| 💬 Message Scan | Detects scam texts, OTP fraud, social engineering |
| 🖼️ Image Analysis | Looks for deepfake indicators and manipulation |
| 📰 News Checker | Flags fake news, misinformation, biased content |

---

## 👥 Team

| Name | Role |
|------|------|
| Salman | Full Stack Developer & AI Integration |

---

## 📄 License

This project was built for a hackathon. All rights reserved © 2026 DeepShield AI.
