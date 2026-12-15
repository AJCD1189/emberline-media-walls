"use strict";
const $ = (s) => document.querySelector(s);
const root = $("#workspace");
const key = "aj.v1.emberline-media-walls";
const escapeHTML = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
let toast;
function notify(text) {
  $("#notice").textContent = text;
  clearTimeout(toast);
  toast = setTimeout(() => ($("#notice").textContent = ""), 3200);
}
function load(defaults) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? defaults;
  } catch {
    return defaults;
  }
}
function save(value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    notify("Browser storage is full or disabled. Changes are temporary.");
  }
}
const usd = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const tabs = (items, active) =>
  items
    .map(
      (v, i) =>
        `<button type="button" data-tab="${i}" aria-pressed="${active === i}">${escapeHTML(v)}</button>`,
    )
    .join("");
function artwork(content, background = "var(--tint)") {
  return `<svg viewBox="0 0 360 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="360" height="240" fill="${background}"/>${content}</svg>`;
}

const services = [
  [
    "Floating",
    "Slim surround and inset display.",
    "1800",
    "2",
    "Plan space for a cable route.",
  ],
  [
    "Studio",
    "A wide surround with storage panels.",
    "2650",
    "3",
    "Allow room for audio equipment.",
  ],
  [
    "Hearth",
    "A fireplace feature without a screen.",
    "2100",
    "2",
    "Finish samples are illustrative only.",
  ],
];
const finishes = ["Clay", "Sage", "Plum", "Ochre"];
const choiceLabel = "Panel color";
const measure = "sample workdays";
const caption = "Room concept";

let { index, variant, qty } = load({ index: 0, variant: 0, qty: 1 });
function render() {
  const [title, details, price, duration, tip] = services[index];
  const color = ["#e28369", "#6c9c95", "#997bb6", "#ceb059"][variant % 4];
  const art = artwork(
    `<g stroke="#22252c" stroke-width="3" fill="${color}" stroke-linejoin="round"><rect x="27" y="20" width="306" height="200" rx="2"/><path d="M80 22v198m200-198v198" fill="none"/>${index !== 2 ? '<rect x="96" y="42" width="168" height="89" fill="#272734"/><path d="M110 118l46-53 22 27 25-18 45 44" fill="#666d8d"/>' : ""}<rect x="97" y="150" width="168" height="47" fill="#35313a"/>${Array.from({ length: 8 }, (_, j) => `<path transform="translate(${110 + j * 20} 190)" d="M0 0Q-10-9 0-26Q18-10 9 0" fill="#ff9e47" stroke="none"/>`).join("")}</g>`,
  );
  const sample = measure === "concept";
  const count = +price * qty;
  const summary =
    title +
    " / " +
    finishes[variant] +
    (sample ? "" : " / " + qty + " × " + usd(+price) + " = " + usd(count));
  root.innerHTML = `<div class="tools">${tabs(
    services.map((a) => a[0]),
    index,
  )}</div>
 <div class="split"><div class="stack">${art}<div class="eyebrow">${caption}</div><h2>${title}</h2><p>${details}</p><details><summary>More about this option</summary><p>${tip}</p></details></div>
 <div class="panel"><small>${sample ? "Concept explorer" : "Your selection"}</small><label>${choiceLabel}<select id="finish">${finishes.map((s, j) => `<option value="${j}" ${j === variant ? "selected" : ""}>${s}</option>`).join("")}</select></label>
 ${sample ? `<h3>${finishes[variant]}</h3><p>${["Scan the featured cards and compare the layout.", "Use the tabs to move between sections.", "Expand the details under the illustration."][variant]}</p>` : `<div class="row"><span>Quantity</span><div class="tools"><button id="minus" aria-label="Decrease" ${qty === 1 ? "disabled" : ""}>−</button><b>${qty}</b><button id="plus" aria-label="Increase" ${qty >= 8 ? "disabled" : ""}>+</button></div></div><div class="row"><span>Sample total</span><h3>${usd(count)}</h3></div><p>${duration * qty} ${measure} · ${finishes[variant]}</p>`}
 <button class="primary" id="pin">${sample ? "Preview selection" : "Save summary"}</button><div id="summary" role="status"></div></div></div>`;
  $("#finish").onchange = (e) => {
    variant = +e.target.value;
    update();
  };
  $("#pin").onclick = () => {
    const box = $("#summary");
    box.textContent = summary;
    if (!sample) {
      const a = document.createElement("a");
      a.href =
        "data:text/plain;charset=utf-8," +
        encodeURIComponent(
          document.title +
            "\n" +
            summary +
            "\nPortfolio demonstration only. No order submitted.",
        );
      a.download = key + ".txt";
      a.textContent = "Download summary";
      box.append(document.createElement("br"), a);
    }
  };
}
function update() {
  if (measure !== "concept") save({ index, variant, qty });
  render();
}
root.onclick = (e) => {
  const b = e.target;
  if (b.dataset.tab !== undefined) index = +b.dataset.tab;
  else if (b.id === "minus" || b.id === "plus") qty += b.id === "plus" ? 1 : -1;
  else return;
  update();
};
render();
