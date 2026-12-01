"use client";

import { useSyncExternalStore } from "react";

const themeEvent = "canvascraft-theme-change";

function subscribe(onChange: () => void) {
  window.addEventListener(themeEvent, onChange);
  function syncTheme(event: StorageEvent) {
    if (event.key !== "canvascraft-theme" && event.key !== null) return;
    const preference = event.newValue;
    document.documentElement.dataset.theme = preference === "light" || preference === "dark" ? preference : "system";
    onChange();
  }
  window.addEventListener("storage", syncTheme);
  return () => {
    window.removeEventListener(themeEvent, onChange);
    window.removeEventListener("storage", syncTheme);
  };
}

function getTheme() {
  return document.documentElement.dataset.theme ?? "system";
}

export default function ThemeSwitcher() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => "system");

  return (
    <select
      aria-label="Theme"
      title="Theme"
      className="board-action theme-switcher text-xs font-semibold"
      value={theme}
      onChange={(event) => {
        const preference = event.target.value;
        document.documentElement.dataset.theme = preference;
        try {
          localStorage.setItem("canvascraft-theme", preference);
        } catch {
          // The current page can still use the selected theme.
        }
        window.dispatchEvent(new Event(themeEvent));
      }}
    >
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  );
}
