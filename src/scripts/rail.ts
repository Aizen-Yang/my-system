const key = "railWidth";
const property = "--rail-preference";

export function setupRail() {
  const root = document.documentElement;
  const rail = document.getElementById("site-rail");
  const handle = document.querySelector<HTMLElement>(".rail-resizer");
  if (!rail || !handle) return;

  // Astro replaces the root attributes during navigation.
  try {
    const saved = Number(localStorage.getItem(key));
    if (saved > 0 && Number.isFinite(saved)) {
      root.style.setProperty(property, saved + "px");
    }
  } catch {
    // Resizing still works when browser storage is disabled.
  }

  const min = parseInt(getComputedStyle(root).getPropertyValue("--rail-min"));
  const max = () => Math.min(480, Math.floor(innerWidth * 0.4));
  const report = () => {
    if (!handle.offsetWidth) return;
    handle.setAttribute("aria-valuemin", String(min));
    handle.setAttribute("aria-valuemax", String(max()));
    handle.setAttribute("aria-valuenow", String(rail.offsetWidth));
    handle.setAttribute("aria-valuetext", rail.offsetWidth + " 像素");
  };
  const setWidth = (value: number) => {
    const width = Math.max(min, Math.min(max(), Math.round(value)));
    root.style.setProperty(property, width + "px");
    report();
  };
  const save = () => {
    const width = root.style.getPropertyValue(property);
    try {
      if (width) localStorage.setItem(key, String(parseInt(width)));
      else localStorage.removeItem(key);
    } catch {
      // Ignore denied writes in private browsing.
    }
  };
  const reset = () => {
    root.style.removeProperty(property);
    report();
    save();
  };

  let startX = 0;
  let startWidth = 0;
  let previous = "";
  handle.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    // Avoid native link dragging or text selection underneath a moving divider.
    event.preventDefault();
    handle.focus({ preventScroll: true });
    startX = event.clientX;
    startWidth = rail.offsetWidth;
    previous = root.style.getPropertyValue(property);
    handle.setPointerCapture(event.pointerId);
    handle.dataset.dragging = "";
  });
  handle.addEventListener("pointermove", event => {
    if (handle.hasPointerCapture(event.pointerId)) {
      setWidth(startWidth + event.clientX - startX);
    }
  });
  handle.addEventListener("pointercancel", () => {
    root.style.setProperty(property, previous);
    report();
  });
  handle.addEventListener("lostpointercapture", () => {
    delete handle.dataset.dragging;
    save();
  });
  handle.addEventListener("dblclick", reset);
  handle.addEventListener("keydown", event => {
    const step = event.shiftKey ? 32 : 8;
    switch (event.key) {
      case "ArrowLeft":
        setWidth(rail.offsetWidth - step);
        break;
      case "ArrowRight":
        setWidth(rail.offsetWidth + step);
        break;
      case "Home":
        setWidth(min);
        break;
      case "End":
        setWidth(max());
        break;
      case "Enter":
        reset();
        break;
      default:
        return;
    }
    event.preventDefault();
    if (event.key !== "Enter") save();
  });
  report();
  window.addEventListener("resize", report);
  document.addEventListener(
    "astro:before-swap",
    () => {
      window.removeEventListener("resize", report);
    },
    { once: true }
  );
}
