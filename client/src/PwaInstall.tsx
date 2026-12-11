import { useEffect, useState } from "react";
import { Download } from "lucide-react";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export default function PwaInstall() {
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) setInstalled(true);

    const handleInstallAvailable = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPrompt);
    };
    const handleInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
      setNotice("Bhakti Studio is installed.");
    };

    window.addEventListener("beforeinstallprompt", handleInstallAvailable);
    window.addEventListener("appinstalled", handleInstalled);

    let active = true;
    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" })
        .then(async registration => {
          registration.update().catch(error => console.error("Could not check for a Creator Studio PWA update:", error));
          await navigator.serviceWorker.ready;
          if (!active || !registration.active) return;
          const assetUrls = performance.getEntriesByType("resource")
            .map(entry => entry.name)
            .filter(url => url.startsWith(`${location.origin}/`))
            .filter(url => {
              const path = url.slice(location.origin.length).split("?")[0];
              return !path.startsWith("/api/") && /\.(?:m?js|css|svg|png|jpe?g|woff2?)$/i.test(path);
            });
          registration.active.postMessage({ type: "PRECACHE_SHELL", assetUrls });
        })
        .catch(error => {
          if (active) setNotice(`Offline support could not start: ${error instanceof Error ? error.message : "service worker registration failed"}`);
        });
    }

    return () => {
      active = false;
      window.removeEventListener("beforeinstallprompt", handleInstallAvailable);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  async function install() {
    setNotice("");
    if (!installPrompt) {
      setNotice("Use your browser menu and choose Install app or Add to Home Screen.");
      return;
    }
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      setNotice(choice.outcome === "accepted" ? "Installing Bhakti Studio…" : "Installation was dismissed.");
      setInstallPrompt(null);
    } catch (error) {
      setNotice(`Install prompt failed: ${error instanceof Error ? error.message : "unknown browser error"}`);
    }
  }

  return <div className="pwa-install-wrap">
    {!installed && <button className="pwa-install-button" onClick={install} title="Install Bhakti Studio"><Download size={14}/><span>Install app</span></button>}
    {notice && <div className="pwa-install-notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss install message">×</button></div>}
  </div>;
}
