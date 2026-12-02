const THEME_COLOR_LIGHT = "#ffffff";
const THEME_COLOR_DARK = "#111315";

let activeWipeId = 0;

const applyThemeInstant = (
  isDark: boolean,
  { persist = true }: { persist?: boolean } = {},
): void => {
  document.documentElement.classList.toggle("dark", isDark);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  let colorSchemeValue: "light" | "dark" | "light dark" = "light dark";

  if (persist) {
    if (isDark === prefersDark) {
      colorSchemeValue = "light dark";
      try {
        localStorage.removeItem("theme");
      } catch {
        // storage blocked
      }
    } else {
      colorSchemeValue = isDark ? "dark" : "light";
      try {
        localStorage.setItem("theme", colorSchemeValue);
      } catch {
        // storage blocked
      }
    }
  } else {
    try {
      const saved = localStorage.getItem("theme");
      colorSchemeValue = saved === "dark" || saved === "light" ? saved : "light dark";
    } catch {
      colorSchemeValue = "light dark";
    }
  }

  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", colorSchemeValue);

  const metas = document.querySelectorAll("meta[data-theme-meta]");
  metas.forEach((meta) => {
    meta.setAttribute("content", isDark ? THEME_COLOR_DARK : THEME_COLOR_LIGHT);
  });
};

export const toggleThemeWithWipe = (nextDark: boolean): void => {
  const prefersReduced =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReduced || typeof document.startViewTransition !== "function") {
    applyThemeInstant(nextDark);
    return;
  }

  const wipeId = ++activeWipeId;
  document.documentElement.dataset.themeTransition = "wipe";
  const transition = document.startViewTransition(() => {
    applyThemeInstant(nextDark);
  });

  void transition.ready.catch(() => undefined);
  void transition.updateCallbackDone.catch(() => undefined);
  void transition.finished
    .finally(() => {
      if (wipeId === activeWipeId) {
        delete document.documentElement.dataset.themeTransition;
      }
    })
    .catch(() => undefined);
};

export const subscribeToTheme = (callback: () => void): (() => void) => {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });

  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== "theme" && event.key !== null) return;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("theme");
    } catch {
      saved = null;
    }
    const nextDark = saved === "dark" || (saved !== "light" && mediaQuery.matches);
    applyThemeInstant(nextDark, { persist: false });
    callback();
  };

  const handleMediaChange = () => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("theme");
    } catch {
      saved = null;
    }
    if (!saved) {
      applyThemeInstant(mediaQuery.matches, { persist: false });
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  mediaQuery.addEventListener("change", handleMediaChange);

  return () => {
    observer.disconnect();
    window.removeEventListener("storage", handleStorage);
    mediaQuery.removeEventListener("change", handleMediaChange);
  };
};

export const getThemeSnapshot = (): "dark" | "light" => {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
};
