# DeepShield Architecture

## 1. Frontend (React)
- **Vite:** Used for rapid hot-reloading and optimized builds.
- **Routing:** \`react-router-dom\` for SPA navigation.
- **Components:** Modular structure (Header, InputBox, ResultCard)
- **State:** Uses React hooks (\`useState\`, \`useEffect\`).

## 2. Backend (Node.js/Express)
- **Framework:** Express handling REST API.
- **Database:** MongoDB configured using Mongoose (Schema for \`ScanHistory\`).
- **AI Controller:** Passes data to Google Gemini API seamlessly.
- **Prompt Isolation:** Prompts stored in \`promptService.js\` for easier editing.

## 3. Chrome Extension
- Directly hits the self-hosted backend.
- Scans current URL or User-selected text via Context script.
