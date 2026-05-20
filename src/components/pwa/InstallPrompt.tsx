"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!deferred || dismissed) return null;

  const handleInstall = async () => {
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    if (outcome === "accepted") setDeferred(null);
    setDismissed(true);
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-lg border bg-white p-4 shadow-lg sm:left-auto sm:right-4">
      <p className="text-sm font-medium text-gray-800">Install SkyRoute</p>
      <p className="mt-1 text-xs text-gray-500">Add to home screen for quick access</p>
      <div className="mt-3 flex gap-2">
        <button
          onClick={handleInstall}
          className="rounded bg-airline-blue px-3 py-1.5 text-xs text-white"
        >
          Install
        </button>
        <button
          onClick={() => setDismissed(true)}
          className="rounded border px-3 py-1.5 text-xs text-gray-600"
        >
          Not now
        </button>
      </div>
    </div>
  );
}
