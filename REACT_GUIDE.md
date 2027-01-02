# Chesspot React Guide (for Complete Beginners)

Welcome! You don't need to know a single thing about React to get started. Everything in this folder (`chesspot-react/`) is **already set up** to run Chesspot inside **React + Vite**, keeping **100% of your working chess rules, 3P/4P boards, engine, sounds, drag-to-move, and Android Hotspot mode**.

---

## 1. What is React? (in 30 seconds)
Before, your entire app lived in 3 big files:
- `index.html` (all the UI in one huge 720-line file)
- `style.css` (all the styles)
- `game.js` (all the logic)

**React** lets you split that huge `index.html` into small, reusable **Components** (like Lego blocks). Each component is just a JavaScript function that returns HTML-like code called **JSX**:

| Old File | New React File | What it does |
|---|---|---|
| `index.html` (lines 16–53) | `src/components/AppHeader.jsx` | Top bar (logo, badge, turn text, Settings button) |
| `index.html` (lines 56–166) | `src/components/LandingScreen.jsx` | Timer grid, Elo grid, Hotspot banner, Adjust mode |
| `index.html` (lines 169–367) | `src/components/MatchScreen.jsx` | Board, clocks, score bars, move history, bottom dock |
| `index.html` (lines 369–718) | `src/components/Modals.jsx` | All popups (Adjust Mode, Settings, Resign, Promotion, etc.) |
| — | `src/App.jsx` | Combines all 4 components together |
| — | `src/main.jsx` | Starts React and puts `<App />` inside `#root` |
| `style.css` | `src/styles/chesspot.css` | Your exact Chesspot stylesheet |
| `game.js` | `public/game.js` | Your exact chess engine (loaded once by `App.jsx`) |

### The 3 tiny differences between HTML and JSX
1. `class="..."` becomes `className="..."`
2. `for="..."` becomes `htmlFor="..."`
3. Every tag must be closed (e.g. `<input ... />` instead of `<input ...>`)

---

## 2. How to run this React app on your computer

Open a terminal inside `chesspot-react/` and run:

```bash
npm install
npm run dev
```

Vite will print a local address like `http://localhost:5173/`. Open it in your browser — **any time you save a `.jsx` or `.css` file, the browser updates instantly** without even refreshing!

### Commands you'll use
| Command | What it does |
|---|---|
| `npm run dev` | Starts the live development server while editing |
| `npm run build` | Compiles your React app into the `dist/` folder |
| `npm run preview` | Tests the built `dist/` folder locally |
| `npm run server` | Starts the Node.js LAN/Hotspot relay server (`server.js`) |

---

## 3. How to build your Android APK from React
Notice `capacitor.config.json` already has `"webDir": "dist"` and `"androidScheme": "http"`.
Whenever you change your React code:

```bash
npm run build
npx cap sync android
```

Then rebuild/install in Android Studio as usual. *(Make sure your 3 Java files from `android-hotspot/` and updated `AndroidManifest.xml` are still in place inside `android/`.)*

---

## 4. The 4 React concepts you'll learn next (when you're ready!)

1. **Components** — Look at `src/App.jsx`:
   ```jsx
   <div className="app-shell">
     <AppHeader />
     <LandingScreen />
     <MatchScreen />
   </div>
   ```
   Each `<Tag />` is literally a function from `src/components/`.

2. **Props** — Passing data into a component like function arguments:
   ```jsx
   function TimerTile({ value, label }) {
     return (
       <button className="timer-tile">
         <span className="timer-value">{value}</span>
         <span className="timer-label">{label}</span>
       </button>
     );
   }
   ```
   Then `<TimerTile value="5 + 5" label="Blitz" />` replaces copy-pasted buttons!

3. **`useState`** — React's way to store data that changes on screen:
   ```jsx
   const [theme, setTheme] = useState("dark");
   ```
   Calling `setTheme("light")` automatically redraws anything using `theme`.

4. **`useEffect`** — Running code *after* React puts the page on screen. You can already see a real example in `src/App.jsx`, where `useEffect` loads `./game.js` once the board & buttons exist.

---

## 5. Recommended step-by-step path to go 100% pure React
You do **not** need to rewrite `public/game.js` all at once!
1. **Today:** Run `npm install && npm run dev` and explore `src/components/*.jsx`. Try changing a heading in `LandingScreen.jsx` and watch it update live!
2. **Next:** Split `Modals.jsx` into smaller files (`ConfigModal.jsx`, `SettingsModal.jsx`, `GameOverModal.jsx`, `PromoModal.jsx`).
3. **Then:** Convert the 8 timer tiles in `LandingScreen.jsx` into a reusable `<TimerTile />` component using `.map()`.
4. **Later:** Move UI state (theme, open modal, active screen) into React `useState` so `public/game.js` only handles pure chess rules & engine math!
