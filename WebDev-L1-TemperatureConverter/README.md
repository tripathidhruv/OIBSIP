# Thermo: Temperature Converter

**Oasis Infobyte SIP · Web Development & Designing · Level 1, Task 3**<br>
**Built by:** Dhruv Tripathi

An interactive tool that converts a temperature between **Celsius, Fahrenheit and Kelvin** and shows all three at once. It uses the same design language as my portfolio at [dhruvprotfolio.vercel.app](https://dhruvprotfolio.vercel.app/), and the background glow and thermometer change colour with the temperature: cold blue, mild violet, hot orange.

**Tech stack:** HTML5, CSS3, vanilla JavaScript. No libraries.

## Live demo

_Add your deployed link here (GitHub Pages / Vercel / Netlify)._

## Screenshots

_Add `screenshots/desktop.png`, `screenshots/mobile.png` and `screenshots/error.png` here._

## Feature checklist

| Requirement | How it's done |
|---|---|
| Numeric input with validation | Text input with `inputmode="decimal"`. A regex accepts only plain decimals (`12`, `-4.5`, `.75`) and rejects text, `1.2.3`, hex, `NaN` and so on with a clear error message |
| Input unit selector | Radio buttons styled as a segmented control: °C / °F / K |
| All output units shown together | Three result cards (Celsius, Fahrenheit, Kelvin); the input unit is highlighted |
| Convert button | Clicking **Convert** (or pressing Enter) runs the calculation |
| Result display with unit labels | Each card shows the value plus its unit; values count up with an ease-out animation |
| Absolute zero handling | Values below −273.15 °C, −459.67 °F or 0 K show a friendly error instead of a result |
| Clean, centred layout | Single centred column, responsive down to small phones |

**Real-time validation:** the error message updates as you type and when you switch units, because the absolute-zero limit depends on the unit.

## Personal touches

- **Quick picks:** one-tap presets for absolute zero, a Nashik winter morning, body temperature, Nashik in May and boiling chai
- **A one-line comment for each result**, written in my own voice ("Hoodie weather, like a Nashik December morning.")
- **Heat-reactive glow:** the page background, logo dot and thermometer shift colour with the converted temperature

## Formulas

```
°C → °F : F = C × 9/5 + 32
°F → °C : C = (F − 32) × 5/9
°C → K  : K = C + 273.15
K  → °C : C = K − 273.15
```

All conversions go through Celsius and are rounded to 2 decimal places.

## Tests

The conversion and validation logic is pure JavaScript, so it is tested with Node and no extra packages:

```bash
node test.js
```

The tests cover known conversions, rejected and accepted inputs, and the absolute-zero limit in every unit.

## Run locally

Open `index.html` in a browser. No build step needed.

## Folder structure

```
WebDev-L1-TemperatureConverter/
├── index.html
├── style.css
├── script.js
├── test.js
└── README.md
```
