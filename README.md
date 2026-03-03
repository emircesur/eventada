<p align="center">
  <img src="photo.jpg" width="120" height="120" style="border-radius: 20px" alt="Eventada Logo" />
</p>

<h1 align="center">Eventada — Planner & Notebook</h1>
<p align="center">
  <strong>by KIYMIK</strong>
</p>

<p align="center">
  A comprehensive, fully client-side event organizer and notebook app.<br/>
  No servers. No tracking. Your data stays in your browser — <em>always</em>.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/react-18-61dafb?logo=react&logoColor=white" alt="React 18" />
  <img src="https://img.shields.io/badge/vite-5-646cff?logo=vite&logoColor=white" alt="Vite 5" />
  <img src="https://img.shields.io/badge/tailwindcss-3-06b6d4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/PWA-ready-5a0fc8?logo=pwa&logoColor=white" alt="PWA Ready" />
  <img src="https://img.shields.io/badge/storage-IndexedDB-ff9900" alt="IndexedDB" />
  <img src="https://img.shields.io/badge/deploy-Netlify-00c7b7?logo=netlify&logoColor=white" alt="Netlify" />
</p>

---

## ✨ Features

### 📊 Event Dashboard
- Live **countdown timer** to your event date
- At-a-glance stats: total attendees, confirmed RSVPs, VIPs
- **Quick sticky notes** widget for rapid thoughts
- Editable event name, date, and location — all inline

### 👥 Attendee Management (CRM)
- Full CRUD for attendees with search & RSVP filtering
- Fields: Name, Email, Phone, RSVP status, VIP flag
- **Extensive Needs** section: dietary restrictions, accessibility requirements, custom tags
- Rich notes area per attendee for tracking conversations
- **Export**: CSV, JSON, TXT
- **Import**: JSON, TXT

### 📝 Markdown Notebooks
- Split-pane editor: write Markdown on the left, live preview on the right
- **Auto-save** (1-second debounce) — never lose a note
- **Export**: Markdown (.md), Plain Text (.txt), JSON (.json), PDF
- **Import**: .md, .txt, .json files

### 🔒 Privacy & Offline-First
- **Zero backend** — all data stored locally via IndexedDB (localforage)
- **Full JSON backup/restore** — export your entire database, import it anywhere
- **Progressive Web App** — installable on desktop & mobile, works completely offline

### 🎨 UI/UX
- Clean, modern, minimalist design with **Tailwind CSS**
- **Dark / Light mode** toggle (persisted)
- Fully **responsive** — works perfectly on mobile

---

## 🚀 Quick Start

```bash
# Clone the repo
git clone https://github.com/emircesur/eventada.git
cd eventada

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 📦 Build & Deploy

```bash
# Production build
npm run build

# Preview the build locally
npm run preview
```

### Deploy to Netlify

1. Push to GitHub
2. Go to [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project**
3. Select this repo — build settings are auto-detected from `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Click **Deploy site** ✅

---

## 🗂️ Project Structure

```
eventada/
├── public/
│   ├── favicon.ico
│   ├── logo192.png
│   ├── logo512.png
│   └── _redirects          # Netlify SPA routing
├── src/
│   ├── components/
│   │   └── Layout.jsx      # Sidebar + responsive shell
│   ├── context/
│   │   ├── DataContext.jsx  # All CRUD + state management
│   │   └── ThemeContext.jsx # Dark/Light mode
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Attendees.jsx
│   │   ├── AttendeeDetail.jsx
│   │   ├── Notebooks.jsx
│   │   ├── NotebookEditor.jsx
│   │   └── Settings.jsx
│   ├── utils/
│   │   ├── storage.js      # localforage wrapper
│   │   └── helpers.js      # UUID, CSV, countdown, file utils
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── netlify.toml
└── package.json
```

---

## 🛠️ Tech Stack

| Tool | Purpose |
|------|---------|
| [React 18](https://react.dev) | UI framework |
| [Vite 5](https://vitejs.dev) | Blazing-fast build tool |
| [Tailwind CSS 3](https://tailwindcss.com) | Utility-first CSS |
| [localforage](https://localforage.github.io/localForage/) | IndexedDB/LocalStorage wrapper |
| [marked](https://marked.js.org) | Markdown parser |
| [html2pdf.js](https://ekoopmans.github.io/html2pdf.js/) | Client-side PDF export |
| [Lucide React](https://lucide.dev) | Icon library |
| [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) | PWA + Service Worker |
| [React Router 6](https://reactrouter.com) | Client-side routing |

---

## 📄 License

MIT © KIYMIK

---

<p align="center">
  <sub>Built with ❤️ by <strong>KIYMIK</strong> — 100% client-side, zero servers, absolute privacy.</sub>
</p>
