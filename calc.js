// calc.js — výpočty (čisté funkce bez DOM, testovatelné v Node).
// Data: datum jako řetězec 'YYYY-MM-DD'.

const num = (v) => (typeof v === 'number' && isFinite(v) ? v : 0);
const byDate = (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.ts || 0) - (b.ts || 0));

export function todayISO(now = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

// Tankování jednoho auta, seřazené podle data.
export function carFuels(fuels, carId) {
  return (fuels || []).filter((f) => f && f.car === carId && f.date).sort(byDate);
}

// Stav tachometru: odo = { start, date, setAt } — hodnota zadaná ručně.
// Každé další tankování přičte „najeto od minulého tankování“.
export function odometer(odo, fuels) {
  if (!odo || !(odo.start >= 0)) return null;
  const after = (f) => f.date > odo.date || (f.date === odo.date && (f.ts || 0) > (odo.setAt || 0));
  const list = (fuels || []).filter((f) => f && f.date && after(f)).sort(byDate);
  let current = odo.start;
  const at = {};
  for (const f of list) {
    current += num(f.kmSince);
    at[f.id] = current;
  }
  return { start: odo.start, date: odo.date, current, at };
}

// Spotřeba podle tankování: litry ÷ km od minulého tankování × 100
// (přesné, když se tankuje do plné nádrže).
export function myCons(f) {
  return f.kmSince > 0 && f.liters > 0 ? (f.liters / f.kmSince) * 100 : null;
}

export function pricePerL(f) {
  if (f.pricePerL > 0) return f.pricePerL;
  if (f.total > 0 && f.liters > 0) return f.total / f.liters;
  return null;
}

// Souhrn pro jedno auto (všechna tankování, nebo jen jeden měsíc 'YYYY-MM').
export function stats(fuels, month = null) {
  const list = month ? fuels.filter((f) => f.date.startsWith(month)) : fuels;
  let spent = 0, liters = 0, km = 0, litersKm = 0, kmL = 0, carSum = 0, carKm = 0;
  for (const f of list) {
    spent += num(f.total);
    liters += num(f.liters);
    km += num(f.kmSince);
    if (f.kmSince > 0 && f.liters > 0) { litersKm += f.liters; kmL += f.kmSince; }
    if (f.kmSince > 0 && f.cons > 0) { carSum += f.cons * f.kmSince; carKm += f.kmSince; }
  }
  const kmCost = list.filter((f) => f.kmSince > 0 && f.total > 0);
  const costKm = kmCost.reduce((s, f) => s + f.kmSince, 0);
  return {
    count: list.length,
    spent,
    liters,
    km,
    myCons: kmL ? (litersKm / kmL) * 100 : null,
    carCons: carKm ? carSum / carKm : null,
    avgPrice: liters ? spent / liters : null,
    perKm: costKm ? kmCost.reduce((s, f) => s + f.total, 0) / costKm : null,
  };
}
