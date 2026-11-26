/* =========================================================
   Thermo: temperature converter (vanilla JavaScript)
   Pure conversion logic first, DOM wiring below.
   ========================================================= */

// Lowest physically possible value in each unit.
const ABSOLUTE_ZERO = { C: -273.15, F: -459.67, K: 0 };
const UNIT_SYMBOL = { C: "°C", F: "°F", K: "K" };

// Accepts plain decimals like 12, -4.5, +.75, 98.6 and nothing else.
const NUMBER_PATTERN = /^[+-]?(\d+(\.\d*)?|\.\d+)$/;

function toCelsius(value, unit) {
  if (unit === "F") return (value - 32) * 5 / 9;
  if (unit === "K") return value - 273.15;
  return value;
}

// Round to 2 decimals and turn -0 into 0.
function round2(n) {
  return Math.round(n * 100) / 100 + 0;
}

function convertAll(value, unit) {
  const c = toCelsius(value, unit);
  return {
    C: round2(c),
    F: round2(c * 9 / 5 + 32),
    K: round2(c + 273.15),
  };
}

// Returns { ok: true, value } or { ok: false, error }.
function validate(raw, unit) {
  const text = raw.trim();
  if (text === "") return { ok: false, error: "Enter a temperature to convert." };
  if (!NUMBER_PATTERN.test(text)) {
    return { ok: false, error: `"${text}" isn't a number. Use digits, an optional minus sign and a decimal point.` };
  }
  const value = parseFloat(text);
  if (value < ABSOLUTE_ZERO[unit]) {
    return {
      ok: false,
      error: `Nothing gets colder than absolute zero (${ABSOLUTE_ZERO[unit]} ${UNIT_SYMBOL[unit]}). Try a higher value.`,
    };
  }
  return { ok: true, value };
}

// A one-line comment for the result, in my own words.
function verdict(celsius) {
  if (celsius <= -273.15) return "Absolute zero. Even atoms stop moving here.";
  if (celsius < -50) return "Colder than anything Nashik will ever see.";
  if (celsius < 0) return "Below freezing. Water turns to ice.";
  if (celsius < 15) return "Hoodie weather, like a Nashik December morning.";
  if (celsius < 25) return "Pleasant. Perfect for a walk across campus.";
  if (celsius < 35) return "Warm. Grab something cold between lectures.";
  if (celsius >= 36 && celsius <= 37.5) return "Normal human body temperature. All good.";
  if (celsius < 45) return "Nashik in May. Stay indoors and drink water.";
  if (celsius < 100) return "Hot enough to burn. Handle with care.";
  return "Water boils at 100 °C. Chai is ready.";
}

// Let Node load this file for tests (see test.js).
if (typeof module !== "undefined") {
  module.exports = { toCelsius, convertAll, validate, verdict, round2 };
}

/* ---------------- DOM wiring ---------------- */
if (typeof document !== "undefined") {
  const form = document.getElementById("converter");
  const input = document.getElementById("temp");
  const errorEl = document.getElementById("error");
  const results = document.getElementById("results");
  const fill = document.getElementById("fill");
  const verdictEl = document.getElementById("verdict");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const selectedUnit = () => form.querySelector('input[name="unit"]:checked').value;

  function showError(message) {
    errorEl.textContent = message;
    input.classList.toggle("invalid", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  // Real-time validation while typing (an empty field is only flagged on submit).
  function liveValidate() {
    if (input.value.trim() === "") return showError("");
    const check = validate(input.value, selectedUnit());
    showError(check.ok ? "" : check.error);
  }

  function format(n) {
    return n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
  }

  // Count the number up from its previous value with an ease-out curve.
  function animateNumber(el, to) {
    const from = parseFloat(el.dataset.value || "0");
    el.dataset.value = to;
    if (reduceMotion) { el.textContent = format(to); return; }
    const start = performance.now();
    const duration = 700;
    function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = format(round2(from + (to - from) * eased));
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Background glow and thermometer react to how hot it is:
  // blue (cold) -> violet (mild) -> orange (hot).
  function setHeat(celsius) {
    const heat = Math.min(Math.max((celsius + 20) / 70, 0), 1); // -20 °C .. 50 °C
    const blue = [77, 141, 255], violet = [124, 74, 235], orange = [255, 122, 69];
    const [a, b, t] = heat < 0.5 ? [blue, violet, heat * 2] : [violet, orange, (heat - 0.5) * 2];
    const rgb = a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(", ");
    document.documentElement.style.setProperty("--heat-rgb", rgb);
    fill.style.setProperty("--fill", `${8 + heat * 92}%`);
  }

  function convert() {
    const unit = selectedUnit();
    const check = validate(input.value, unit);
    if (!check.ok) {
      showError(check.error);
      input.focus();
      return;
    }
    showError("");
    const out = convertAll(check.value, unit);

    results.hidden = false;
    results.classList.remove("pop");
    void results.offsetWidth; // restart the entrance animation
    results.classList.add("pop");

    for (const u of ["C", "F", "K"]) {
      animateNumber(document.getElementById(`out-${u}`), out[u]);
      results.querySelector(`.result[data-unit="${u}"]`).classList.toggle("is-input", u === unit);
    }
    verdictEl.textContent = verdict(out.C);
    setHeat(out.C);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    convert();
  });
  input.addEventListener("input", liveValidate);
  form.querySelectorAll('input[name="unit"]').forEach((r) => r.addEventListener("change", liveValidate));

  // Quick-pick chips fill the form and convert straight away.
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      input.value = chip.dataset.value;
      document.getElementById(`unit-${chip.dataset.unit.toLowerCase()}`).checked = true;
      convert();
    });
  });
}
