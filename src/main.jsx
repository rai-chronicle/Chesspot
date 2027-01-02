import React from "react";
import { createRoot } from "react-dom/client";
import "./styles/chesspot.css";
import App from "./App.jsx";

// This tells React to draw our <App /> component inside <div id="root"> in index.html.
// We intentionally skip <React.StrictMode> double-mounting here so the chess engine binds once.
createRoot(document.getElementById("root")).render(<App />);
