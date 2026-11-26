// Test exportu. Potřebuje balíček exceljs: EXCELJS_DIR=<složka s node_modules>
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { buildWorkbook } from '../excel.js';

const dir = process.env.EXCELJS_DIR;
const ExcelJS = dir ? createRequire(path.join(dir, 'x.js'))('exceljs') : null;

test('export: list pro každé auto', { skip: !ExcelJS && 'chybí EXCELJS_DIR' }, async () => {
  const state = {
    cars: [
      { id: 'a', name: 'Škoda Octavia', odo: { start: 100000, date: '2026-11-01', setAt: 0 } },
      { id: 'b', name: 'Auto: 2/b', odo: null },
    ],
    fuels: [
      { id: '1', car: 'a', date: '2026-11-05', total: 1500, liters: 40, pricePerL: 0, kmSince: 500, cons: 7.9, place: 'Orlen' },
      { id: '2', car: 'b', date: '2026-11-06', total: 900, liters: 24, pricePerL: 37.5, kmSince: 0, cons: 0, place: '' },
    ],
  };
  const buf = await buildWorkbook(ExcelJS, state).xlsx.writeBuffer();
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  assert.deepEqual(wb.worksheets.map((w) => w.name), ['Škoda Octavia', 'Auto  2 b']);
  const a = wb.worksheets[0];
  assert.equal(a.getCell('D2').value, 1500);
  assert.equal(a.getCell('C2').value, 37.5);
  assert.equal(a.getCell('H2').value, 8);
  assert.equal(a.getCell('I2').value, 100500);
  assert.equal(wb.worksheets[1].getCell('I2').value, null);
});
