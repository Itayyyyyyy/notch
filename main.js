// Edit these to rename, reprice or point Buy at your Gumroad products.
const CONFIG = {
  name: "Notch",
  // Two plans, each with its own checkout link (Gumroad).
  plans: {
    once: { price: "$5", buyUrl: "https://itayverse766.gumroad.com/l/qpqxnv?variant=Notch&wanted=true" },
    updates: { price: "$14.99", buyUrl: "https://itayverse766.gumroad.com/l/qpqxnv?variant=Notch%20%2B%20Updates&wanted=true" },
  },
  supportEmail: "itay56731@gmail.com", 
};

document.documentElement.classList.add("js");
document.querySelectorAll("[data-name]").forEach(e => (e.textContent = CONFIG.name));
document.querySelectorAll("[data-price]").forEach(e => (e.textContent = CONFIG.plans[e.dataset.price].price));
// Gumroad links open as an in-page checkout overlay (gumroad.js); until a plan has a real link its button says "Coming soon".
document.querySelectorAll("[data-buy]").forEach(e => {
  const url = CONFIG.plans[e.dataset.buy].buyUrl;
  if (!url.startsWith("https://")) { e.textContent = "Coming soon"; e.removeAttribute("href"); e.setAttribute("aria-disabled", "true"); e.classList.add("soon"); return; }
  e.href = url;
});
if (Object.values(CONFIG.plans).some(p => p.buyUrl.includes("gumroad.com"))) document.head.append(Object.assign(document.createElement("script"), { src: "https://gumroad.com/js/gumroad.js", defer: true }));
document.querySelectorAll("[data-mail]").forEach(e => { e.href = "mailto:" + CONFIG.supportEmail; if (e.classList.contains("mail")) e.textContent = CONFIG.supportEmail; });
document.title = CONFIG.name + " for Mac";

// Count engaged visits, not page loads. Always use ?notrack=1 for QA.
(() => {
  if (location.hostname !== "getnotch.pages.dev") return;
  const optOutKey = "notch:no-analytics";
  const countedKey = "notch:counted-engaged-v1";
  const read = key => { try { return sessionStorage.getItem(key); } catch { return null; } };
  const save = key => { try { sessionStorage.setItem(key, "1"); } catch {} };
  const testVisit = new URLSearchParams(location.search).get("notrack") === "1";
  if (testVisit) save(optOutKey);
  if (testVisit || read(optOutKey) || navigator.webdriver || navigator.globalPrivacyControl) return;
  let counted = Boolean(read(countedKey));
  const send = kind => fetch("/api/stats?event=" + kind, {
    method: "POST", keepalive: true, headers: { "X-Notch-Stats": "engaged-v1" }
  }).catch(() => {});
  const events = ["pointerdown", "touchstart", "wheel", "keydown", "click"];
  const visit = event => {
    if (counted || !event.isTrusted || document.visibilityState !== "visible") return;
    counted = true;
    save(countedKey);
    for (const type of events) document.removeEventListener(type, visit, true);
    send("visit");
  };
  if (!counted) for (const type of events) document.addEventListener(type, visit, { capture: true, passive: true });
  document.querySelectorAll("a[download]").forEach(link => link.addEventListener("click", event => {
    if (event.isTrusted && document.visibilityState === "visible") send("download");
  }));
})();

// Icons drawn as SVG so they stay crisp at any scale.
const ICON = {
  "⌂": '<svg viewBox="0 0 16 16"><path d="M8 1.5 1 7.6l1 1.1 1-.9V14h4v-4h2v4h4V7.8l1 .9 1-1.1z"/></svg>',
  "✦": '<svg viewBox="0 0 16 16"><path d="M8 0c.6 4.4 3.6 7.4 8 8-4.4.6-7.4 3.6-8 8-.6-4.4-3.6-7.4-8-8 4.4-.6 7.4-3.6 8-8z"/></svg>',
  "◀◀": '<svg viewBox="0 0 24 14"><path d="M11 0v14L1 7zM23 0v14L13 7z"/></svg>',
  "▶▶": '<svg viewBox="0 0 24 14"><path d="M1 0v14l10-7zM13 0v14l10-7z"/></svg>',
  "❚❚": '<svg viewBox="0 0 14 18"><rect width="5" height="18" rx="1.5"/><rect x="9" width="5" height="18" rx="1.5"/></svg>',
  "▶": '<svg viewBox="0 0 14 18"><path d="M1 1.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 1 1.5z"/></svg>',
};
document.querySelectorAll(".tabs b, .tabs button, .ctrl button").forEach(e => { if (ICON[e.textContent]) e.innerHTML = ICON[e.textContent]; });
document.querySelectorAll(".claude-c").forEach(e => { if (e.textContent === "✦") e.innerHTML = ICON["✦"].replace("<svg", '<svg width="1em" height="1em" fill="currentColor"'); });

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const TRACKS = [
  { t: "Midnight Drive", a: "Neon Coast", d: 214, c: ["#ffc21a", "#ff4d5e"], x: "#ff8a1f" },
  { t: "Glass Hours", a: "Lumen", d: 187, c: ["#5ee7df", "#4a6cf7"], x: "#64d2ff" },
  { t: "Slow Bloom", a: "Fern & Field", d: 243, c: ["#c6f36b", "#2f9e6e"], x: "#5fe08a" },
];

// Same scripted steps for any request: this is a demo, not Claude.
const stepsFor = q => ["Looking at the screen", `Working on “${q.length > 26 ? q.slice(0, 26) + "…" : q}”`, "Done. On your Mac, Claude does it for real."];
async function runSteps(list, lines, onStep) {
  list.innerHTML = "";
  for (let i = 0; i < lines.length; i++) {
    list.querySelectorAll("li").forEach(l => l.classList.remove("cur"));
    const li = document.createElement("li");
    li.textContent = lines[i];
    li.className = "cur" + (i === lines.length - 1 ? " done" : "");
    list.append(li);
    requestAnimationFrame(() => li.classList.add("in"));
    onStep?.(i);
    await wait(still ? 0 : 1300);
  }
}

// A working copy of the app's island: hover or tap opens it, controls play, tabs switch.
function makeIsland(el, { onTouch } = {}) {
  const st = { i: 0, pos: 83, playing: true, hover: false };
  const $ = s => el.querySelector(s);
  const pp = $(".pp"), track = $(".track");

  const draw = () => {
    const tr = TRACKS[st.i];
    el.style.setProperty("--accent", tr.x);
    el.querySelectorAll(".art").forEach(a => (a.style.background = `linear-gradient(135deg, ${tr.c[0]}, ${tr.c[1]})`));
    $(".t").textContent = tr.t; $(".a").textContent = tr.a;
    $(".pos").textContent = fmt(st.pos); $(".rem").textContent = "-" + fmt(tr.d - st.pos);
    $(".track i").style.width = (100 * st.pos / tr.d) + "%";
    track.setAttribute("aria-valuenow", Math.round(100 * st.pos / tr.d));
    pp.innerHTML = ICON[st.playing ? "❚❚" : "▶"]; pp.setAttribute("aria-label", st.playing ? "Pause" : "Play");
    el.classList.toggle("paused", !st.playing);
  };
  // Like the app: open while hovered, music pill while playing, plain notch when paused.
  const settle = () => { el.dataset.state = st.hover ? "open" : st.playing ? "live" : "idle"; };
  const touch = () => onTouch?.();
  const skip = d => { st.i = (st.i + d + TRACKS.length) % TRACKS.length; st.pos = 0; draw(); };

  el.addEventListener("mouseenter", () => { touch(); st.hover = true; settle(); });
  el.addEventListener("mouseleave", () => { if (!el.contains(document.activeElement)) { st.hover = false; settle(); } });
  el.addEventListener("focusin", () => { touch(); st.hover = true; settle(); });
  el.addEventListener("focusout", e => { if (e.relatedTarget && !el.contains(e.relatedTarget)) { st.hover = false; settle(); } }); // only when focus moves elsewhere, so a closing phone keyboard keeps it open
  el.addEventListener("click", e => { touch(); if (el.dataset.state !== "open") { st.hover = true; settle(); e.stopPropagation(); } });
  document.addEventListener("click", e => { if (!e.composedPath().includes(el) && st.hover) { st.hover = false; settle(); } }); // path, not contains: icon swaps detach the clicked node

  pp.addEventListener("click", () => { st.playing = !st.playing; draw(); });
  $(".prev").addEventListener("click", () => (st.pos > 3 ? (st.pos = 0, draw()) : skip(-1)));
  $(".next").addEventListener("click", () => skip(1));
  const seek = x => { const r = track.getBoundingClientRect(); st.pos = Math.max(0, Math.min(1, (x - r.left) / r.width)) * TRACKS[st.i].d; draw(); };
  track.addEventListener("pointerdown", e => { seek(e.clientX); const mv = ev => seek(ev.clientX); addEventListener("pointermove", mv); addEventListener("pointerup", () => removeEventListener("pointermove", mv), { once: true }); });
  track.addEventListener("keydown", e => { const d = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (d) { st.pos = Math.max(0, Math.min(TRACKS[st.i].d, st.pos + d)); draw(); e.preventDefault(); } });

  el.querySelectorAll(".tabs button").forEach(b => b.addEventListener("click", () => {
    el.dataset.tab = b.dataset.tab;
    el.querySelectorAll(".tabs button").forEach(o => o.classList.toggle("on", o === b));
    if (b.dataset.tab === "claude") $(".claude input").focus({ preventScroll: true });
  }));
  const form = $(".claude"), list = form.querySelector(".steps"), input = form.querySelector("input");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q || form.classList.contains("busy")) return;
    form.classList.add("busy"); input.value = "";
    await runSteps(list, stepsFor(q));
    form.classList.remove("busy");
  });

  setInterval(() => {
    if (!st.playing) return;
    st.pos += 1;
    if (st.pos >= TRACKS[st.i].d) skip(1); else draw();
  }, 1000);
  draw();
  return { st, settle, open: v => { st.hover = v; settle(); } };
}

// Hero: plays a short loop until the visitor touches the island, then it's theirs.
const heroEl = document.getElementById("hero-island"); // starts open in HTML: the still frame without JS or motion
const cursor = document.getElementById("hero-cursor");
let heroTouched = false;
const hero = makeIsland(heroEl, { onTouch: () => { heroTouched = true; cursor.classList.remove("go"); } });
if (still) hero.open(true);
else (async () => {
  hero.st.hover = false; heroEl.dataset.state = "idle";
  await wait(900);
  while (!heroTouched) {
    hero.st.hover = false; hero.settle(); await wait(2200); if (heroTouched) break;
    cursor.classList.add("go"); await wait(800); if (heroTouched) break;
    hero.open(true); await wait(4200); if (heroTouched) break;
    cursor.classList.remove("go"); await wait(250);
  }
})();

// Music section: same island, a pill until hovered or tapped.
const musicEl = document.getElementById("music-island");
if (musicEl) makeIsland(musicEl);

// Reveal sections as they scroll in.
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: 0.18, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".reveal").forEach(e => io.observe(e));

// Every screen: pausing hides the islands on screens without a notch.
const mons = document.getElementById("monitors"), monBtn = document.getElementById("mon-toggle");
monBtn?.addEventListener("click", () => {
  const off = mons.classList.toggle("off");
  monBtn.textContent = off ? "Play the music" : "Pause the music";
  monBtn.setAttribute("aria-pressed", off);
});

// Claude section: types a sample request; the visitor can type their own.
const ask = document.getElementById("ask-input");
const cform = document.getElementById("claude-form");
const steps = document.getElementById("steps");
const cc = document.getElementById("ccursor");
const sample = ask.value;
const spots = [["74%", "80%"], ["30%", "70%"], ["58%", "62%"], ["80%", "84%"]];
const move = i => { cc.style.left = spots[i][0]; cc.style.top = spots[i][1]; };
const sampleLines = ["Opening Calculator", "Typing “2+2=”", "Done. The answer is 4."];
let userTyping = false;
ask.addEventListener("focus", () => (userTyping = true));
cform.addEventListener("submit", async e => {
  e.preventDefault();
  const q = ask.value.trim();
  if (!q || cform.classList.contains("busy")) return;
  userTyping = true; cform.classList.add("busy");
  await runSteps(steps, q === sample ? sampleLines : stepsFor(q), i => move(Math.min(i + 1, spots.length - 1)));
  cform.classList.remove("busy"); ask.value = ""; ask.placeholder = "Ask something else…";
});
if (!still) {
  let started = false;
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || started) return;
    started = true;
    (async () => {
      while (!userTyping) {
        move(0); ask.value = "";
        for (const ch of sample) { if (userTyping) return; ask.value += ch; await wait(45 + Math.random() * 40); }
        await wait(500); if (userTyping) return;
        cform.classList.add("busy");
        await runSteps(steps, sampleLines, i => move(Math.min(i + 1, spots.length - 1)));
        cform.classList.remove("busy");
        await wait(2500);
      }
    })();
  }, { threshold: 0.4 }).observe(cc.parentElement);
}

// Extras: the visitor's own clock, and their battery where the browser shares it.
const lt = document.getElementById("live-time");
const tick = () => (lt.textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
tick(); setInterval(tick, 10000);
navigator.getBattery?.().then(b => {
  const lb = document.getElementById("live-batt");
  const show = () => { lb.textContent = Math.round(b.level * 100) + "%"; lb.title = b.charging ? "Charging" : ""; lb.hidden = false; };
  show(); b.addEventListener("levelchange", show); b.addEventListener("chargingchange", show);
}).catch(() => {});
