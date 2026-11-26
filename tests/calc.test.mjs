// Testy výpočtů: node --test tests/calc.test.mjs tests/excel.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../calc.js';

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

const fuels = [
  { id: '1', car: 'a', date: '2026-11-01', total: 1500, liters: 40, pricePerL: 37.5, kmSince: 500, cons: 7.8, place: 'Orlen' },
  { id: '2', car: 'b', date: '2026-11-03', total: 1000, liters: 25, pricePerL: 0, kmSince: 300, cons: 0, place: 'Shell' },
  { id: '3', car: 'a', date: '2026-12-02', total: 1800, liters: 48, pricePerL: 37.5, kmSince: 600, cons: 8.2, place: 'MOL' },
];

test('tankování se dělí podle aut', () => {
  assert.deepEqual(C.carFuels(fuels, 'a').map((f) => f.id), ['1', '3']);
  assert.deepEqual(C.carFuels(fuels, 'b').map((f) => f.id), ['2']);
  assert.deepEqual(C.carFuels(fuels, 'x'), []);
});

test('souhrn auta a měsíce', () => {
  const s = C.stats(C.carFuels(fuels, 'a'));
  assert.equal(s.count, 2);
  near(s.spent, 3300);
  near(s.liters, 88);
  near(s.km, 1100);
  near(s.myCons, 8);
  near(s.carCons, (7.8 * 500 + 8.2 * 600) / 1100);
  near(s.avgPrice, 37.5);
  near(s.perKm, 3);
  const m = C.stats(C.carFuels(fuels, 'a'), '2026-12');
  assert.equal(m.count, 1);
  near(m.spent, 1800);
});

test('spotřeba a cena za litr jednoho tankování', () => {
  near(C.myCons(fuels[0]), 8);
  near(C.pricePerL(fuels[1]), 40);
  assert.equal(C.myCons({ liters: 40, kmSince: 0 }), null);
});

test('tachometr přičítá km po zadání', () => {
  const odo = { start: 150000, date: '2026-11-02', setAt: 5 };
  const o = C.odometer(odo, C.carFuels(fuels, 'a'));
  assert.equal(o.current, 150600);
  assert.deepEqual(o.at, { 3: 150600 });
  assert.equal(C.odometer(null, fuels), null);
});
