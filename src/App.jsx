import React, { useEffect, useRef } from "react";
import AppHeader from "./components/AppHeader.jsx";
import LandingScreen from "./components/LandingScreen.jsx";
import MatchScreen from "./components/MatchScreen.jsx";
import Modals from "./components/Modals.jsx";

// App is the top-level React component — it combines all the smaller UI pieces.
export default function App() {
  // useRef remembers a value across renders without redrawing the screen.
  // Here it guarantees we only load the Chesspot engine once.
  const engineLoadedRef = useRef(false);

  // useEffect runs AFTER React finishes putting the HTML on the screen.
  // That way public/game.js finds every button, board, and modal right away.
  useEffect(() => {
    if (engineLoadedRef.current) return;
    engineLoadedRef.current = true;

    const existing = document.querySelector('script[data-chesspot-engine="true"]');
    if (existing) return;

    const script = document.createElement("script");
    script.src = "./game.js";
    script.async = false;
    script.setAttribute("data-chesspot-engine", "true");
    document.body.appendChild(script);

    // Cleanup function runs if <App /> is ever removed from the page.
    return () => {
      if (window.ChesspotEngine && typeof window.ChesspotEngine.destroy === "function") {
        window.ChesspotEngine.destroy();
      }
    };
  }, []); // [] means "run this only once when the app first loads"

  return (
    <>
      <div className="app-shell">
        <AppHeader />
        <LandingScreen />
        <MatchScreen />
      </div>

      <Modals />
    </>
  );
}
