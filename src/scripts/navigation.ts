import { stripBase } from "@/utils/withBase";

function sourceLabel(path: string) {
  if (path === "/") return "首页";
  if (path.startsWith("/search")) return "搜索结果";
  if (path.startsWith("/archives")) return "归档";
  if (path.startsWith("/categories/")) return "分类";
  if (path.startsWith("/tags/")) return "标签";
  if (/^\/posts\/\d+\/?$/.test(path)) return "文章列表";
}

document.addEventListener(
  "astro:before-swap",
  ({ newDocument, from, navigationType }) => {
    const root = newDocument.documentElement;
    const current = document.documentElement;
    root.style.setProperty(
      "--rail-preference",
      current.style.getPropertyValue("--rail-preference")
    );
    root.dataset.theme = current.dataset.theme;
    root.classList.toggle("dark", current.classList.contains("dark"));

    const link = newDocument.querySelector<HTMLAnchorElement>(".article-back");
    if (!link || navigationType === "traverse") return;
    const label = sourceLabel(stripBase(from.pathname));
    if (label) {
      link.dataset.source = from.pathname + location.search;
    }
  }
);

// Keep each return path on its own history entry, including after reload.
document.addEventListener("astro:page-load", () => {
  const link = document.querySelector<HTMLAnchorElement>(".article-back");
  if (!link) return;
  const source = link.dataset.source ?? history.state?.articleSource;
  if (typeof source !== "string") return;
  const url = new URL(source, location.origin);
  const label = sourceLabel(stripBase(url.pathname));
  if (url.origin !== location.origin || !label) return;
  link.href = url.href;
  link.textContent = "← 返回" + label;
  if (link.dataset.source)
    history.replaceState({ ...history.state, articleSource: source }, "");
});

document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  const toggle = document.querySelector<HTMLButtonElement>(
    '.topic-toggle[aria-expanded="true"]'
  );
  if (toggle?.offsetWidth) {
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  }
});
