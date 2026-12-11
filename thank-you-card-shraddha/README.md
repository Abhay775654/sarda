# 💌 For Shraddha — An Interactive Digital Thank You Card

A self-contained, multi-page digital thank you card made for **Shraddha**.
Pure HTML + CSS + vanilla JavaScript — no server, no build step, no package install, no API keys.

---

## 🚀 How to open it

1. Extract the ZIP anywhere on your computer.
2. Double-click **`index.html`** — it opens in your default browser.
3. Click the envelope (or **Open the card**) to begin.

That's it. It works completely offline.

---

## 🗂️ Folder structure

```
thank-you-card-shraddha/
├── index.html                  ← entry point (open this)
├── README.md                   ← this file
├── css/
│   └── styles.css              ← all styling, animations, responsive rules
├── js/
│   └── app.js                  ← navigation, progress, gallery, sound, motion
└── assets/
    └── photos/
        ├── photo-1.jpg         ← optimised full-size photo (max 1400px)
        ├── photo-2.jpg
        ├── photo-3.jpg
        ├── photo-4.jpg
        ├── thumb-1.jpg         ← light-weight thumbnails
        ├── thumb-2.jpg
        ├── thumb-3.jpg
        └── thumb-4.jpg
```

All paths are relative — nothing breaks when the folder is moved or renamed.

---

## 📖 The experience (10 chapters)

| # | Chapter | What's in it |
|---|---------|--------------|
| 1 | **Welcome** | A sealed envelope that opens when tapped |
| 2 | **Hello** | A personal introduction + animated counters |
| 3 | **Thank You** | Why she is thanked — the moment of confusion and guidance |
| 4 | **Kindness** | Six flip-cards of things noticed about her |
| 5 | **Compliments** | A swipeable deck of six thoughtful compliments |
| 6 | **Photos** | Gallery of the four photographs, tap for full-screen lightbox |
| 7 | **Notes** | Six short notes that expand when tapped |
| 8 | **Friendship** | A timeline of how the friendship started online |
| 9 | **One Last Thing** | The final heartfelt message |
| 10 | **The End** | Confetti burst, plus **Read it again** / **Start again** |

---

## 🕹️ Controls

| Action | How |
|--------|-----|
| Next / Back | Bottom buttons on every page |
| Keyboard | `→` `←` to move, `Home` / `End` to jump, `Esc` to close the photo viewer |
| Touch | Swipe left / right on mobile |
| Progress | Click any dot in the top progress bar to jump to that chapter |
| Photos | Click any photo for the full-screen viewer, then `‹` `›` to browse |
| Sound | 🔊 button in the top-right (off by default — soft chimes are generated in-browser) |

---

## ✨ Details

- **Ambient petals** drifting in the background (canvas-rendered, no image files)
- **Directional page transitions** — pages slide in from the direction you travelled
- **Progress indicator** — dot bar, chapter label and a filling track
- **Responsive** — designed for phones, tablets and desktops; supports landscape
- **Accessible** — semantic sections, focus outlines, `aria` labels, keyboard support
- **`prefers-reduced-motion`** respected — animations calm down automatically for users who ask for it
- **Works offline** — no fonts, scripts or images are fetched from the internet

---

## ✏️ Customising

- **Change the name** — search `Shraddha` in `index.html` and replace it.
- **Change the words** — every message lives in `index.html`; text is plain HTML.
- **Replace a photo** — drop a new `.jpg` into `assets/photos/` and update the `src` in the
  `<figure class="shot">` blocks. Keep the filename `photo-1.jpg` … `photo-4.jpg` and the
  gallery, lightbox and captions keep working automatically.
- **Colours** — the whole palette lives in the `:root` block at the top of `css/styles.css`.

---

*Made with care, for one very specific person.*
