# Tankování — fuel log for two cars (PWA)

A phone app for logging refuelling of two cars: price, litres, place, distance, consumption and odometer.
Installs on an iPhone from Safari, works offline, no server, no account.

**Live app:** https://oleksii234.github.io/tankovani/

> The interface is in Czech. Installation guide for the user: [README.cs.md](README.cs.md).

| Choose a car | Car overview |
|---|---|
| <img src="docs/cars.png" width="280" alt="Car selection screen"> | <img src="docs/car.png" width="280" alt="Odometer, monthly and total fuel statistics"> |

<sub>Demo data.</sub>

## Features

- **Two cars**, picked on every start so a refuelling never lands on the wrong one; names can be changed.
- **Odometer:** enter it once, every refuelling adds the distance driven since the previous one.
- **Statistics:** spending this month and in total, litres, average price per litre, cost per kilometre.
- **Consumption** calculated from litres and distance, shown next to the car's on-board computer value.
- **Excel export** with one sheet per car — doubles as a backup.
- **Four languages** — Czech, English, Russian, Ukrainian — switched with the 🌐 button. Existing users keep Czech,
  new users get their phone's language.
- **Private by design:** data stays in the browser's `localStorage` on the phone.

## Tech stack

- Vanilla JavaScript (ES modules), HTML, CSS — no framework, no build step
- Progressive Web App: web manifest + service worker (offline)
- [ExcelJS](https://github.com/exceljs/exceljs) (bundled in `vendor/`, MIT) for `.xlsx` export
- Node.js built-in test runner
- GitHub Pages hosting

## Run locally

```bash
python -m http.server 8765
```

Then open http://localhost:8765.

## Tests

```bash
node --test tests/calc.test.mjs
```

`tests/excel.test.mjs` additionally needs ExcelJS: install `exceljs` into any folder and set `EXCELJS_DIR` to it.

After changing app files, bump `CACHE` in `sw.js`. Icons are generated with `python tools/make_icons.py`.
