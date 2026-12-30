# 🕒 Analog Clock — Precision Timepiece

A modern, responsive **Analog & Digital Clock** web application built with **HTML5**, **CSS3**, and **Vanilla JavaScript**, featuring drift-free `requestAnimationFrame` timekeeping, smooth sweep or quartz tick motion, world timezone conversion, dark/light themes, Font Awesome 6 icons, and a custom SVG favicon.

---

## 🌐 Live Demo

🚀 **Visit Website:** [Analog Clock](https://your-live-demo-url-here.com) *(Replace with your deployed URL)*

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [Technologies Used](#-technologies-used)
- [Project Structure](#-project-structure)
- [Run Locally](#-run-locally)
- [Deployment](#-deployment)
- [Future Improvements](#-future-improvements)
- [License](#-license)
- [Author](#-author)

---

## 📌 Overview

**Analog Clock** combines a precision-engineered analog dial with a synchronized digital readout and localized date display. Designed with a clean, modular file structure (`index.html`, `assets/css/style.css`, `assets/js/script.js`, and `assets/favicon.svg`), it runs entirely in the browser with zero build tools or backend dependencies.

Every user preference—including theme, hand motion style, 12/24-hour format, and selected timezone—is persisted automatically in `localStorage`.

---

## ✨ Features

- 🕰️ **Precision Analog Dial:** 60 dynamically generated minute/hour tick marks, crisp 1–12 numerals, tapered hour/minute/second hands, and a counterweight second hand.
- ⚡ **Drift-Free `requestAnimationFrame` Engine:** Immediate initialization on page load with automatic pause/resume via the Page Visibility API.
- 🌊 **Smooth Sweep & Quartz Tick Modes:** Switch seamlessly between continuous sweeping seconds (`Smooth`) and classic 1-second steps (`Tick`).
- 🌍 **World Timezone Support:** View 28 global timezones across the Americas, Europe, Africa, Middle East, Asia, and Oceania using `Intl.DateTimeFormat`, with the active zone reflected live in the top navbar.
- 🌀 **Ambient Time-Tunnel Background:** Swirling cosmic vortex backdrop with floating, warped mini analog clocks that drift gently behind the main dial.
- 🌗 **Dark & Light Themes:** Modern glassmorphic UI with high-contrast dark and light modes persisted across sessions.
- 🔢 **12H / 24H Digital Readout:** Synchronized monospace digital clock and formatted date display.
- ⌨️ **Keyboard Shortcuts:** Press `M` (Motion), `F` (12h/24h Format), or `T` (Theme) for instant control.
- ♿ **Accessible & Motion-Aware:** Semantic HTML5 landmarks, ARIA labels, keyboard focus rings, and `prefers-reduced-motion` support.
- 🎨 **Font Awesome 6 & Custom SVG Favicon:** Crisp vector iconography paired with a custom neon-accented clock favicon (`assets/favicon.svg`).

---

## 📸 Screenshots

> Add your desktop and mobile screenshots to a `screenshots/` folder and link them here:
>
> ```markdown
> ### Home Page
> ![Home Page](screenshots/home.png)
> ```

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| **HTML5** | Semantic page structure, accessibility landmarks, and SVG favicon linking |
| **CSS3** | Responsive `clamp()` dial sizing, CSS custom properties, dark/light theming, and `prefers-reduced-motion` |
| **Vanilla JavaScript (ES6+)** | `requestAnimationFrame` clock loop, `Intl.DateTimeFormat` timezone conversion, `localStorage` persistence, and keyboard shortcuts |
| **Font Awesome 6 (CDN)** | Clean UI icons for controls, calendar, globe, and footer links |
| **Google Fonts** | `Inter` for clean UI typography and `JetBrains Mono` for tabular digital time |

---

## 📂 Project Structure

```text
Analog_Clock/
│
├── index.html                  # Main semantic HTML5 entry point
├── LICENSE                     # MIT License (Copyright 2026 Alok Pandit)
├── README.md                   # Project documentation
│
└── assets/
    ├── favicon.svg             # Custom SVG analog clock favicon
    ├── css/
    │   └── style.css           # Responsive dark/light theme & dial styles
    └── js/
        └── script.js           # Clock engine, timezone logic & UI controls
```

---

## 🚀 Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/rrrsahil/Analog_Clock.git
cd Analog_Clock
```

### 2. Launch in your browser

You can open `index.html` directly in any modern browser, or serve it with a lightweight local HTTP server:

```bash
# Using Python 3
python -m http.server 8080
```

Then visit `http://localhost:8080`.

---

## 🌐 Deployment

Since this is a static web application, you can deploy it in seconds on any static host:

- **GitHub Pages:** Push to `main`, go to **Settings → Pages**, select the `main` branch (`/ (root)`), and save.
- **Netlify / Vercel:** Connect your GitHub repository or drag and drop the project folder; no build command is required (`publish directory: .`).

---

## 🔮 Future Improvements

- Add optional subtle mechanical tick audio with a mute toggle.
- Add multi-clock world dashboard view to compare multiple timezones side by side.
- Add customizable dial accents and Roman numeral toggle (`I–XII`).
- Add a stopwatch and countdown timer tab.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

## 👨‍💻 Author

**Alok Pandit**

GitHub: [@rrrsahil](https://github.com/rrrsahil)

---

If you find this project useful, consider giving it a ⭐ on GitHub!
