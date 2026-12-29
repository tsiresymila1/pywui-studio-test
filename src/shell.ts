/** What makes the page an app: its pages, its shortcuts, and the look of each system. */
import { getPlatform } from "pywui";
import { watchErrors } from "pywui/reports";
import { setBars } from "pywui/screen";

watchErrors(); // kept on the device: `[plugins.reports]` in app.toml

// each one is a tab on a phone, and a line of the sidebar on a computer
export const pages = [
  { id: "home", title: "Home" },
  { id: "tasks", title: "Tasks" },
  { id: "settings", title: "Settings" },
];

/** Calls `show` with the page of the address (`#/tasks`), now and when it changes: Back works. */
export function onPage(show: (id: string) => void) {
  const update = () => show(pages.find((p) => location.hash === `#/${p.id}`)?.id ?? "home");
  update();
  addEventListener("hashchange", update);
  return () => removeEventListener("hashchange", update);
}

// Ctrl+1, Ctrl+2... (Cmd on a Mac): the pages
addEventListener("keydown", (e) => {
  const page = pages[Number(e.key) - 1];
  if (page && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    location.hash = `/${page.id}`;
  }
});

// the button that adds keeps the keyboard open, for the next one; and it does not move under the finger
addEventListener("mousedown", (e) => {
  if ((e.target as Element).closest(".composer button")) e.preventDefault();
});

// `:root[data-platform="ios"]` in the CSS
document.documentElement.dataset.platform = getPlatform();

// The keyboard of an iPhone covers the page, and pushes it up: the page takes the room left instead
if (getPlatform() === "ios" && visualViewport) {
  const screen = visualViewport;
  const fit = () => {
    const keyboard = innerHeight - screen.height > 100;
    document.documentElement.style.setProperty("--screen", keyboard ? `${screen.height}px` : "");
    scrollTo(0, 0);
  };
  screen.addEventListener("resize", fit);
  screen.addEventListener("scroll", fit);
}

// the bars of Android take the color of the page, now and when the dark mode changes
const bars = () => setBars().catch(() => {});
addEventListener("load", bars);
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", bars);
