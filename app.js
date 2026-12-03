// app.js — rozhraní. Data se ukládají jen v telefonu (localStorage).
import * as C from './calc.js';
import { buildWorkbook } from './excel.js';
import { T, LANGS, LOCALES, LANG_KEY, initialLang, carLabel } from './i18n.js';

const KEY = 'tankovani.v1';
const $ = (s) => document.querySelector(s);
const main = $('#main');
const overlay = $('#overlay');
const sheet = $('#sheet');

// ---------- jazyk ----------
// Kdo aplikaci už používal (má uložená data), zůstává u češtiny.
let lang = initialLang(localStorage.getItem(LANG_KEY), !!localStorage.getItem(KEY), navigator.language);
localStorage.setItem(LANG_KEY, lang);
let L = T[lang];
let nf0, nf1, nf2;
function applyLang() {
  L = T[lang];
  const loc = LOCALES[lang];
  nf0 = new Intl.NumberFormat(loc, { maximumFractionDigits: 0 });
  nf1 = new Intl.NumberFormat(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  nf2 = new Intl.NumberFormat(loc, { maximumFractionDigits: 2 });
  document.documentElement.lang = lang;
  document.title = L.app;
  $('#switch').textContent = L.switchCar;
  $('#lang').textContent = '🌐 ' + lang.toUpperCase();
  $('#lang').setAttribute('aria-label', L.lang);
}

// ---------- data ----------
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.cars) && s.cars.length) return { cars: s.cars, fuels: s.fuels || [] };
  } catch { /* poškozená data — začneme znovu */ }
  return { cars: [{ id: 'a', name: '', odo: null }, { id: 'b', name: '', odo: null }], fuels: [] };
}
let state = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(state));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

// Vybrané auto platí jen do zavření aplikace — při každém spuštění se vybírá znovu.
let carId = null;
const car = () => state.cars.find((c) => c.id === carId);
const nameOf = (c) => carLabel(c.name, state.cars.indexOf(c), lang);

// ---------- formát ----------
const kc = (n) => (n == null || !isFinite(n) ? '—' : nf0.format(Math.round(n)) + ' Kč');
const km = (n) => (n == null || !isFinite(n) ? '—' : nf0.format(Math.round(n)) + ' ' + L.km);
const l100 = (n) => (n == null || !isFinite(n) || n <= 0 ? '—' : nf1.format(n) + ' ' + L.l100);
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
const showNum = (n) => (n == null || n === 0 ? '' : String(n).replace('.', lang === 'en' ? '.' : ','));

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
  $('#title').textContent = c ? nameOf(c) : L.app;
  main.innerHTML = c ? carView(c) : pickerView();
}

function pickerView() {
  const cards = state.cars.map((c) => {
    const list = C.carFuels(state.fuels, c.id);
    const odo = C.odometer(c.odo, list);
    const last = list[list.length - 1];
    return `<button class="car-btn" data-car="${esc(c.id)}">
      <div class="name">🚗 ${esc(nameOf(c))}</div>
      <div class="meta">${odo ? L.odometer + ': ' + km(odo.current) : L.odoNotSet}${last ? ' · ' + L.last + ' ' + dmy(last.date) : ''}</div>
    </button>`;
  }).join('');
  return `<p class="muted" style="margin:0 0 12px">${L.pickQ}</p>
    <div class="cars">${cards}</div>
    <button class="linkbtn" data-act="rename">${L.rename}</button>`;
}

function carView(c) {
  const list = C.carFuels(state.fuels, c.id);
  const odo = C.odometer(c.odo, list);
  const all = C.stats(list);
  const month = C.todayISO().slice(0, 7);
  const m = C.stats(list, month);
  const odoCard = odo
    ? `<section class="card"><h2>${L.odometer} <button type="button" class="btn" style="padding:6px 12px;font-size:14px" data-act="odo">${L.change}</button></h2>
        <div class="big">${km(odo.current)}</div>
        <div class="big-label" style="margin-bottom:0">${L.odoNote(km(odo.start), dmy(odo.date))}</div></section>`
    : `<section class="card"><h2>${L.odometer}</h2>
        <p class="muted small" style="margin:0 0 10px">${L.odoPrompt}</p>
        <button class="btn wide" data-act="odo">${L.odoEnter}</button></section>`;
  const items = [...list].reverse().map((f) => {
    const p = C.pricePerL(f);
    const my = C.myCons(f);
    return `<button class="item" data-edit="${esc(f.id)}">
      <span class="t">${dmy(f.date)}${f.place ? ' · ' + esc(f.place) : ''}</span><span class="r">${kc(f.total)}</span>
      <span class="s">${f.liters ? nf2.format(f.liters) + ' ' + L.l : '—'}${p ? ' · ' + nf2.format(p) + ' Kč/' + L.l : ''}${f.kmSince ? ' · ' + km(f.kmSince) : ''}</span>
      <span class="s r">${[f.cons ? L.carShort + ' ' + nf1.format(f.cons) : '', my ? L.calcShort + ' ' + nf1.format(my) : ''].filter(Boolean).join(' · ')}</span>
      ${odo && odo.at[f.id] != null ? `<span class="s" style="grid-column:1/-1">${L.odoAfter} ${km(odo.at[f.id])} (${f.odoReading ? L.odoDash : L.odoCalc})</span>` : ''}
    </button>`;
  }).join('');
  const [, mm] = month.split('-');
  return `
    <div class="actions" style="grid-template-columns:1fr"><button class="btn primary big" data-act="add">${L.newFill}</button></div>
    ${odoCard}
    <section class="card"><h2>${L.thisMonth} <span class="muted">${L.months[Number(mm) - 1]}</span></h2>
      <div class="rows">
        <div class="row"><span>${L.paid}</span><span>${kc(m.spent)}</span></div>
        <div class="row"><span>${L.filled}</span><span>${nf1.format(m.liters)} ${L.l} · ${m.count}×</span></div>
      </div></section>
    <section class="card"><h2>${L.total}</h2>
      <div class="rows">
        <div class="row"><span>${L.paid}</span><span>${kc(all.spent)}</span></div>
        <div class="row"><span>${L.filled}</span><span>${nf1.format(all.liters)} ${L.l} · ${all.count}×</span></div>
        <div class="row"><span>${L.driven}</span><span>${km(all.km)}</span></div>
        <div class="row"><span>${L.consCar}</span><span>${l100(all.carCons)}</span></div>
        <div class="row"><span>${L.consCalc}</span><span>${l100(all.myCons)}</span></div>
        <div class="row"><span>${L.avgPrice}</span><span>${all.avgPrice ? nf2.format(all.avgPrice) + ' Kč/' + L.l : '—'}</span></div>
        <div class="row"><span>${L.perKm}</span><span>${all.perKm ? nf2.format(all.perKm) + ' Kč' : '—'}</span></div>
      </div></section>
    ${list.length ? `<section class="card"><h2>${L.fills}</h2><div class="list">${items}</div></section>` : ''}
    <button class="btn wide" data-act="export">${L.export}</button>
    <p class="muted small" style="text-align:center">${L.localNote}</p>`;
}

// ---------- formuláře ----------
function field(name, label, value, opts = {}) {
  const mode = opts.mode ? ` inputmode="${opts.mode}"` : '';
  const list = opts.list ? ` list="${opts.list}"` : '';
  const ph = opts.ph ? ` placeholder="${esc(opts.ph)}"` : '';
  return `<label class="field" data-f="${name}"><span>${label}</span>
    <input name="${name}" type="${opts.type || 'text'}"${mode}${list}${ph} value="${esc(value ?? '')}" enterkeyhint="next"></label>`;
}
const head = (t) => `<h3>${t}<button type="button" class="x" data-close aria-label="${L.close}">×</button></h3>`;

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
  if (e.target.closest('[data-close]')) { e.preventDefault(); closeSheet(); return; }
  const chip = e.target.closest('[data-place]');
  if (chip) {
    const inp = sheet.querySelector('[name=place]');
    inp.value = chip.dataset.place;
    sheet.querySelectorAll('.chip').forEach((b) => b.classList.toggle('on', b === chip));
  }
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
  const places = C.places(state.fuels);
  openSheet(`
    ${head(fuel ? L.fillTitle : L.fillNew)}
    <div class="muted small" style="margin:-6px 0 10px">🚗 ${esc(nameOf(c))}</div>
    ${field('date', L.date, f.date, { type: 'date' })}
    <div class="grid2">
      ${field('total', L.paidKc, showNum(f.total), { mode: 'decimal', ph: '0' })}
      ${field('liters', L.liters, showNum(f.liters), { mode: 'decimal', ph: '0' })}
    </div>
    ${field('pricePerL', L.price, showNum(f.pricePerL), { mode: 'decimal', ph: L.optional })}
    ${field('place', L.where, f.place, { list: 'places', ph: L.wherePh })}
    <datalist id="places">${places.map((p) => `<option value="${esc(p)}">`).join('')}</datalist>
    ${placeChips(places)}
    ${field('odoReading', L.odoNow, showNum(f.odoReading), { mode: 'numeric', ph: L.odoNowPh })}
    <div class="muted small" style="margin:4px 0 8px">${L.fromComputer}</div>
    <div class="grid2">
      ${field('kmSince', L.drivenKm, showNum(f.kmSince), { mode: 'decimal', ph: '0' })}
      ${field('cons', L.consL, showNum(f.cons), { mode: 'decimal', ph: L.consPh })}
    </div>
    <div class="calc" id="calc"></div>
    <div class="sheet-actions${fuel ? '' : ' one'}">
      ${fuel ? `<button type="button" class="btn danger" data-del>${L.del}</button>` : ''}
      <button type="submit" class="btn primary">${L.save}</button>
    </div>`,
  (fd) => {
    const date = fd.get('date');
    const total = parseNum(fd.get('total'));
    const liters = parseNum(fd.get('liters'));
    const price = parseNum(fd.get('pricePerL'));
    let kmSince = parseNum(fd.get('kmSince'));
    const cons = parseNum(fd.get('cons'));
    const reading = parseNum(fd.get('odoReading'));
    let err = bad('date', !date);
    err = bad('total', total == null || isNaN(total) || total <= 0) || err;
    err = bad('liters', liters != null && (isNaN(liters) || liters < 0)) || err;
    err = bad('pricePerL', price != null && (isNaN(price) || price < 0)) || err;
    err = bad('kmSince', kmSince != null && (isNaN(kmSince) || kmSince < 0)) || err;
    err = bad('cons', cons != null && (isNaN(cons) || cons < 0 || cons > 40)) || err;
    err = bad('odoReading', reading != null && (isNaN(reading) || reading < 0)) || err;
    if (err) return toast(L.checkRed);
    // Ujeté km nezadány, ale je stav tachometru — spočítáme rozdíl od minulého tankování
    if (kmSince == null && reading > 0) {
      const p = prevOdo(c, date, fuel);
      if (p != null && reading > p) kmSince = reading - p;
    }
    const rec = { id: fuel ? fuel.id : uid(), car: c.id, date, total, liters: liters || 0,
      pricePerL: price || 0, place: String(fd.get('place') || '').trim(), kmSince: kmSince || 0,
      cons: cons || 0, odoReading: reading > 0 ? reading : null, ts: fuel ? fuel.ts || 0 : Date.now() };
    if (fuel) state.fuels = state.fuels.map((x) => (x.id === fuel.id ? rec : x));
    else state.fuels.push(rec);
    save(); closeSheet(); render();
    toast(fuel ? L.changed : `${L.saved}: ${kc(total)}`);
  },
  () => {
    // Živý výpočet spotřeby a stavu tachometru
    const g = (n) => parseNum(sheet.querySelector(`[name=${n}]`)?.value);
    const l = g('liters'), k = g('kmSince'), t = g('total'), cc = g('cons');
    const parts = [];
    if (l > 0 && k > 0) {
      const my = (l / k) * 100;
      let s = `${L.calcCons} <b>${nf1.format(my)} ${L.l100}</b>`;
      if (cc > 0) s += ` (${L.carShort} ${nf1.format(cc)}, ${L.diff} ${my - cc >= 0 ? '+' : ''}${nf1.format(my - cc)})`;
      parts.push(s);
    }
    if (t > 0 && l > 0) parts.push(L.perL(nf2.format(t / l)));
    // Tachometr: z palubní desky, nebo výpočet „minulý stav + ujeto“
    const date = sheet.querySelector('[name=date]')?.value || C.todayISO();
    const r = g('odoReading');
    const p = prevOdo(c, date, fuel);
    if (r > 0 && p != null) {
      let s = L.byOdo(`<b>${km(r - p)}</b>`);
      if (k > 0 && Math.abs(r - p - k) >= 1) s += ` (${L.computer} ${km(k)}, ${L.diff} ${km(r - p - k)})`;
      else if (!(k > 0) && r > p) s += ` — ${L.willUse}`;
      parts.push(s);
    } else if (!(r > 0) && p != null) {
      parts.push(`${L.odoAfter} <b>${km(p + (k > 0 ? k : 0))}</b>`);
    }
    sheet.querySelector('#calc').innerHTML = parts.join('<br>');
  });
  const del = sheet.querySelector('[data-del]');
  if (del) del.onclick = () => {
    if (!confirm(L.delConfirm(dmy(fuel.date)))) return;
    state.fuels = state.fuels.filter((x) => x.id !== fuel.id);
    save(); closeSheet(); render(); toast(L.deleted);
  };
}

// Stav tachometru před tankováním s datem date (bez právě upravovaného tankování).
function prevOdo(c, date, fuel) {
  const tmp = { id: '_tmp', car: c.id, date, kmSince: 0, ts: fuel ? fuel.ts || 0 : Date.now() };
  const others = C.carFuels(state.fuels, c.id).filter((x) => !fuel || x.id !== fuel.id);
  const o = C.odometer(c.odo, [...others, tmp]);
  return o && o.prev._tmp != null ? o.prev._tmp : null;
}

// Tlačítka s dřívějšími místy — klepnutím se místo vyplní.
function placeChips(places) {
  if (!places.length) return '';
  return `<div class="chips" role="group" aria-label="${esc(L.placesPrev)}">
    ${places.slice(0, 12).map((p) => `<button type="button" class="chip" data-place="${esc(p)}">${esc(p)}</button>`).join('')}
  </div>`;
}

function odoForm() {
  const c = car();
  const cur = C.odometer(c.odo, C.carFuels(state.fuels, c.id));
  openSheet(`
    ${head(L.odometer)}
    <p class="muted small" style="margin:0 0 10px">${esc(L.odoFormNote(nameOf(c)))}</p>
    ${field('odo', L.odoField, cur ? String(Math.round(cur.current)) : '', { mode: 'numeric', ph: L.odoPh })}
    <div class="sheet-actions one"><button type="submit" class="btn primary">${L.save}</button></div>`,
  (fd) => {
    const v = parseNum(fd.get('odo'));
    if (bad('odo', v == null || isNaN(v) || v < 0)) return toast(L.enterNumber);
    c.odo = { start: v, date: C.todayISO(), setAt: Date.now() };
    save(); closeSheet(); render();
    toast(`${L.odometer}: ${km(v)}`);
  });
}

function renameForm() {
  openSheet(`
    ${head(L.carNames)}
    ${state.cars.map((c, i) => field('n' + i, `${L.car} ${i + 1}`, nameOf(c), { ph: L.carPh })).join('')}
    <div class="sheet-actions one"><button type="submit" class="btn primary">${L.save}</button></div>`,
  (fd) => {
    state.cars.forEach((c, i) => {
      const n = String(fd.get('n' + i) || '').trim();
      // výchozí název se neukládá, aby se překládal podle jazyka
      c.name = n === `${L.car} ${i + 1}` ? '' : n;
    });
    save(); closeSheet(); render(); toast(L.saved);
  });
}

// Výběr jazyka
function langForm() {
  openSheet(`
    ${head('🌐 ' + L.lang)}
    <div class="stack">
      ${Object.entries(LANGS).map(([k, v]) => `<button type="button" class="btn wide${k === lang ? ' primary' : ''}" data-lang="${k}">${v}</button>`).join('')}
    </div>`, () => {});
  sheet.querySelectorAll('[data-lang]').forEach((b) => {
    b.onclick = () => {
      lang = b.dataset.lang;
      localStorage.setItem(LANG_KEY, lang);
      applyLang(); closeSheet(); render();
    };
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
    s.onerror = () => { excelLoading = null; rej(new Error('ExcelJS')); };
    document.head.appendChild(s);
  });
  return excelLoading;
}
async function doExport() {
  try {
    toast(L.preparing);
    const ExcelJS = await loadExcelJS();
    const wb = buildWorkbook(ExcelJS, state, { headers: L.xls, carName: (c) => nameOf(c) });
    const buf = await wb.xlsx.writeBuffer();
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
    toast(L.exportErr + e.message);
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
$('#lang').addEventListener('click', langForm);

applyLang();
render();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
