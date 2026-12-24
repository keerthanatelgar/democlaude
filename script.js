const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const INSTA = "https://www.instagram.com/top_notch._/";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Headline: word by word
const title = $("#title");
let delay = 1.8;
title.querySelectorAll("em").forEach(e => e.dataset.em = "1");
title.innerHTML = [...title.childNodes].map(node =>
  node.textContent.trim().split(" ").map(w => {
    delay += 0.12;
    const word = `<span class="word" style="animation-delay:${delay}s">${w}</span>`;
    return node.nodeName === "EM" ? `<em>${word}</em>` : word;
  }).join(" ")
).join(" ");

// Mannequin outfit changer
const names = ["The Party Dress", "The Co-ord Set", "Top & Baggy Jeans", "The Short Kurti"];
const outfits = $$(".outfit");
let look = 0;
if (!calm) setInterval(() => {
  outfits[look].classList.remove("on");
  look = (look + 1) % outfits.length;
  outfits[look].classList.add("on");
  $("#caption").textContent = names[look];
}, 2600);

// Runway cards
const items = [
  ["👗", "Party Dresses", "Bodycon and mesh styles. Trending drops on Instagram."],
  ["👚", "Co-ord Sets", "Matching sets for an easy, put-together look."],
  ["👖", "Baggy & Vintage Jeans", "Relaxed denim for college and everyday."],
  ["👕", "Casual Tops", "Pair them with jeans for daily wear."],
  ["🪡", "Short Kurtis", "A fusion favourite with jeans or trousers."],
  ["🌸", "Indo-Western Sets", "Traditional touches with a western cut."],
  ["✨", "Embroidery Frocks", "Short frocks, free size. DM for details."]
];
$("#track").innerHTML = items.map(([icon, name, text]) => `
  <div class="flip" tabindex="0">
    <div class="inner">
      <div class="face"><b>${icon}</b><h3>${name}</h3></div>
      <div class="face back"><h3>${name}</h3><p>${text}</p>
        <a href="${INSTA}" target="_blank" rel="noopener">Ask price on DM →</a></div>
    </div>
  </div>`).join("");

$$(".flip").forEach(card => {
  const turn = e => { if (!e.target.closest("a")) card.classList.toggle("turned"); };
  card.addEventListener("click", turn);
  card.addEventListener("keydown", e => { if (e.key === "Enter") turn(e); });
});

// Scroll down = runway moves sideways
const runway = $("#runway"), track = $("#track");
let distance = 0;
function sizeRunway() {
  if (calm) return;
  distance = Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
  runway.style.height = innerHeight + distance + "px";
  moveRunway();
}
function moveRunway() {
  if (calm) return;
  const x = Math.min(distance, Math.max(0, -runway.getBoundingClientRect().top));
  track.style.transform = `translateX(${-x}px)`;
}
addEventListener("scroll", moveRunway, { passive: true });
addEventListener("resize", sizeRunway);
addEventListener("load", sizeRunway);
sizeRunway();

// Online listings: [name, price text, price number, moods, link]
const find = q => "https://www.google.com/search?q=" + encodeURIComponent(q);
const online = [
  ["Celebrity Style Western Party Outfit", "₹1,549 · Arhams Online Fashion Store", 1549, ["party", "wedding"], find("Arhams Celebrity Style Western Party Outfit")],
  ["Premium Sequence Western Dress", "₹2,650 · Tanom Closet", 2650, ["party"], find("Tanom Closet Premium Sequence Western Dress")],
  ["Heritage Western Shirt", "₹7,990 · Monks of Method", 7990, ["casual"], find("Monks of Method Heritage Western Shirt")],
  ["Beth Co-ord Set", "₹9,200 · Stitch Stories", 9200, ["party", "casual"], find("Stitch Stories Beth Co-ord Set")],
  ["Embroidered Western Shirt × Stetson", "₹30,506.52 – ₹39,520 · The Great", 30506, ["casual"], find("The Great Embroidered Western Shirt Stetson")],
  ["Western Outfits", "From about ₹399–₹799 · Amazon.in", 399, ["party", "casual", "wedding"], "https://www.amazon.in/s?k=western+outfit+for+women"],
  ["Western Wear", "Budget range · Meesho", 399, ["party", "casual", "wedding"], "https://www.meesho.com/search?q=western%20wear%20for%20women"]
];
const local = [
  ["Party Wear", "Bodycon and mesh dresses"],
  ["Daily Wear", "Tops, jeans and short kurtis"],
  ["Matching Sets", "Co-ords and Indo-western"]
];

const card = (name, info, url, label, i) => `
  <article class="card" style="animation-delay:${i * .08}s">
    <h3>${name}</h3><p class="price">${info}</p>
    <a href="${url}" target="_blank" rel="noopener">${label} →</a>
  </article>`;

function showTab(tab) {
  $("#cards").innerHTML = tab === "local"
    ? local.map((l, i) => card(l[0], l[1], INSTA, "Price on DM", i)).join("")
    : online.map((o, i) => card(o[0], o[1], o[4], "View", i)).join("");
  $$(".toggle button").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
}
$$(".toggle button").forEach(b => b.onclick = () => showTab(b.dataset.tab));
showTab("local");

// 3-tap stylist
const steps = [
  { q: "What's the occasion?", a: [["Party", "party"], ["College / Everyday", "casual"], ["Wedding function", "wedding"]] },
  { q: "Pick your vibe", a: [["Bold", "a party dress"], ["Matched", "a co-ord set"], ["Relaxed", "a top with baggy jeans"], ["Fusion", "an Indo-western set"]] },
  { q: "Your budget?", a: [["Under ₹2,000", 2000], ["Under ₹5,000", 5000], ["Under ₹10,000", 10000], ["No limit", Infinity]] }
];
let step = 0, answers = [];

function ask() {
  $$(".dots i").forEach((d, i) => d.classList.toggle("done", i < step));
  const box = $("#options");
  box.innerHTML = "";

  if (step === steps.length) {
    const [mood, style, budget] = answers;
    const picks = online.filter(o => o[3].includes(mood) && o[2] <= budget).slice(0, 2);
    $("#question").textContent = `Try ${style}!`;
    box.innerHTML =
      `<p style="width:100%">DM Top Notch for current options. Online ideas for your occasion and budget:</p>` +
      picks.map(p => `<p style="width:100%"><a href="${p[4]}" target="_blank" rel="noopener"><b>${p[0]}</b></a><br>${p[1]}</p>`).join("") +
      `<button>Start again</button>`;
    box.querySelector("button").onclick = () => { step = 0; answers = []; ask(); };
    return;
  }

  $("#question").textContent = steps[step].q;
  steps[step].a.forEach(([label, value], i) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.style.animationDelay = i * .08 + "s";
    b.onclick = () => { answers.push(value); step++; ask(); };
    box.append(b);
  });
}
ask();

// Fabric panels
$$(".panel").forEach(p => ["click", "mouseenter"].forEach(ev =>
  p.addEventListener(ev, () => {
    $$(".panel").forEach(x => x.classList.remove("active"));
    p.classList.add("active");
  })));

// Cursor ring
addEventListener("pointermove", e =>
  $(".cursor").style.transform = `translate(${e.clientX}px, ${e.clientY}px)`);

// Open / closed in Indian time
const hour = +new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Kolkata" }).format(new Date());
$("#status").textContent = hour >= 11 && hour < 21 ? "● Open now" : "● Closed now · opens 11 AM";

// Reveal on scroll
const io = new IntersectionObserver(list => list.forEach(x => {
  if (x.isIntersecting) x.target.classList.add("show");
}), { threshold: .15 });
$$(".reveal").forEach(el => io.observe(el));