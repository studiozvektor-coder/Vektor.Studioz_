# VEKTOR (`@vektor.studioz`) — Portfolio Website

High-converting, warm light-editorial single-page portfolio for **Vektor** (founded by **Aryan**, `@aryan.12.__`), built for Finance, Trading, and Business creators with zero framework bloat and relative asset paths ready for **GitHub Pages**.

---

## Folder Structure

```text
vektor-site/
├── index.html
├── styles.css
├── script.js
├── videos.json
├── assets/
│   └── thumbnails/
│       ├── pearl-harbor-thumbnail.png
│       ├── bitcoin_vs_gold_thumbnail.png
│       ├── costco_hotdog_9x16_thumbnail.png
│       ├── year_01_thumbnail_9x16.png
│       └── robert_silver_16x9_thumbnail.png
└── README.md
```

---

## Swapping Videos & Thumbnails

1. Add any new thumbnail image into `assets/thumbnails/`.
2. Update `videos.json` (and `DEFAULT_VIDEOS` in `script.js` if you also want `file://` double-click previews to match).

---

## Deploying to GitHub Pages

> Note: `git` / `gh` CLI was not installed on this Windows machine, so initialize and push from your terminal after installing Git (or upload via GitHub's web UI).

```bash
cd vektor-site
git init
git add .
git commit -m "Launch Vektor portfolio website"
git branch -M main
git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPO>.git
git push -u origin main
```

Then open **Repository Settings → Pages**, set **Source** to **Deploy from a branch**, choose **`main`** / **`/ (root)`**, and click **Save**.
