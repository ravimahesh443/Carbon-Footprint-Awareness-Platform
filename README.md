# 🌿 EcoTrace — Carbon Footprint Awareness Platform

A stunning, fully functional Carbon Footprint Awareness Platform built with HTML5, CSS3 & Vanilla JavaScript. No frameworks, no build tools — just open and go!

---

## ✨ Features

- **5-Step Carbon Calculator** — Transport, Home, Food, Lifestyle scoring with instant CO₂ results
- **Live Dashboard** — Trend charts, category donut, KPI cards, activity feed (powered by Chart.js)
- **Action Plan** — 22 personalized eco actions with filterable categories and live impact tracking
- **AI Insights Panel** — 6 data-driven recommendations tailored to your profile
- **Community Section** — Leaderboard, active challenges, pledge system, green tips
- **Extraordinary UI** — Dark organic theme, animated earth globe, orb backgrounds, smooth transitions
- **Fully Responsive** — Works beautifully on mobile, tablet, desktop
- **Deploy-Ready** — One command to GitHub Pages, Netlify, or Vercel

---

## 🚀 Run Locally in VS Code

### Option 1: Live Server (Recommended)

1. Install the **Live Server** extension in VS Code
2. Right-click `index.html` → **"Open with Live Server"**
3. Browser opens at `http://127.0.0.1:5500`

### Option 2: Python (no extensions needed)

```bash
cd carbon-footprint
python -m http.server 8080
# Open http://localhost:8080
```

### Option 3: Node.js

```bash
npx serve .
# Opens automatically
```

---

## 🌐 Deploy to GitHub Pages (Free & Public)

### Step 1: Create a GitHub Repository

1. Go to [github.com](https://github.com) → **New Repository**
2. Name it: `ecotrace` (or anything you like)
3. Set to **Public**
4. Click **Create repository**

### Step 2: Push Your Code

```bash
cd carbon-footprint
git init
git add .
git commit -m "🌿 Initial commit: EcoTrace Carbon Footprint Platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ecotrace.git
git push -u origin main
```

### Step 3: Enable GitHub Pages

1. Go to your repo on GitHub
2. Click **Settings** → **Pages**
3. Under **Source**, select **Deploy from a branch**
4. Branch: `main`, folder: `/ (root)`
5. Click **Save**
6. Your site will be live at: `https://YOUR_USERNAME.github.io/ecotrace/`

> ⏱️ Takes about 1–2 minutes to go live after first push.

---

## 📁 Project Structure

```
carbon-footprint/
├── index.html          ← Main HTML (all sections)
├── css/
│   └── style.css       ← Complete design system (dark theme, animations)
├── js/
│   ├── data.js         ← All data (actions, insights, community, charts)
│   ├── calculator.js   ← CO₂ calculation engine + step navigation
│   ├── charts.js       ← Chart.js chart definitions (trend, donut, compare)
│   └── app.js          ← App logic (rendering, nav, interactions, toast)
└── README.md
```

---

## 🧮 How the Calculator Works

The Mamdani-style fuzzy scoring engine weighs:

| Category   | Factors                                      | Max CO₂     |
|------------|----------------------------------------------|-------------|
| Transport  | Vehicle type × km driven + flights − PT use  | ~3,000 kg   |
| Home       | Electricity bill × grid EF × size / people  | ~2,000 kg   |
| Food       | Diet type + local food − waste               | ~1,500 kg   |
| Lifestyle  | Shopping × 12 + streaming − recycling        | ~2,000 kg   |

**Reference averages used:**
- 🌍 World average: 4.8 tonnes CO₂/year
- 🇮🇳 India average: 1.9 tonnes CO₂/year
- 🎯 2030 Climate target: 2.5 tonnes CO₂/year

---

## 🛠️ Customization

- **Colors**: Edit CSS variables in `:root` in `css/style.css`
- **Actions**: Add/edit objects in `ACTIONS_DATA` in `js/data.js`
- **Insights**: Edit `INSIGHTS_DATA` array in `js/data.js`
- **Emission factors**: Tweak `EF` object in `js/calculator.js`

---

## 📦 Dependencies (CDN — no install needed)

- [Chart.js 4.4](https://cdn.jsdelivr.net/npm/chart.js) — charts
- [Google Fonts: Syne + DM Sans](https://fonts.google.com) — typography

---

## 🏆 Contest Highlights

- ✅ Zero build tools — runs anywhere
- ✅ Full carbon calculation engine with real emission factors
- ✅ 22 personalized action cards with live tracking
- ✅ 3 interactive Chart.js visualizations
- ✅ Community features: leaderboard, challenges, pledges
- ✅ Share results via Web Share API
- ✅ Scroll animations, animated earth globe, orb backgrounds
- ✅ Fully mobile responsive

---

Built with 💚 for a greener future.
