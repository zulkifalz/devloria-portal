// Global animation effects (scroll bar, back-to-top, tilt, ripple, floating shapes, check mark, confetti).
// To switch everything off, remove the line  import "./effects";  from main.jsx
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = s => document.querySelector(s);

// 1. Scroll progress bar, back-to-top button and hero parallax
const bar = document.createElement("div"); bar.id = "progress";
const top = document.createElement("button"); top.id = "totop"; top.textContent = "\u2191"; top.setAttribute("aria-label", "Back to top");
top.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
document.body.append(bar, top);
addEventListener("scroll", () => {
  const h = document.documentElement, p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
  bar.style.width = p * 100 + "%";
  top.classList.toggle("show", h.scrollTop > 500);
  const hero = $(".hero");
  if (hero && !reduce) hero.style.setProperty("--py", Math.min(h.scrollTop, 600) * 0.25 + "px");
}, { passive: true });

// 2. 3D tilt on cards
const TILT = ".card,.feat div,.steps div,.rev>div";
document.addEventListener("mousemove", e => {
  if (reduce) return;
  const el = e.target.closest && e.target.closest(TILT);
  if (!el) return;
  const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
  el.style.transform = `perspective(700px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-6px)`;
});
document.addEventListener("mouseout", e => {
  const el = e.target.closest && e.target.closest(TILT);
  if (el && !el.contains(e.relatedTarget)) el.style.transform = "";
});

// 3. Button ripple
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest(".btn");
  if (!b || reduce) return;
  const r = b.getBoundingClientRect(), s = document.createElement("span");
  s.className = "ripple"; s.style.left = e.clientX - r.left + "px"; s.style.top = e.clientY - r.top + "px";
  b.appendChild(s); setTimeout(() => s.remove(), 700);
});

// 4. Floating tech shapes in the hero, success check mark, confetti when a program is completed
const SHAPES = ["</>", "{ }", "AI", "#", "01", "fn()", "UI"];
function floaters() {
  const hero = $(".hero");
  if (!hero || reduce || hero.querySelector(".fshape")) return;
  SHAPES.forEach((t, i) => {
    const s = document.createElement("span");
    s.className = "fshape"; s.textContent = t;
    s.style.cssText = `left:${(i * 14 + 6) % 92}%;top:${(i * 23 + 10) % 80}%;animation-delay:${-i * 1.3}s;font-size:${16 + (i % 3) * 6}px`;
    hero.appendChild(s);
  });
}
function checks() {
  document.querySelectorAll('p[role="status"]').forEach(p => p.toggleAttribute("data-ok", /^(Application submitted|Thank you|Project submitted)/.test(p.textContent)));
}
function confetti() {
  if (reduce || sessionStorage.getItem("confetti")) return;
  const full = [...document.querySelectorAll(".pbar")].some(b => b.querySelectorAll("span.on").length === 3);
  if (!full) return;
  sessionStorage.setItem("confetti", "1");
  for (let i = 0; i < 60; i++) {
    const c = document.createElement("i");
    c.className = "confetti";
    c.style.cssText = `left:${Math.random() * 100}vw;background:hsl(${Math.random() * 360},85%,60%);animation-delay:${Math.random() * 0.8}s`;
    document.body.appendChild(c); setTimeout(() => c.remove(), 3500);
  }
}
new MutationObserver(() => { floaters(); checks(); confetti(); }).observe(document.getElementById("root"), { childList: true, subtree: true, characterData: true });