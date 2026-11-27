# Tankování — evidence tankování (PWA pro iPhone)

Jednoduchá aplikace pro tankování dvou aut: kolik, za kolik, kde, spotřeba a stav tachometru.
Data se ukládají jen v telefonu.

**Adresa:** https://oleksii234.github.io/tankovani/

## Instalace na iPhone

1. Otevři adresu **v Safari**.
2. Sdílet (čtvereček se šipkou) → **Přidat na plochu** → Přidat.
3. Spouštěj z ikony. Funguje i bez internetu.

## Jak se používá

- **Výběr auta:** po spuštění vybereš auto, na které zapisuješ. Tlačítkem „Změnit auto“ přepneš na druhé.
  Názvy aut se mění přes „Přejmenovat auta“.
- **Tachometr:** zadáš jednou aktuální stav. Každé tankování pak přičte „ujeto od minulého tankování“.
- **Tankování:** vyplníš zaplaceno, litry, cenu za litr (nepovinné), kde, km a spotřebu z palubního počítače.
- **Spotřeba:** vedle spotřeby z auta se ukazuje výpočet (litry ÷ km × 100).
- **Export do Excelu:** vytvoří soubor s jedním listem pro každé auto. Je to zároveň záloha.

## Vývoj

- **Testy:** `node --test tests/calc.test.mjs tests/excel.test.mjs`. Pro test exportu nastav `EXCELJS_DIR` se složkou, kde je nainstalovaný `exceljs`.
- **Ikony:** `python tools/make_icons.py`.
- **Po změně souborů** zvyš `CACHE` v `sw.js`.
