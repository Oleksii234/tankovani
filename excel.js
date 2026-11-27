// excel.js — export do Excelu: jeden list pro každé auto.
import { carFuels, odometer, myCons, pricePerL } from './calc.js';

function asDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

// Název listu: max 31 znaků, bez zakázaných znaků.
function sheetName(name, used) {
  let n = String(name || 'Auto').replace(/[\\/?*[\]:]/g, ' ').trim().slice(0, 31) || 'Auto';
  let k = 2;
  const base = n;
  while (used.has(n)) n = `${base.slice(0, 28)} ${k++}`;
  used.add(n);
  return n;
}

// ExcelJS se předává zvenku (v prohlížeči globální, v testech z npm).
// opts.headers — nadpisy sloupců v jazyce aplikace, opts.carName(car, i) — zobrazený název auta.
const CS_HEADERS = ['DATUM', 'LITRY', 'CENA ZA L', 'ZAPLACENO', 'KDE', 'KM OD MINULÉHO', 'SPOTŘEBA (AUTO)',
  'SPOTŘEBA (VÝPOČET)', 'TACHOMETR'];

export function buildWorkbook(ExcelJS, state, opts = {}) {
  const headers = opts.headers || CS_HEADERS;
  const carName = opts.carName || ((c) => c.name);
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Tankování';
  const used = new Set();
  for (const [ci, car] of state.cars.entries()) {
    const ws = wb.addWorksheet(sheetName(carName(car, ci), used));
    const head = ws.getRow(1);
    headers.forEach((t, i) => { head.getCell(i + 1).value = t; });
    head.font = { bold: true };
    const list = carFuels(state.fuels, car.id);
    const odo = odometer(car.odo, list);
    list.forEach((f, i) => {
      const r = ws.getRow(i + 2);
      r.getCell(1).value = asDate(f.date);
      r.getCell(1).numFmt = 'dd.mm.yyyy';
      r.getCell(2).value = f.liters || null;
      const p = pricePerL(f);
      r.getCell(3).value = p != null ? Math.round(p * 100) / 100 : null;
      r.getCell(4).value = f.total || null;
      r.getCell(5).value = f.place || '';
      r.getCell(6).value = f.kmSince || null;
      r.getCell(7).value = f.cons || null;
      const c = myCons(f);
      r.getCell(8).value = c != null ? Math.round(c * 10) / 10 : null;
      r.getCell(9).value = odo && odo.at[f.id] != null ? odo.at[f.id] : null;
    });
    ws.getColumn(1).width = 12;
    ws.getColumn(5).width = 24;
    [6, 7, 8, 9].forEach((c) => { ws.getColumn(c).width = 16; });
  }
  return wb;
}
