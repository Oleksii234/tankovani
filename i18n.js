// i18n.js — texty rozhraní ve 4 jazycích (čeština, angličtina, ruština, ukrajinština).

export const LANG_KEY = 'tankovani.lang';
export const LANGS = { cs: 'Čeština', en: 'English', ru: 'Русский', uk: 'Українська' };
export const LOCALES = { cs: 'cs-CZ', en: 'en-GB', ru: 'ru-RU', uk: 'uk-UA' };

export const T = {
  cs: {
    app: 'Tankování', lang: 'Jazyk', close: 'Zavřít',
    switchCar: '🚗 Změnit auto', pickQ: 'Na které auto teď zapisuješ?', rename: '✏️ Přejmenovat auta',
    car: 'Auto', carNames: 'Názvy aut', carPh: 'např. Škoda Octavia',
    odometer: 'Tachometr', odoNotSet: 'Tachometr nezadán', last: 'naposledy', change: 'Změnit',
    odoNote: (s, d) => `zadáno ${s} (${d}), pak se přičítají km z každého tankování`,
    odoPrompt: 'Zadej, kolik teď ukazuje tachometr. Po každém tankování se přičtou ujeté km.',
    odoEnter: 'Zadat tachometr', odoAfter: 'Tachometr po tankování:',
    odoFormNote: (n) => `Kolik teď ukazuje tachometr auta „${n}“. Po každém tankování se přičte „ujeto od minulého tankování“.`,
    odoField: 'Stav tachometru, km', odoPh: 'např. 150000', enterNumber: 'Zadej číslo',
    newFill: '⛽ Nové tankování', fillTitle: 'Tankování', fillNew: 'Nové tankování', fills: 'Tankování',
    thisMonth: 'Tento měsíc', total: 'Celkem', paid: 'Zaplaceno', filled: 'Natankováno',
    driven: 'Ujeto mezi tankováními', consCar: 'Spotřeba (auto)', consCalc: 'Spotřeba (výpočet)',
    avgPrice: 'Průměrná cena', perKm: 'Benzín na 1 km', carShort: 'auto', calcShort: 'výpočet',
    export: '📤 Export do Excelu', localNote: 'Data jsou uložená jen v tomto telefonu. Občas udělej export — je to záloha.',
    date: 'Datum', paidKc: 'Zaplaceno, Kč', liters: 'Litrů', price: 'Cena za litr, Kč', optional: 'nepovinné',
    where: 'Kde', wherePh: 'např. Orlen u domu', fromComputer: 'Z palubního počítače — od minulého tankování:',
    drivenKm: 'Ujeto, km', consL: 'Spotřeba, l/100', consPh: 'např. 7,5',
    del: 'Smazat', save: 'Uložit', checkRed: 'Zkontroluj červená pole', changed: 'Změněno', saved: 'Uloženo',
    calcCons: 'Výpočet spotřeby:', diff: 'rozdíl', perL: (p) => `Vychází ${p} Kč/l`,
    delConfirm: (d) => `Smazat tankování ${d}?`, deleted: 'Smazáno',
    preparing: 'Připravuji soubor…', exportErr: 'Chyba exportu: ',
    l100: 'l/100 km', l: 'l', km: 'km',
    odoNow: 'Stav tachometru teď, km', odoNowPh: 'z palubní desky',
    byOdo: (x) => `Podle tachometru od minulého tankování: ${x}`, willUse: 'zapíšu jako ujeto',
    computer: 'palubní počítač', odoDash: 'z palubní desky', odoCalc: 'výpočet', placesPrev: 'Dřívější místa:',
    months: ['leden', 'únor', 'březen', 'duben', 'květen', 'červen', 'červenec', 'srpen', 'září', 'říjen', 'listopad', 'prosinec'],
    xls: ['DATUM', 'LITRY', 'CENA ZA L', 'ZAPLACENO', 'KDE', 'KM OD MINULÉHO', 'SPOTŘEBA (AUTO)', 'SPOTŘEBA (VÝPOČET)', 'TACHOMETR'],
  },
  en: {
    app: 'Fuel log', lang: 'Language', close: 'Close',
    switchCar: '🚗 Switch car', pickQ: 'Which car are you logging now?', rename: '✏️ Rename cars',
    car: 'Car', carNames: 'Car names', carPh: 'e.g. Škoda Octavia',
    odometer: 'Odometer', odoNotSet: 'Odometer not set', last: 'last', change: 'Change',
    odoNote: (s, d) => `set to ${s} (${d}), then each refuel adds its distance`,
    odoPrompt: 'Enter what the odometer shows now. Each refuel will add the distance driven.',
    odoEnter: 'Set odometer', odoAfter: 'Odometer after refuel:',
    odoFormNote: (n) => `What the odometer of “${n}” shows now. Each refuel adds the distance driven since the previous one.`,
    odoField: 'Odometer reading, km', odoPh: 'e.g. 150000', enterNumber: 'Enter a number',
    newFill: '⛽ New refuel', fillTitle: 'Refuel', fillNew: 'New refuel', fills: 'Refuels',
    thisMonth: 'This month', total: 'Total', paid: 'Paid', filled: 'Fuelled',
    driven: 'Driven between refuels', consCar: 'Consumption (car)', consCalc: 'Consumption (calculated)',
    avgPrice: 'Average price', perKm: 'Fuel per 1 km', carShort: 'car', calcShort: 'calc.',
    export: '📤 Export to Excel', localNote: 'Data is stored only on this phone. Export now and then — it is your backup.',
    date: 'Date', paidKc: 'Paid, Kč', liters: 'Litres', price: 'Price per litre, Kč', optional: 'optional',
    where: 'Where', wherePh: 'e.g. Orlen near home', fromComputer: 'From the on-board computer — since the last refuel:',
    drivenKm: 'Driven, km', consL: 'Consumption, l/100', consPh: 'e.g. 7.5',
    del: 'Delete', save: 'Save', checkRed: 'Check the red fields', changed: 'Updated', saved: 'Saved',
    calcCons: 'Calculated consumption:', diff: 'difference', perL: (p) => `That is ${p} Kč/l`,
    delConfirm: (d) => `Delete the refuel on ${d}?`, deleted: 'Deleted',
    preparing: 'Preparing file…', exportErr: 'Export error: ',
    l100: 'l/100 km', l: 'l', km: 'km',
    odoNow: 'Odometer now, km', odoNowPh: 'from the dashboard',
    byOdo: (x) => `By odometer since the last refuel: ${x}`, willUse: 'will be saved as distance',
    computer: 'on-board computer', odoDash: 'dashboard', odoCalc: 'calculated', placesPrev: 'Previous places:',
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    xls: ['DATE', 'LITRES', 'PRICE PER L', 'PAID', 'WHERE', 'KM SINCE LAST', 'CONSUMPTION (CAR)', 'CONSUMPTION (CALC.)', 'ODOMETER'],
  },
  ru: {
    app: 'Заправки', lang: 'Язык', close: 'Закрыть',
    switchCar: '🚗 Сменить авто', pickQ: 'На какое авто сейчас записываешь?', rename: '✏️ Переименовать авто',
    car: 'Авто', carNames: 'Названия авто', carPh: 'напр. Škoda Octavia',
    odometer: 'Одометр', odoNotSet: 'Одометр не указан', last: 'последняя', change: 'Изменить',
    odoNote: (s, d) => `указано ${s} (${d}), дальше прибавляются км с каждой заправки`,
    odoPrompt: 'Укажи, сколько сейчас показывает одометр. После каждой заправки будут прибавляться проеханные км.',
    odoEnter: 'Указать одометр', odoAfter: 'Одометр после заправки:',
    odoFormNote: (n) => `Сколько сейчас показывает одометр авто «${n}». После каждой заправки прибавляется «проехано от прошлой заправки».`,
    odoField: 'Показания одометра, км', odoPh: 'напр. 150000', enterNumber: 'Введи число',
    newFill: '⛽ Новая заправка', fillTitle: 'Заправка', fillNew: 'Новая заправка', fills: 'Заправки',
    thisMonth: 'Этот месяц', total: 'Всего', paid: 'Оплачено', filled: 'Заправлено',
    driven: 'Проехано между заправками', consCar: 'Расход (авто)', consCalc: 'Расход (расчёт)',
    avgPrice: 'Средняя цена', perKm: 'Бензин на 1 км', carShort: 'авто', calcShort: 'расчёт',
    export: '📤 Экспорт в Excel', localNote: 'Данные хранятся только на этом телефоне. Иногда делай экспорт — это резервная копия.',
    date: 'Дата', paidKc: 'Оплачено, Kč', liters: 'Литров', price: 'Цена за литр, Kč', optional: 'необязательно',
    where: 'Где', wherePh: 'напр. Orlen у дома', fromComputer: 'С бортового компьютера — от прошлой заправки:',
    drivenKm: 'Проехано, км', consL: 'Расход, л/100', consPh: 'напр. 7,5',
    del: 'Удалить', save: 'Сохранить', checkRed: 'Проверь красные поля', changed: 'Изменено', saved: 'Сохранено',
    calcCons: 'Расчёт расхода:', diff: 'разница', perL: (p) => `Выходит ${p} Kč/л`,
    delConfirm: (d) => `Удалить заправку ${d}?`, deleted: 'Удалено',
    preparing: 'Готовлю файл…', exportErr: 'Ошибка экспорта: ',
    l100: 'л/100 км', l: 'л', km: 'км',
    odoNow: 'Одометр сейчас, км', odoNowPh: 'с приборки',
    byOdo: (x) => `По одометру от прошлой заправки: ${x}`, willUse: 'запишу как пробег',
    computer: 'бортовой компьютер', odoDash: 'приборка', odoCalc: 'расчёт', placesPrev: 'Прошлые заправки:',
    months: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
    xls: ['ДАТА', 'ЛИТРЫ', 'ЦЕНА ЗА Л', 'ОПЛАЧЕНО', 'ГДЕ', 'КМ ОТ ПРОШЛОЙ', 'РАСХОД (АВТО)', 'РАСХОД (РАСЧЁТ)', 'ОДОМЕТР'],
  },
  uk: {
    app: 'Заправки', lang: 'Мова', close: 'Закрити',
    switchCar: '🚗 Змінити авто', pickQ: 'На яке авто зараз записуєш?', rename: '✏️ Перейменувати авто',
    car: 'Авто', carNames: 'Назви авто', carPh: 'напр. Škoda Octavia',
    odometer: 'Одометр', odoNotSet: 'Одометр не вказано', last: 'востаннє', change: 'Змінити',
    odoNote: (s, d) => `вказано ${s} (${d}), далі додаються км з кожної заправки`,
    odoPrompt: 'Вкажи, скільки зараз показує одометр. Після кожної заправки додаватимуться проїхані км.',
    odoEnter: 'Вказати одометр', odoAfter: 'Одометр після заправки:',
    odoFormNote: (n) => `Скільки зараз показує одометр авто «${n}». Після кожної заправки додається «проїхано від минулої заправки».`,
    odoField: 'Показник одометра, км', odoPh: 'напр. 150000', enterNumber: 'Введи число',
    newFill: '⛽ Нова заправка', fillTitle: 'Заправка', fillNew: 'Нова заправка', fills: 'Заправки',
    thisMonth: 'Цей місяць', total: 'Усього', paid: 'Сплачено', filled: 'Заправлено',
    driven: 'Проїхано між заправками', consCar: 'Розхід (авто)', consCalc: 'Розхід (розрахунок)',
    avgPrice: 'Середня ціна', perKm: 'Бензин на 1 км', carShort: 'авто', calcShort: 'розрахунок',
    export: '📤 Експорт у Excel', localNote: 'Дані зберігаються лише на цьому телефоні. Час від часу роби експорт — це резервна копія.',
    date: 'Дата', paidKc: 'Сплачено, Kč', liters: 'Літрів', price: 'Ціна за літр, Kč', optional: 'необовʼязково',
    where: 'Де', wherePh: 'напр. Orlen біля дому', fromComputer: 'З бортового компʼютера — від минулої заправки:',
    drivenKm: 'Проїхано, км', consL: 'Розхід, л/100', consPh: 'напр. 7,5',
    del: 'Видалити', save: 'Зберегти', checkRed: 'Перевір червоні поля', changed: 'Змінено', saved: 'Збережено',
    calcCons: 'Розрахунок розходу:', diff: 'різниця', perL: (p) => `Виходить ${p} Kč/л`,
    delConfirm: (d) => `Видалити заправку ${d}?`, deleted: 'Видалено',
    preparing: 'Готую файл…', exportErr: 'Помилка експорту: ',
    l100: 'л/100 км', l: 'л', km: 'км',
    odoNow: 'Одометр зараз, км', odoNowPh: 'з приладки',
    byOdo: (x) => `За одометром від минулої заправки: ${x}`, willUse: 'впишу як пробіг',
    computer: 'бортовий компʼютер', odoDash: 'приладка', odoCalc: 'розрахунок', placesPrev: 'Минулі заправки:',
    months: ['січень', 'лютий', 'березень', 'квітень', 'травень', 'червень', 'липень', 'серпень', 'вересень', 'жовтень', 'листопад', 'грудень'],
    xls: ['ДАТА', 'ЛІТРИ', 'ЦІНА ЗА Л', 'СПЛАЧЕНО', 'ДЕ', 'КМ ВІД МИНУЛОЇ', 'РОЗХІД (АВТО)', 'РОЗХІД (РОЗРАХУНОК)', 'ОДОМЕТР'],
  },
};

// Jazyk při spuštění:
// 1) uložená volba; 2) kdo už aplikaci používá (má data) zůstává u češtiny;
// 3) nový uživatel — jazyk telefonu, jinak čeština.
export function initialLang(saved, hasData, navLang) {
  if (saved && T[saved]) return saved;
  if (hasData) return 'cs';
  const n = String(navLang || '').toLowerCase().slice(0, 2);
  return { cs: 'cs', sk: 'cs', en: 'en', ru: 'ru', uk: 'uk' }[n] || 'cs';
}

// Výchozí názvy aut („Auto 1“, „Car 1“, „Авто 1“) se překládají; vlastní názvy zůstávají.
export function carLabel(name, index, lang) {
  const n = String(name || '').trim();
  if (!n || /^(Auto|Car|Авто) \d+$/.test(n)) return `${T[lang].car} ${index + 1}`;
  return n;
}
