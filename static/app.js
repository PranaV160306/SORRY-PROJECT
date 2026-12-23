"use strict";

const creator = document.querySelector("#creator");
if (creator) {
  creator.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(creator);
    for (const key of ["to", "from"]) {
      if (!String(data.get(key) || "").trim()) {
        creator.elements[key].focus();
        return;
      }
    }
    const params = new URLSearchParams();
    for (const [key, value] of data.entries()) {
      if (String(value).trim()) params.set(key, String(value).trim());
    }
    window.location.assign("/card?" + params.toString());
  });
}

const scenes = [...document.querySelectorAll("[data-scene]")];
if (scenes.length) {
  const dots = [...document.querySelectorAll("[data-step]")];
  const back = document.querySelector("#back");
  const next = document.querySelector("#next");
  const count = document.querySelector("#page-count");
  let current = 0;
  function show(index) {
    current = Math.max(0, Math.min(scenes.length - 1, index));
    scenes.forEach((scene, i) => {
      scene.hidden = i !== current;
      scene.classList.toggle("active", i === current);
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle("current", i === current);
      dot.classList.toggle("visited", i < current);
      if (i === current) dot.setAttribute("aria-current", "step");
      else dot.removeAttribute("aria-current");
    });
    document.dispatchEvent(new CustomEvent("chapter-motion", { detail: { chapter: current } }));
    back.disabled = current === 0;
    next.textContent = current === scenes.length - 1 ? "↻ Replay" : "Continue →";
    count.textContent = String(current + 1).padStart(2, "0") + " / 05";
  }
  back.addEventListener("click", () => show(current - 1));
  next.addEventListener("click", () => show(current === scenes.length - 1 ? 0 : current + 1));
  dots.forEach((dot, i) => dot.addEventListener("click", () => show(i)));
  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight" && current < scenes.length - 1) show(current + 1);
    if (event.key === "ArrowLeft" && current > 0) show(current - 1);
  });
  show(0);
  const toast = document.querySelector("#toast");
  let timer;
  function notice(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { toast.hidden = true; }, 3000);
  }
  const share = document.querySelector("#share");
  share?.addEventListener("click", async () => {
    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.delete("preview");
    try {
      await navigator.clipboard.writeText(shareUrl.toString());
      notice("Link copied. Ready to share.");
    } catch {
      window.prompt("Copy this card link:", shareUrl.toString());
    }
  });
}
