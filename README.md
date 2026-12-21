# Vignesh Devarakonda — Portfolio

A single-page static portfolio site: deep navy + mint, NTR typography, typewriter hero beside a dotted-particle
portrait (built from the About photo), crosshair cursor, a game-mode
platformer, experience tabs,
a featured-project carousel, computer-vision project rows, and certifications.

Plain HTML/CSS/JS — no framework, no build step.

## Files

| File | Purpose |
|---|---|
| `index.html` | All content and structure |
| `style.css` | Theme, layout, responsive breakpoints, reduced-motion support |
| `script.js` | Typewriter, dotted portrait, cursor, game mode, tabs, carousel, scrollspy, reveal-on-scroll, mobile nav |
| `DESIGN.md` | Design spec the site was built from |

## Run locally

Open `index.html` in a browser, or serve the folder:

```sh
cd portfolio-site
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy to GitHub Pages

1. Create a new public GitHub repository (for example `portfolio`).
2. Push `index.html`, `style.css`, and `script.js` to the `main` branch
   (the README/DESIGN files can go too; they don't affect the site).
3. In the repository, go to **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**,
   branch `main`, folder `/ (root)`, and save.
5. After a minute the site is live at
   `https://VigneshDevarakonda.github.io/<repo-name>/`.

For a root URL (`https://VigneshDevarakonda.github.io/`), name the repository
exactly `VigneshDevarakonda.github.io` instead.

## Editing

- Content lives in `index.html` — search for the section comments
  (`HERO`, `ABOUT`, `EXPERIENCE`, `SOFTWARE`, `COMPUTER VISION`,
  `CERTIFICATIONS`).
- Colours and fonts are CSS variables at the top of `style.css`.
- The About portrait is `assets/vignesh.jpg`; the hero dotted portrait reads
  its `src` from that `<img>`, so swapping the About photo (or inlining it as
  a data URI for deployment) updates both.
