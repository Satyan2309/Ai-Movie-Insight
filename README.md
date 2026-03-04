# 🎬 CineInsight — AI Movie Insight Builder

An AI-powered movie analysis tool. Enter any IMDb movie ID and get a cinematic display of poster, cast, ratings, plot, scraped audience reviews, and Gemini-powered sentiment analysis — all in a premium dark UI with Three.js particle effects.

---

## 🌐 Live Demo

👉 **[https://ai-movie-insight-nu.vercel.app/](https://ai-movie-insight-nu.vercel.app/)**

---

## ✨ Features

- 🎭 **Movie metadata** — poster, cast, ratings, plot, awards via OMDB API
- 💬 **Audience reviews** — scraped directly from IMDB
- 🤖 **AI sentiment analysis** — powered by Google Gemini 1.5 Flash
- 🌌 **Three.js background** — interactive star field with constellation lines
- 🎴 **3D poster tilt** — CSS perspective effect that follows your mouse
- 📊 **Animated sentiment gauge** — smooth score bar with color coding
- 🔄 **Graceful fallbacks** — quota errors never crash the app
- 📱 **Fully responsive** — works on mobile and desktop

---

## 🚀 Deploy to Vercel (Step-by-Step)

### Step 1 — Push your code to GitHub

```bash
# Inside your project folder
git init
git add .
git commit -m "initial commit"
```

Then go to [github.com/new](https://github.com/new), create a new **private** repository, and push:

```bash
git remote add origin https://github.com/YOUR_USERNAME/ai-movie-insight-builder.git
git branch -M main
git push -u origin main
```

---

### Step 2 — Connect to Vercel

1. Go to [vercel.com](https://vercel.com) and sign up / log in with your GitHub account
2. Click **"Add New Project"**
3. Find your `ai-movie-insight-builder` repo and click **"Import"**
4. Vercel will auto-detect it as a Next.js project — no config needed
5. **Do NOT click Deploy yet** — set environment variables first (Step 3)

---

### Step 3 — Add Environment Variables

In the Vercel project setup screen, scroll to **"Environment Variables"** and add these two:

| Name | Value |
|---|---|
| `OMDB_API_KEY` | your OMDB key from [omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx) |
| `GEMINI_API_KEY` | your Gemini key from [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) |

> ⚠️ Never commit your `.env.local` file. It is already in `.gitignore`.

---

### Step 4 — Deploy

Click **"Deploy"**. Vercel will build and deploy your app in ~2 minutes.

Your live URL will be: `https://ai-movie-insight-builder.vercel.app` (or similar)

---

### Step 5 — Future Updates

Every time you push to `main`, Vercel auto-deploys:

```bash
git add .
git commit -m "your update message"
git push
```

---

## 💻 Local Development

### Prerequisites
- Node.js 18+
- npm 9+
- OMDB API key — [get free key](https://www.omdbapi.com/apikey.aspx)
- Gemini API key — [get free key](https://aistudio.google.com/app/apikey)

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Create your env file
copy .env.local.example .env.local
# Open .env.local and fill in your API keys

# 3. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Windows PowerShell (if node_modules issues)

```powershell
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json
npm install
npm run dev
```

---

## 🧪 Tests

```bash
npm test
```

---

## 📁 Project Structure

```
ai-movie-insight-builder/
│
├── src/
│   ├── app/
│   │   ├── page.js                     # Landing page (Three.js + search)
│   │   ├── layout.js                   # Root layout
│   │   ├── globals.css                 # Global styles + animations
│   │   │
│   │   ├── movie/[id]/
│   │   │   └── page.js                 # Movie detail page
│   │   │
│   │   └── api/
│   │       ├── movie/[id]/route.js     # GET movie metadata (OMDB)
│   │       ├── reviews/[id]/route.js   # GET scraped reviews (IMDB)
│   │       └── insights/route.js       # POST AI sentiment (Gemini)
│   │
│   ├── components/
│   │   ├── ThreeBackground.js          # Three.js star field
│   │   ├── Poster3D.js                 # 3D tilt poster
│   │   ├── MovieHero.js                # Hero section with animated rating
│   │   ├── AISummaryCard.js            # Sentiment gauge + highlights
│   │   ├── CastGrid.js                 # Flip card cast grid
│   │   ├── ReviewList.js               # Expandable review list
│   │   ├── SearchBar.js                # Validated IMDb ID input
│   │   ├── SentimentBadge.js           # Positive/Mixed/Negative pill
│   │   ├── LoadingSkeleton.js          # Shimmer loading state
│   │   └── ErrorAlert.js               # Error display with retry
│   │
│   ├── hooks/
│   │   └── useMovieInsight.js          # Data fetching orchestration
│   │
│   ├── lib/
│   │   ├── omdb.js                     # OMDB API service
│   │   ├── scraper.js                  # IMDB review scraper (cheerio)
│   │   ├── gemini.js                   # Gemini AI + retry + fallback
│   │   ├── cache.js                    # LRU cache
│   │   ├── validators.js               # IMDb ID validation
│   │   └── constants.js                # App-wide constants
│   │
│   └── config/
│       └── env.js                      # Env var validation at startup
│
└── tests/
    └── unit/
        ├── validators.test.js
        └── gemini.test.js
```

---

## 🛠 Tech Stack

| Layer | Tech | Why |
|---|---|---|
| Framework | Next.js 14 (App Router) | Monorepo — frontend + API routes in one, Vercel-native |
| Language | JavaScript (ESNext) | Clean, no build overhead, meets assignment constraint |
| Styling | Tailwind CSS | Utility-first, rapid iteration, zero runtime CSS |
| 3D / Animation | Three.js | Cinematic star field with custom GLSL shaders |
| AI | Google Gemini 1.5 Flash | Fast, free tier, excellent structured JSON output |
| Movie Data | OMDB API | Simple REST, free tier, reliable IMDb metadata |
| Reviews | Cheerio scraper | IMDB has no reviews API — lightweight HTML parser |
| Caching | lru-cache | Prevents duplicate OMDB + Gemini calls, reduces quota usage |
| Testing | Jest + Supertest | Industry-standard, fast, mockable |
| Deployment | Vercel | 1-click GitHub deploy, free tier, env var management |

---

## 🔑 Environment Variables

| Variable | Required | Where to get it |
|---|---|---|
| `OMDB_API_KEY` | ✅ | [omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx) — free |
| `GEMINI_API_KEY` | ✅ | [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) — free |

---


---

*Built for Brew Full-Stack Developer Internship — Round 1*
