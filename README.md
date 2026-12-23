# A Little World for Anshika

A dreamy, interactive 3D birthday surprise website crafted with care for **Anshika Pandey** (B.Tech Computer Science Engineering).

Built with **React**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **Framer Motion**, and **Three.js**.

---

## Features & Scenes

1. **Magical Welcome** — Soft pastel aurora backdrop, blooming floating blossoms, gentle falling petals, Playfair Display & DM Sans typography, and smooth *Enter Your World* navigation.
2. **Birthday Introduction** — Personalized glassmorphic greeting highlighting Anshika Pandey and B.Tech CSE, set over a real-time subtle **Three.js 3D floral environment** with parallax motion.
3. **Memories Gallery** — All four original photographs preserved at their natural aspect ratios in staggered Polaroid-style frames with washi tape accents, lazy loading, hover/tap lift animations, and a full-resolution native **`<dialog closedby="any">`** lightbox (supports click-outside light-dismiss, `Esc`, `ArrowLeft`/`ArrowRight`, and Prev/Next buttons).
4. **Interactive 3D Gift** — A tactile **Three.js 3D birthday gift box** with linen-textured pastel blush paper, glossy satin rose ribbons, a sculptural multi-loop bow, hinged lid rotation, warm glowing inner light, rising golden crystal star, sparkling 3D particles, and a pastel confetti burst upon opening. Includes a graceful fallback if WebGL is disabled.
5. **Birthday Letter** — Cream vellum stationery card with wax-seal `AP` monogram, botanical corner flourishes, and gentle paragraph-by-paragraph reveal animations.
6. **Magical Ending** — Swaying pastel flower garden horizon, glowing twinkling stars, fluttering pastel butterflies, and a *Replay Experience* button.

### Thoughtful Extras
- **Optional Ambient Melody** — Original gentle Web Audio API celesta/music-box chords (never autoplays; unlocks cleanly on user tap on mobile and desktop).
- **Motion & Accessibility** — Full `prefers-reduced-motion` support, a visible **Pause / Play** button for ambient animations (WCAG 2.2.2), keyboard-accessible controls, readable contrast, and fluid mobile-first responsive layout with zero horizontal overflow.
- **No Backend / No Paid APIs** — 100% static client-side site.

---

## Project Structure

```text
.
├── index.html
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/
│   │   └── photos/
│   │       ├── memory-campus-days.webp
│   │       ├── memory-classroom-celebration.webp
│   │       ├── memory-together-always.webp
│   │       └── memory-warm-smiles.webp
│   ├── components/
│   │   ├── Botanicals.tsx
│   │   ├── ConfettiBurstCanvas.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── FloatingNav.tsx
│   │   ├── FloatingPetalsCanvas.tsx
│   │   ├── FloralScene3D.tsx
│   │   ├── GiftBox3D.tsx
│   │   └── PhotoLightbox.tsx
│   ├── data/
│   │   └── birthdayData.ts
│   ├── utils/
│   │   └── ambientAudio.ts
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started Locally

### Prerequisites
- **Node.js** 18+ (recommended 20 LTS or newer)
- **npm** 9+

### Installation & Run

```bash
# 1. Install dependencies
npm install

# 2. Start the local development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview the production build locally
npm run preview
```

Then open the URL printed in your terminal (usually `http://localhost:5173`).

---

## Deploying

This project is pre-configured with `base: './'` in `vite.config.ts` so relative assets resolve properly on **Netlify**, **GitHub Pages**, **Vercel**, or any static host.

### Option A: Deploy to Netlify
1. Push this project folder to a GitHub repository.
2. Log in to [Netlify](https://app.netlify.com/) and click **Add new site → Import an existing project**.
3. Select your repository and use these settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Click **Deploy site**. (Or drag and drop the built `dist/` folder directly into **Netlify Drop**.)

### Option B: Deploy to GitHub Pages
1. Create a new GitHub repository and push this project to the `main` branch.
2. Add a workflow file at `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist
      - id: deployment
        uses: actions/deploy-pages@v4
```

3. In your repository go to **Settings → Pages**, set **Source** to **GitHub Actions**, and your live birthday website will publish automatically.
