// app.js — rozhraní. Data se ukládají jen v telefonu (localStorage).
import * as C from './calc.js';
import { buildWorkbook } from './excel.js';

const KEY = 'tankovani.v1';
const $ = (s) => document.querySelector(s);
const main = $('#main');
const overlay = $('#overlay');
const sheet = $('#sheet');

// ---------- data ----------
const DEFAULT_CARS = [
  { id: 'a', name: 'Auto 1', odo: null },
  { id: 'b', name: 'Auto 2', odo: null },
];
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.cars) && s.cars.length) return { cars: s.cars, fuels: s.fuels || [] };
  } catch { /* poškozená data — začneme znovu */ }
  return { cars: DEFAULT_CARS.map((c) => ({ ...c })), fuels: [] };
}
let state = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(state));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

// Vybrané auto platí jen do zavření aplikace — při každém spuštění se vybírá znovu.
let carId = null;
const car = () => state.cars.find((c) => c.id === carId);

// ---------- formát ----------
const nf0 = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('cs-CZ', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 2 });
const kc = (n) => (n == null || !isFinite(n) ? '—' : nf0.format(Math.round(n)) + ' Kč');
const km = (n) => (n == null || !isFinite(n) ? '—' : nf0.format(Math.round(n)) + ' km');
const l100 = (n) => (n == null || !isFinite(n) || n <= 0 ? '—' : nf1.format(n) + ' l/100 km');
const MONTHS = ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen',
  'září', 'říjen', 'listopad', 'prosinec'];
function dmy(iso) {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function parseNum(s) {
  if (s == null) return null;
  const t = String(s).trim().replace(/\s/g, '').replace(',', '.');
  if (t === '') return null;
  const n = Number(t);
  return isFinite(n) ? n : NaN;
}
const showNum = (n) => (n == null || n === 0 ? '' : String(n).replace('.', ','));

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}

// ---------- obrazovky ----------
function render() {
  const c = car();
  $('#switch').hidden = !c;
  $('#title').textContent = c ? c.name : 'Tankování';
  main.innerHTML = c ? carView(c) : pickerView();
}

function pickerView() {
  const cards = state.cars.map((c) => {
    const list = C.carFuels(state.fuels, c.id);
    const odo = C.odometer(c.odo, list);
    const last = list[list.length - 1];
    return `<button class="car-btn" data-car="${esc(c.id)}">
      <div class="name">🚗 ${esc(c.name)}</div>
      <div class="meta">${odo ? 'Tachometr: ' + km(odo.current) : 'Tachometr nezadán'}${last ? ' · naposledy ' + dmy(last.date) : ''}</div>
    </button>`;
  }).join('');
  return `<p class="muted" style="margin:0 0 12px">Na které auto teď zapisuješ?</p>
    <div class="cars">${cards}</div>
    <button class="linkbtn" data-act="rename">✏️ Přejmenovat auta</button>`;
}

function carView(c) {
  const list = C.carFuels(state.fuels, c.id);
  const odo = C.odometer(c.odo, list);
  const all = C.stats(list);
  const month = C.todayISO().slice(0, 7);
  const m = C.stats(list, month);
  const odoCard = odo
    ? `<section class="card"><h2>Tachometr <button type="button" class="btn" style="padding:6px 12px;font-size:14px" data-act="odo">Změnit</button></h2>
        <div class="big">${km(odo.current)}</div>
        <div class="big-label" style="margin-bottom:0">zadáno ${km(odo.start)} (${dmy(odo.date)}), pak se přičítají km z každého tankování</div></section>`
    : `<section class="card"><h2>Tachometr</h2>
        <p class="muted small" style="margin:0 0 10px">Zadej, kolik teď ukazuje tachometr. Po každém tankování se přičtou ujeté km.</p>
        <button class="btn wide" data-act="odo">Zadat tachometr</button></section>`;
  const items = [...list].reverse().map((f) => {
    const p = C.pricePerL(f);
    const my = C.myCons(f);
    return `<button class="item" data-edit="${esc(f.id)}">
      <span class="t">${dmy(f.date)}${f.place ? ' · ' + esc(f.place) : ''}</span><span class="r">${kc(f.total)}</span>
      <span class="s">${f.liters ? nf2.format(f.liters) + ' l' : '—'}${p ? ' · ' + nf2.format(p) + ' Kč/l' : ''}${f.kmSince ? ' · ' + km(f.kmSince) : ''}</span>
      <span class="s r">${f.cons ? 'auto ' + nf1.format(f.cons) : ''}${my ? ' · výpočet ' + nf1.format(my) : ''}</span>
      ${odo && odo.at[f.id] != null ? `<span class="s" style="grid-column:1/-1">tachometr po tankování: ${km(odo.at[f.id])}</span>` : ''}
    </button>`;
  }).join('');
  const [, mm] = month.split('-');
  return `
    <div class="actions" style="grid-template-columns:1fr"><button class="btn primary big" data-act="add">⛽ Nové tankování</button></div>
    ${odoCard}
    <section class="card"><h2>Tento měsíc <span class="muted">${MONTHS[Number(mm) - 1]}</span></h2>
      <div class="rows">
        <div class="row"><span>Zaplaceno</span><span>${kc(m.spent)}</span></div>
        <div class="row"><span>Natankováno</span><span>${nf1.format(m.liters)} l · ${m.count}×</span></div>
      </div></section>
    <section class="card"><h2>Celkem</h2>
      <div class="rows">
        <div class="row"><span>Zaplaceno</span><span>${kc(all.spent)}</span></div>
        <div class="row"><span>Natankováno</span><span>${nf1.format(all.liters)} l · ${all.count}×</span></div>
        <div class="row"><span>Ujeto mezi tankováními</span><span>${km(all.km)}</span></div>
        <div class="row"><span>Spotřeba (auto)</span><span>${l100(all.carCons)}</span></div>
        <div class="row"><span>Spotřeba (výpočet)</span><span>${l100(all.myCons)}</span></div>
        <div class="row"><span>Průměrná cena</span><span>${all.avgPrice ? nf2.format(all.avgPrice) + ' Kč/l' : '—'}</span></div>
        <div class="row"><span>Benzín na 1 km</span><span>${all.perKm ? nf2.format(all.perKm) + ' Kč' : '—'}</span></div>
      </div></section>
    ${list.length ? `<section class="card"><h2>Tankování</h2><div class="list">${items}</div></section>` : ''}
    <button class="btn wide" data-act="export">📤 Export do Excelu</button>
    <p class="muted small" style="text-align:center">Data jsou uložená jen v tomto telefonu. Občas udělej export — je to záloha.</p>`;
}

// ---------- formuláře ----------
function field(name, label, value, opts = {}) {
  const mode = opts.mode ? ` inputmode="${opts.mode}"` : '';
  const list = opts.list ? ` list="${opts.list}"` : '';
  const ph = opts.ph ? ` placeholder="${esc(opts.ph)}"` : '';
  return `<label class="field" data-f="${name}"><span>${label}</span>
    <input name="${name}" type="${opts.type || 'text'}"${mode}${list}${ph} value="${esc(value ?? '')}" enterkeyhint="next"></label>`;
}
const head = (t) => `<h3>${t}<button type="button" class="x" data-close aria-label="Zavřít">×</button></h3>`;

function openSheet(html, onSubmit, onInput) {
  sheet.innerHTML = html;
  overlay.hidden = false;
  document.body.style.overflow = 'hidden';
  sheet.onsubmit = (e) => { e.preventDefault(); onSubmit(new FormData(sheet)); };
  sheet.oninput = onInput || null;
  if (onInput) onInput();
  const first = sheet.querySelector('input[inputmode], input[name=n0]');
  if (first) setTimeout(() => first.focus(), 60);
}
function closeSheet() {
  overlay.hidden = true;
  document.body.style.overflow = '';
  sheet.innerHTML = '';
}
overlay.addEventListener('click', (e) => { if (e.target === overlay) closeSheet(); });
sheet.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) { e.preventDefault(); closeSheet(); }
});
// Enter / „Další“ přejde na další pole, na posledním uloží.
sheet.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
  const inputs = [...sheet.querySelectorAll('input:not([type=date])')];
  const i = inputs.indexOf(e.target);
  if (i >= 0 && i < inputs.length - 1) { e.preventDefault(); inputs[i + 1].focus(); }
});
function bad(name, on) {
  const f = sheet.querySelector(`[data-f="${name}"]`);
  if (f) f.classList.toggle('bad', on);
  return on;
}

function fuelForm(fuel) {
  const c = car();
  const f = fuel || { date: C.todayISO() };
  const counts = {};
  for (const x of state.fuels) if (x.place) counts[x.place] = (counts[x.place] || 0) + 1;
  const places = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  openSheet(`
    ${head(fuel ? 'Tankování' : 'Nové tankování')}
    <div class="muted small" style="margin:-6px 0 10px">🚗 ${esc(c.name)}</div>
    ${field('date', 'Datum', f.date, { type: 'date' })}
    <div class="grid2">
      ${field('total', 'Zaplaceno, Kč', showNum(f.total), { mode: 'decimal', ph: '0' })}
      ${field('liters', 'Litrů', showNum(f.liters), { mode: 'decimal', ph: '0' })}
    </div>
    ${field('pricePerL', 'Cena za litr, Kč', showNum(f.pricePerL), { mode: 'decimal', ph: 'nepovinné' })}
    ${field('place', 'Kde', f.place, { list: 'places', ph: 'např. Orlen u domu' })}
    <datalist id="places">${places.map((p) => `<option value="${esc(p)}">`).join('')}</datalist>
    <div class="muted small" style="margin:4px 0 8px">Z palubního počítače — od minulého tankování:</div>
    <div class="grid2">
      ${field('kmSince', 'Ujeto, km', showNum(f.kmSince), { mode: 'decimal', ph: '0' })}
      ${field('cons', 'Spotřeba, l/100', showNum(f.cons), { mode: 'decimal', ph: 'např. 7,5' })}
    </div>
    <div class="calc" id="calc"></div>
    <div class="sheet-actions${fuel ? '' : ' one'}">
      ${fuel ? '<button type="button" class="btn danger" data-del>Smazat</button>' : ''}
      <button type="submit" class="btn primary">Uložit</button>
    </div>`,
  (fd) => {
    const date = fd.get('date');
    const total = parseNum(fd.get('total'));
    const liters = parseNum(fd.get('liters'));
    const price = parseNum(fd.get('pricePerL'));
    const kmSince = parseNum(fd.get('kmSince'));
    const cons = parseNum(fd.get('cons'));
    let err = bad('date', !date);
    err = bad('total', total == null || isNaN(total) || total <= 0) || err;
    err = bad('liters', liters != null && (isNaN(liters) || liters < 0)) || err;
    err = bad('pricePerL', price != null && (isNaN(price) || price < 0)) || err;
    err = bad('kmSince', kmSince != null && (isNaN(kmSince) || kmSince < 0)) || err;
    err = bad('cons', cons != null && (isNaN(cons) || cons < 0 || cons > 40)) || err;
    if (err) return toast('Zkontroluj červená pole');
    const rec = { id: fuel ? fuel.id : uid(), car: c.id, date, total, liters: liters || 0,
      pricePerL: price || 0, place: String(fd.get('place') || '').trim(), kmSince: kmSince || 0,
      cons: cons || 0, ts: fuel ? fuel.ts || 0 : Date.now() };
    if (fuel) state.fuels = state.fuels.map((x) => (x.id === fuel.id ? rec : x));
    else state.fuels.push(rec);
    save(); closeSheet(); render();
    toast(fuel ? 'Změněno' : `Uloženo: ${kc(total)}`);
  },
  () => {
    // Živý výpočet spotřeby a stavu tachometru
    const g = (n) => parseNum(sheet.querySelector(`[name=${n}]`)?.value);
    const l = g('liters'), k = g('kmSince'), t = g('total'), cc = g('cons');
    const parts = [];
    if (l > 0 && k > 0) {
      const my = (l / k) * 100;
      let s = `Výpočet spotřeby: <b>${nf1.format(my)} l/100 km</b>`;
      if (cc > 0) s += ` (auto ${nf1.format(cc)}, rozdíl ${my - cc >= 0 ? '+' : ''}${nf1.format(my - cc)})`;
      parts.push(s);
    }
    if (t > 0 && l > 0) parts.push(`Vychází ${nf2.format(t / l)} Kč/l`);
    if (c.odo) {
      const date = sheet.querySelector('[name=date]')?.value || C.todayISO();
      const tmp = { id: '_tmp', car: c.id, date, kmSince: k > 0 ? k : 0, ts: fuel ? fuel.ts || 0 : Date.now() };
      const others = C.carFuels(state.fuels, c.id).filter((x) => !fuel || x.id !== fuel.id);
      const o = C.odometer(c.odo, [...others, tmp]);
      if (o && o.at._tmp != null) parts.push(`Tachometr po tankování: <b>${km(o.at._tmp)}</b>`);
    }
    sheet.querySelector('#calc').innerHTML = parts.join('<br>');
  });
  const del = sheet.querySelector('[data-del]');
  if (del) del.onclick = () => {
    if (!confirm(`Smazat tankování ${dmy(fuel.date)}?`)) return;
    state.fuels = state.fuels.filter((x) => x.id !== fuel.id);
    save(); closeSheet(); render(); toast('Smazáno');
  };
}

function odoForm() {
  const c = car();
  const cur = C.odometer(c.odo, C.carFuels(state.fuels, c.id));
  openSheet(`
    ${head('Tachometr')}
    <p class="muted small" style="margin:0 0 10px">Kolik teď ukazuje tachometr auta „${esc(c.name)}“. Po každém tankování se přičte „ujeto od minulého tankování“.</p>
    ${field('odo', 'Stav tachometru, km', cur ? String(Math.round(cur.current)) : '', { mode: 'numeric', ph: 'např. 150000' })}
    <div class="sheet-actions one"><button type="submit" class="btn primary">Uložit</button></div>`,
  (fd) => {
    const v = parseNum(fd.get('odo'));
    if (bad('odo', v == null || isNaN(v) || v < 0)) return toast('Zadej číslo');
    c.odo = { start: v, date: C.todayISO(), setAt: Date.now() };
    save(); closeSheet(); render();
    toast(`Tachometr: ${km(v)}`);
  });
}

function renameForm() {
  openSheet(`
    ${head('Názvy aut')}
    ${state.cars.map((c, i) => field('n' + i, 'Auto ' + (i + 1), c.name, { ph: 'např. Škoda Octavia' })).join('')}
    <div class="sheet-actions one"><button type="submit" class="btn primary">Uložit</button></div>`,
  (fd) => {
    state.cars.forEach((c, i) => {
      const n = String(fd.get('n' + i) || '').trim();
      c.name = n || 'Auto ' + (i + 1);
    });
    save(); closeSheet(); render(); toast('Uloženo');
  });
}

// ---------- Excel ----------
let excelLoading;
function loadExcelJS() {
  if (window.ExcelJS) return Promise.resolve(window.ExcelJS);
  excelLoading ||= new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'vendor/exceljs.min.js';
    s.onload = () => res(window.ExcelJS);
    s.onerror = () => { excelLoading = null; rej(new Error('Nepodařilo se načíst ExcelJS')); };
    document.head.appendChild(s);
  });
  return excelLoading;
}
async function doExport() {
  try {
    toast('Připravuji soubor…');
    const ExcelJS = await loadExcelJS();
    const buf = await buildWorkbook(ExcelJS, state).xlsx.writeBuffer();
    const file = new File([buf], 'Tankovani.xlsx',
      { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Tankovani.xlsx' }); return; } catch (e) {
        if (e.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url; a.download = 'Tankovani.xlsx';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  } catch (e) {
    toast('Chyba exportu: ' + e.message);
  }
}

// ---------- události ----------
main.addEventListener('click', (e) => {
  const t = e.target.closest('[data-car],[data-act],[data-edit]');
  if (!t) return;
  if (t.dataset.car) { carId = t.dataset.car; render(); window.scrollTo(0, 0); return; }
  if (t.dataset.edit) return fuelForm(state.fuels.find((x) => x.id === t.dataset.edit));
  const act = t.dataset.act;
  if (act === 'add') fuelForm();
  else if (act === 'odo') odoForm();
  else if (act === 'rename') renameForm();
  else if (act === 'export') doExport();
});
$('#switch').addEventListener('click', () => { carId = null; render(); window.scrollTo(0, 0); });

render();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
