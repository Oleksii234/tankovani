// Testy jazyků: node --test tests/i18n.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { T, LANGS, initialLang, carLabel } from '../i18n.js';

test('všechny jazyky mají stejné klíče jako čeština', () => {
  const keys = Object.keys(T.cs).sort();
  for (const l of Object.keys(LANGS)) {
    assert.deepEqual(Object.keys(T[l]).sort(), keys, `jazyk ${l}`);
    assert.equal(T[l].months.length, 12);
    assert.equal(T[l].xls.length, 9);
    for (const k of keys) assert.equal(typeof T[l][k], typeof T.cs[k], `${l}.${k}`);
  }
});

test('stávající uživatel zůstává u češtiny', () => {
  assert.equal(initialLang(null, true, 'ru-RU'), 'cs');
  assert.equal(initialLang('uk', true, 'cs-CZ'), 'uk'); // uložená volba má přednost
  assert.equal(initialLang('xx', true, 'en'), 'cs');
});

test('nový uživatel dostane jazyk telefonu', () => {
  assert.equal(initialLang(null, false, 'ru-RU'), 'ru');
  assert.equal(initialLang(null, false, 'uk'), 'uk');
  assert.equal(initialLang(null, false, 'en-US'), 'en');
  assert.equal(initialLang(null, false, 'sk-SK'), 'cs');
  assert.equal(initialLang(null, false, 'de-DE'), 'cs');
  assert.equal(initialLang(null, false, undefined), 'cs');
});

test('výchozí názvy aut se překládají, vlastní ne', () => {
  assert.equal(carLabel('Auto 1', 0, 'en'), 'Car 1');
  assert.equal(carLabel('', 1, 'ru'), 'Авто 2');
  assert.equal(carLabel('Car 2', 1, 'cs'), 'Auto 2');
  assert.equal(carLabel('Škoda Octavia', 0, 'uk'), 'Škoda Octavia');
});
