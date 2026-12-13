"use strict";

// ---------- داده‌ها ----------
const DURATION = 30 * 60 * 1000;
const KEY = "gonyman";
const STEPS = ["خوش‌آمدگویی", "رنگ گونی", "گاراژ", "شناسنامه", "مأموریت"];
const COLORS = {
  "قرمز": "#e53935", "آبی": "#1e88e5", "سبز": "#43a047", "زرد": "#fdd835",
  "نارنجی": "#fb8c00", "بنفش": "#8e44ad", "صورتی": "#ec407a", "سفید": "#f4f4f4",
  "مشکی": "#2b2b2b", "قهوه‌ای": "#795548", "فیروزه‌ای": "#1fc8c8", "خاکستری": "#9e9e9e"
};
const CARS = { sedan: "سدان گشت ۱", van: "ون گشت ۲", pickup: "وانت گشت ۳" };
const PARTS = { tint: "شیشه دودی", siren: "آژیر", spoiler: "اسپویلر" };
const NO_MESSAGES = [
  "مطمئنی؟", "یه بار دیگه فکر کن!", "گونی ناراحت شد 🥺", "دکمه‌ی «نه» داره آب می‌ره…",
  "لجبازی تا کجا؟", "آخرین فرصت برای «نه»!", "«نه» رفت مرخصی. فقط «بله» مونده."
];
const NICKNAMES = ["سلطان کیسه", "گونی‌الدوله", "پهلوان الیاف", "ژنرال نخ‌دوز", "استاد جادار", "شاهزاده‌ی انبار", "مهندس گره"];
const QUOTES = {
  "قرمز": "آن‌قدر تند است که گره‌اش خودبه‌خود باز می‌شود.",
  "آبی": "آرام است، ولی فقط تا وقتی سیب‌زمینی تویش نریزی.",
  "سبز": "ادعا می‌کند دوستدار محیط زیست است؛ مدرکی ندارد.",
  "زرد": "از فضا هم دیده می‌شود. متأسفانه.",
  "نارنجی": "خودش را با هویج اشتباه می‌گیرد.",
  "بنفش": "اصرار دارد که گونی نیست، کیف مجلسی است.",
  "صورتی": "فقط برنج معطر قبول می‌کند.",
  "سفید": "پنج دقیقه است که هنوز لک نشده؛ یک رکورد.",
  "مشکی": "می‌گوید با همه‌چیز ست می‌شود. حتی با پیاز.",
  "قهوه‌ای": "اصیل، سنتی و کمی بوی گردو.",
  "فیروزه‌ای": "تعطیلاتش را کنار دریا می‌گذراند، خالی.",
  "خاکستری": "آن‌قدر خنثی است که خودش هم خودش را پیدا نمی‌کند."
};
const TIMER_MESSAGES = [
  "گونی مشغول اتو کشیدن خودش است.", "نخ و سوزن آماده‌باش هستند.", "ماشین گشت دنبال جای پارک می‌گردد.",
  "گونی تقاضای مرخصی ساعتی داد.", "سیب‌زمینی‌ها با دقت تماشا می‌کنند.", "مأموریت: حفظ خونسردی و گره."
];
const END_MESSAGE = "مهلت گونی‌من به پایان رسید! مأموریت با موفقیت انجام شد!";

// ---------- ذخیره‌سازی ----------
const fresh = () => ({
  step: 1, reached: 1, no: 0, color: null, car: "sedan",
  parts: [], name: "", profiles: {}, start: null
});
let state = fresh();
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) }; } catch (e) { /* بدون حافظه ادامه می‌دهیم */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

const $ = id => document.getElementById(id);
const fa = n => Number(n).toLocaleString("fa-IR", { useGrouping: false });

// ---------- نقاشی‌ها (SVG) ----------
function sackSVG(color) {
  const line = color === "#2b2b2b" ? "#fff" : "#222";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" width="240" height="280" aria-hidden="true">
    <g fill="${color}" stroke="#222" stroke-width="2.5" stroke-linejoin="round">
      <path d="M40 38 L28 10 Q44 19 60 8 Q76 19 92 10 L80 38 Z"/>
      <path d="M40 38 C18 56 6 98 17 122 Q24 135 60 135 Q96 135 103 122 C114 98 102 56 80 38 Z"/>
    </g>
    <path d="M38 40 H82" stroke="#c9a063" stroke-width="7" stroke-linecap="round"/>
    <g stroke="${line}" stroke-width="3" fill="none" stroke-linecap="round">
      <path d="M45 78 v5 M75 78 v5 M45 98 Q60 112 75 98"/>
    </g></svg>`;
}

const SHAPES = {
  sedan: {
    body: "M30 145 Q28 112 60 108 L110 100 L150 65 Q158 58 170 58 H255 Q268 58 278 68 L315 100 L362 108 Q378 112 378 145 Z",
    glass: "M122 100 L158 69 Q161 66 166 66 H208 V100 Z M218 66 H253 Q262 66 270 74 L301 100 H218 Z",
    roof: [212, 58], tail: [352, 108]
  },
  van: {
    body: "M30 145 V115 Q32 100 50 96 L75 90 L105 48 Q112 40 125 40 H360 Q376 40 376 56 V145 Z",
    glass: "M86 90 L112 52 H160 V90 Z M172 52 H256 V90 H172 Z M268 52 H350 V90 H268 Z",
    roof: [200, 40], tail: [350, 40]
  },
  pickup: {
    body: "M30 145 V115 Q32 104 55 102 L105 96 L140 58 Q146 52 156 52 H225 Q236 52 236 64 V102 H376 V145 Z",
    glass: "M118 96 L147 61 H180 V96 Z M190 61 H226 V96 H190 Z",
    roof: [188, 52], tail: [350, 102]
  }
};

function carSVG(id, parts = []) {
  const s = SHAPES[id];
  const [rx, ry] = s.roof, [tx, ty] = s.tail;
  const spoiler = !parts.includes("spoiler") ? "" :
    `<path d="M${tx - 6} ${ty} l6 -17 M${tx + 16} ${ty} l6 -17" stroke="#8fa4bd" stroke-width="5"/>
     <path d="M${tx - 20} ${ty - 22} h52 l4 8 h-54 Z" fill="#00c8ff"/>`;
  const siren = !parts.includes("siren") ? "" :
    `<rect x="${rx - 27}" y="${ry - 6}" width="54" height="6" rx="2" fill="#444"/>
     <path class="siren-a" d="M${rx - 24} ${ry - 6} v-8 q0 -6 8 -6 h15 v14 Z" fill="#ff2d3d"/>
     <path class="siren-b" d="M${rx + 1} ${ry - 20} h15 q8 0 8 6 v8 h-23 Z" fill="#1a7bff"/>`;
  const wheel = x => `<circle cx="${x}" cy="145" r="27" fill="#10141b" stroke="#000" stroke-width="3"/>
    <circle cx="${x}" cy="145" r="13" fill="#b8c4d4"/><circle cx="${x}" cy="145" r="4" fill="#10141b"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 180" width="800" height="360" role="img" aria-label="${CARS[id]}">
    <ellipse cx="203" cy="172" rx="180" ry="6" fill="#00c8ff" opacity=".35"/>
    <path d="${s.body}" fill="#e9eef6" stroke="#5f7492" stroke-width="3" stroke-linejoin="round"/>
    <path d="${s.glass}" fill="${parts.includes("tint") ? "#0a0d14" : "#9fd8f5"}" stroke="#3a4c66" stroke-width="2"/>
    <rect x="31" y="115" width="345" height="15" fill="#14315f"/>
    <text x="200" y="127" text-anchor="middle" font-size="12" font-weight="bold" font-family="Tahoma" fill="#fff" direction="rtl">گشت گونی</text>
    <rect x="31" y="118" width="12" height="9" fill="#ffe27a"/><rect x="364" y="118" width="12" height="9" fill="#ff5a5a"/>
    ${spoiler}${siren}${wheel(95)}${wheel(308)}</svg>`;
}

// ---------- ناوبری ----------
function allowed(n) {
  return n <= 2 ? n <= state.reached : !!state.color && n <= state.reached;
}

function go(n) {
  state.step = n;
  state.reached = Math.max(state.reached, n);
  if (n === 5 && !state.start) state.start = Date.now();
  save();
  render();
  window.scrollTo(0, 0);
}

function renderSteps() {
  $("steps").innerHTML = STEPS.map((label, i) => {
    const n = i + 1;
    const cls = n === state.step ? "current" : n <= state.reached ? "done" : "";
    return `<li><button type="button" class="${cls}" data-go="${n}" title="${label}"
      ${allowed(n) ? "" : "disabled"} ${n === state.step ? 'aria-current="step"' : ""}>
      ${fa(n)} <span class="label">${label}</span></button></li>`;
  }).join("");
}

// ---------- صفحه ۱ ----------
function renderWelcome() {
  const n = state.no;
  $("noCount").textContent = fa(n);
  $("funMessage").textContent = n ? NO_MESSAGES[Math.min(n, NO_MESSAGES.length) - 1] : "";
  $("noBtn").style.transform = `scale(${Math.max(.4, 1 - n * .1)})`;
  $("noBtn").hidden = n >= NO_MESSAGES.length;
  $("yesBtn").style.fontSize = `${Math.min(24 + n * 5, 58)}px`;
  $("yesBtn").style.padding = `${Math.min(18 + n * 3, 38)}px ${Math.min(30 + n * 5, 66)}px`;
}

// ---------- صفحه ۲ ----------
function renderColors() {
  $("colors").innerHTML = Object.entries(COLORS).map(([name, hex]) =>
    `<button type="button" class="color ${state.color === name ? "selected" : ""}" style="--c:${hex}"
      data-color="${name}" aria-pressed="${state.color === name}">${sackSVG(hex)}${name}</button>`).join("");
  $("colorMessage").textContent = state.color ? `گونی ${state.color} شما انتخاب شد!` : "هنوز رنگی انتخاب نکردی!";
  $("toGarage").disabled = !state.color;
}

// ---------- صفحه ۳ ----------
function renderGarage() {
  $("cars").innerHTML = Object.entries(CARS).map(([id, name]) =>
    `<button type="button" class="choice ${state.car === id ? "selected" : ""}" data-car="${id}"
      aria-pressed="${state.car === id}">${carSVG(id)}${name}</button>`).join("");
  $("parts").innerHTML = Object.entries(PARTS).map(([id, name]) => {
    const on = state.parts.includes(id);
    return `<button type="button" class="choice ${on ? "selected" : ""}" data-part="${id}"
      aria-pressed="${on}">${on ? "✓ " : "+ "}${name}</button>`;
  }).join("");
  $("stage").innerHTML = carSVG(state.car, state.parts);
}

// ---------- صفحه ۴ ----------
const pick = list => list[Math.floor(Math.random() * list.length)];

function profile() {
  if (!state.profiles[state.color]) {
    state.profiles[state.color] = {
      number: Math.floor(100000 + Math.random() * 900000),
      nickname: pick(NICKNAMES),
      date: new Date().toLocaleDateString("fa-IR", { year: "numeric", month: "long", day: "numeric" })
    };
    save();
  }
  return state.profiles[state.color];
}

function cardData() {
  const p = profile();
  return {
    fields: [
      ["نام و نام خانوادگی", state.name.trim() || `گونی ${state.color}‌زاده`],
      ["شماره شناسنامه", "GM-" + fa(p.number)],
      ["رنگ گونی", state.color],
      ["مدل ماشین", CARS[state.car]],
      ["تجهیزات", state.parts.map(id => PARTS[id]).join("، ") || "بدون تجهیزات"],
      ["تاریخ صدور", p.date],
      ["لقب", p.nickname]
    ],
    quote: QUOTES[state.color]
  };
}

function renderCard() {
  const { fields, quote } = cardData();
  const hex = COLORS[state.color];
  // قاب سفید روی کاغذ دیده نمی‌شود
  $("idcard").style.setProperty("--sack", state.color === "سفید" ? "#8d8d8d" : hex);
  $("idPhoto").innerHTML = sackSVG(hex);
  $("idCar").innerHTML = carSVG(state.car, state.parts);
  $("idQuote").textContent = `«${quote}»`;
  const dl = $("idFields");
  dl.textContent = "";
  fields.forEach(([k, v]) => {
    const dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = k + ":";
    dd.textContent = v; // متن کاربر به‌صورت HTML اجرا نمی‌شود
    dl.append(dt, dd);
  });
}

const svgImage = svg => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
});

async function saveCardImage() {
  const { fields, quote } = cardData();
  const hex = state.color === "سفید" ? "#8d8d8d" : COLORS[state.color];
  const [sack, car] = await Promise.all([
    svgImage(sackSVG(COLORS[state.color])), svgImage(carSVG(state.car, state.parts))
  ]);
  const c = document.createElement("canvas");
  c.width = 1000; c.height = 900;
  const x = c.getContext("2d");
  x.fillStyle = "#fffaf0"; x.fillRect(0, 0, 1000, 900);
  x.strokeStyle = hex;
  x.lineWidth = 18; x.strokeRect(9, 9, 982, 882);
  x.lineWidth = 4; x.strokeRect(32, 32, 936, 836);
  x.direction = "rtl"; x.textAlign = "center"; x.fillStyle = "#2f2a1f";
  const font = (size, bold = true) => x.font = `${bold ? "bold " : ""}${size}px Tahoma, Arial, sans-serif`;
  font(44); x.fillText("شناسنامه رسمی گونی‌من", 500, 105);
  font(22, false); x.fillText("جمهوری مستقل گونی‌ها • کاملاً غیرجدی", 500, 148);
  x.drawImage(sack, 70, 195, 230, 268);
  x.textAlign = "right";
  fields.forEach(([k, v], i) => {
    const y = 215 + i * 52;
    font(24, false); x.fillStyle = "#766a52"; x.fillText(k + ":", 930, y);
    font(25); x.fillStyle = "#2f2a1f"; x.fillText(v, 690, y, 360);
  });
  x.fillStyle = "#0d1a30"; x.fillRect(290, 565, 420, 200);
  x.drawImage(car, 300, 575, 400, 180);
  x.textAlign = "center"; x.fillStyle = "#2f2a1f";
  font(26); x.fillText(`«${quote}»`, 500, 825, 880);

  c.toBlob(blob => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "gonyman-id.png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
}

// ---------- صفحه ۵ ----------
function tick() {
  if (state.step !== 5 || !state.start) return;
  const left = Math.max(0, Math.min(DURATION, state.start + DURATION - Date.now()));
  const s = Math.ceil(left / 1000);
  $("timer").textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  $("ring").style.setProperty("--p", left / DURATION * 100);
  const msg = s === 0 ? END_MESSAGE : TIMER_MESSAGES[Math.floor((DURATION - left) / 10000) % TIMER_MESSAGES.length];
  if ($("timerMessage").textContent !== msg) $("timerMessage").textContent = msg;
}

// ---------- رندر و رویدادها ----------
function render() {
  document.body.dataset.step = state.step;
  for (let n = 1; n <= 5; n++) $("page" + n).hidden = n !== state.step;
  renderSteps();
  if (state.step === 1) renderWelcome();
  if (state.step === 2) renderColors();
  if (state.step === 3) renderGarage();
  if (state.step === 4) { $("nameInput").value = state.name; renderCard(); }
  if (state.step === 5) tick();
}

document.addEventListener("click", e => {
  const el = e.target.closest("button");
  if (!el) return;
  const d = el.dataset;
  if (d.go) return go(Number(d.go));
  if (d.color) { state.color = d.color; save(); renderColors(); renderSteps(); return; }
  if (d.car) { state.car = d.car; save(); return renderGarage(); }
  if (d.part) {
    state.parts = state.parts.includes(d.part) ? state.parts.filter(p => p !== d.part) : [...state.parts, d.part];
    save();
    return renderGarage();
  }
});

$("yesBtn").addEventListener("click", () => go(2));
$("noBtn").addEventListener("click", () => { state.no++; save(); renderWelcome(); });
$("resetBtn").addEventListener("click", () => { state.car = "sedan"; state.parts = []; save(); renderGarage(); });
$("nameInput").addEventListener("input", e => { state.name = e.target.value; save(); renderCard(); });
$("printBtn").addEventListener("click", () => window.print());
$("saveBtn").addEventListener("click", saveCardImage);
$("restartBtn").addEventListener("click", () => {
  if (!confirm("همه‌ی انتخاب‌ها و تایمر پاک شوند؟")) return;
  state = fresh(); save(); render();
});

if (!allowed(state.step)) state.step = 1;
$("mascot").innerHTML = sackSVG("#c9a063");
render();
setInterval(tick, 250);
