# 🌊 Bangalore Lakes — Water Quality Dashboard

Interactive dashboard visualising water quality data for **126 Bangalore lakes** from KSPCB monitoring data.

**Live metrics:** pH · Dissolved O₂ · BOD · COD · TDS · Nitrate · Phosphate · Turbidity · Total Coliform · Fecal Coliform · Conductivity · Ammonia · Chlorides · Sulphate · Hardness · TSS

---

## 🚀 Deploy to Vercel (step by step)

### 1. Push to GitHub

```bash
# In this folder:
git init
git add .
git commit -m "initial commit"

# Create a new repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/bangalore-lakes.git
git branch -M main
git push -u origin main
```

### 2. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project**
2. Import your GitHub repo
3. Framework preset: **Vite** (auto-detected)
4. Click **Deploy** — done!

Every `git push` to `main` will auto-redeploy.

---

## 💻 Run locally

```bash
npm install
npm run dev
# → http://localhost:5173
```

---

## 📅 Update data monthly

1. Replace `public/lakes-data.json` with the new processed file
2. `git add public/lakes-data.json && git commit -m "data: March 2025 update" && git push`
3. Vercel redeploys automatically

---

## 🗺️ Base map

Using **CartoDB Dark Matter** tiles — free, no API key required.
To switch tiles, edit the `TileLayer` URL in `src/components/LakeMap.jsx`.

---

## 📁 Structure

```
src/
  App.jsx                  ← root layout
  components/
    LakeMap.jsx            ← Leaflet map
    Sidebar.jsx            ← ControlPanel + LakeDetail
    Legend.jsx             ← colour scale legend
    Header.jsx             ← top bar
  hooks/useLakes.js        ← data + filter state
  utils/metrics.js         ← metric config + colour scales
public/
  lakes-data.json          ← 126 lakes, real KSPCB data
```

## Data source
KSPCB / BBMP Water Quality Monitoring — March sampling period.
