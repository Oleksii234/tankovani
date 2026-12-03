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
// Když je u tankování zapsaný stav tachometru z palubní desky (odoReading), platí ten.
export function odometer(odo, fuels) {
  const all = (fuels || []).filter((f) => f && f.date).sort(byDate);
  let list, current, start, date;
  if (odo && odo.start >= 0) {
    const after = (f) => f.date > odo.date || (f.date === odo.date && (f.ts || 0) > (odo.setAt || 0));
    list = all.filter(after);
    current = start = odo.start;
    date = odo.date;
  } else {
    // Tachometr nebyl zadán zvlášť — začneme prvním tankováním se stavem z palubní desky.
    const i = all.findIndex((f) => f.odoReading > 0);
    if (i < 0) return null;
    list = all.slice(i);
    current = start = all[i].odoReading;
    date = all[i].date;
  }
  const at = {};
  const prev = {};
  for (const f of list) {
    prev[f.id] = current;
    current = f.odoReading > 0 ? f.odoReading : current + num(f.kmSince);
    at[f.id] = current;
  }
  return { start, date, current, at, prev };
}

// Místa tankování seřazená podle četnosti (nejčastější první), stejné místo jen jednou.
export function places(fuels) {
  const counts = new Map();
  const names = new Map();
  for (const f of fuels || []) {
    const p = String((f && f.place) || '').trim();
    if (!p) continue;
    const k = p.toLowerCase();
    counts.set(k, (counts.get(k) || 0) + 1);
    if (!names.has(k)) names.set(k, p);
  }
  return [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a)).map((k) => names.get(k));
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
