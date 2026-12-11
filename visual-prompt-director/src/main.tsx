import React, { useEffect } from "react";
import ReactDOM from "react-dom/client";
import UltraProPromptDirector from "./UltraProPromptDirector";
import "./director.css";

function App() {
  useEffect(() => {
    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" })
        .then(registration => registration.update())
        .catch(error => console.error("Visual Director offline support could not start:", error));
    }
  }, []);

  return <main className="visual-director-app"><UltraProPromptDirector /></main>;
}

ReactDOM.createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
