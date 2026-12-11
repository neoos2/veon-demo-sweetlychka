// Day scale: the sun moves along the header track with scroll; the label follows the part of the day.
const sun = document.getElementById("daysun");
const track = document.getElementById("daytrack");
const label = document.getElementById("daypart");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const marks: { el: HTMLElement; part: string }[] = [];
const add = (sel: string, part: string) => document.querySelectorAll<HTMLElement>(sel).forEach((el) => marks.push({ el, part }));
add("#hero", "Ранок"); add("#adaptation", "Ранок");
document.querySelectorAll<HTMLElement>("#day .part").forEach((el) => marks.push({ el, part: el.dataset.part || "" }));
add("#safety", "Весь день"); add("#groups", "Весь день"); add("#parents", "Весь день");
add("#values", "Вечір"); add("#reviews", "Вечір"); add("#contacts", "Вечір");

let current = "";
let ticking = false;
function update() {
  ticking = false;
  if (!sun || !track || !label) return;
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  sun.style.setProperty("--x", `${p * track.clientWidth}px`);
  let part = marks[0]?.part ?? "";
  const line = innerHeight * 0.45;
  for (const m of marks) if (m.el.getBoundingClientRect().top <= line) part = m.part;
  if (part !== current) {
    current = part;
    label.textContent = part;
    if (!reduce) { label.style.animation = "none"; void label.offsetWidth; label.style.animation = ""; }
  }
}
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
update();

// Mobile menu: close on link tap or Escape.
const menu = document.getElementById("menu") as HTMLDetailsElement | null;
menu?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { menu.open = false; }));
addEventListener("keydown", (e) => { if (e.key === "Escape" && menu?.open) { menu.open = false; (menu.querySelector("summary") as HTMLElement)?.focus(); } });

// Age ruler: draw the line once when first seen.
const ruler = document.querySelector(".ruler");
if (ruler) {
  if (reduce || !("IntersectionObserver" in window)) ruler.classList.add("is-drawn");
  else new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { ruler.classList.add("is-drawn"); io.disconnect(); } }, { threshold: 0.3 }).observe(ruler);
}
