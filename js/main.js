/* Violette Uwamungu: portfolio behaviour. Plain JavaScript, no libraries. */
{
  /* ------------------------------------------------------------------
     Profile links. Paste a full URL to show a link on the page;
     anything left empty stays hidden, so the page never shows a dead link.
     ------------------------------------------------------------------ */
  const LINKS = {
    linkedin: "",      // e.g. "https://www.linkedin.com/in/your-handle/"
    github: "",        // e.g. "https://github.com/your-handle"
    publication: "",   // the published teeth-cleaning prevalence article
    certificates: ""   // the "View certificates" link from the CV
  };
  const EMAIL = "violettewamungu@gmail.com";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasIO = "IntersectionObserver" in window;

  for (const el of $$("[data-link]")) {
    const url = LINKS[el.dataset.link];
    if (url) { el.href = url; el.target = "_blank"; el.rel = "noopener"; el.hidden = false; }
  }

  /* ---------- Header: solid on scroll, back-to-top button ---------- */
  const head = $(".site-head");
  const toTop = $(".to-top");
  const onScroll = () => {
    const y = window.scrollY;
    head.classList.toggle("solid", y > 40);
    toTop.classList.toggle("show", y > 700);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = $(".burger");
  const nav = $("#nav");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.documentElement.classList.toggle("lock", open);
  };
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); burger.focus(); } });
  addEventListener("resize", () => { if (innerWidth > 1000 && nav.classList.contains("open")) setMenu(false); });

  /* ---------- Active link for the section in view ---------- */
  const links = new Map($$('.nav a[href^="#"]').map((a) => [a.getAttribute("href").slice(1), a]));
  if (hasIO) {
    const spy = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        links.forEach((a) => a.classList.remove("active"));
        links.get(en.target.id)?.classList.add("active");
      }
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach((s) => spy.observe(s));
  }

  /* ---------- Typed words in the hero ---------- */
  const typed = $("#typed");
  if (typed && !reduce) {
    const words = typed.dataset.words.split("|");
    let w = 0, c = words[0].length, deleting = true;
    const tick = () => {
      const word = words[w];
      if (deleting) {
        c -= 1;
        typed.textContent = word.slice(0, c);
        if (c <= 0) { deleting = false; w = (w + 1) % words.length; return setTimeout(tick, 350); }
        return setTimeout(tick, 38);
      }
      const next = words[w];
      c += 1;
      typed.textContent = next.slice(0, c);
      if (c >= next.length) { deleting = true; return setTimeout(tick, 2000); }
      setTimeout(tick, 75);
    };
    setTimeout(tick, 2600);
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$(".reveal");
  if (reduce || !hasIO) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    const ro = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (en.isIntersecting) { en.target.classList.add("in"); ro.unobserve(en.target); }
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach((el) => ro.observe(el));
  }

  /* ---------- Counters ---------- */
  const counters = $$("[data-count]");
  if (!reduce && hasIO) {
    const co = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        co.unobserve(en.target);
        const el = en.target, end = Number(el.dataset.count), t0 = performance.now(), dur = 1600;
        const step = (t) => {
          const p = Math.min(1, (t - t0) / dur);
          el.textContent = String(Math.round(end * (1 - (1 - p) ** 3)));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }, { threshold: 0.6 });
    counters.forEach((el) => { el.textContent = "0"; co.observe(el); });
  }
  addEventListener("beforeprint", () => {
    counters.forEach((el) => { el.textContent = el.dataset.count; });
    reveals.forEach((el) => el.classList.add("in"));
  });

  /* ---------- Project filter ---------- */
  const filterBtns = $$(".filters button");
  const tiles = $$(".tile");
  filterBtns.forEach((btn) => btn.addEventListener("click", () => {
    const f = btn.dataset.filter;
    filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    tiles.forEach((t) => {
      t.hidden = f !== "all" && !t.dataset.cat.split(" ").includes(f);
      if (!t.hidden) t.classList.add("in");
    });
  }));

  /* ---------- Case-study dialogs ---------- */
  $$("[data-open]").forEach((trigger) => trigger.addEventListener("click", (e) => {
    const dlg = document.getElementById(trigger.dataset.open);
    if (!dlg || typeof dlg.showModal !== "function") return;   // old browsers just follow the link
    e.preventDefault();
    dlg.showModal();
    dlg.scrollTop = 0;
  }));
  $$("dialog").forEach((dlg) => {
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    $(".dlg-close", dlg)?.addEventListener("click", () => dlg.close());
  });

  /* ---------- Contact form: opens the visitor's email app ---------- */
  const form = $("#contactForm");
  const note = $("#formNote");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    $$("[required]", form).forEach((f) => {
      const bad = !f.value.trim() || (f.type === "email" && !f.checkValidity());
      f.closest(".field").classList.toggle("err", bad);
      if (bad) ok = false;
    });
    if (!ok) { note.textContent = "Please add your name, a valid email and a message."; return; }
    note.textContent = "";
    const d = new FormData(form);
    const subject = String(d.get("subject") || "").trim() || "Portfolio enquiry";
    const body = `${d.get("message")}\n\n${d.get("name")}\n${d.get("email")}`;
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  /* ---------- Footer year ---------- */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Project cover artwork (drawn, seeded, no image files) ---------- */
  const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const A = "var(--accent)", W = "#ffffff";
  const f1 = (n) => n.toFixed(1);
  const ART = {
    ews(r) {            // portfolio risk heat-map with a forecast line
      let s = "";
      for (let row = 0; row < 6; row++) for (let col = 0; col < 16; col++) {
        const v = r(), hot = v > 0.9;
        s += `<rect x="${40 + col * 20}" y="${40 + row * 20}" width="16" height="16" rx="2" fill="${hot ? A : W}" fill-opacity="${hot ? 1 : f1(0.05 + v * 0.3)}"/>`;
      }
      const pts = []; let y = 228;
      for (let i = 0; i < 14; i++) { y = Math.max(190, Math.min(262, y + (r() - 0.5) * 30)); pts.push([40 + i * 24, y]); }
      const line = (a) => a.map((p) => `${p[0]},${f1(p[1])}`).join(" ");
      s += `<line x1="40" y1="272" x2="360" y2="272" stroke="${W}" stroke-opacity=".15"/>`;
      s += `<polyline points="${line(pts.slice(0, 11))}" fill="none" stroke="${W}" stroke-opacity=".7" stroke-width="2"/>`;
      s += `<polyline points="${line(pts.slice(10))}" fill="none" stroke="${A}" stroke-width="2.5" stroke-dasharray="6 5"/>`;
      s += `<circle cx="${pts[13][0]}" cy="${f1(pts[13][1])}" r="5" fill="${A}"/>`;
      return s;
    },
    rag(r) {            // documents, embedding space with top-5 neighbours, answer
      let s = "";
      for (let i = 0; i < 3; i++) s += `<rect x="${38 + i * 10}" y="${76 + i * 12}" width="72" height="94" rx="3" fill="#141416" stroke="${W}" stroke-opacity=".45"/>`;
      for (let i = 0; i < 6; i++) s += `<line x1="68" y1="${114 + i * 11}" x2="${118 - (i % 3) * 9}" y2="${114 + i * 11}" stroke="${W}" stroke-opacity=".18" stroke-width="3"/>`;
      const q = [222, 150], dots = [];
      for (let i = 0; i < 70; i++) dots.push([160 + r() * 122, 62 + r() * 176]);
      const near = dots.map((d, i) => [Math.hypot(d[0] - q[0], d[1] - q[1]), i]).sort((a, b) => a[0] - b[0]).slice(0, 5).map((x) => x[1]);
      near.forEach((i) => { s += `<line x1="${q[0]}" y1="${q[1]}" x2="${f1(dots[i][0])}" y2="${f1(dots[i][1])}" stroke="${A}" stroke-opacity=".75"/>`; });
      dots.forEach((d, i) => { const hit = near.includes(i); s += `<circle cx="${f1(d[0])}" cy="${f1(d[1])}" r="${hit ? 4.5 : 2.4}" fill="${hit ? A : W}" fill-opacity="${hit ? 1 : 0.35}"/>`; });
      s += `<circle cx="${q[0]}" cy="${q[1]}" r="10" fill="none" stroke="${A}" stroke-width="2"/>`;
      s += `<rect x="300" y="108" width="70" height="84" rx="4" fill="#141416" stroke="${W}" stroke-opacity=".55"/>`;
      for (let i = 0; i < 4; i++) s += `<line x1="312" y1="${128 + i * 15}" x2="${i === 3 ? 340 : 358}" y2="${128 + i * 15}" stroke="${i === 0 ? A : W}" stroke-opacity="${i === 0 ? 1 : 0.2}" stroke-width="3"/>`;
      s += `<path d="M134 150H154M286 150H298" stroke="${W}" stroke-opacity=".5" stroke-dasharray="3 4"/>`;
      return s;
    },
    rain(r) {           // monthly rainfall bars and the lagged vegetation response
      let s = "";
      const n = 36, x0 = 36, step = (364 - 36) / (n - 1), rain = [];
      for (let i = 0; i < n; i++) rain.push(10 + Math.max(0, Math.sin((i / 12) * Math.PI * 2 - 0.6)) * 70 + r() * 16);
      const veg = rain.map((_, i) => (rain[Math.max(0, i - 1)] + rain[Math.max(0, i - 2)] + rain[Math.max(0, i - 3)]) / 3);
      s += `<line x1="30" y1="40" x2="370" y2="40" stroke="${W}" stroke-opacity=".2"/>`;
      rain.forEach((v, i) => { s += `<rect x="${f1(x0 + i * step - 3)}" y="40" width="6" height="${f1(v)}" fill="${W}" fill-opacity=".42"/>`; });
      s += `<polyline points="${veg.map((v, i) => `${f1(x0 + i * step)},${f1(266 - v * 1.15)}`).join(" ")}" fill="none" stroke="${A}" stroke-width="3" stroke-linejoin="round"/>`;
      s += `<line x1="30" y1="270" x2="370" y2="270" stroke="${W}" stroke-opacity=".2"/>`;
      return s;
    },
    loan() {            // ROC-style curves: five models, the strongest in accent
      let s = `<path d="M60 250V40M60 250H360" stroke="${W}" stroke-opacity=".25" stroke-width="1.5" fill="none"/>`;
      s += `<line x1="60" y1="250" x2="360" y2="40" stroke="${W}" stroke-opacity=".25" stroke-dasharray="5 6"/>`;
      [1.6, 2.2, 2.8, 3.6, 5.2].forEach((k, j, all) => {
        let d = "";
        for (let i = 0; i <= 40; i++) { const t = i / 40; d += `${i ? "L" : "M"}${f1(60 + t * 300)} ${f1(250 - t ** (1 / k) * 210)}`; }
        const best = j === all.length - 1;
        s += `<path d="${d}" fill="none" stroke="${best ? A : W}" stroke-opacity="${best ? 1 : 0.32}" stroke-width="${best ? 3 : 1.6}"/>`;
      });
      return s;
    },
    thesis() {          // phase portrait: trajectories spiralling into a stable equilibrium
      const cx = 205, cy = 150;
      let s = `<path d="M40 250Q200 140 370 60" fill="none" stroke="${W}" stroke-opacity=".15" stroke-width="1.5"/>`;
      s += `<path d="M60 40Q190 170 360 262" fill="none" stroke="${W}" stroke-opacity=".15" stroke-width="1.5"/>`;
      [[118, 0], [92, 2.1], [66, 4.2]].forEach(([r0, a0], j) => {
        let d = "";
        for (let i = 0; i <= 230; i++) {
          const th = a0 + i * 0.09, rr = r0 * Math.exp(-0.012 * i);
          d += `${i ? "L" : "M"}${f1(cx + rr * Math.cos(th) * 1.35)} ${f1(cy + rr * Math.sin(th) * 0.95)}`;
        }
        s += `<path d="${d}" fill="none" stroke="${W}" stroke-opacity="${f1(0.6 - j * 0.14)}" stroke-width="1.6"/>`;
      });
      s += `<circle cx="${cx}" cy="${cy}" r="7" fill="${A}"/><circle cx="${cx}" cy="${cy}" r="17" fill="none" stroke="${A}" stroke-opacity=".5"/>`;
      return s;
    },
    learn() {           // a course screen with lifecycle modules and progress
      let s = `<rect x="50" y="40" width="300" height="210" rx="8" fill="#141416" stroke="${W}" stroke-opacity=".3"/>`;
      s += `<line x1="50" y1="68" x2="350" y2="68" stroke="${W}" stroke-opacity=".15"/>`;
      [66, 80, 94].forEach((x) => { s += `<circle cx="${x}" cy="54" r="4" fill="${W}" fill-opacity=".3"/>`; });
      s += `<rect x="90" y="96" width="220" height="6" rx="3" fill="${W}" fill-opacity=".1"/><rect x="90" y="96" width="132" height="6" rx="3" fill="${A}"/>`;
      const xs = [90, 145, 200, 255, 310], y = 152;
      s += `<line x1="90" y1="${y}" x2="310" y2="${y}" stroke="${W}" stroke-opacity=".18" stroke-width="3"/><line x1="90" y1="${y}" x2="200" y2="${y}" stroke="${A}" stroke-width="3"/>`;
      xs.forEach((x, i) => {
        const done = i <= 2;
        s += `<circle cx="${x}" cy="${y}" r="${i === 2 ? 13 : 10}" fill="${done ? A : "#141416"}" stroke="${done ? A : W}" stroke-opacity="${done ? 1 : 0.45}" stroke-width="2"/>`;
      });
      [0, 1].forEach((i) => { s += `<line x1="90" y1="${200 + i * 18}" x2="${i ? 250 : 310}" y2="${200 + i * 18}" stroke="${W}" stroke-opacity=".15" stroke-width="5" stroke-linecap="round"/>`; });
      return s;
    }
  };
  $$("svg[data-art]").forEach((svg, i) => {
    const draw = ART[svg.dataset.art];
    if (draw) svg.innerHTML = draw(rng(11 + i * 97));
  });
}
