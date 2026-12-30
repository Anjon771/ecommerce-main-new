// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Slips, spins down, lies flat, then gets picked up and turned round
  function scene(p) {
    const a = part(p, 0.1, 0.24), b = part(p, 0.24, 0.48), c = part(p, 0.48, 0.53), d = part(p, 0.76, 0.9), e = d * d * (3 - 2 * d); let y = 190 + a * 26 + b * b * 296, r = Math.sin(p * 90) * 5 * (1 - a) + a * 18 + b * 342, sx = Math.cos(b * Math.PI * 3), sy = 1;
    if (c > 0) { r = 0; sx = -1; sy = 1 - c * 0.88; y = 512; } if (d > 0) { sy = 0.12 + e * 0.88; sx = e < 0.45 ? -1 : (e - 0.45) / 0.55; y = 512 - e * 226; r = e * 8; }
    const back = sx < 0; $("pB").style.opacity = back ? 1 : 0; $("pF").style.opacity = back ? 0 : 1; if (d > 0 && !back) sx = Math.max(0.06, sx);
    $("ph").setAttribute("transform", `translate(300 ${y}) rotate(${r}) scale(${c > 0 && d === 0 ? 1 : Math.max(0.06, Math.abs(sx))} ${sy})`); $("ha").setAttribute("transform", `translate(0 ${b > 0 ? -b * 40 : a * 6})`); $("ha").style.opacity = 1 - part(p, 0.4, 0.5);
    $("ll").style.opacity = b > 0.05 && b < 0.95 ? 0.9 : 0; $("ll").setAttribute("transform", `translate(0 ${b * 150})`); $("sh").setAttribute("transform", `translate(${300 * (1 - (0.3 + b * 0.7))} 0) scale(${0.3 + b * 0.7} 1)`); $("fe").setAttribute("transform", `translate(0 ${(1 - part(p, 0.5, 0.58)) * 40})`); $("fe").style.opacity = part(p, 0.5, 0.58);
    $("mo").setAttribute("d", p < 0.3 ? "M168 226Q200 200 232 226" : "M160 214Q200 256 240 214");
  }
  const AT = [0, 0.24, 0.48, 0.74]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
