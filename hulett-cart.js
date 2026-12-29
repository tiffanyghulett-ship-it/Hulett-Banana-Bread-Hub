/* Hulett Banana Bread Hub — Shopping Cart */
(() => {
"use strict";
 
const PHONE = "9729481083";
const cart = [];
const money = amount => "$" + amount.toFixed(2);
const menu = [];
 
// Read each loaf's sizes, base prices and optional mix-in prices from its menu card.
document.querySelectorAll("#menu article.hub-loaf").forEach(card => {
  const name = card.querySelector("h3")?.textContent.trim();
  const options = Array.from(card.querySelectorAll(".hub-price"), row => ({
    label: row.querySelector("span")?.textContent.trim(),
    price: Number((row.querySelector("strong")?.textContent || "").replace(/[^\d.]/g, "")),
    mixInPrice: Number(row.dataset.mixInPrice ?? 2)
  })).filter(option => option.label && option.price > 0);
 
  if (name && options.length) {
    menu.push({ name, options });
  }
});
 
document.querySelectorAll(".fall-favorites .seasonal-card").forEach(card => {
  const name = card.querySelector("h3")?.textContent.trim();
  const badge = card.querySelector(".fall-badge")?.textContent.trim();
  const image = card.querySelector("img")?.getAttribute("src") || "";
 
  // The image check also recognizes the original Coming Soon card
  // while the updated homepage is being published.
  if (card.hasAttribute("data-coming-soon") ||
      /coming soon/i.test(badge || "") ||
      /comingsoon/i.test(image)) return;
 
  const priceText = card.querySelector(".seasonal-price")?.textContent || "";
  const price = Number(priceText.replace(/[^\d.]/g, ""));
  if (name && price > 0) {
    menu.push({ name, options: [{ label: "Featured loaf", price, mixInPrice: 2 }] });
  }
});
 
if (!menu.length) return;
 
const style = document.createElement("style");
style.textContent = `
  #hub-shop {background:#fffdf8;border-top:2px solid #b78422;padding:52px 0}
  #hub-shop .hub-inner {width:min(1050px,92%);margin:auto}
  #hub-shop h2,#hub-shop h3 {font-family:Georgia,serif;color:#603c29}
  #hub-shop h2 {text-align:center;font-size:clamp(2rem,5vw,3.3rem)}
  #hub-shop .hub-sub {text-align:center;color:#603c29;margin-bottom:28px}
  #hub-shop .hub-layout {display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:stretch}
  #hub-shop .hub-panel {border:1px solid #e9ddc9;background:#fbf7ef;border-radius:22px;padding:20px;min-width:0}
  #hub-shop label {display:block;font-weight:600;margin:12px 0 5px}
  #hub-shop select,#hub-shop input,#hub-shop textarea {width:100%;padding:12px;border:1px solid #cdbb9d;border-radius:10px;background:white;color:#603c29;font:inherit;box-sizing:border-box}
  #hub-shop .hub-checks {display:flex;flex-wrap:wrap;gap:12px;margin:12px 0}
  #hub-shop .hub-checks label {font-weight:400;margin:0;display:flex;align-items:center;gap:6px}
  #hub-shop .hub-checks input {width:auto}
  #hub-shop .hub-finishing-options {display:grid;grid-template-columns:1fr}
  #hub-shop .hub-finishing-options label {align-items:flex-start;min-width:0}
  #hub-shop .hub-finishing-options input {flex:none;margin-top:0.35em;accent-color:#b78422}
  #hub-shop [hidden] {display:none !important}
  #hub-shop .hub-secret {border:1px solid #b78422;border-radius:14px;background:#fffdf8;padding:14px;margin:16px 0;color:#603c29}
  #hub-shop .hub-secret h3 {font:700 1.1rem Georgia,serif;margin:0 0 6px}
  #hub-shop .hub-secret fieldset {border:0;padding:0;margin:12px 0 0;min-width:0}
  #hub-shop .hub-secret legend {font-weight:600;padding:0}
  #hub-shop .hub-secret .hub-checks {display:grid;gap:9px;margin:8px 0 4px}
  #hub-shop .hub-secret .hub-small {margin:0}
  #hub-shop .hub-secret .hub-checks label {align-items:flex-start}
  #hub-shop .hub-secret .hub-checks input {flex:none;margin-top:0.3em}
  #hub-shop .hub-secret-description {display:block;font-size:.83rem;line-height:1.45;margin-top:3px;color:#603c29}
  #hub-shop button {border:0;background:#b78422;color:white;border-radius:99px;padding:13px 20px;font:700 .85rem Georgia,serif;cursor:pointer;margin-top:14px}
  #hub-shop .hub-remove {background:transparent;color:#603c29;text-decoration:underline;padding:4px;margin:0}
  #hub-shop .hub-item {border-bottom:1px solid #e9ddc9;padding:10px 0}
  #hub-shop .hub-small {font-size:.83rem;color:#603c29}
  #hub-shop .hub-total {font-size:1.3rem;font-weight:700;margin-top:18px}
  #hub-shop .hub-note {font-size:.85rem;color:#603c29;margin-top:14px}
  #hub-first-discount {font-size:13px;line-height:1.5;color:#603c29}
  @media(max-width:750px){#hub-shop .hub-layout{grid-template-columns:1fr}}
`;
document.head.appendChild(style);
 
const section = document.createElement("section");
section.id = "hub-shop";
section.innerHTML = `
  <div class="hub-inner">
    <h2>Build Your Banana Bread Order</h2>
    <p class="hub-sub">Add as many loaves as you'd like. Payment is not collected until approval.</p>
    <div class="hub-layout">
      <div class="hub-panel">
        <h3>Choose Your Bread</h3>
        <label for="hub-bread">Loaf / Flavor</label>
        <select id="hub-bread"></select>
        <label for="hub-size">Size</label>
        <select id="hub-size"></select>
 
        <label id="hub-add-ins-label">Add-Ins (+$2 each per loaf)</label>
        <div class="hub-checks" id="hub-add-ins">
          <label><input type="checkbox" value="Walnuts"> Walnuts</label>
          <label><input type="checkbox" value="Pecans"> Pecans</label>
          <label><input type="checkbox" value="Chocolate chips"> Chocolate chips</label>
          <label><input type="checkbox" value="Macadamia nuts"> Macadamia nuts</label>
          <label><input type="checkbox" value="Raisins"> Raisins</label>
          <label><input type="checkbox" value="Hazelnuts"> Hazelnuts</label>
        </div>
 
        <div id="hub-secret" class="hub-secret" hidden>
          <h3>Butters’ Secret</h3>
          <p class="hub-small">Customize your selected mix-ins at no additional charge.</p>
          <fieldset id="hub-secret-hazelnuts" hidden disabled>
            <legend>Hazelnut Preference</legend>
            <div class="hub-checks">
              <label><input type="radio" name="hub-hazelnut-preference" value="Nutty Nutella Dream"><span><strong>Nutty Nutella Dream</strong><span class="hub-secret-description">Hazelnuts paired with creamy Nutella.</span></span></label>
              <label><input type="radio" name="hub-hazelnut-preference" value="Nutty Cinnamon Bliss"><span><strong>Nutty Cinnamon Bliss</strong><span class="hub-secret-description">Hazelnuts paired with our Signature Cinnamon Blend.</span></span></label>
            </div>
          </fieldset>
          <fieldset id="hub-secret-raisins" hidden disabled>
            <legend>Raisin Preference</legend>
            <div class="hub-checks">
              <label><input type="radio" name="hub-raisin-preference" value="Cinnamon Raisin Delight"><span><strong>Cinnamon Raisin Delight</strong><span class="hub-secret-description">Raisins paired with our Signature Cinnamon Blend.</span></span></label>
              <label><input type="radio" name="hub-raisin-preference" value="Classic Raisin Delight"><span><strong>Classic Raisin Delight</strong><span class="hub-secret-description">Raisins without our Signature Cinnamon Blend.</span></span></label>
            </div>
          </fieldset>
        </div>
 
        <label id="hub-finishing-label">Finishing Touch Preference</label>
        <div class="hub-checks hub-finishing-options" role="radiogroup" aria-labelledby="hub-finishing-label">
          <label><input type="radio" name="hub-finishing-touch" id="hub-included-topping" value="included" checked> Keep my loaf's included finishing touch</label>
          <label><input type="radio" name="hub-finishing-touch" id="hub-extra-topping" value="extra"> Add more of my loaf's finishing touch (+$1.00)</label>
          <label><input type="radio" name="hub-finishing-touch" id="hub-no-topping" value="none"> I prefer no finishing touch</label>
        </div>
        <p class="hub-small">One complimentary finishing touch is included with all loaves. Selecting no finishing touch does not change the price.</p>
 
        <label>Is this your first order with Hulett Banana Bread Hub?</label>
        <div class="hub-checks">
          <label><input type="radio" name="hub-first-time" value="Yes"> Yes</label>
          <label><input type="radio" name="hub-first-time" value="No"> No</label>
        </div>
        <p id="hub-first-discount" hidden>Welcome! As a first-time customer, you'll receive 20% off your first order. Your discount will be applied manually when your order is reviewed and confirmed.</p>
 
        <label for="hub-qty">Quantity</label>
        <input id="hub-qty" type="number" min="1" max="50" value="1">
        <button type="button" id="hub-add">Add to Cart</button>
      </div>
 
      <div class="hub-panel">
        <h3>Your Cart</h3>
        <div id="hub-items">Your cart is empty.</div>
        <div id="hub-total" class="hub-total"></div>
        <h3>Your Order Details</h3>
        <label for="hub-name">Your Name</label>
        <input id="hub-name" autocomplete="name">
        <label for="hub-phone">Phone Number</label>
        <input id="hub-phone" type="tel" autocomplete="tel">
        <label for="hub-method">Pickup or Delivery</label>
        <select id="hub-method">
          <option value="Pickup">Pickup</option>
          <option value="Delivery">Delivery (+$5)</option>
        </select>
        <label for="hub-date">Preferred Date</label>
        <input id="hub-date" type="date">
        <label for="hub-time">Preferred Time</label>
        <input id="hub-time" type="time">
        <label for="hub-notes">Special Requests / Allergies</label>
        <textarea id="hub-notes" rows="3"></textarea>
        <button type="button" id="hub-send">Text My Order Request</button>
        <p class="hub-note">Your Messages app will open with your order. Tap Send to submit your request. Orders must be approved before payment.</p>
      </div>
    </div>
  </div>
`;
 
const target = document.getElementById("order") || document.querySelector("footer");
if (target) target.before(section);
else document.body.appendChild(section);
 
const field = id => section.querySelector("#" + id);
const bread = field("hub-bread");
const size = field("hub-size");
const includedFinishingTouch = field("hub-included-topping");
const finishingTouch = field("hub-extra-topping");
const noFinishingTouch = field("hub-no-topping");
 
menu.forEach((item, index) => bread.add(new Option(item.name, String(index))));
 
function selectedOption() {
  return menu[Number(bread.value)].options[Number(size.value)];
}
 
function updateMixInPrice() {
  field("hub-add-ins-label").textContent = "Add-Ins (+$" + selectedOption().mixInPrice + " each per loaf)";
}
 
function updateSizes() {
  size.replaceChildren();
  const options = menu[Number(bread.value)].options;
  options.forEach((option, index) => {
    size.add(new Option(`${option.label} — ${money(option.price)}`, String(index)));
  });
  // Keep the original full-sized Classic as the default selection.
  const originalIndex = options.findIndex(option => option.label.startsWith("Hub Original"));
  if (originalIndex >= 0) size.value = String(originalIndex);
  updateMixInPrice();
}
 
bread.addEventListener("change", updateSizes);
size.addEventListener("change", updateMixInPrice);
updateSizes();
 
// Reveal each Butters' Secret preference only when its mix-in is selected.
const secretGroups = [
  { mixIn: "Hazelnuts", id: "hub-secret-hazelnuts", label: "Hazelnut Preference" },
  { mixIn: "Raisins", id: "hub-secret-raisins", label: "Raisin Preference" }
];
 
function updateSecretOptions() {
  const selected = new Set(Array.from(
    field("hub-add-ins").querySelectorAll("input:checked"),
    input => input.value
  ));
  let visible = false;
  secretGroups.forEach(group => {
    const panel = field(group.id);
    const active = selected.has(group.mixIn);
    panel.hidden = !active;
    panel.disabled = !active;
    if (active) visible = true;
    else panel.querySelectorAll("input").forEach(input => { input.checked = false; });
  });
  field("hub-secret").hidden = !visible;
}
 
field("hub-add-ins").addEventListener("change", updateSecretOptions);
updateSecretOptions();
 
// The radio group allows exactly one finishing-touch preference at a time.
 
section.querySelectorAll('input[name="hub-first-time"]').forEach(input => {
  input.addEventListener("change", () => {
    field("hub-first-discount").hidden = input.value !== "Yes";
  });
});
 
function total() {
  const subtotal = cart.reduce((sum, item) => sum + item.unit * item.qty, 0);
  const delivery = cart.length && field("hub-method").value === "Delivery" ? 5 : 0;
  return subtotal + delivery;
}
 
function render() {
  const items = field("hub-items");
  items.replaceChildren();
 
  cart.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "hub-item";
 
    const title = document.createElement("strong");
    title.textContent = item.name;
 
    const details = document.createElement("div");
    details.className = "hub-small";
    const descriptions = [item.size, ...item.extras, ...item.secretPreferences];
    if (item.extraTopping) descriptions.push("Extra finishing touch");
    if (item.noTopping) descriptions.push("No finishing touch");
    if (!item.extraTopping && !item.noTopping) descriptions.push("Included finishing touch");
    details.textContent = descriptions.join(" · ");
 
    const amount = document.createElement("div");
    amount.append(money(item.unit * item.qty) + " ");
 
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "hub-remove";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      cart.splice(index, 1);
      render();
    });
 
    amount.append(remove);
    row.append(title, " × " + item.qty, details, amount);
    items.append(row);
  });
 
  if (!cart.length) items.textContent = "Your cart is empty.";
  field("hub-total").textContent = cart.length ? "Estimated Total: " + money(total()) : "";
}
 
field("hub-add").addEventListener("click", () => {
  const item = menu[Number(bread.value)];
  const option = selectedOption();
  const qty = Number(field("hub-qty").value);
 
  if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
    alert("Choose a quantity between 1 and 50.");
    return;
  }
 
  const checked = Array.from(field("hub-add-ins").querySelectorAll("input:checked"));
  const extras = checked.map(input => input.value);
  const secretPreferences = [];
 
  // Require a preference only for mix-ins selected for this loaf.
  for (const group of secretGroups) {
    if (!extras.includes(group.mixIn)) continue;
    const panel = field(group.id);
    const preference = panel.querySelector("input:checked");
    if (!preference) {
      alert("Please choose your " + group.label.toLowerCase() + ".");
      panel.querySelector("input").focus();
      return;
    }
    secretPreferences.push(group.label + ": " + preference.value);
  }
 
  const noTopping = noFinishingTouch.checked;
  const extraTopping = !noTopping && finishingTouch.checked;
 
  cart.push({
    name: item.name,
    size: option.label,
    extras,
    secretPreferences,
    extraTopping,
    noTopping,
    qty,
    unit: option.price + extras.length * option.mixInPrice + (extraTopping ? 1 : 0)
  });
 
  checked.forEach(input => { input.checked = false; });
  updateSecretOptions();
  includedFinishingTouch.checked = true;
  field("hub-qty").value = "1";
  render();
});
 
field("hub-method").addEventListener("change", render);
 
const now = new Date();
field("hub-date").min = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  .toISOString().slice(0, 10);
 
field("hub-send").addEventListener("click", () => {
  if (!cart.length) {
    alert("Add at least one loaf to your cart.");
    return;
  }
 
  for (const id of ["hub-name", "hub-phone", "hub-date", "hub-time"]) {
    if (!field(id).value.trim()) {
      alert("Please complete all required order details.");
      field(id).focus();
      return;
    }
  }
 
  const firstTime = section.querySelector('input[name="hub-first-time"]:checked');
  const lines = [
    "NEW HULETT BANANA BREAD ORDER REQUEST",
    "Name: " + field("hub-name").value.trim(),
    "Phone: " + field("hub-phone").value.trim(),
    "Method: " + field("hub-method").value,
    "Date: " + field("hub-date").value,
    "Time: " + field("hub-time").value,
    "First-Time Customer: " + (firstTime?.value || "Not selected"),
    ...cart.map((item, index) =>
      `${index + 1}. ${item.name} — ${item.size} — Qty ${item.qty}` +
      (item.extras.length ? " — Extras: " + item.extras.join(", ") : "") +
      (item.secretPreferences.length ? " — Butters' Secret: " + item.secretPreferences.join("; ") : "") +
      (item.extraTopping ? " — Extra finishing touch (+$1 per loaf)" : "") +
      (item.noTopping ? " — No finishing touch" : "") +
      (!item.extraTopping && !item.noTopping ? " — Included finishing touch" : "") +
      ` — ${money(item.unit * item.qty)}`
    ),
    field("hub-method").value === "Delivery" ? "Delivery Fee: $5.00" : "",
    "ESTIMATED TOTAL: " + money(total()),
    "Notes / Allergies: " + (field("hub-notes").value.trim() || "None provided"),
    "Please confirm availability and final total."
  ];
 
  const body = encodeURIComponent(lines.filter(Boolean).join("\n"));
  window.location.href = `sms:${PHONE}&body=${body}`;
});
 
document.querySelectorAll('a[href^="sms:"]').forEach(link => {
  link.href = "#hub-shop";
  if (link.classList.contains("mobile")) link.textContent = "Build Your Order";
});
 
render();
})();
