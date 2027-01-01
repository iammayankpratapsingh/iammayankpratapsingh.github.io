const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  seg = (p, a, b) => cl((p - a) / (b - a)),
  lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  eo = (t) => 1 - Math.pow(1 - t, 3);
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMob = () => innerWidth <= 900;
let mx = 0,
  my = 0;
addEventListener("pointermove", (e) => {
  mx = e.clientX / innerWidth - 0.5;
  my = e.clientY / innerHeight - 0.5;
});
const S = {};
function prog(sec) {
  const r = sec.getBoundingClientRect();
  return cl(-r.top / (r.height - innerHeight));
}
const ARW =
  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';

/* word reveal helper */
function words(el) {
  el.innerHTML = el.innerHTML
    .split(/(<span[^>]*>|<\/span>|<br>)/)
    .map((t) => (/^</.test(t) ? t : t.replace(/(\S+)/g, '<span class="w">$1</span>')))
    .join("");
}
function setW(el, q) {
  const ws = $$(".w", el),
    n = ws.length;
  ws.forEach((w, i) => {
    const k = cl(q * (n + 3) - i, 0, 1);
    w.style.opacity = k;
    w.style.filter = k < 1 ? `blur(${(1 - k) * 8}px)` : "none";
    w.style.transform = `translateY(${(1 - k) * 12}px)`;
  });
}

/* ---------------- NAV ---------------- */
(() => {
  const links = $$("#nav a"),
    pill = $("#pill");
  let cur = "";
  addEventListener("resize", () => (cur = ""));
  document.fonts.ready.then(() => (cur = ""));
  const set = (id) => {
    if (id === cur) return;
    cur = id;
    links.forEach((a) => a.classList.toggle("on", a.dataset.t === id));
    const a = links.find((a) => a.dataset.t === id);
    if (a) {
      pill.style.width = a.offsetWidth + "px";
      pill.style.transform = `translateX(${a.offsetLeft - 4}px)`;
    }
  };
  S.nav = () => {
    let id = "home";
    links.forEach((a) => {
      const t = a.dataset.t,
        s = document.getElementById(t === "skills" ? "idea" : t);
      if (!s || s.getBoundingClientRect().top >= innerHeight * 0.45) return;
      if (t === "skills" && prog(s) < 0.545) return;
      id = t;
    });
    set(id);
  };
  {
    const nk = $("#nsk");
    if (nk)
      nk.onclick = (e) => {
        e.preventDefault();
        const s = $("#idea");
        scrollTo({
          top: s.offsetTop + (s.offsetHeight - innerHeight) * 0.81,
          behavior: RM ? "instant" : "smooth",
        });
      };
  }
  requestAnimationFrame(() => {
    const a = links[0];
    pill.style.width = a.offsetWidth + "px";
    pill.style.transform = `translateX(${a.offsetLeft - 4}px)`;
  });
})();

/* ---------------- HERO ---------------- */
const BWW = ["Developer", "Portfolio"];
const BW = (m, first) => {
  const bw = $("#bw");
  if (!bw) return;
  const old = bw.querySelector(".ln:not(.gone)");
  const ln = document.createElement("div");
  ln.className = "ln wait";
  ln.innerHTML = [...BWW[m]]
    .map((c, i) => `<span><i style="--d:${(first ? 0.05 : 0.18) + i * 0.04}s">${c}</i></span>`)
    .join("");
  bw.appendChild(ln);
  const fit = () => {
    bw.style.fontSize = "100px";
    let w = 0;
    BWW.forEach((t) => {
      const p = document.createElement("span");
      p.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
      p.textContent = t;
      bw.appendChild(p);
      w = Math.max(w, p.getBoundingClientRect().width);
      p.remove();
    });
    const fs = (100 * innerWidth * 0.97) / w;
    bw.style.fontSize = fs + "px";
    const H = bw.parentElement.clientHeight,
      mob = innerWidth <= 900;
    bw.style.top = H * (mob ? 0.49 : 0.44) - fs * 0.9 + "px";
  };
  fit();
  if (!window.__bwfit) {
    window.__bwfit = 1;
    addEventListener("resize", fit);
  }
  if (old) {
    old.querySelectorAll("i").forEach((e, i) => e.style.setProperty("--d", i * 0.035 + "s"));
    old.classList.add("gone");
    setTimeout(() => old.remove(), 1400);
  }
  requestAnimationFrame(() => requestAnimationFrame(() => ln.classList.remove("wait")));
};

(() => {
  const sec = $("#home");
  let mode = 0;
  const advanceHeadline = () => {
    if (prog(sec) >= 0.6) return;
    mode = 1 - mode;
    BW(mode);
  };
  const startHeadline = () => {
    BW(0, true);
    if (!RM) {
      setTimeout(() => {
        advanceHeadline();
        setInterval(advanceHeadline, 2800);
      }, 1500);
    }
  };
  // The empty headline doesn't request its font until we insert the first word.
  document.fonts.load("800 100px BG").then(startHeadline, startHeadline);
  addEventListener(
    "scroll",
    () => {
      const p = prog(sec),
        bw = $("#bw");
      bw.style.transform = `translateY(${p * -18}vh) scale(${1 - p * 0.08})`;
      bw.style.opacity = 1 - p * 1.2;
    },
    { passive: true },
  );
  const txt = [document.getElementById("hlay")];
  S.hero = () => {
    const p = prog(sec);
    const f = 1 - seg(p, 0.15, 0.55);
    txt.forEach((e, i) => {
      e.style.opacity = f;
      e.style.translate = `0 ${-p * 120 * (1 + i * 0.15)}px`;
    });
  };
})();
/* ---------------- TOOLKIT + EXPERIENCE ---------------- */
const POR = "assets/img/mayank-portrait.webp";
const P = [
  [
    "#5B3DF5",
    "REYNAV",
    "AI",
    "Web",
    "Next.js",
    "Pilot",
    "I built a business scan, Gemini growth plans and automated campaigns for local businesses.",
    "2",
    "pilot businesses",
    "https://reynav.io/",
    "reynav-hero",
  ],
  [
    "#C93712",
    "Dozemate",
    "Healthcare",
    "Mobile",
    "BLE",
    "Live",
    "I built real-time sleep monitoring and wellness dashboards for hospital teams.",
    "8",
    "health metrics",
    "work/dozemate.html",
    "dozemate-device",
  ],
  [
    "#0B7D56",
    "Plawat Smart Band",
    "Wearable",
    "Mobile",
    "BLE",
    "Live",
    "One account connects multiple bands, with health dashboards and custom alerts.",
    "BLE",
    "device pairing",
    "work/plawat.html",
    "plawat-screen-today",
  ],
  [
    "#2F55FF",
    "SlimTrack",
    "IoT",
    "Mobile",
    "Node.js",
    "Live",
    "I built live GPS tracking, route history and geofence alerts from device to map.",
    "MQTT",
    "live tracking",
    "work/slimtrack.html",
    "slimtrack-screen-home",
  ],
  [
    "#141414",
    "Stethopod",
    "Healthcare",
    "Mobile",
    "BLE",
    "Live",
    "Clinicians can stream, record and review stethoscope audio by patient.",
    "BLE",
    "audio streaming",
    "work/stethopod.html",
    "stethopod-device",
  ],
  [
    "#C9406C",
    "SlimIOT",
    "IoT",
    "Web",
    "Product site",
    "Live",
    "A product website for SlimIOT Technologies and its connected devices.",
    "IoT",
    "product site",
    "https://slimiot.com",
    "site-slimiot",
  ],
];
const PHO = P.map((w) => "assets/img/" + w[10] + ".webp");
const R = [
  {
    co: "Avik TechnoSoft",
    type: "Current role",
    role: "Software Developer",
    loc: "AI & web platforms",
    yr: "Sep 2026 — Present",
    ab: "I build tools that help local businesses check their search rankings and reviews.",
    pj: "REYNAV · Gemini growth plans, weekly reports, booking integrations and messaging.",
  },
  {
    co: "SlimIOT Technologies",
    type: "Healthtech & IoT",
    role: "Application Lead",
    loc: "Connected devices",
    yr: "Sep 2025 — Aug 2026",
    ab: "I led development of four React Native apps and coordinated the firmware, hardware and backend teams.",
    pj: "Dozemate · Patient sleep monitoring in two hospitals in Greater Noida and Mathura.",
  },
  {
    co: "NIET",
    type: "Education",
    role: "Master of Computer Applications",
    loc: "Greater Noida",
    yr: "Oct 2023 — Jul 2025",
    ab: "Postgraduate studies in computer applications.",
    pj: "CGPA 8.7",
  },
  {
    co: "Gurukula Kangri Vishwavidyalaya",
    type: "Education",
    role: "Bachelor of Science",
    loc: "Haridwar",
    yr: "Aug 2020 — Jun 2023",
    ab: "Undergraduate studies in science.",
    pj: "CGPA 9.01",
  },
];
const LOGO = R.map(
  (r, i) =>
    `<b style="color:${["#315aff", "#e54d23", "#108665", "#222"][i]}">${["A", "S", "N", "GK"][i]}</b>`,
);
const icons = {
  React:
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4Ij48ZyBmaWxsPSIjNjFEQUZCIj48Y2lyY2xlIGN4PSI2NCIgY3k9IjY0IiByPSIxMS40Ii8+PHBhdGggZD0iTTEwNy4zIDQ1LjJjLTIuMi0uOC00LjUtMS42LTYuOS0yLjMuNi0yLjQgMS4xLTQuOCAxLjUtNy4xIDIuMS0xMy4yLS4yLTIyLjUtNi42LTI2LjEtMS45LTEuMS00LTEuNi02LjQtMS42LTcgMC0xNS45IDUuMi0yNC45IDEzLjktOS04LjctMTcuOS0xMy45LTI0LjktMTMuOS0yLjQgMC00LjUuNS02LjQgMS42LTYuNCAzLjctOC43IDEzLTYuNiAyNi4xLjQgMi4zLjkgNC43IDEuNSA3LjEtMi40LjctNC43IDEuNC02LjkgMi4zQzguMiA1MCAxLjQgNTYuNiAxLjQgNjRzNi45IDE0IDE5LjMgMTguOGMyLjIuOCA0LjUgMS42IDYuOSAyLjMtLjYgMi40LTEuMSA0LjgtMS41IDcuMS0yLjEgMTMuMi4yIDIyLjUgNi42IDI2LjEgMS45IDEuMSA0IDEuNiA2LjQgMS42IDcuMSAwIDE2LTUuMiAyNC45LTEzLjkgOSA4LjcgMTcuOSAxMy45IDI0LjkgMTMuOSAyLjQgMCA0LjUtLjUgNi40LTEuNiA2LjQtMy43IDguNy0xMyA2LjYtMjYuMS0uNC0yLjMtLjktNC43LTEuNS03LjEgMi40LS43IDQuNy0xLjQgNi45LTIuMyAxMi41LTQuOCAxOS4zLTExLjQgMTkuMy0xOC44cy02LjgtMTQtMTkuMy0xOC44ek05Mi41IDE0LjdjNC4xIDIuNCA1LjUgOS44IDMuOCAyMC4zLS4zIDIuMS0uOCA0LjMtMS40IDYuNi01LjItMS4yLTEwLjctMi0xNi41LTIuNS0zLjQtNC44LTYuOS05LjEtMTAuNC0xMyA3LjQtNy4zIDE0LjktMTIuMyAyMS0xMi4zIDEuMyAwIDIuNS4zIDMuNS45ek04MS4zIDc0Yy0xLjggMy4yLTMuOSA2LjQtNi4xIDkuNi0zLjcuMy03LjQuNC0xMS4yLjQtMy45IDAtNy42LS4xLTExLjItLjQtMi4yLTMuMi00LjItNi40LTYtOS42LTEuOS0zLjMtMy43LTYuNy01LjMtMTAgMS42LTMuMyAzLjQtNi43IDUuMy0xMCAxLjgtMy4yIDMuOS02LjQgNi4xLTkuNiAzLjctLjMgNy40LS40IDExLjItLjQgMy45IDAgNy42LjEgMTEuMi40IDIuMiAzLjIgNC4yIDYuNCA2IDkuNiAxLjkgMy4zIDMuNyA2LjcgNS4zIDEwLTEuNyAzLjMtMy40IDYuNi01LjMgMTB6bTguMy0zLjNjMS41IDMuNSAyLjcgNi45IDMuOCAxMC4zLTMuNC44LTcgMS40LTEwLjggMS45IDEuMi0xLjkgMi41LTMuOSAzLjYtNiAxLjItMi4xIDIuMy00LjIgMy40LTYuMnpNNjQgOTcuOGMtMi40LTIuNi00LjctNS40LTYuOS04LjMgMi4zLjEgNC42LjIgNi45LjIgMi4zIDAgNC42LS4xIDYuOS0uMi0yLjIgMi45LTQuNSA1LjctNi45IDguM3ptLTE4LjYtMTVjLTMuOC0uNS03LjQtMS4xLTEwLjgtMS45IDEuMS0zLjMgMi4zLTYuOCAzLjgtMTAuMyAxLjEgMiAyLjIgNC4xIDMuNCA2LjEgMS4yIDIuMiAyLjQgNC4xIDMuNiA2LjF6bS03LTI1LjVjLTEuNS0zLjUtMi43LTYuOS0zLjgtMTAuMyAzLjQtLjggNy0xLjQgMTAuOC0xLjktMS4yIDEuOS0yLjUgMy45LTMuNiA2LTEuMiAyLjEtMi4zIDQuMi0zLjQgNi4yek02NCAzMC4yYzIuNCAyLjYgNC43IDUuNCA2LjkgOC4zLTIuMy0uMS00LjYtLjItNi45LS4yLTIuMyAwLTQuNi4xLTYuOS4yIDIuMi0yLjkgNC41LTUuNyA2LjktOC4zem0yMi4yIDIxbC0zLjYtNmMzLjguNSA3LjQgMS4xIDEwLjggMS45LTEuMSAzLjMtMi4zIDYuOC0zLjggMTAuMy0xLjEtMi4xLTIuMi00LjItMy40LTYuMnpNMzEuNyAzNWMtMS43LTEwLjUtLjMtMTcuOSAzLjgtMjAuMyAxLS42IDIuMi0uOSAzLjUtLjkgNiAwIDEzLjUgNC45IDIxIDEyLjMtMy41IDMuOC03IDguMi0xMC40IDEzLTUuOC41LTExLjMgMS40LTE2LjUgMi41LS42LTIuMy0xLTQuNS0xLjQtNi42ek03IDY0YzAtNC43IDUuNy05LjcgMTUuNy0xMy40IDItLjggNC4yLTEuNSA2LjQtMi4xIDEuNiA1IDMuNiAxMC4zIDYgMTUuNi0yLjQgNS4zLTQuNSAxMC41LTYgMTUuNUMxNS4zIDc1LjYgNyA2OS42IDcgNjR6bTI4LjUgNDkuM2MtNC4xLTIuNC01LjUtOS44LTMuOC0yMC4zLjMtMi4xLjgtNC4zIDEuNC02LjYgNS4yIDEuMiAxMC43IDIgMTYuNSAyLjUgMy40IDQuOCA2LjkgOS4xIDEwLjQgMTMtNy40IDcuMy0xNC45IDEyLjMtMjEgMTIuMy0xLjMgMC0yLjUtLjMtMy41LS45ek05Ni4zIDkzYzEuNyAxMC41LjMgMTcuOS0zLjggMjAuMy0xIC42LTIuMi45LTMuNS45LTYgMC0xMy41LTQuOS0yMS0xMi4zIDMuNS0zLjggNy04LjIgMTAuNC0xMyA1LjgtLjUgMTEuMy0xLjQgMTYuNS0yLjUuNiAyLjMgMSA0LjUgMS40IDYuNnptOS0xNS42Yy0yIC44LTQuMiAxLjUtNi40IDIuMS0xLjYtNS0zLjYtMTAuMy02LTE1LjYgMi40LTUuMyA0LjUtMTAuNSA2LTE1LjUgMTMuOCA0IDIyLjEgMTAgMjIuMSAxNS42IDAgNC43LTUuOCA5LjctMTUuNyAxMy40eiIvPjwvZz48L3N2Zz4=",
  TypeScript:
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4Ij48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMjIuNjcgNDdoOTkuNjd2NzMuNjdIMjIuNjd6Ii8+PHBhdGggZGF0YS1uYW1lPSJvcmlnaW5hbCIgZmlsbD0iIzAwN2FjYyIgZD0iTTEuNSA2My45MXY2Mi41aDEyNXYtMTI1SDEuNXptMTAwLjczLTVhMTUuNTYgMTUuNTYgMCAwMTcuODIgNC41IDIwLjU4IDIwLjU4IDAgMDEzIDRjMCAuMTYtNS40IDMuODEtOC42OSA1Ljg1LS4xMi4wOC0uNi0uNDQtMS4xMy0xLjIzYTcuMDkgNy4wOSAwIDAwLTUuODctMy41M2MtMy43OS0uMjYtNi4yMyAxLjczLTYuMjEgNWE0LjU4IDQuNTggMCAwMC41NCAyLjM0Yy44MyAxLjczIDIuMzggMi43NiA3LjI0IDQuODYgOC45NSAzLjg1IDEyLjc4IDYuMzkgMTUuMTYgMTAgMi42NiA0IDMuMjUgMTAuNDYgMS40NSAxNS4yNC0yIDUuMi02LjkgOC43My0xMy44MyA5LjlhMzguMzIgMzguMzIgMCAwMS05LjUyLS4xIDIzIDIzIDAgMDEtMTIuNzItNi42M2MtMS4xNS0xLjI3LTMuMzktNC41OC0zLjI1LTQuODJhOS4zNCA5LjM0IDAgMDExLjE1LS43M0w4MiAxMDFsMy41OS0yLjA4Ljc1IDEuMTFhMTYuNzggMTYuNzggMCAwMDQuNzQgNC41NGM0IDIuMSA5LjQ2IDEuODEgMTIuMTYtLjYyYTUuNDMgNS40MyAwIDAwLjY5LTYuOTJjLTEtMS4zOS0zLTIuNTYtOC41OS01LTYuNDUtMi43OC05LjIzLTQuNS0xMS43Ny03LjI0YTE2LjQ4IDE2LjQ4IDAgMDEtMy40My02LjI1IDI1IDI1IDAgMDEtLjIyLThjMS4zMy02LjIzIDYtMTAuNTggMTIuODItMTEuODdhMzEuNjYgMzEuNjYgMCAwMTkuNDkuMjZ6bS0yOS4zNCA1LjI0djUuMTJINTYuNjZ2NDYuMjNINDUuMTVWNjkuMjZIMjguODh2LTVhNDkuMTkgNDkuMTkgMCAwMS4xMi01LjE3QzI5LjA4IDU5IDM5IDU5IDUxIDU5aDIxLjgzeiIvPjwvc3ZnPg==",
  "Next.js":
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4Ij48Y2lyY2xlIGN4PSI2NCIgY3k9IjY0IiByPSI2NCIvPjxwYXRoIGZpbGw9InVybCgjYSkiIGQ9Ik0xMDYuMzE3IDExMi4wMTQgNDkuMTY3IDM4LjRIMzguNHY1MS4xNzloOC42MTR2LTQwLjI0bDUyLjU0IDY3Ljg4NGE2NC4yMTYgNjQuMjE2IDAgMCAwIDYuNzYzLTUuMjA5eiIvPjxwYXRoIGZpbGw9InVybCgjYikiIGQ9Ik04MS43NzggMzguNGg4LjUzM3Y1MS4yaC04LjUzM3oiLz48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIxMDkiIHgyPSIxNDQuNSIgeTE9IjExNi41IiB5Mj0iMTYwLjUiIGdyYWRpZW50VHJhbnNmb3JtPSJzY2FsZSguNzExMTEpIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHN0b3Agc3RvcC1jb2xvcj0iI2ZmZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2ZmZiIgc3RvcC1vcGFjaXR5PSIwIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImIiIHgxPSIxMjEiIHgyPSIxMjAuNzk5IiB5MT0iNTQiIHkyPSIxMDYuODc1IiBncmFkaWVudFRyYW5zZm9ybT0ic2NhbGUoLjcxMTExKSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPjxzdG9wIHN0b3AtY29sb3I9IiNmZmYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjwvc3ZnPgo=",
  GitHub:
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4Ij48ZyBmaWxsPSIjMTgxNjE2Ij48cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTY0IDUuMTAzYy0zMy4zNDcgMC02MC4zODggMjcuMDM1LTYwLjM4OCA2MC4zODggMCAyNi42ODIgMTcuMzAzIDQ5LjMxNyA0MS4yOTcgNTcuMzAzIDMuMDE3LjU2IDQuMTI1LTEuMzEgNC4xMjUtMi45MDUgMC0xLjQ0LS4wNTYtNi4xOTctLjA4Mi0xMS4yNDMtMTYuOCAzLjY1My0yMC4zNDUtNy4xMjUtMjAuMzQ1LTcuMTI1LTIuNzQ3LTYuOTgtNi43MDUtOC44MzYtNi43MDUtOC44MzYtNS40OC0zLjc0OC40MTMtMy42Ny40MTMtMy42NyA2LjA2My40MjUgOS4yNTcgNi4yMjMgOS4yNTcgNi4yMjMgNS4zODYgOS4yMyAxNC4xMjcgNi41NjIgMTcuNTczIDUuMDIuNTQyLTMuOTAzIDIuMTA3LTYuNTY4IDMuODM0LTguMDc2LTEzLjQxMy0xLjUyNS0yNy41MTQtNi43MDQtMjcuNTE0LTI5Ljg0MyAwLTYuNTkzIDIuMzYtMTEuOTggNi4yMjMtMTYuMjEtLjYyOC0xLjUyLTIuNjk1LTcuNjYyLjU4NC0xNS45OCAwIDAgNS4wNy0xLjYyMyAxNi42MSA2LjE5QzUzLjcgMzUgNTguODY3IDM0LjMyNyA2NCAzNC4zMDRjNS4xMy4wMjMgMTAuMy42OTQgMTUuMTI3IDIuMDMzIDExLjUyNi03LjgxMyAxNi41OS02LjE5IDE2LjU5LTYuMTkgMy4yODcgOC4zMTcgMS4yMiAxNC40Ni41OTMgMTUuOTggMy44NzIgNC4yMyA2LjIxNSA5LjYxNyA2LjIxNSAxNi4yMSAwIDIzLjE5NC0xNC4xMjcgMjguMy0yNy41NzQgMjkuNzk2IDIuMTY3IDEuODc0IDQuMDk3IDUuNTUgNC4wOTcgMTEuMTgzIDAgOC4wOC0uMDcgMTQuNTgzLS4wNyAxNi41NzIgMCAxLjYwNyAxLjA4OCAzLjQ5IDQuMTQ4IDIuODk3IDIzLjk4LTcuOTk0IDQxLjI2My0zMC42MjIgNDEuMjYzLTU3LjI5NEMxMjQuMzg4IDMyLjE0IDk3LjM1IDUuMTA0IDY0IDUuMTA0eiIvPjxwYXRoIGQ9Ik0yNi40ODQgOTEuODA2Yy0uMTMzLjMtLjYwNS4zOS0xLjAzNS4xODUtLjQ0LS4xOTYtLjY4NS0uNjA1LS41NDMtLjkwNi4xMy0uMzEuNjAzLS4zOTUgMS4wNC0uMTg4LjQ0LjE5Ny42OS42MS41MzcuOTF6bTIuNDQ2IDIuNzI5Yy0uMjg3LjI2Ny0uODUuMTQzLTEuMjMyLS4yOC0uMzk2LS40Mi0uNDctLjk4My0uMTc3LTEuMjU0LjI5OC0uMjY2Ljg0NC0uMTQgMS4yNC4yOC4zOTQuNDI2LjQ3Mi45ODQuMTcgMS4yNTV6TTMxLjMxMiA5OC4wMTJjLS4zNy4yNTgtLjk3Ni4wMTctMS4zNS0uNTItLjM3LS41MzgtLjM3LTEuMTgzLjAxLTEuNDQuMzczLS4yNTguOTctLjAyNSAxLjM1LjUwNy4zNjguNTQ1LjM2OCAxLjE5LS4wMSAxLjQ1MnptMy4yNjEgMy4zNjFjLS4zMy4zNjUtMS4wMzYuMjY3LTEuNTUyLS4yMy0uNTI3LS40ODctLjY3NC0xLjE4LS4zNDMtMS41NDQuMzM2LS4zNjYgMS4wNDUtLjI2NCAxLjU2NC4yMy41MjcuNDg2LjY4NiAxLjE4LjMzMyAxLjU0M3ptNC41IDEuOTUxYy0uMTQ3LjQ3My0uODI1LjY4OC0xLjUxLjQ4Ni0uNjgzLS4yMDctMS4xMy0uNzYtLjk5LTEuMjM4LjE0LS40NzcuODIzLS43IDEuNTEyLS40ODUuNjgzLjIwNiAxLjEzLjc1Ni45ODggMS4yMzd6bTQuOTQzLjM2MWMuMDE3LjQ5OC0uNTYzLjkxLTEuMjguOTItLjcyMy4wMTctMS4zMDgtLjM4Ny0xLjMxNS0uODc3IDAtLjUwMy41NjgtLjkxIDEuMjktLjkyNC43MTctLjAxMyAxLjMwNi4zODcgMS4zMDYuODh6bTQuNTk4LS43ODJjLjA4Ni40ODUtLjQxMy45ODQtMS4xMjYgMS4xMTctLjcuMTMtMS4zNS0uMTcyLTEuNDQtLjY1My0uMDg2LS40OTguNDIyLS45OTcgMS4xMjItMS4xMjYuNzE0LS4xMjMgMS4zNTQuMTcgMS40NDQuNjYzem0wIDAiLz48L2c+PC9zdmc+",
  "Node.js":
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4Ij48cGF0aCBmaWxsPSJ1cmwoI2EpIiBkPSJNNjYuOTU4LjgyNWE2LjA3IDYuMDcgMCAwIDAtNi4wMzUgMEwxMS4xMDMgMjkuNzZjLTEuODk1IDEuMDcyLTIuOTYgMy4wOTUtMi45NiA1LjI0djU3Ljk4OGMwIDIuMTQzIDEuMTgzIDQuMTY3IDIuOTU4IDUuMjRsNDkuODIgMjguOTM0YTYuMDcgNi4wNyAwIDAgMCA2LjAzNiAwbDQ5LjgyLTI4LjkzNWMxLjg5NC0xLjA3MiAyLjk1OC0zLjA5NiAyLjk1OC01LjI0VjM1YzAtMi4xNDQtMS4xODMtNC4xNjctMi45NTgtNS4yNHoiLz48cGF0aCBmaWxsPSJ1cmwoI2IpIiBkPSJNMTE2Ljg5NyAyOS43NiA2Ni44NDEuODI1QTguMTYxIDguMTYxIDAgMCAwIDY1LjMwMi4yM0w5LjIxIDk2Ljc5OGE2LjI1MSA2LjI1MSAwIDAgMCAxLjY1NyAxLjQzbDUwLjA1NyAyOC45MzRjMS40Mi44MzMgMy4wNzYgMS4wNzIgNC42MTUuNTk1bDUyLjY2LTk2LjkyNWEzLjcwMiAzLjcwMiAwIDAgMC0xLjMwMi0xLjA3MnoiLz48cGF0aCBmaWxsPSJ1cmwoI2MpIiBkPSJNMTE2Ljg5OCA5OC4yMjVjMS40Mi0uODMzIDIuNDg1LTIuMjYyIDIuOTU4LTMuODFMNjUuMDY2LjEwOGMtMS40Mi0uMjM4LTIuOTU5LS4xMTktNC4yNi43MTVMMTEuMTA0IDI5LjYzOWw1My42MDYgOTguMzU1Yy43MS0uMTIgMS41NC0uMzU4IDIuMjUtLjcxNXoiLz48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIzNC41MTMiIHgyPSIyNy4xNTciIHkxPSIxNS41MzUiIHkyPSIzMC40NDgiIGdyYWRpZW50VHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTEyOS4yNDIgLTczLjcxNSkgc2NhbGUoNi4xODUyMykiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBzdG9wLWNvbG9yPSIjM0Y4NzNGIi8+PHN0b3Agb2Zmc2V0PSIuMzMiIHN0b3AtY29sb3I9IiMzRjhCM0QiLz48c3RvcCBvZmZzZXQ9Ii42MzciIHN0b3AtY29sb3I9IiMzRTk2MzgiLz48c3RvcCBvZmZzZXQ9Ii45MzQiIHN0b3AtY29sb3I9IiMzREE5MkUiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMzREFFMkIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iYiIgeDE9IjMwLjAwOSIgeDI9IjUwLjUzMyIgeTE9IjIzLjM1OSIgeTI9IjguMjg4IiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKC0xMjkuMjQyIC03My43MTUpIHNjYWxlKDYuMTg1MjMpIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHN0b3Agb2Zmc2V0PSIuMTM4IiBzdG9wLWNvbG9yPSIjM0Y4NzNGIi8+PHN0b3Agb2Zmc2V0PSIuNDAyIiBzdG9wLWNvbG9yPSIjNTJBMDQ0Ii8+PHN0b3Agb2Zmc2V0PSIuNzEzIiBzdG9wLWNvbG9yPSIjNjRCNzQ5Ii8+PHN0b3Agb2Zmc2V0PSIuOTA4IiBzdG9wLWNvbG9yPSIjNkFCRjRCIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImMiIHgxPSIyMS45MTciIHgyPSI0MC41NTUiIHkxPSIyMi4yNjEiIHkyPSIyMi4yNjEiIGdyYWRpZW50VHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTEyOS4yNDIgLTczLjcxNSkgc2NhbGUoNi4xODUyMykiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBvZmZzZXQ9Ii4wOTIiIHN0b3AtY29sb3I9IiM2QUJGNEIiLz48c3RvcCBvZmZzZXQ9Ii4yODciIHN0b3AtY29sb3I9IiM2NEI3NDkiLz48c3RvcCBvZmZzZXQ9Ii41OTgiIHN0b3AtY29sb3I9IiM1MkEwNDQiLz48c3RvcCBvZmZzZXQ9Ii44NjIiIHN0b3AtY29sb3I9IiMzRjg3M0YiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48L3N2Zz4K",
  Vercel:
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4Ij48cGF0aCBkPSJNNjQuMDAyIDguNTc2IDEyOCAxMTkuNDI0SDBabTAgMCIvPjwvc3ZnPgo=",
};
const TL = [
  ["React Native", "RN", "Mobile", "I build apps for iOS and Android.", "Dozemate"],
  ["TypeScript", "TS", "Development", "Typed interfaces for apps and APIs.", "Mobile & web"],
  ["Next.js", "N", "Web", "Full-stack dashboards for local businesses.", "REYNAV"],
  ["Supabase", "S", "Data", "Database services for the growth platform.", "REYNAV"],
  ["Gemini", "✦", "AI", "Business scans become practical growth plans.", "Vertex AI"],
  ["React", "⚛", "Web", "Reusable components for interactive screens.", "Frontend"],
  ["Node.js", "JS", "Backend", "Powers the real-time tracking backend.", "SlimTrack"],
  ["MongoDB", "M", "Data", "Stores location and route history.", "SlimTrack"],
  ["BLE", "ᛒ", "IoT", "Pairing, reconnection and audio streaming.", "Stethopod"],
  ["MQTT", "MQ", "IoT", "Location updates from cellular devices.", "SlimTrack"],
  ["Expo", "Λ", "Mobile", "Cross-platform app development.", "React Native"],
  ["GitHub", "GH", "Open source", "Contributions to BLE Manager and Pebble.", "4 merged PRs"],
  ["Vercel", "▲", "Deployment", "Hosting the AI growth platform.", "REYNAV"],
  ["Linux", "$_", "Servers", "Deployment and server management.", "Linode"],
  ["WebSockets", "WS", "Backend", "Live communication between clients and servers.", "Real time"],
  ["Redux", "Rx", "Mobile", "Shared application state across screens.", "React Native"],
].map(([n, label, c, d, y], index) => ({
  n,
  c,
  d,
  y,
  i:
    icons[n] ||
    "data:image/svg+xml," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><rect width="50" height="50" rx="11" fill="${["#137799", "#2172bb", "#111", "#149963", "#516fea", "#0083ac", "#347649", "#00834b"][index % 8]}"/><text fill="white" x="25" y="34" text-anchor="middle" font-family="Arial" font-size="24" font-weight="bold">${label}</text></svg>`,
      ),
}));
const countries = {
  Canada: [206, 91],
  India: [710, 200],
};
const T = [
  ["REYNAV", "Web & AI platforms", [165, 325], 5],
  ["Plawat Smart Band", "Mobile applications", [325, 370], -6],
  ["SlimTrack", "Backend systems", [465, 315], -4],
  ["Dozemate", "Connected products", [605, 365], 6],
  ["Stethopod", "Medical audio", [745, 365], -5],
  ["SlimIOT", "Product websites", [885, 310], 4],
].map(([name, service, pin, angle]) => {
  const project = P.find((item) => item[1] === name);
  const country = name === "REYNAV" ? "Canada" : "India";
  return {
    name, service, country, pin, a: angle, xy: countries[country],
    c: project[0], description: project[6], image: "assets/img/" + project[10] + ".webp",
  };
});
(() => {
  const sec = $("#idea"),
    st = $(".stk", sec),
    svg = $("#dsvg"),
    N = 16;
  let h =
    '<defs><linearGradient id="nd" gradientUnits="userSpaceOnUse" x1="0" y1="-40" x2="0" y2="-82"><stop offset="0" stop-color="#F6F5F1" stop-opacity="0"/><stop offset="1" stop-color="#555"/></linearGradient></defs><g id="dring">';
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    h += `<line class="tk" x1="${Math.sin(a) * 78}" y1="${-Math.cos(a) * 78}" x2="${Math.sin(a) * 80.5}" y2="${-Math.cos(a) * 80.5}" stroke="#C9C9C9" stroke-width=".35"/>`;
  }
  for (let i = 0; i < N; i++) {
    const r = (i / N) * 360;
    h += `<g transform="rotate(${r})"><line class="nl" x1="0" y1="-38" x2="0" y2="-74" stroke="url(#nd)" stroke-width=".45"/><line class="ps" x1="0" y1="-85" x2="0" y2="-${i % 2 ? 95 : 91}" stroke="#111" stroke-width=".9"/><circle class="pd" cx="0" cy="-${i % 2 ? 97 : 93}" r="3.1" fill="#111"/></g>`;
  }
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) / N) * Math.PI * 2;
    h += `<circle class="sd" cx="${Math.sin(a) * 99}" cy="${-Math.cos(a) * 99}" r="1.1" fill="#C4C4C4"/>`;
  }
  svg.innerHTML = h + "</g>";
  const pd = $$(".pd", svg),
    ps = $$(".ps", svg),
    nl = $$(".nl", svg),
    sd = $$(".sd", svg),
    tk = $$(".tk", svg);
  /* scattered icons */
  const box = $("#icos");
  box.innerHTML = TL.map(
    (t, i) => `<div class="ico" data-i="${i}"><img src="${t.i}" alt="${t.n}"><span>${t.n}</span></div>`,
  ).join("");
  const ics = $$(".ico", box);
  const SR = [
      [0.18, -0.9, 62],
      [0.7, -0.68, 84],
      [0.3, -0.38, 70],
      [0.82, -0.12, 56],
      [0.16, 0.1, 58],
      [0.62, 0.36, 80],
      [0.28, 0.66, 68],
      [0.84, 0.86, 60],
    ],
    SL = [
      [0.76, -0.88, 68],
      [0.22, -0.64, 58],
      [0.6, -0.34, 84],
      [0.2, -0.04, 66],
      [0.8, 0.22, 58],
      [0.32, 0.48, 78],
      [0.74, 0.74, 66],
      [0.2, 0.92, 56],
    ];
  const RIGHT = [0, 1, 2, 3, 4, 5, 6, 7],
    LEFT = [15, 14, 13, 12, 11, 10, 9, 8];
  const SLOT = {};
  RIGHT.forEach((i, k) => (SLOT[i] = [1, SR[k]]));
  LEFT.forEach((i, k) => (SLOT[i] = [-1, SL[k]]));
  let HV = -1,
    P = 0;
  const tinfo = $("#tinfo");
  const show = (i) => {
    HV = i;
    sec.classList.toggle("hv", i >= 0);
    ics.forEach((e, j) => e.classList.toggle("on", j === i));
    if (i < 0) return;
    const t = TL[i];
    tinfo.querySelector("img").src = t.i;
    tinfo.querySelector("small").textContent = t.c;
    tinfo.querySelector("h3").textContent = t.n;
    tinfo.querySelector("p").textContent = t.d;
    tinfo.querySelector("em").textContent = t.y;
  };
  ics.forEach((e, i) => {
    e.onmouseenter = () => {
      if (P > 0.12 && P < 0.3) show(i);
    };
    e.onmouseleave = () => show(-1);
    e.onclick = () => {
      if (P > 0.12 && P < 0.3) show(HV === i ? -1 : i);
    };
  });
  const ct1 = $("#ct1");
  words(ct1);
  const xh = $("#xh");
  /* experience data */
  const XR = R,
    xst = st,
    xsvg = $("#xcs"),
    xbbs = $("#xbbs"),
    xnd = $("#xnd"),
    xcw = $("#xcw"),
    xar = $("#xar"),
    xcnt = $("#xcnt");
  const XL = ["Role", "Organization", "Dates", "About", "Highlights"];
  const xinfo = (r) => [r.role, r.co + " · " + r.loc, r.yr, r.ab, r.pj];
  const XLOGO = LOGO;
  xbbs.innerHTML = XL.map(
    (l) =>
      `<div class="xbb"><span class="tx"><small>${l}</small><span class="v"></span></span><i class="dt"></i></div>`,
  ).join("");
  const XB = $$(".xbb", xbbs);
  const xfill = (i, anim) => {
    const v = xinfo(XR[i]);
    XB.forEach((b, k) => {
      const put = () => {
        b.querySelector(".v").innerHTML = v[k];
        b.classList.remove("sw");
        xlay();
      };
      if (anim) {
        b.classList.add("sw");
        setTimeout(put, 220 + k * 40);
      } else put();
    });
  };
  xcw.innerHTML = XR.map(
    (r, i) =>
      `<div class="xlt"><span class="ty">${r.type}</span><div class="lgm">${XLOGO[i]}</div><span class="nm">${r.co}</span></div>`,
  ).join("");
  const XC = $$(".xlt", xcw);
  let XA = -1,
    xlock = -100,
    XG = {};
  const xlay = () => {
    const W = xst.clientWidth,
      H = xst.clientHeight,
      mob = W < 900;
    XG = { W, H, mob };
    const nx = W * 0.5,
      ny = mob ? H * 0.47 : H * 0.62;
    xnd.style.left = nx + "px";
    xnd.style.top = ny + "px";
    if (mob) {
      xnd.style.left = W * 0.27 + "px";
      xnd.style.top = H * 0.8 + "px";
    }
    const cwW = mob ? W * 0.4 : Math.min(260, W * 0.18);
    xcw.style.width = cwW + "px";
    const ch = cwW;
    xcw.style.height = ch + "px";
    const cx = mob ? W * 0.54 : W * 0.66,
      cy = mob ? H * 0.8 - ch / 2 : ny - ch / 2;
    xcw.style.left = cx + "px";
    xcw.style.top = cy + "px";
    xar.style.left = W * 0.5 - 22 + "px";
    xar.style.top = (mob ? H * 0.93 - 22 : H * 0.9 - 22) + "px";
    xcnt.style.left = (mob ? 20 : cx) + "px";
    xcnt.style.top = (mob ? H * 0.93 : cy - 30) + "px";
    Object.assign(XG, { nx, ny, cx, cy, ch, cwW });
    {
      const mw = Math.max(...XB.map((b) => b.offsetWidth || 200)),
        hs = XB.map((b) => b.offsetHeight || 40),
        gp = mob ? 6 : 14,
        tot = hs.reduce((x, y) => x + y, 0) + gp * (hs.length - 1);
      let y = mob ? H * 0.2 : ny - tot / 2;
      XB.forEach((b, i) => {
        const x = mob ? 16 : W * 0.33 - mw;
        b.style.left = x + "px";
        b.style.top = (mob ? y : y + hs[i] / 2) + "px";
        y += hs[i] + gp;
      });
    }
    if (mob) {
      XG.nx = W * 0.27;
      XG.ny = H * 0.8;
    }
  };
  const xplace = () =>
    XC.forEach((c, k) => {
      const d = k - XA;
      let t, op;
      if (XG.mob) {
        t = `translateY(${d * 30}px)`;
        op = d ? 0 : 1;
      } else {
        t = `translateY(${d * 40}px) scale(${d ? 0.9 : 1})`;
        op = d ? 0 : 1;
      }
      c.style.transform = t;
      c.style.opacity = op;
      c.style.zIndex = 10 - Math.abs(d);
    });
  const setJ = (i) => {
    if (i === XA) return;
    const first = XA < 0;
    XA = i;
    xfill(i, !first);
    xnd.classList.remove("pulse");
    void xnd.offsetWidth;
    xnd.classList.add("pulse");
    xcnt.textContent = `${String(i + 1).padStart(2, "0")} / ${String(XR.length).padStart(2, "0")} · ${XR[i].co}`;
    xplace();
  };
  const xcurves = () => {
    if (!XG.W) return;
    const { W, H, nx, ny, cx, cy, ch, mob } = XG;
    xsvg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const sr = xst.getBoundingClientRect();
    const nr = mob ? 48 : 75;
    let s = "";
    XB.forEach((b, i) => {
      const r = b.getBoundingClientRect();
      const x = mob ? r.left - sr.left + 18 + i * 14 : r.right - sr.left,
        y = mob ? r.bottom - sr.top : r.top - sr.top + r.height / 2;
      s += mob
        ? i === XB.length - 1
          ? `<path class="on" d="M${W / 2} ${y + 6} C ${W / 2} ${y + 60}, ${nx} ${ny - 120}, ${nx} ${ny - nr}"/><circle cx="${W / 2}" cy="${y + 6}" r="3"/>`
          : ""
        : (() => {
            const ex = nx - nr,
              x1 = x + 22,
              m = (x1 + ex) / 2;
            return `<path class="on" d="M${x} ${y} H ${x1} C ${m} ${y}, ${m} ${ny}, ${ex} ${ny}"/><circle class="st" cx="${x}" cy="${y}" r="2.5"/>`;
          })();
    });
    s += mob
      ? `<path class="out" d="M${nx + nr} ${ny} L ${XG.cx} ${ny}"/>`
      : `<path class="out" d="M${nx + nr} ${ny} C ${nx + 140} ${ny}, ${cx - 80} ${cy + ch / 2}, ${cx} ${cy + ch / 2}"/><circle cx="${cx}" cy="${cy + ch / 2}" r="3"/>`;
    xsvg.innerHTML = s;
  };
  xar.onclick = () => {
    xlock = scrollY;
    setJ((XA + 1) % XR.length);
  };
  addEventListener("resize", () => {
    xlay();
    xplace();
  });
  document.fonts.ready.then(() => {
    xlay();
    setJ(0);
    xplace();
  });
  S.idea = () => {
    if (isMob() || sec.getBoundingClientRect().bottom < 0 || sec.getBoundingClientRect().top > innerHeight)
      return;
    const r = prog(sec);
    const p = r < 0.55 ? 0.47 + (r / 0.55) * (0.995 - 0.47) : 0.07 + ((r - 0.55) / 0.45) * 0.22;
    {
      const k = document.getElementById("skh");
      if (k) k.style.opacity = r >= 0.55 ? 1 : 0;
    }
    P = p;
    const mob = isMob();
    const W = st.clientWidth,
      H = st.clientHeight;
    if (HV >= 0 && (p <= 0.12 || p >= 0.3)) show(-1);

    setW(ct1, seg(p, 0, 0.04));
    const nf = seg(p, 0.03, 0.15) * N;
    pd.forEach((e, i) => {
      const k = cl(nf - i);
      e.style.opacity = k;
      e.setAttribute("r", 3.1 * (0.5 + 0.5 * k));
    });
    ps.forEach((e, i) => (e.style.opacity = cl(nf - i - 0.3)));
    sd.forEach((e, i) => (e.style.opacity = cl(nf - i - 0.5)));
    const nd = seg(p, 0.15, 0.21);
    nl.forEach((e, i) => (e.style.opacity = cl(nd * 1.4 - i * 0.02)));
    tk.forEach((e, i) => (e.style.opacity = cl(nd * 96 * 1.2 - i)));
    const RR = seg(p, 0.13, 0.32) * 30;
    $("#dring").setAttribute("transform", `rotate(${RR})`);
    const c = ease(seg(p, 0.3, 0.37));
    const dial = $("#dial"),
      dw = dial.clientWidth,
      ppu = dw / 220;
    const cy0 = H * 0.52;
    dial.style.transform = `translate(-50%,-50%) scale(${lerp(1, (140 / dw) * 0.9, c)})`;
    dial.style.opacity = 1 - seg(p, 0.35, 0.38);
    $("#ctr").style.opacity = 1 - seg(p, 0.3, 0.33);
    const no = seg(p, 0.35, 0.39) * (1 - seg(p, 0.42, 0.46));
    const node = $("#node");
    node.style.top = lerp(cy0, mob ? H * 0.47 : H * 0.62, ease(seg(p, 0.38, 0.44))) + "px";
    node.style.opacity = no;
    node.style.transform = `translate(-50%,-50%) scale(${0.6 + 0.4 * eo(seg(p, 0.35, 0.4))})`;
    const hq = eo(seg(p, 0.36, 0.41));
    xh.style.opacity = hq;
    xh.style.transform = `translateX(-50%) translateY(${(1 - hq) * 24}px)`;
    /* icons */
    const fo = 1 - seg(p, 0.29, 0.33);
    ics.forEach((e, i) => {
      const k = cl((nf - i - 0.4) * 1.5);
      let x, y, sz;
      if (mob) {
        const a = (((i / N) * 360 + RR) * Math.PI) / 180,
          rr = (i % 2 ? 97 : 93) * ppu;
        x = W / 2 + Math.sin(a) * rr;
        y = cy0 - Math.cos(a) * rr;
        sz = 26;
      } else {
        const [sg, sl] = SLOT[i];
        const R0 = 106 * ppu + 30,
          AW = Math.max(60, W / 2 - R0 - 70);
        x = W / 2 + sg * (R0 + sl[0] * AW);
        y = cy0 + sl[1] * Math.min(H * 0.36, dw * 0.5);
        sz = sl[2];
      }
      e.style.transform = `translate(-50%,-50%) translate(${x}px,${y + (1 - eo(k)) * 18}px)`;
      e.style.opacity = k * fo;
      e.style.pointerEvents = k * fo > 0.5 ? "auto" : "none";
      const im = e.firstElementChild;
      im.style.width = im.style.height = sz + "px";
      e.lastElementChild.style.display = mob ? "none" : "";
    });
    /* experience */
    const xq = eo(seg(p, 0.43, 0.47));
    const xp = $("#xp");
    xp.style.opacity = xq;
    xp.style.pointerEvents = xq > 0.5 ? "auto" : "none";
    if (Math.abs(scrollY - xlock) > 5)
      setJ(Math.min(XR.length - 1, Math.floor(seg(p, 0.43, 0.94) * XR.length)));
    if (xq > 0) xcurves();
    $("#xbar").style.width = seg(p, 0.45, 0.98) * 100 + "%";
    {
      const fo = r < 0.55 ? 1 - ease(seg(r, 0.49, 0.55)) : 0,
        fi = r >= 0.55 ? ease(seg(r, 0.55, 0.59)) : 1;
      xp.style.opacity = +xp.style.opacity * fo;
      xp.style.transform = `translateY(${-(1 - fo) * 60}px)`;
      xh.style.opacity = +xh.style.opacity * fo;
      xh.style.translate = `0 ${-(1 - fo) * 40}px`;
      if (r >= 0.55) {
        ["#dial", "#ctr", "#skh"].forEach((q) => {
          const e = $(q);
          if (!e) return;
          e.style.opacity = (e.style.opacity === "" ? 1 : +e.style.opacity) * fi;
        });
        const ic = $("#icos");
        ic.style.opacity = fi;
        ic.style.transform = `scale(${0.92 + 0.08 * fi})`;
        $("#dial").style.filter = `blur(${(1 - fi) * 8}px)`;
      } else {
        $("#dial").style.filter = "";
        $("#icos").style.transform = "";
        $("#icos").style.opacity = "";
      }
    }
  };
})();
/* Selected work */
const WV = (d, ad, mob) => {
  const c = cl;
  return {
    t: `translateY(${d * 100}%) rotate(${d * 2}deg) scale(${1 - Math.min(ad, 1.5) * 0.22})`,
    o: c(1 - ad * (mob ? 1.2 : 0.7)),
  };
};
(() => {
  const sec = $("#work"),
    st = $(".stk", sec);
  const wh = $("#wh");
  words(wh);
  const ICK =
      '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5l4 4 8-9"/></svg>',
    IAR =
      '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h14M12 5l5 5-5 5"/></svg>',
    IBM =
      '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M5 3h10v14l-5-3.5L5 17z"/></svg>';
  const pk = $("#pk");
  pk.innerHTML = P.map(
    (w, i) => `<button class="pi" data-i="${i}"><span class="ic"></span><span>${w[1]}</span></button>`,
  ).join("");
  const pis = $$(".pi", pk);
  $("#wc").innerHTML = P.map(
    (w, i) =>
      `<article class="wk"><span class="tab"><em>${String(i + 1).padStart(2, "0")}</em>${w[2]} · ${w[3]}</span><div class="cv"><div class="res"><b>${w[7]}</b><small>${w[8]}</small></div><img class="cph" src="${PHO[i]}" alt="${w[1]} shown in use"></div><div class="bd"><div><div class="mt"><span>${w[2]}</span><span>${w[3]}</span><span>${w[4]}</span><span>${w[5]}</span></div><h4>${w[1]}</h4><p>${w[6]}</p></div><a class="go" href="${w[9]}">${w[9].startsWith("http") ? "Visit website" : "Read the case study"} ${ARW}</a></div></article>`,
  ).join("");
  const wks = $$(".wk");

  const A0 = 0.44,
    A1 = 0.95;
  pis.forEach(
    (button, i) =>
      (button.onclick = () => {
        if (button.classList.contains("act")) {
          location.href = P[i][9];
          return;
        }
        scrollTo({
          top:
            sec.offsetTop +
            ((((sec.offsetHeight - innerHeight) * i) / (P.length - 1)) * (0.95 - 0.44)) / 0.56,
          behavior: RM ? "instant" : "smooth",
        });
      }),
  );
  S.work = (t) => {
    if (isMob()) return;
    const p = 0.44 + prog(sec) * 0.56,
      mob = isMob();
    const W = st.clientWidth,
      H = st.clientHeight;
    const r0 = sec.getBoundingClientRect();
    if (r0.bottom < 0 || r0.top > innerHeight) return;
    const o = seg(p, 0.37, 0.42);
    const ww = $("#ww");
    ww.style.opacity = o;
    ww.style.pointerEvents = o > 0.5 ? "auto" : "none";
    setW(wh, seg(p, 0.37, 0.44));
    const act = seg(p, A0, A1) * (P.length - 1),
      ai = Math.round(act);
    $("#wn").textContent = String(ai + 1).padStart(2, "0") + " / " + String(P.length).padStart(2, "0");
    const isc = Math.min(1, W / 1400);
    pk.style.left = 56 + "px";
    pis.forEach((e, i) => {
      const d = i - act,
        ad = Math.abs(d);
      e.style.transform = `translate(${ad * ad * 7 * isc + ad * 26 * isc}px,${d * 62 * isc - 24}px) scale(${isc * (1 - ad * 0.03)})`;
      e.style.opacity = cl(1 - ad * 0.22);
      e.style.filter = ad > 1.6 ? `blur(${(ad - 1.6) * 2.2}px)` : "none";
      const s2 = i === ai ? "a" : i < ai ? "c" : "b";
      if (e.dataset.s !== s2) {
        e.dataset.s = s2;
        e.classList.toggle("act", s2 === "a");
        e.firstElementChild.innerHTML = s2 === "a" ? IAR : s2 === "c" ? ICK : IBM;
        const em = e.querySelector("em");
        if (s2 === "a" && !em) e.insertAdjacentHTML("beforeend", "<em>Open ↗</em>");
        if (s2 !== "a" && em) em.remove();
      }
    });
    wks.forEach((e, i) => {
      const d = i - act,
        ad = Math.abs(d);
      const r = WV(d, ad, mob);
      e.style.transform = r.t;
      e.style.opacity = r.o;
      e.style.clipPath = r.c || "";
      e.style.zIndex = r.z != null ? r.z : d < 0 ? 20 - Math.round(ad * 4) : 30 - Math.round(d * 4);
      e.inert = i !== ai;
      e.style.pointerEvents = ad < 0.5 ? "auto" : "none";
    });
  };
})();
/* ---------------- CONTACT (particles → Portfolio) ---------------- */
(() => {
  const sec = $("#contact"),
    ch = $("#ch");
  words(ch);
  S.contact = (t) => {
    if (isMob()) return;
    const r = sec.getBoundingClientRect();
    const p = RM ? 1 : cl(1 - r.top / innerHeight);
    if (r.bottom < 0 || r.top > innerHeight) return;
    setW(ch, seg(p, 0, 0.35));
    $("#cbt").style.opacity = seg(p, 0.3, 0.5);
    $("#cp").style.opacity = seg(p, 0.4, 0.6);
    {
      const c = $("#cav");
      const q = seg(p, 0, 0.25);
      c.style.opacity = q;
      c.style.transform = `translateX(-50%) scale(${0.7 + 0.3 * q})`;
      $("#cso").style.opacity = seg(p, 0.5, 0.7);
    }
  };
})();

/* ---------------- FOOTER (stretching letters) ---------------- */
(() => {
  const f = $("#fbig"),
    L = "MAYANK SINGH".split("");
  f.innerHTML = L.map((c) => (c === " " ? '<span style="width:3vw"></span>' : `<span>${c}</span>`)).join("");
  const sp = $$("span", f).filter((s) => s.textContent);
  const amp = [1.6, 0.5, 2.2, 0.9, 1.4, 1.9, 0.7, 1.2];
  S.foot = () => {
    const r = f.getBoundingClientRect();
    const q = cl(1 - (r.bottom - innerHeight + 40) / (innerHeight * 0.75));
    sp.forEach((s, i) => {
      const k = lerp(0.18, 1, eo(q)) + amp[i % amp.length] * Math.sin(q * Math.PI) * 0.55;
      s.style.transform = `scaleY(${k.toFixed(3)})`;
    });
  };
  const clk = $("#clk");
  const tick = () =>
    (clk.textContent = new Date().toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
    }));
  tick();
  setInterval(tick, 30000);
})();

/* ---------------- loop ---------------- */
(() => {
  const sec = document.getElementById("people");
  if(!sec||!document.getElementById('pmap'))return; /* prettier-ignore */
  const MAP = [
    [134.3, 11.0],
    [151.4, 11.0],
    [160.0, 11.0],
    [168.6, 11.0],
    [185.7, 11.0],
    [202.9, 11.0],
    [237.1, 11.0],
    [245.7, 11.0],
    [254.3, 11.0],
    [262.9, 11.0],
    [271.4, 11.0],
    [331.4, 11.0],
    [340.0, 11.0],
    [348.6, 11.0],
    [357.1, 11.0],
    [365.7, 11.0],
    [374.3, 11.0],
    [382.9, 11.0],
    [391.4, 11.0],
    [400.0, 11.0],
    [408.6, 11.0],
    [417.1, 11.0],
    [640.0, 11.0],
    [682.9, 11.0],
    [691.4, 11.0],
    [700.0, 11.0],
    [725.7, 11.0],
    [734.3, 11.0],
    [742.9, 11.0],
    [751.4, 11.0],
    [760.0, 11.0],
    [768.6, 11.0],
    [777.1, 11.0],
    [785.7, 11.0],
    [794.3, 11.0],
    [802.9, 11.0],
    [811.4, 11.0],
    [820.0, 11.0],
    [828.6, 11.0],
    [837.1, 11.0],
    [845.7, 11.0],
    [854.3, 11.0],
    [888.6, 11.0],
    [897.1, 11.0],
    [905.7, 11.0],
    [22.9, 22.0],
    [31.4, 22.0],
    [40.0, 22.0],
    [48.6, 22.0],
    [57.1, 22.0],
    [65.7, 22.0],
    [74.3, 22.0],
    [82.9, 22.0],
    [91.4, 22.0],
    [100.0, 22.0],
    [108.6, 22.0],
    [117.1, 22.0],
    [125.7, 22.0],
    [134.3, 22.0],
    [142.9, 22.0],
    [168.6, 22.0],
    [177.1, 22.0],
    [185.7, 22.0],
    [194.3, 22.0],
    [202.9, 22.0],
    [211.4, 22.0],
    [220.0, 22.0],
    [245.7, 22.0],
    [271.4, 22.0],
    [280.0, 22.0],
    [288.6, 22.0],
    [340.0, 22.0],
    [348.6, 22.0],
    [357.1, 22.0],
    [365.7, 22.0],
    [374.3, 22.0],
    [382.9, 22.0],
    [391.4, 22.0],
    [400.0, 22.0],
    [408.6, 22.0],
    [537.1, 22.0],
    [545.7, 22.0],
    [554.3, 22.0],
    [562.9, 22.0],
    [571.4, 22.0],
    [580.0, 22.0],
    [588.6, 22.0],
    [665.7, 22.0],
    [674.3, 22.0],
    [682.9, 22.0],
    [691.4, 22.0],
    [708.6, 22.0],
    [717.1, 22.0],
    [725.7, 22.0],
    [734.3, 22.0],
    [742.9, 22.0],
    [751.4, 22.0],
    [760.0, 22.0],
    [768.6, 22.0],
    [777.1, 22.0],
    [785.7, 22.0],
    [794.3, 22.0],
    [802.9, 22.0],
    [811.4, 22.0],
    [820.0, 22.0],
    [828.6, 22.0],
    [837.1, 22.0],
    [845.7, 22.0],
    [854.3, 22.0],
    [862.9, 22.0],
    [871.4, 22.0],
    [880.0, 22.0],
    [888.6, 22.0],
    [897.1, 22.0],
    [905.7, 22.0],
    [914.3, 22.0],
    [922.9, 22.0],
    [931.4, 22.0],
    [940.0, 22.0],
    [948.6, 22.0],
    [957.1, 22.0],
    [965.7, 22.0],
    [974.3, 22.0],
    [982.9, 22.0],
    [991.4, 22.0],
    [14.3, 33.0],
    [22.9, 33.0],
    [31.4, 33.0],
    [40.0, 33.0],
    [48.6, 33.0],
    [57.1, 33.0],
    [65.7, 33.0],
    [74.3, 33.0],
    [82.9, 33.0],
    [91.4, 33.0],
    [100.0, 33.0],
    [108.6, 33.0],
    [117.1, 33.0],
    [125.7, 33.0],
    [134.3, 33.0],
    [142.9, 33.0],
    [151.4, 33.0],
    [160.0, 33.0],
    [168.6, 33.0],
    [177.1, 33.0],
    [185.7, 33.0],
    [194.3, 33.0],
    [202.9, 33.0],
    [211.4, 33.0],
    [220.0, 33.0],
    [228.6, 33.0],
    [237.1, 33.0],
    [245.7, 33.0],
    [280.0, 33.0],
    [288.6, 33.0],
    [305.7, 33.0],
    [340.0, 33.0],
    [348.6, 33.0],
    [357.1, 33.0],
    [365.7, 33.0],
    [374.3, 33.0],
    [382.9, 33.0],
    [434.3, 33.0],
    [442.9, 33.0],
    [528.6, 33.0],
    [537.1, 33.0],
    [545.7, 33.0],
    [554.3, 33.0],
    [562.9, 33.0],
    [571.4, 33.0],
    [580.0, 33.0],
    [605.7, 33.0],
    [614.3, 33.0],
    [622.9, 33.0],
    [631.4, 33.0],
    [640.0, 33.0],
    [648.6, 33.0],
    [657.1, 33.0],
    [665.7, 33.0],
    [674.3, 33.0],
    [682.9, 33.0],
    [691.4, 33.0],
    [700.0, 33.0],
    [708.6, 33.0],
    [717.1, 33.0],
    [725.7, 33.0],
    [734.3, 33.0],
    [742.9, 33.0],
    [751.4, 33.0],
    [760.0, 33.0],
    [768.6, 33.0],
    [777.1, 33.0],
    [785.7, 33.0],
    [794.3, 33.0],
    [802.9, 33.0],
    [811.4, 33.0],
    [820.0, 33.0],
    [828.6, 33.0],
    [837.1, 33.0],
    [845.7, 33.0],
    [854.3, 33.0],
    [862.9, 33.0],
    [871.4, 33.0],
    [880.0, 33.0],
    [888.6, 33.0],
    [897.1, 33.0],
    [905.7, 33.0],
    [914.3, 33.0],
    [922.9, 33.0],
    [931.4, 33.0],
    [940.0, 33.0],
    [948.6, 33.0],
    [957.1, 33.0],
    [965.7, 33.0],
    [974.3, 33.0],
    [982.9, 33.0],
    [991.4, 33.0],
    [1000.0, 33.0],
    [22.9, 44.0],
    [31.4, 44.0],
    [40.0, 44.0],
    [48.6, 44.0],
    [57.1, 44.0],
    [65.7, 44.0],
    [74.3, 44.0],
    [82.9, 44.0],
    [91.4, 44.0],
    [100.0, 44.0],
    [108.6, 44.0],
    [117.1, 44.0],
    [125.7, 44.0],
    [134.3, 44.0],
    [142.9, 44.0],
    [151.4, 44.0],
    [160.0, 44.0],
    [168.6, 44.0],
    [177.1, 44.0],
    [185.7, 44.0],
    [194.3, 44.0],
    [202.9, 44.0],
    [211.4, 44.0],
    [220.0, 44.0],
    [288.6, 44.0],
    [297.1, 44.0],
    [348.6, 44.0],
    [357.1, 44.0],
    [365.7, 44.0],
    [511.4, 44.0],
    [520.0, 44.0],
    [528.6, 44.0],
    [537.1, 44.0],
    [554.3, 44.0],
    [562.9, 44.0],
    [571.4, 44.0],
    [580.0, 44.0],
    [588.6, 44.0],
    [597.1, 44.0],
    [605.7, 44.0],
    [614.3, 44.0],
    [622.9, 44.0],
    [631.4, 44.0],
    [640.0, 44.0],
    [648.6, 44.0],
    [657.1, 44.0],
    [665.7, 44.0],
    [674.3, 44.0],
    [682.9, 44.0],
    [691.4, 44.0],
    [700.0, 44.0],
    [708.6, 44.0],
    [717.1, 44.0],
    [725.7, 44.0],
    [734.3, 44.0],
    [742.9, 44.0],
    [751.4, 44.0],
    [760.0, 44.0],
    [768.6, 44.0],
    [777.1, 44.0],
    [785.7, 44.0],
    [794.3, 44.0],
    [802.9, 44.0],
    [811.4, 44.0],
    [820.0, 44.0],
    [828.6, 44.0],
    [837.1, 44.0],
    [845.7, 44.0],
    [854.3, 44.0],
    [862.9, 44.0],
    [871.4, 44.0],
    [880.0, 44.0],
    [888.6, 44.0],
    [897.1, 44.0],
    [905.7, 44.0],
    [914.3, 44.0],
    [922.9, 44.0],
    [931.4, 44.0],
    [940.0, 44.0],
    [948.6, 44.0],
    [957.1, 44.0],
    [965.7, 44.0],
    [974.3, 44.0],
    [982.9, 44.0],
    [991.4, 44.0],
    [22.9, 55.0],
    [31.4, 55.0],
    [40.0, 55.0],
    [48.6, 55.0],
    [57.1, 55.0],
    [82.9, 55.0],
    [91.4, 55.0],
    [100.0, 55.0],
    [108.6, 55.0],
    [117.1, 55.0],
    [125.7, 55.0],
    [134.3, 55.0],
    [142.9, 55.0],
    [151.4, 55.0],
    [160.0, 55.0],
    [168.6, 55.0],
    [177.1, 55.0],
    [185.7, 55.0],
    [194.3, 55.0],
    [202.9, 55.0],
    [211.4, 55.0],
    [271.4, 55.0],
    [280.0, 55.0],
    [502.9, 55.0],
    [511.4, 55.0],
    [520.0, 55.0],
    [528.6, 55.0],
    [537.1, 55.0],
    [580.0, 55.0],
    [588.6, 55.0],
    [597.1, 55.0],
    [605.7, 55.0],
    [614.3, 55.0],
    [622.9, 55.0],
    [631.4, 55.0],
    [640.0, 55.0],
    [648.6, 55.0],
    [657.1, 55.0],
    [665.7, 55.0],
    [674.3, 55.0],
    [682.9, 55.0],
    [691.4, 55.0],
    [700.0, 55.0],
    [708.6, 55.0],
    [717.1, 55.0],
    [725.7, 55.0],
    [734.3, 55.0],
    [742.9, 55.0],
    [751.4, 55.0],
    [760.0, 55.0],
    [768.6, 55.0],
    [777.1, 55.0],
    [785.7, 55.0],
    [794.3, 55.0],
    [802.9, 55.0],
    [811.4, 55.0],
    [820.0, 55.0],
    [828.6, 55.0],
    [837.1, 55.0],
    [845.7, 55.0],
    [854.3, 55.0],
    [862.9, 55.0],
    [871.4, 55.0],
    [880.0, 55.0],
    [888.6, 55.0],
    [897.1, 55.0],
    [905.7, 55.0],
    [914.3, 55.0],
    [922.9, 55.0],
    [948.6, 55.0],
    [957.1, 55.0],
    [100.0, 66.0],
    [108.6, 66.0],
    [117.1, 66.0],
    [125.7, 66.0],
    [134.3, 66.0],
    [142.9, 66.0],
    [151.4, 66.0],
    [160.0, 66.0],
    [168.6, 66.0],
    [177.1, 66.0],
    [185.7, 66.0],
    [194.3, 66.0],
    [202.9, 66.0],
    [211.4, 66.0],
    [220.0, 66.0],
    [228.6, 66.0],
    [271.4, 66.0],
    [280.0, 66.0],
    [288.6, 66.0],
    [297.1, 66.0],
    [305.7, 66.0],
    [477.1, 66.0],
    [511.4, 66.0],
    [528.6, 66.0],
    [554.3, 66.0],
    [562.9, 66.0],
    [571.4, 66.0],
    [580.0, 66.0],
    [588.6, 66.0],
    [597.1, 66.0],
    [605.7, 66.0],
    [614.3, 66.0],
    [622.9, 66.0],
    [631.4, 66.0],
    [640.0, 66.0],
    [648.6, 66.0],
    [657.1, 66.0],
    [665.7, 66.0],
    [674.3, 66.0],
    [682.9, 66.0],
    [691.4, 66.0],
    [700.0, 66.0],
    [708.6, 66.0],
    [717.1, 66.0],
    [725.7, 66.0],
    [734.3, 66.0],
    [742.9, 66.0],
    [751.4, 66.0],
    [760.0, 66.0],
    [768.6, 66.0],
    [777.1, 66.0],
    [785.7, 66.0],
    [794.3, 66.0],
    [802.9, 66.0],
    [811.4, 66.0],
    [820.0, 66.0],
    [828.6, 66.0],
    [837.1, 66.0],
    [845.7, 66.0],
    [854.3, 66.0],
    [862.9, 66.0],
    [871.4, 66.0],
    [880.0, 66.0],
    [940.0, 66.0],
    [948.6, 66.0],
    [108.6, 76.9],
    [117.1, 76.9],
    [125.7, 76.9],
    [134.3, 76.9],
    [142.9, 76.9],
    [151.4, 76.9],
    [160.0, 76.9],
    [168.6, 76.9],
    [177.1, 76.9],
    [185.7, 76.9],
    [194.3, 76.9],
    [202.9, 76.9],
    [211.4, 76.9],
    [220.0, 76.9],
    [228.6, 76.9],
    [237.1, 76.9],
    [245.7, 76.9],
    [262.9, 76.9],
    [271.4, 76.9],
    [280.0, 76.9],
    [288.6, 76.9],
    [297.1, 76.9],
    [305.7, 76.9],
    [314.3, 76.9],
    [460.0, 76.9],
    [511.4, 76.9],
    [520.0, 76.9],
    [528.6, 76.9],
    [537.1, 76.9],
    [545.7, 76.9],
    [554.3, 76.9],
    [562.9, 76.9],
    [571.4, 76.9],
    [580.0, 76.9],
    [588.6, 76.9],
    [597.1, 76.9],
    [605.7, 76.9],
    [614.3, 76.9],
    [622.9, 76.9],
    [631.4, 76.9],
    [640.0, 76.9],
    [648.6, 76.9],
    [657.1, 76.9],
    [665.7, 76.9],
    [674.3, 76.9],
    [682.9, 76.9],
    [691.4, 76.9],
    [700.0, 76.9],
    [708.6, 76.9],
    [717.1, 76.9],
    [725.7, 76.9],
    [734.3, 76.9],
    [742.9, 76.9],
    [751.4, 76.9],
    [760.0, 76.9],
    [768.6, 76.9],
    [777.1, 76.9],
    [785.7, 76.9],
    [794.3, 76.9],
    [802.9, 76.9],
    [811.4, 76.9],
    [820.0, 76.9],
    [828.6, 76.9],
    [837.1, 76.9],
    [845.7, 76.9],
    [854.3, 76.9],
    [862.9, 76.9],
    [871.4, 76.9],
    [931.4, 76.9],
    [940.0, 76.9],
    [125.7, 87.9],
    [134.3, 87.9],
    [142.9, 87.9],
    [151.4, 87.9],
    [160.0, 87.9],
    [168.6, 87.9],
    [177.1, 87.9],
    [185.7, 87.9],
    [194.3, 87.9],
    [202.9, 87.9],
    [211.4, 87.9],
    [220.0, 87.9],
    [228.6, 87.9],
    [237.1, 87.9],
    [245.7, 87.9],
    [254.3, 87.9],
    [262.9, 87.9],
    [271.4, 87.9],
    [280.0, 87.9],
    [288.6, 87.9],
    [297.1, 87.9],
    [305.7, 87.9],
    [314.3, 87.9],
    [477.1, 87.9],
    [485.7, 87.9],
    [494.3, 87.9],
    [502.9, 87.9],
    [511.4, 87.9],
    [520.0, 87.9],
    [528.6, 87.9],
    [537.1, 87.9],
    [545.7, 87.9],
    [554.3, 87.9],
    [562.9, 87.9],
    [571.4, 87.9],
    [580.0, 87.9],
    [588.6, 87.9],
    [597.1, 87.9],
    [605.7, 87.9],
    [614.3, 87.9],
    [622.9, 87.9],
    [631.4, 87.9],
    [640.0, 87.9],
    [648.6, 87.9],
    [657.1, 87.9],
    [665.7, 87.9],
    [674.3, 87.9],
    [682.9, 87.9],
    [691.4, 87.9],
    [700.0, 87.9],
    [708.6, 87.9],
    [717.1, 87.9],
    [725.7, 87.9],
    [734.3, 87.9],
    [742.9, 87.9],
    [751.4, 87.9],
    [760.0, 87.9],
    [768.6, 87.9],
    [777.1, 87.9],
    [785.7, 87.9],
    [794.3, 87.9],
    [802.9, 87.9],
    [811.4, 87.9],
    [820.0, 87.9],
    [828.6, 87.9],
    [837.1, 87.9],
    [845.7, 87.9],
    [854.3, 87.9],
    [862.9, 87.9],
    [871.4, 87.9],
    [880.0, 87.9],
    [134.3, 98.9],
    [142.9, 98.9],
    [151.4, 98.9],
    [160.0, 98.9],
    [168.6, 98.9],
    [177.1, 98.9],
    [185.7, 98.9],
    [194.3, 98.9],
    [202.9, 98.9],
    [211.4, 98.9],
    [220.0, 98.9],
    [228.6, 98.9],
    [237.1, 98.9],
    [245.7, 98.9],
    [254.3, 98.9],
    [262.9, 98.9],
    [271.4, 98.9],
    [280.0, 98.9],
    [288.6, 98.9],
    [322.9, 98.9],
    [331.4, 98.9],
    [477.1, 98.9],
    [485.7, 98.9],
    [494.3, 98.9],
    [502.9, 98.9],
    [511.4, 98.9],
    [520.0, 98.9],
    [528.6, 98.9],
    [537.1, 98.9],
    [545.7, 98.9],
    [554.3, 98.9],
    [562.9, 98.9],
    [571.4, 98.9],
    [580.0, 98.9],
    [588.6, 98.9],
    [597.1, 98.9],
    [605.7, 98.9],
    [614.3, 98.9],
    [622.9, 98.9],
    [631.4, 98.9],
    [640.0, 98.9],
    [648.6, 98.9],
    [657.1, 98.9],
    [665.7, 98.9],
    [674.3, 98.9],
    [682.9, 98.9],
    [691.4, 98.9],
    [700.0, 98.9],
    [708.6, 98.9],
    [717.1, 98.9],
    [725.7, 98.9],
    [734.3, 98.9],
    [742.9, 98.9],
    [751.4, 98.9],
    [760.0, 98.9],
    [768.6, 98.9],
    [777.1, 98.9],
    [785.7, 98.9],
    [794.3, 98.9],
    [802.9, 98.9],
    [811.4, 98.9],
    [820.0, 98.9],
    [828.6, 98.9],
    [837.1, 98.9],
    [845.7, 98.9],
    [854.3, 98.9],
    [862.9, 98.9],
    [871.4, 98.9],
    [880.0, 98.9],
    [134.3, 109.9],
    [142.9, 109.9],
    [151.4, 109.9],
    [160.0, 109.9],
    [168.6, 109.9],
    [177.1, 109.9],
    [185.7, 109.9],
    [194.3, 109.9],
    [202.9, 109.9],
    [211.4, 109.9],
    [220.0, 109.9],
    [228.6, 109.9],
    [237.1, 109.9],
    [245.7, 109.9],
    [254.3, 109.9],
    [262.9, 109.9],
    [271.4, 109.9],
    [280.0, 109.9],
    [288.6, 109.9],
    [305.7, 109.9],
    [485.7, 109.9],
    [494.3, 109.9],
    [502.9, 109.9],
    [511.4, 109.9],
    [520.0, 109.9],
    [528.6, 109.9],
    [537.1, 109.9],
    [545.7, 109.9],
    [554.3, 109.9],
    [562.9, 109.9],
    [597.1, 109.9],
    [605.7, 109.9],
    [614.3, 109.9],
    [622.9, 109.9],
    [631.4, 109.9],
    [640.0, 109.9],
    [648.6, 109.9],
    [657.1, 109.9],
    [665.7, 109.9],
    [674.3, 109.9],
    [682.9, 109.9],
    [691.4, 109.9],
    [700.0, 109.9],
    [708.6, 109.9],
    [717.1, 109.9],
    [725.7, 109.9],
    [734.3, 109.9],
    [742.9, 109.9],
    [751.4, 109.9],
    [760.0, 109.9],
    [768.6, 109.9],
    [777.1, 109.9],
    [785.7, 109.9],
    [794.3, 109.9],
    [802.9, 109.9],
    [811.4, 109.9],
    [820.0, 109.9],
    [828.6, 109.9],
    [837.1, 109.9],
    [845.7, 109.9],
    [854.3, 109.9],
    [862.9, 109.9],
    [871.4, 109.9],
    [134.3, 120.9],
    [142.9, 120.9],
    [151.4, 120.9],
    [160.0, 120.9],
    [168.6, 120.9],
    [177.1, 120.9],
    [185.7, 120.9],
    [194.3, 120.9],
    [202.9, 120.9],
    [211.4, 120.9],
    [220.0, 120.9],
    [228.6, 120.9],
    [237.1, 120.9],
    [245.7, 120.9],
    [254.3, 120.9],
    [262.9, 120.9],
    [271.4, 120.9],
    [280.0, 120.9],
    [468.6, 120.9],
    [477.1, 120.9],
    [485.7, 120.9],
    [494.3, 120.9],
    [511.4, 120.9],
    [520.0, 120.9],
    [545.7, 120.9],
    [554.3, 120.9],
    [562.9, 120.9],
    [605.7, 120.9],
    [614.3, 120.9],
    [622.9, 120.9],
    [631.4, 120.9],
    [640.0, 120.9],
    [648.6, 120.9],
    [657.1, 120.9],
    [665.7, 120.9],
    [674.3, 120.9],
    [682.9, 120.9],
    [691.4, 120.9],
    [700.0, 120.9],
    [708.6, 120.9],
    [717.1, 120.9],
    [725.7, 120.9],
    [734.3, 120.9],
    [742.9, 120.9],
    [751.4, 120.9],
    [760.0, 120.9],
    [768.6, 120.9],
    [777.1, 120.9],
    [785.7, 120.9],
    [794.3, 120.9],
    [802.9, 120.9],
    [811.4, 120.9],
    [820.0, 120.9],
    [828.6, 120.9],
    [837.1, 120.9],
    [845.7, 120.9],
    [854.3, 120.9],
    [134.3, 131.9],
    [142.9, 131.9],
    [151.4, 131.9],
    [160.0, 131.9],
    [168.6, 131.9],
    [177.1, 131.9],
    [185.7, 131.9],
    [194.3, 131.9],
    [202.9, 131.9],
    [211.4, 131.9],
    [220.0, 131.9],
    [228.6, 131.9],
    [237.1, 131.9],
    [245.7, 131.9],
    [254.3, 131.9],
    [262.9, 131.9],
    [460.0, 131.9],
    [468.6, 131.9],
    [477.1, 131.9],
    [511.4, 131.9],
    [562.9, 131.9],
    [571.4, 131.9],
    [580.0, 131.9],
    [588.6, 131.9],
    [597.1, 131.9],
    [605.7, 131.9],
    [614.3, 131.9],
    [622.9, 131.9],
    [631.4, 131.9],
    [640.0, 131.9],
    [648.6, 131.9],
    [657.1, 131.9],
    [665.7, 131.9],
    [674.3, 131.9],
    [682.9, 131.9],
    [691.4, 131.9],
    [700.0, 131.9],
    [708.6, 131.9],
    [717.1, 131.9],
    [725.7, 131.9],
    [734.3, 131.9],
    [742.9, 131.9],
    [751.4, 131.9],
    [760.0, 131.9],
    [768.6, 131.9],
    [777.1, 131.9],
    [785.7, 131.9],
    [794.3, 131.9],
    [802.9, 131.9],
    [811.4, 131.9],
    [820.0, 131.9],
    [845.7, 131.9],
    [888.6, 131.9],
    [142.9, 142.9],
    [151.4, 142.9],
    [160.0, 142.9],
    [168.6, 142.9],
    [177.1, 142.9],
    [185.7, 142.9],
    [194.3, 142.9],
    [202.9, 142.9],
    [211.4, 142.9],
    [220.0, 142.9],
    [228.6, 142.9],
    [237.1, 142.9],
    [245.7, 142.9],
    [254.3, 142.9],
    [262.9, 142.9],
    [494.3, 142.9],
    [502.9, 142.9],
    [511.4, 142.9],
    [588.6, 142.9],
    [597.1, 142.9],
    [605.7, 142.9],
    [614.3, 142.9],
    [622.9, 142.9],
    [631.4, 142.9],
    [640.0, 142.9],
    [648.6, 142.9],
    [657.1, 142.9],
    [665.7, 142.9],
    [674.3, 142.9],
    [682.9, 142.9],
    [691.4, 142.9],
    [700.0, 142.9],
    [708.6, 142.9],
    [717.1, 142.9],
    [725.7, 142.9],
    [734.3, 142.9],
    [742.9, 142.9],
    [751.4, 142.9],
    [760.0, 142.9],
    [768.6, 142.9],
    [777.1, 142.9],
    [785.7, 142.9],
    [794.3, 142.9],
    [802.9, 142.9],
    [811.4, 142.9],
    [820.0, 142.9],
    [828.6, 142.9],
    [854.3, 142.9],
    [880.0, 142.9],
    [151.4, 153.9],
    [160.0, 153.9],
    [168.6, 153.9],
    [177.1, 153.9],
    [185.7, 153.9],
    [194.3, 153.9],
    [202.9, 153.9],
    [211.4, 153.9],
    [220.0, 153.9],
    [228.6, 153.9],
    [237.1, 153.9],
    [245.7, 153.9],
    [254.3, 153.9],
    [468.6, 153.9],
    [477.1, 153.9],
    [485.7, 153.9],
    [494.3, 153.9],
    [502.9, 153.9],
    [511.4, 153.9],
    [588.6, 153.9],
    [597.1, 153.9],
    [605.7, 153.9],
    [614.3, 153.9],
    [622.9, 153.9],
    [631.4, 153.9],
    [640.0, 153.9],
    [648.6, 153.9],
    [657.1, 153.9],
    [665.7, 153.9],
    [674.3, 153.9],
    [682.9, 153.9],
    [691.4, 153.9],
    [700.0, 153.9],
    [708.6, 153.9],
    [717.1, 153.9],
    [725.7, 153.9],
    [734.3, 153.9],
    [742.9, 153.9],
    [751.4, 153.9],
    [760.0, 153.9],
    [768.6, 153.9],
    [777.1, 153.9],
    [785.7, 153.9],
    [794.3, 153.9],
    [802.9, 153.9],
    [811.4, 153.9],
    [820.0, 153.9],
    [828.6, 153.9],
    [168.6, 164.9],
    [177.1, 164.9],
    [185.7, 164.9],
    [194.3, 164.9],
    [202.9, 164.9],
    [211.4, 164.9],
    [220.0, 164.9],
    [228.6, 164.9],
    [460.0, 164.9],
    [468.6, 164.9],
    [477.1, 164.9],
    [485.7, 164.9],
    [494.3, 164.9],
    [502.9, 164.9],
    [511.4, 164.9],
    [520.0, 164.9],
    [528.6, 164.9],
    [537.1, 164.9],
    [545.7, 164.9],
    [554.3, 164.9],
    [562.9, 164.9],
    [571.4, 164.9],
    [580.0, 164.9],
    [588.6, 164.9],
    [597.1, 164.9],
    [605.7, 164.9],
    [614.3, 164.9],
    [622.9, 164.9],
    [631.4, 164.9],
    [640.0, 164.9],
    [648.6, 164.9],
    [657.1, 164.9],
    [665.7, 164.9],
    [674.3, 164.9],
    [682.9, 164.9],
    [691.4, 164.9],
    [700.0, 164.9],
    [708.6, 164.9],
    [717.1, 164.9],
    [725.7, 164.9],
    [734.3, 164.9],
    [742.9, 164.9],
    [751.4, 164.9],
    [760.0, 164.9],
    [768.6, 164.9],
    [777.1, 164.9],
    [785.7, 164.9],
    [794.3, 164.9],
    [802.9, 164.9],
    [811.4, 164.9],
    [820.0, 164.9],
    [828.6, 164.9],
    [160.0, 175.9],
    [177.1, 175.9],
    [185.7, 175.9],
    [194.3, 175.9],
    [202.9, 175.9],
    [254.3, 175.9],
    [451.4, 175.9],
    [460.0, 175.9],
    [468.6, 175.9],
    [477.1, 175.9],
    [485.7, 175.9],
    [494.3, 175.9],
    [502.9, 175.9],
    [511.4, 175.9],
    [520.0, 175.9],
    [528.6, 175.9],
    [537.1, 175.9],
    [545.7, 175.9],
    [554.3, 175.9],
    [562.9, 175.9],
    [571.4, 175.9],
    [580.0, 175.9],
    [588.6, 175.9],
    [597.1, 175.9],
    [605.7, 175.9],
    [614.3, 175.9],
    [622.9, 175.9],
    [640.0, 175.9],
    [648.6, 175.9],
    [657.1, 175.9],
    [665.7, 175.9],
    [674.3, 175.9],
    [682.9, 175.9],
    [691.4, 175.9],
    [700.0, 175.9],
    [708.6, 175.9],
    [717.1, 175.9],
    [725.7, 175.9],
    [734.3, 175.9],
    [742.9, 175.9],
    [751.4, 175.9],
    [760.0, 175.9],
    [768.6, 175.9],
    [777.1, 175.9],
    [785.7, 175.9],
    [794.3, 175.9],
    [802.9, 175.9],
    [811.4, 175.9],
    [820.0, 175.9],
    [828.6, 175.9],
    [185.7, 186.9],
    [194.3, 186.9],
    [202.9, 186.9],
    [442.9, 186.9],
    [451.4, 186.9],
    [460.0, 186.9],
    [468.6, 186.9],
    [477.1, 186.9],
    [485.7, 186.9],
    [494.3, 186.9],
    [502.9, 186.9],
    [511.4, 186.9],
    [520.0, 186.9],
    [528.6, 186.9],
    [537.1, 186.9],
    [545.7, 186.9],
    [554.3, 186.9],
    [562.9, 186.9],
    [571.4, 186.9],
    [580.0, 186.9],
    [597.1, 186.9],
    [605.7, 186.9],
    [614.3, 186.9],
    [622.9, 186.9],
    [631.4, 186.9],
    [640.0, 186.9],
    [648.6, 186.9],
    [682.9, 186.9],
    [691.4, 186.9],
    [700.0, 186.9],
    [708.6, 186.9],
    [717.1, 186.9],
    [725.7, 186.9],
    [734.3, 186.9],
    [742.9, 186.9],
    [751.4, 186.9],
    [760.0, 186.9],
    [768.6, 186.9],
    [777.1, 186.9],
    [785.7, 186.9],
    [794.3, 186.9],
    [802.9, 186.9],
    [811.4, 186.9],
    [820.0, 186.9],
    [185.7, 197.9],
    [194.3, 197.9],
    [202.9, 197.9],
    [228.6, 197.9],
    [237.1, 197.9],
    [262.9, 197.9],
    [442.9, 197.9],
    [451.4, 197.9],
    [460.0, 197.9],
    [468.6, 197.9],
    [477.1, 197.9],
    [485.7, 197.9],
    [494.3, 197.9],
    [502.9, 197.9],
    [511.4, 197.9],
    [520.0, 197.9],
    [528.6, 197.9],
    [537.1, 197.9],
    [545.7, 197.9],
    [554.3, 197.9],
    [562.9, 197.9],
    [571.4, 197.9],
    [580.0, 197.9],
    [588.6, 197.9],
    [605.7, 197.9],
    [614.3, 197.9],
    [622.9, 197.9],
    [631.4, 197.9],
    [640.0, 197.9],
    [648.6, 197.9],
    [700.0, 197.9],
    [708.6, 197.9],
    [717.1, 197.9],
    [725.7, 197.9],
    [751.4, 197.9],
    [760.0, 197.9],
    [768.6, 197.9],
    [777.1, 197.9],
    [785.7, 197.9],
    [194.3, 208.9],
    [202.9, 208.9],
    [211.4, 208.9],
    [220.0, 208.9],
    [228.6, 208.9],
    [297.1, 208.9],
    [442.9, 208.9],
    [451.4, 208.9],
    [460.0, 208.9],
    [468.6, 208.9],
    [477.1, 208.9],
    [485.7, 208.9],
    [494.3, 208.9],
    [502.9, 208.9],
    [511.4, 208.9],
    [520.0, 208.9],
    [528.6, 208.9],
    [537.1, 208.9],
    [545.7, 208.9],
    [554.3, 208.9],
    [562.9, 208.9],
    [571.4, 208.9],
    [580.0, 208.9],
    [588.6, 208.9],
    [605.7, 208.9],
    [614.3, 208.9],
    [622.9, 208.9],
    [631.4, 208.9],
    [640.0, 208.9],
    [700.0, 208.9],
    [708.6, 208.9],
    [717.1, 208.9],
    [760.0, 208.9],
    [768.6, 208.9],
    [777.1, 208.9],
    [785.7, 208.9],
    [228.6, 219.8],
    [237.1, 219.8],
    [245.7, 219.8],
    [442.9, 219.8],
    [451.4, 219.8],
    [460.0, 219.8],
    [468.6, 219.8],
    [477.1, 219.8],
    [485.7, 219.8],
    [494.3, 219.8],
    [502.9, 219.8],
    [511.4, 219.8],
    [520.0, 219.8],
    [528.6, 219.8],
    [537.1, 219.8],
    [545.7, 219.8],
    [554.3, 219.8],
    [562.9, 219.8],
    [571.4, 219.8],
    [580.0, 219.8],
    [588.6, 219.8],
    [597.1, 219.8],
    [614.3, 219.8],
    [622.9, 219.8],
    [700.0, 219.8],
    [708.6, 219.8],
    [768.6, 219.8],
    [777.1, 219.8],
    [785.7, 219.8],
    [794.3, 219.8],
    [245.7, 230.8],
    [280.0, 230.8],
    [442.9, 230.8],
    [451.4, 230.8],
    [460.0, 230.8],
    [468.6, 230.8],
    [477.1, 230.8],
    [485.7, 230.8],
    [494.3, 230.8],
    [502.9, 230.8],
    [511.4, 230.8],
    [520.0, 230.8],
    [528.6, 230.8],
    [537.1, 230.8],
    [545.7, 230.8],
    [554.3, 230.8],
    [562.9, 230.8],
    [571.4, 230.8],
    [580.0, 230.8],
    [588.6, 230.8],
    [597.1, 230.8],
    [605.7, 230.8],
    [708.6, 230.8],
    [751.4, 230.8],
    [768.6, 230.8],
    [785.7, 230.8],
    [794.3, 230.8],
    [828.6, 230.8],
    [262.9, 241.8],
    [271.4, 241.8],
    [280.0, 241.8],
    [288.6, 241.8],
    [297.1, 241.8],
    [305.7, 241.8],
    [451.4, 241.8],
    [460.0, 241.8],
    [468.6, 241.8],
    [477.1, 241.8],
    [485.7, 241.8],
    [494.3, 241.8],
    [502.9, 241.8],
    [511.4, 241.8],
    [520.0, 241.8],
    [528.6, 241.8],
    [537.1, 241.8],
    [545.7, 241.8],
    [554.3, 241.8],
    [562.9, 241.8],
    [571.4, 241.8],
    [580.0, 241.8],
    [588.6, 241.8],
    [597.1, 241.8],
    [605.7, 241.8],
    [614.3, 241.8],
    [622.9, 241.8],
    [708.6, 241.8],
    [768.6, 241.8],
    [785.7, 241.8],
    [845.7, 241.8],
    [271.4, 252.8],
    [280.0, 252.8],
    [288.6, 252.8],
    [297.1, 252.8],
    [305.7, 252.8],
    [314.3, 252.8],
    [460.0, 252.8],
    [468.6, 252.8],
    [477.1, 252.8],
    [485.7, 252.8],
    [502.9, 252.8],
    [511.4, 252.8],
    [520.0, 252.8],
    [528.6, 252.8],
    [537.1, 252.8],
    [545.7, 252.8],
    [554.3, 252.8],
    [562.9, 252.8],
    [571.4, 252.8],
    [580.0, 252.8],
    [588.6, 252.8],
    [597.1, 252.8],
    [605.7, 252.8],
    [614.3, 252.8],
    [622.9, 252.8],
    [777.1, 252.8],
    [820.0, 252.8],
    [271.4, 263.8],
    [280.0, 263.8],
    [288.6, 263.8],
    [297.1, 263.8],
    [305.7, 263.8],
    [314.3, 263.8],
    [322.9, 263.8],
    [331.4, 263.8],
    [340.0, 263.8],
    [520.0, 263.8],
    [528.6, 263.8],
    [537.1, 263.8],
    [545.7, 263.8],
    [554.3, 263.8],
    [562.9, 263.8],
    [571.4, 263.8],
    [580.0, 263.8],
    [588.6, 263.8],
    [597.1, 263.8],
    [605.7, 263.8],
    [614.3, 263.8],
    [768.6, 263.8],
    [777.1, 263.8],
    [811.4, 263.8],
    [820.0, 263.8],
    [262.9, 274.8],
    [271.4, 274.8],
    [280.0, 274.8],
    [288.6, 274.8],
    [297.1, 274.8],
    [305.7, 274.8],
    [314.3, 274.8],
    [322.9, 274.8],
    [331.4, 274.8],
    [520.0, 274.8],
    [528.6, 274.8],
    [537.1, 274.8],
    [545.7, 274.8],
    [554.3, 274.8],
    [562.9, 274.8],
    [571.4, 274.8],
    [580.0, 274.8],
    [588.6, 274.8],
    [597.1, 274.8],
    [605.7, 274.8],
    [777.1, 274.8],
    [802.9, 274.8],
    [811.4, 274.8],
    [820.0, 274.8],
    [828.6, 274.8],
    [262.9, 285.8],
    [271.4, 285.8],
    [280.0, 285.8],
    [288.6, 285.8],
    [297.1, 285.8],
    [305.7, 285.8],
    [314.3, 285.8],
    [322.9, 285.8],
    [331.4, 285.8],
    [340.0, 285.8],
    [348.6, 285.8],
    [357.1, 285.8],
    [365.7, 285.8],
    [520.0, 285.8],
    [528.6, 285.8],
    [537.1, 285.8],
    [545.7, 285.8],
    [554.3, 285.8],
    [562.9, 285.8],
    [571.4, 285.8],
    [580.0, 285.8],
    [588.6, 285.8],
    [597.1, 285.8],
    [777.1, 285.8],
    [785.7, 285.8],
    [794.3, 285.8],
    [802.9, 285.8],
    [811.4, 285.8],
    [828.6, 285.8],
    [854.3, 285.8],
    [880.0, 285.8],
    [888.6, 285.8],
    [254.3, 296.8],
    [262.9, 296.8],
    [271.4, 296.8],
    [280.0, 296.8],
    [288.6, 296.8],
    [297.1, 296.8],
    [305.7, 296.8],
    [314.3, 296.8],
    [322.9, 296.8],
    [331.4, 296.8],
    [340.0, 296.8],
    [348.6, 296.8],
    [357.1, 296.8],
    [365.7, 296.8],
    [374.3, 296.8],
    [382.9, 296.8],
    [528.6, 296.8],
    [537.1, 296.8],
    [545.7, 296.8],
    [554.3, 296.8],
    [562.9, 296.8],
    [571.4, 296.8],
    [580.0, 296.8],
    [588.6, 296.8],
    [888.6, 296.8],
    [897.1, 296.8],
    [905.7, 296.8],
    [914.3, 296.8],
    [262.9, 307.8],
    [271.4, 307.8],
    [280.0, 307.8],
    [288.6, 307.8],
    [297.1, 307.8],
    [305.7, 307.8],
    [314.3, 307.8],
    [322.9, 307.8],
    [331.4, 307.8],
    [340.0, 307.8],
    [348.6, 307.8],
    [357.1, 307.8],
    [365.7, 307.8],
    [374.3, 307.8],
    [382.9, 307.8],
    [528.6, 307.8],
    [537.1, 307.8],
    [545.7, 307.8],
    [554.3, 307.8],
    [562.9, 307.8],
    [571.4, 307.8],
    [580.0, 307.8],
    [588.6, 307.8],
    [597.1, 307.8],
    [820.0, 307.8],
    [845.7, 307.8],
    [888.6, 307.8],
    [905.7, 307.8],
    [271.4, 318.8],
    [280.0, 318.8],
    [288.6, 318.8],
    [297.1, 318.8],
    [305.7, 318.8],
    [314.3, 318.8],
    [322.9, 318.8],
    [331.4, 318.8],
    [340.0, 318.8],
    [348.6, 318.8],
    [357.1, 318.8],
    [365.7, 318.8],
    [374.3, 318.8],
    [528.6, 318.8],
    [537.1, 318.8],
    [545.7, 318.8],
    [554.3, 318.8],
    [562.9, 318.8],
    [571.4, 318.8],
    [580.0, 318.8],
    [588.6, 318.8],
    [597.1, 318.8],
    [271.4, 329.8],
    [280.0, 329.8],
    [288.6, 329.8],
    [297.1, 329.8],
    [305.7, 329.8],
    [314.3, 329.8],
    [322.9, 329.8],
    [331.4, 329.8],
    [340.0, 329.8],
    [348.6, 329.8],
    [357.1, 329.8],
    [365.7, 329.8],
    [528.6, 329.8],
    [537.1, 329.8],
    [545.7, 329.8],
    [554.3, 329.8],
    [562.9, 329.8],
    [571.4, 329.8],
    [580.0, 329.8],
    [588.6, 329.8],
    [597.1, 329.8],
    [622.9, 329.8],
    [845.7, 329.8],
    [854.3, 329.8],
    [862.9, 329.8],
    [871.4, 329.8],
    [897.1, 329.8],
    [288.6, 340.8],
    [297.1, 340.8],
    [305.7, 340.8],
    [314.3, 340.8],
    [322.9, 340.8],
    [331.4, 340.8],
    [340.0, 340.8],
    [348.6, 340.8],
    [357.1, 340.8],
    [365.7, 340.8],
    [520.0, 340.8],
    [528.6, 340.8],
    [537.1, 340.8],
    [545.7, 340.8],
    [554.3, 340.8],
    [562.9, 340.8],
    [571.4, 340.8],
    [580.0, 340.8],
    [588.6, 340.8],
    [614.3, 340.8],
    [622.9, 340.8],
    [837.1, 340.8],
    [845.7, 340.8],
    [854.3, 340.8],
    [862.9, 340.8],
    [871.4, 340.8],
    [880.0, 340.8],
    [888.6, 340.8],
    [897.1, 340.8],
    [288.6, 351.8],
    [297.1, 351.8],
    [305.7, 351.8],
    [314.3, 351.8],
    [322.9, 351.8],
    [331.4, 351.8],
    [340.0, 351.8],
    [348.6, 351.8],
    [357.1, 351.8],
    [365.7, 351.8],
    [528.6, 351.8],
    [537.1, 351.8],
    [545.7, 351.8],
    [554.3, 351.8],
    [562.9, 351.8],
    [571.4, 351.8],
    [580.0, 351.8],
    [614.3, 351.8],
    [622.9, 351.8],
    [820.0, 351.8],
    [828.6, 351.8],
    [837.1, 351.8],
    [845.7, 351.8],
    [854.3, 351.8],
    [862.9, 351.8],
    [871.4, 351.8],
    [880.0, 351.8],
    [888.6, 351.8],
    [897.1, 351.8],
    [905.7, 351.8],
    [957.1, 351.8],
    [288.6, 362.7],
    [297.1, 362.7],
    [305.7, 362.7],
    [314.3, 362.7],
    [322.9, 362.7],
    [331.4, 362.7],
    [340.0, 362.7],
    [348.6, 362.7],
    [528.6, 362.7],
    [537.1, 362.7],
    [545.7, 362.7],
    [554.3, 362.7],
    [562.9, 362.7],
    [571.4, 362.7],
    [580.0, 362.7],
    [614.3, 362.7],
    [811.4, 362.7],
    [820.0, 362.7],
    [828.6, 362.7],
    [837.1, 362.7],
    [845.7, 362.7],
    [854.3, 362.7],
    [862.9, 362.7],
    [871.4, 362.7],
    [880.0, 362.7],
    [888.6, 362.7],
    [897.1, 362.7],
    [905.7, 362.7],
    [914.3, 362.7],
    [288.6, 373.7],
    [297.1, 373.7],
    [305.7, 373.7],
    [314.3, 373.7],
    [322.9, 373.7],
    [331.4, 373.7],
    [340.0, 373.7],
    [537.1, 373.7],
    [545.7, 373.7],
    [554.3, 373.7],
    [562.9, 373.7],
    [571.4, 373.7],
    [811.4, 373.7],
    [820.0, 373.7],
    [828.6, 373.7],
    [837.1, 373.7],
    [845.7, 373.7],
    [854.3, 373.7],
    [862.9, 373.7],
    [871.4, 373.7],
    [880.0, 373.7],
    [888.6, 373.7],
    [897.1, 373.7],
    [905.7, 373.7],
    [914.3, 373.7],
    [922.9, 373.7],
    [288.6, 384.7],
    [297.1, 384.7],
    [305.7, 384.7],
    [314.3, 384.7],
    [322.9, 384.7],
    [331.4, 384.7],
    [340.0, 384.7],
    [537.1, 384.7],
    [545.7, 384.7],
    [554.3, 384.7],
    [562.9, 384.7],
    [571.4, 384.7],
    [820.0, 384.7],
    [828.6, 384.7],
    [837.1, 384.7],
    [845.7, 384.7],
    [854.3, 384.7],
    [862.9, 384.7],
    [871.4, 384.7],
    [880.0, 384.7],
    [888.6, 384.7],
    [897.1, 384.7],
    [905.7, 384.7],
    [914.3, 384.7],
    [922.9, 384.7],
    [288.6, 395.7],
    [297.1, 395.7],
    [305.7, 395.7],
    [314.3, 395.7],
    [322.9, 395.7],
    [331.4, 395.7],
    [537.1, 395.7],
    [545.7, 395.7],
    [554.3, 395.7],
    [562.9, 395.7],
    [820.0, 395.7],
    [828.6, 395.7],
    [837.1, 395.7],
    [871.4, 395.7],
    [880.0, 395.7],
    [888.6, 395.7],
    [897.1, 395.7],
    [905.7, 395.7],
    [914.3, 395.7],
    [280.0, 406.7],
    [288.6, 406.7],
    [297.1, 406.7],
    [305.7, 406.7],
    [314.3, 406.7],
    [888.6, 406.7],
    [897.1, 406.7],
    [905.7, 406.7],
    [914.3, 406.7],
    [982.9, 406.7],
    [280.0, 417.7],
    [288.6, 417.7],
    [297.1, 417.7],
    [305.7, 417.7],
    [991.4, 417.7],
    [280.0, 428.7],
    [288.6, 428.7],
    [297.1, 428.7],
    [905.7, 428.7],
    [982.9, 428.7],
    [280.0, 439.7],
    [288.6, 439.7],
    [297.1, 439.7],
    [965.7, 439.7],
    [974.3, 439.7],
    [271.4, 450.7],
    [280.0, 450.7],
    [288.6, 450.7],
    [297.1, 450.7],
    [271.4, 461.7],
    [280.0, 461.7],
    [280.0, 472.7],
    [288.6, 472.7],
  ];
  const map = document.getElementById("pmap"),
    svg = document.getElementById("pmsvg"),
    st = sec.querySelector(".stk");
  svg.innerHTML =
    MAP.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="#D3CFC6"/>`).join("") +
    T.map(
      (t) =>
        `<line x1="${t.xy[0]}" y1="${t.xy[1]}" x2="${t.pin[0]}" y2="${t.pin[1]}" stroke="${t.c}" stroke-width="1.4" stroke-dasharray="4 4" opacity="0"/>`,
    ).join("");
  const lines = [...svg.querySelectorAll("line")];
  const markers = {};
  for (const [country, [x, y]] of Object.entries(countries)) {
    const marker = document.createElement("div");
    marker.className = "pcity";
    marker.style.left = x / 10 + "%";
    marker.style.top = y / 4.8 + "%";
    marker.innerHTML = `<span>${country}</span>`;
    map.appendChild(marker);
    markers[country] = marker;
  }
  const cs = T.map((t) => {
    const d = document.createElement("div");
    d.className = "ppc";
    d.style.setProperty("--pc", t.c);
    d.innerHTML = `<img src="${t.image}" alt=""><q>${t.description}</q><div class="pw2"><img src="assets/img/mayank-portrait.webp" alt=""><div><b>${t.name} · ${t.country}</b><small>${t.service}</small></div></div>`;
    document.getElementById("pcards").appendChild(d);
    return d;
  });
  S.people = () => {
    const r0 = sec.getBoundingClientRect();
    if (r0.bottom < 0 || r0.top > innerHeight) return;
    const p = prog(sec),
      mob = isMob();
    const W = st.clientWidth,
      H = st.clientHeight;
    const mr = map.getBoundingClientRect(),
      sr = st.getBoundingClientRect();
    const n = T.length,
      L = 0.9 / n;
    const sm = Math.min(mob ? 0.3 : 0.45, mr.width * 0.13 / cs[0].offsetWidth);
    for (const marker of Object.values(markers)) {
      marker.style.transform = "scale(1)";
    }
    cs.forEach((d, i) => {
      const t = T[i],
        a = 0.03 + i * L;
      const up = ease(seg(p, a, a + L * 0.4)),
        fly = ease(seg(p, a + L * 0.62, a + L * 1.05));
      const w = d.offsetWidth,
        h = d.offsetHeight;
      const cx = W / 2,
        cy = H * (mob ? 0.55 : 0.56);
      const pxu = mob ? 150 + i * 140 : t.pin[0];
      const px = mr.left - sr.left + (pxu / 1000) * mr.width,
        py = mr.top - sr.top + (t.pin[1] / 480) * mr.height;
      const x = lerp(cx, px, fly),
        y = lerp(cy + (1 - up) * H, py, fly),
        sc = lerp(1, sm, fly),
        rot = lerp(t.a + (1 - up) * 18, t.a, fly);
      d.style.transform = `translate(${x - w / 2}px,${y - h / 2}px) rotate(${rot}deg) scale(${sc})`;
      d.style.opacity = up > 0 ? 1 : 0;
      d.style.zIndex = fly >= 1 ? 4 : 20 + i;
      lines[i].setAttribute("x2", pxu);
      lines[i].setAttribute("opacity", fly > 0.95 ? 0.9 : 0);
      if (up > 0 && fly < 1) markers[t.country].style.transform = "scale(1.15)";
    });
  };
})();
(() => {
  const xH = `<div class="sh"><small>Experience · 2020 — now</small><h2>Where I’ve worked,<br><span>and what I shipped.</span></h2></div>`;
  const sH = `<div class="sh"><small>Skills · 16 tools</small><h2>My toolkit,<br><span>from mobile to cloud.</span></h2></div>`;
  const E = [
    (el) => {
      el.innerHTML =
        xH +
        `<div class="e5t">${R.map((r, i) => `<button aria-label="${r.co}" class="lg${i ? "" : " on"}">${LOGO[i]}</button>`).join("")}</div><div class="e5p"><div class="e5n"><div class="av"><img src="${POR}" alt=""></div><div class="ln"></div><div class="lg" id="e5lg"></div></div><div class="e5r" id="e5r"></div></div>`;
      const put = (i) => {
        const r = R[i];
        $("#e5lg", el).innerHTML = LOGO[i];
        $("#e5r", el).innerHTML = [
          ["Role", r.role],
          ["Organization", r.co + " · " + r.loc],
          ["Duration", r.yr],
          ["About", r.ab],
          ["Highlights", r.pj],
        ]
          .map(
            (x, k) =>
              `<div style="animation-delay:${k * 60}ms"><span class="k">${x[0]}</span><p class="ab">${x[1]}</p></div>`,
          )
          .join("");
        $$(".e5t button", el).forEach((b, k) => b.classList.toggle("on", k === i));
      };
      $$(".e5t button", el).forEach((b, i) => (b.onclick = () => put(i)));
      put(0);
    },
  ];
  const rrP = (s, r, t) => {
    const h = s / 2,
      st = s - 2 * r,
      arc = (Math.PI * r) / 2,
      L = 4 * st + 4 * arc;
    let d = t * L;
    const segs = [
      [st, (k) => [-h + r + k, -h]],
      [
        arc,
        (k) => {
          const a = -Math.PI / 2 + k / r;
          return [h - r + Math.cos(a) * r, -h + r + Math.sin(a) * r];
        },
      ],
      [st, (k) => [h, -h + r + k]],
      [
        arc,
        (k) => {
          const a = k / r;
          return [h - r + Math.cos(a) * r, h - r + Math.sin(a) * r];
        },
      ],
      [st, (k) => [h - r - k, h]],
      [
        arc,
        (k) => {
          const a = Math.PI / 2 + k / r;
          return [-h + r + Math.cos(a) * r, h - r + Math.sin(a) * r];
        },
      ],
      [st, (k) => [-h, h - r - k]],
      [
        arc,
        (k) => {
          const a = Math.PI + k / r;
          return [-h + r + Math.cos(a) * r, -h + r + Math.sin(a) * r];
        },
      ],
    ];
    for (const [l, f] of segs) {
      if (d <= l) return f(d);
      d -= l;
    }
    return [-h + r, -h];
  };
  const SK = [
    (el) => {
      el.innerHTML =
        sH +
        `<div class="s4"><div class="rg" style="width:300px;height:300px;border-radius:76px"></div><div class="rg" style="width:190px;height:190px;border-radius:50px"></div><div class="c"><b>16</b><small>tools, in my toolkit</small></div>${TL.map((t) => `<div class="ic"><img src="${t.i}" alt="${t.n}"></div>`).join("")}</div><div class="sinfo" id="s4i"></div>`;
      const ics = $$(".s4 .ic", el);
      let k0 = -1;
      const loop = (tm) => {
        if (RM) tm = 0;
        ics.forEach((e, i) => {
          const outer = i < 10,
            n = outer ? 10 : 6,
            j = outer ? i : i - 10,
            u = (j / n + tm * (outer ? 0.000022 : -0.00003)) % 1;
          const q = rrP(outer ? 300 : 190, outer ? 76 : 50, (u + 1) % 1);
          e.style.transform = `translate(${q[0]}px,${q[1]}px)`;
        });
        const k = Math.floor(tm / 2200) % TL.length;
        if (k !== k0 && document.body.contains(el)) {
          k0 = k;
          const t = TL[k];
          $("#s4i", el).innerHTML =
            `<img src="${t.i}" alt=""><div><small>${t.c} · ${t.y}</small><b>${t.n}</b><p>${t.d}</p></div>`;
          ics.forEach((e, i) => (e.style.boxShadow = i === k ? "0 0 0 2px #0E0E0E" : ""));
        }
        if (!RM && document.body.contains(el) && el.querySelector(".s4")) requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    },
  ];

  const mk = (id) => document.querySelector("#" + id + " .sec");
  E[0](mk("mxp"));
  SK[0](mk("msk"));
  mk("mwork").innerHTML =
    '<div class="sh"><small>Selected work</small><h2>Mobile, web <span>& IoT.</span></h2></div><div class="w3">' +
    P.map(
      (w, i) =>
        `<a class="cd" href="${w[9]}" style="top:${80 + i * 9}px"><img src="${PHO[i]}" alt=""><small>${w[2]} · ${w[3]}</small><h3>${w[1]} ↗</h3><p>${w[6]}</p></a>`,
    ).join("") +
    "</div>";
  $("#mct").innerHTML =
    '<img src="assets/img/mayank-portrait.webp" alt=""><h2>Have a product idea?<br>Let’s build it.</h2>' +
    $("#cbt").innerHTML +
    "<p>" +
    $("#cp").textContent +
    "</p>";
  const fix = () => {
    const mob = innerWidth <= 900;
    document.querySelectorAll("#mm a").forEach((a) => {
      const h = a.getAttribute("href");
      const map = { "#work": "#mwork", "#idea": "#mxp", "#contact": "#mct" };
      if (!a.dataset.h) a.dataset.h = h;
      a.setAttribute("href", mob && map[a.dataset.h] ? map[a.dataset.h] : a.dataset.h);
    });
  };
  fix();
  addEventListener("resize", fix);
})();
function loop(t) {
  for (const k in S) {
    S[k](t);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

(() => {
  const cu = document.getElementById("cur"),
    cd = document.getElementById("curd");
  let mx = -99,
    my = -99,
    cx = -99,
    cy = -99;
  addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    cu.classList.add("on");
    cd.classList.add("on");
    cd.style.transform = `translate(${mx}px,${my}px)`;
  });
  document.addEventListener("mouseleave", () => {
    cu.classList.remove("on");
    cd.classList.remove("on");
  });
  addEventListener("mouseover", (e) => {
    cu.classList.toggle("big", !!e.target.closest("a,button,.pi,.wli li,.pcd,.ico"));
  });
  const mags = [...document.querySelectorAll(".hb .btn, #cbt .btn, .cta, .brand")];
  mags.forEach((b) => {
    b.classList.add("mg");
    b.addEventListener("mousemove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.25}px)`;
    });
    b.addEventListener("mouseleave", () => (b.style.transform = ""));
  });
  const t = () => {
    cx += (mx - cx) * 0.18;
    cy += (my - cy) * 0.18;
    cu.style.transform = `translate(${cx}px,${cy}px)`;
    const gr = document.querySelector(".grain");
    if (gr) {
      const wk = document.getElementById("idea");
      gr.style.opacity =
        scrollY < (wk ? wk.offsetTop + wk.offsetHeight - innerHeight * 0.5 : innerHeight * 1.1) ? 0 : "";
    }
    requestAnimationFrame(t);
  };
  t();
})();

function followHash() {
  const id = location.hash.slice(1);
  const to = { top: "home", experience: "idea", technology: "msk", services: "people" }[id] || id;
  const dest = isMob() ? { work: "mwork", idea: "mxp", contact: "mct" }[to] || to : to;
  if (dest === "msk" && !isMob()) $("#nsk").click();
  else if (dest !== id) document.getElementById(dest)?.scrollIntoView();
}
addEventListener("load", followHash);
addEventListener("hashchange", followHash);
/* ---------- Contact form (Web3Forms) ---------- */
(() => {
  var form = document.getElementById("contact-form");
  if (form && window.fetch) {
    var status = form.querySelector(".form-status");
    var submit = form.querySelector('button[type="submit"]');
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var data = Object.fromEntries(new FormData(form).entries());
      submit.disabled = true;
      status.className = "form-status";
      status.textContent = "Sending…";
      fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      })
        .then(function (r) {
          return r.json().then(function (j) {
            return { ok: r.ok && j.success, j: j };
          });
        })
        .then(function (res) {
          if (!res.ok) throw new Error(res.j && res.j.message);
          form.reset();
          status.className = "form-status ok";
          status.textContent = "Thanks — your message is on its way. I'll reply by email.";
        })
        .catch(function () {
          status.className = "form-status err";
          status.textContent =
            "Something went wrong. Please email me directly at mayankpratapsingh137@gmail.com.";
        })
        .finally(function () {
          submit.disabled = false;
        });
    });
  }
})();
