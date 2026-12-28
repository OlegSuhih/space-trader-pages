// Space Trader // Dark Dossier — i18n module (EN default, UK, RU + Intl.PluralRules)

import { EXTRA_DICT } from './i18n_extra.js';

const STORAGE_KEY = 'st_lang';
export const SUPPORTED_LANGS = ['en', 'uk', 'ru'];

let currentLang = (() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
  } catch (_) {}
  return 'en';
})();

const listeners = new Set();
const pluralRulesCache = new Map();

function getPluralRule(lang) {
  if (!pluralRulesCache.has(lang)) {
    pluralRulesCache.set(lang, new Intl.PluralRules(lang));
  }
  return pluralRulesCache.get(lang);
}

const PLURALS = {
  turn: {
    en: { one: '{n} turn', other: '{n} turns' },
    uk: { one: '{n} хід', few: '{n} ходи', many: '{n} ходів', other: '{n} ходів' },
    ru: { one: '{n} ход', few: '{n} хода', many: '{n} ходов', other: '{n} ходов' }
  },
  unit: {
    en: { one: '{n} unit', other: '{n} units' },
    uk: { one: '{n} од.', few: '{n} од.', many: '{n} од.', other: '{n} од.' },
    ru: { one: '{n} ед.', few: '{n} ед.', many: '{n} ед.', other: '{n} ед.' }
  },
  deal: {
    en: { one: '{n} deal', other: '{n} deals' },
    uk: { one: '{n} угода', few: '{n} угоди', many: '{n} угод', other: '{n} угод' },
    ru: { one: '{n} сделка', few: '{n} сделки', many: '{n} сделок', other: '{n} сделок' }
  },
  affair: {
    en: { one: '{n} bond', other: '{n} bonds' },
    uk: { one: '{n} зв’язок', few: '{n} зв’язки', many: '{n} зв’язків', other: '{n} зв’язків' },
    ru: { one: '{n} связь', few: '{n} связи', many: '{n} связей', other: '{n} связей' }
  },
  member: {
    en: { one: '{n} member', other: '{n} members' },
    uk: { one: '{n} учасник', few: '{n} учасники', many: '{n} учасників', other: '{n} учасників' },
    ru: { one: '{n} участник', few: '{n} участника', many: '{n} участников', other: '{n} участников' }
  }
};

const DICT = {
  'boot.title': {
    en: 'DARK DOSSIER // TERMINAL UPLINK',
    uk: 'DARK DOSSIER // ПІДКЛЮЧЕННЯ ТЕРМІНАЛУ',
    ru: 'DARK DOSSIER // ПОДКЛЮЧЕНИЕ ТЕРМИНАЛА'
  },
  'boot.subtitle': {
    en: 'Encrypted commercial & shadow exchange terminal. Unregulated frontier protocol 18+.',
    uk: 'Зашифрований термінал біржової та тіньової торгівлі. Протокол 18+.',
    ru: 'Зашифрованный терминал биржевой и теневой торговли. Протокол 18+.'
  },
  'boot.connect': {
    en: 'CONNECT TO TERMINAL',
    uk: 'ПІДКЛЮЧИТИСЯ ДО ТЕРМІНАЛУ',
    ru: 'ПОДКЛЮЧИТЬСЯ К ТЕРМИНАЛУ'
  },
  'boot.connectSilent': {
    en: 'CONNECT (MUTED)',
    uk: 'ПІДКЛЮЧИТИСЯ (БЕЗ ЗВУКУ)',
    ru: 'ПОДКЛЮЧИТЬСЯ (БЕЗ ЗВУКА)'
  },
  'ui.audioOn': { en: 'AUDIO: ON', uk: 'ЗВУК: УВІМК', ru: 'ЗВУК: ВКЛ' },
  'ui.audioOff': { en: 'AUDIO: OFF', uk: 'ЗВУК: ВИМК', ru: 'ЗВУК: ВЫКЛ' },
  'ui.tipsOn': { en: 'TIPS: ON', uk: 'ПІДКАЗКИ: УВІМК', ru: 'ПОДСКАЗКИ: ВКЛ' },
  'ui.tipsOff': { en: 'TIPS: OFF', uk: 'ПІДКАЗКИ: ВИМК', ru: 'ПОДСКАЗКИ: ВЫКЛ' },
  'ui.editorBtn': { en: 'EDITOR [F9]', uk: 'РЕДАКТОР [F9]', ru: 'РЕДАКТОР [F9]' },
  'ui.newGame': { en: 'NEW RUN', uk: 'НОВА ГРА', ru: 'НОВАЯ ИГРА' },
  'ui.newGameConfirm': {
    en: 'Start a new career? Current progress in this browser will be reset.',
    uk: 'Почати нову гру? Поточний прогрес у браузері буде скинуто.',
    ru: 'Начать новую игру? Текущий прогресс в браузере будет сброшен.'
  },

  'top.balance': { en: 'BALANCE', uk: 'БАЛАНС', ru: 'БАЛАНС' },
  'top.turn': { en: 'TURN', uk: 'ХІД', ru: 'ХОД' },
  'top.taxIn': { en: 'TAX BILL', uk: 'ПОДАТКИ', ru: 'НАЛОГИ' },
  'top.status': { en: 'STATUS', uk: 'СТАТУС', ru: 'СТАТУС' },
  'top.rep': { en: 'AVG REP', uk: 'СЕР. РЕП.', ru: 'СР. РЕП.' },
  'top.guild': { en: 'GUILD', uk: 'ГІЛЬДІЯ', ru: 'ГИЛЬДИЯ' },
  'top.noGuild': { en: 'Freelance', uk: 'Вільний', ru: 'Вольный' },
  'top.romance': { en: 'ROMANCE', uk: 'РОМАНИ', ru: 'РОМАНЫ' },
  'top.jealousy': { en: 'Jealousy', uk: 'Ревнощі', ru: 'Ревность' },
  'top.loverRep': { en: 'Lover Rep', uk: 'Реп. коханця', ru: 'Реп. любовника' },
  'top.addiction': { en: 'ADDICTION', uk: 'ЗАЛЕЖНІСТЬ', ru: 'ЗАВИСИМОСТЬ' },
  'top.nextTurn': { en: 'NEXT TURN', uk: 'НАСТУПНИЙ ХІД', ru: 'СЛЕДУЮЩИЙ ХОД' },
  'stat.INT': { en: 'INT', uk: 'ІНТ', ru: 'ИНТ' },
  'stat.CHA': { en: 'CHA', uk: 'ХАР', ru: 'ХАР' },
  'stat.CYN': { en: 'CYN', uk: 'ЦИН', ru: 'ЦИН' },
  'stat.HUM': { en: 'HUM', uk: 'ГУМ', ru: 'ГУМ' },
  'stat.INT.full': { en: 'Intellect', uk: 'Інтелект', ru: 'Интеллект' },
  'stat.CHA.full': { en: 'Charisma', uk: 'Харизма', ru: 'Харизма' },
  'stat.CYN.full': { en: 'Cynicism', uk: 'Цинізм', ru: 'Цинизм' },
  'stat.HUM.full': { en: 'Humanism', uk: 'Гуманізм', ru: 'Гуманизм' },

  'nav.overview': { en: 'STATE / OVERVIEW', uk: 'СТАН / ЗВЕДЕННЯ', ru: 'СОСТОЯНИЕ / СВОДКА' },
  'nav.warehouse': { en: 'WAREHOUSE', uk: 'СКЛАД', ru: 'СКЛАД' },
  'nav.dossier': { en: 'DOSSIER / DEALS', uk: 'ДОСЬЄ / УГОДИ', ru: 'ДОСЬЕ / СДЕЛКИ' },
  'nav.guilds': { en: 'GUILDS', uk: 'ГІЛЬДІЇ', ru: 'ГИЛЬДИИ' },
  'nav.ranking': { en: 'RANKING', uk: 'РЕЙТИНГ', ru: 'РЕЙТИНГ' },
  'nav.assets': { en: 'STATUS / ASSETS', uk: 'СТАТУС / АКТИВИ', ru: 'СТАТУС / АКТИВЫ' },

  'ov.title': {
    en: 'PLAYER STATE & LIVE OPERATIONS',
    uk: 'ПОТОЧНИЙ СТАН ГРАВЦЯ ТА ВСІ ОПЕРАЦІЇ',
    ru: 'ТЕКУЩЕЕ СОСТОЯНИЕ ИГРОКА И ВСЕ ОПЕРАЦИИ'
  },
  'ov.profileTitle': {
    en: 'COMMANDER SNAPSHOT',
    uk: 'ЗРІЗ СТАНУ КОМАНДИРА',
    ru: 'СЛЕПОК СОСТОЯНИЯ'
  },
  'ov.netWorth': { en: 'Est. Net Worth', uk: 'Чисті активи', ru: 'Оценка капитала' },
  'ov.warehouseVal': { en: 'Cargo on Warehouse', uk: 'Товар на складі', ru: 'Груз на складе' },
  'ov.activeEffects': { en: 'Active Boosts', uk: 'Активні ефекти', ru: 'Активные эффекты' },
  'ov.noEffects': { en: 'None', uk: 'Немає', ru: 'Нет' },
  'ov.lotsTitle': { en: 'ALL YOUR LOTS ACROSS ALL EXCHANGES', uk: 'УСІ ВАШІ ЛОТИ НА БІРЖАХ СИСТЕМ', ru: 'ВСЕ ВАШИ ЛОТЫ НА БИРЖАХ СИСТЕМ' },
  'ov.noLots': {
    en: 'No active lots listed on any exchange right now. List cargo from your Warehouse.',
    uk: 'Зараз на жодній біржі немає ваших активних лотів. Виставте вантаж зі Складу.',
    ru: 'Сейчас ни на одной бирже нет ваших активных лотов. Выставьте груз со Склада.'
  },
  'ov.goExchange': { en: 'OPEN ON EXCHANGE →', uk: 'НА БІРЖУ →', ru: 'НА БИРЖУ →' },
  'ov.goBank': { en: 'OPEN BANK →', uk: 'У БАНК →', ru: 'В БАНК →' },
  'ov.goDossier': { en: 'OPEN DOSSIER →', uk: 'У ДОСЬЄ →', ru: 'В ДОСЬЕ →' },
  'ov.dealsTitle': { en: 'CONTRACTS & OFFERS SNAPSHOT', uk: 'АКТИВНІ УГОДИ ТА ПРОПОЗИЦІЇ', ru: 'СДЕЛКИ И ПРЕДЛОЖЕНИЯ' },
  'ov.bankTitle': { en: 'BANKING ACROSS SYSTEMS', uk: 'КРЕДИТИ ТА ДЕПОЗИТИ ПО СИСТЕМАХ', ru: 'КРЕДИТЫ И ВКЛАДЫ ПО СИСТЕМАМ' },
  'ov.noBank': { en: 'No active deposits or loans.', uk: 'Немає активних кредитів або вкладів.', ru: 'Нет активных кредитов или вкладов.' },
  'ov.systemsTitle': { en: 'POLITICAL SYSTEMS STANDING', uk: 'РЕПУТАЦІЯ ТА ДОСТУП У СИСТЕМАХ', ru: 'ПОЛОЖЕНИЕ В 5 СИСТЕМАХ' },
  'ov.blocked': { en: 'BLOCKED', uk: 'БЛОК', ru: 'БЛОК' },
  'ov.open': { en: 'ACCESS OK', uk: 'ВІДКРИТО', ru: 'ДОСТУП' },
  'ov.buyChance': { en: 'Buyout/turn', uk: 'Викуп/хід', ru: 'Выкуп/ход' },

  'sys.rep': { en: 'System Rep', uk: 'Репутація', ru: 'Репутация' },
  'sys.loyalty': { en: 'Loyalty', uk: 'Лояльність', ru: 'Лояльность' },
  'sys.duty': { en: 'Duty', uk: 'Мито', ru: 'Пошлина' },
  'sys.inspection': { en: 'Inspection', uk: 'Перевірки', ru: 'Проверки' },
  'sys.bribeActive': { en: 'Bribe Active', uk: 'Підкуп активний', ru: 'Подкуп активен' },
  'sys.sub.exchange': { en: 'Exchange Floor', uk: 'Біржа', ru: 'Биржа' },
  'sys.sub.bank': { en: 'System Bank', uk: 'Банк системи', ru: 'Банк системы' },
  'sys.sub.legality': { en: 'Legality Matrix', uk: 'Матриця легальності', ru: 'Матрица легальности' },
  'sys.blockedTitle': {
    en: 'ACCESS DENIED // ILLEGAL',
    uk: 'ДОСТУП ЗАКРИТО // НЕЛЕГАЛ',
    ru: 'ДОСТУП ЗАКРЫТ // НЕЛЕГАЛ'
  },
  'sys.blockedDesc': {
    en: 'Your reputation in this jurisdiction is below the legal threshold. Exchange operations and clean contracts are locked.',
    uk: 'Ваша репутація в цій системі нижча за допустимий поріг. Біржові торги заблоковані.',
    ru: 'Ваша репутация в этой системе ниже допустимого порога. Биржевые торги заблокированы.'
  },
  'sys.bypass.bailout': { en: 'Official Bailout & Fine', uk: 'Офіційний відкуп / штраф', ru: 'Официальный откуп / штраф' },
  'sys.bypass.bailoutDesc': {
    en: 'Expensive, clean clearance. Restores reputation above the ban threshold immediately.',
    uk: 'Дорого, але чисто. Одразу відновлює репутацію вище порогу блокування.',
    ru: 'Дорого, но чисто. Сразу поднимает репутацию выше порога блокировки.'
  },
  'sys.bypass.hack': { en: 'Forged Hack-Pass', uk: 'Підроблений хак-пропуск', ru: 'Поддельный хак-пропуск' },
  'sys.bypass.hackDesc': {
    en: 'Cheap temporary access for a few turns. High risk of trace, extra fine and deeper ban.',
    uk: 'Дешевий тимчасовий доступ на кілька ходів. Ризик викриття, штрафу та посилення бану.',
    ru: 'Дешёвый временный доступ на пару ходов. Риск засвета, штрафа и усиления бана.'
  },
  'sys.hackActive': { en: 'HACK-PASS ACTIVE', uk: 'ХАК-ПРОПУСК АКТИВНИЙ', ru: 'ХАК-ПРОПУСК АКТИВЕН' },
  'sys.marketNoise': { en: 'MARKET NOISE', uk: 'ШУМ РИНКУ', ru: 'ШУМ РЫНКА' },
  'sys.playerListings': { en: 'YOUR LISTED LOTS', uk: 'ВАШІ ЛОТИ НА БІРЖІ', ru: 'ВАШИ ЛОТЫ НА БИРЖЕ' },
  'sys.marketLots': { en: 'EXCHANGE LOTS', uk: 'ЛОТИ БІРЖІ', ru: 'ЛОТЫ БИРЖИ' },
  'sys.darkNode': { en: 'SHADOW / DARK NODE', uk: 'ДАРКТРЕЙД / ТІНЬ', ru: 'ДАРК-ТРЕЙД / ТЕНЬ' },

  'leg.legal': { en: 'LEGAL', uk: 'ДОЗВОЛЕНО', ru: 'РАЗРЕШЕНО' },
  'leg.duty': { en: 'DUTY', uk: 'МИТО', ru: 'ПОШЛИНА' },
  'leg.gray': { en: 'GRAY ZONE', uk: 'СІРА ЗОНА', ru: 'СЕРАЯ ЗОНА' },
  'leg.banned': { en: 'BANNED', uk: 'ЗАБОРОНЕНО', ru: 'ЗАПРЕЩЕНО' },

  'trend.up': { en: '↑ Demand', uk: '↑ Попит', ru: '↑ Спрос' },
  'trend.flat': { en: '— Steady', uk: '— Рівно', ru: '— Ровно' },
  'trend.down': { en: '↓ Surplus', uk: '↓ Надлишок', ru: '↓ Избыток' },

  'lot.qty': { en: 'Qty', uk: 'К-сть', ru: 'Кол-во' },
  'lot.unitPrice': { en: 'Unit', uk: 'За од.', ru: 'За ед.' },
  'lot.total': { en: 'Total', uk: 'Сума', ru: 'Сумма' },
  'lot.refPrice': { en: 'Market Ref', uk: 'Орієнтир', ru: 'Ориентир' },
  'lot.expires': { en: 'Timer', uk: 'Таймер', ru: 'Таймер' },
  'lot.buy': { en: 'BUY LOT', uk: 'КУПИТИ ЛОТ', ru: 'КУПИТЬ ЛОТ' },
  'lot.cancel': { en: 'WITHDRAW', uk: 'ЗНЯТИ', ru: 'СНЯТЬ' },
  'lot.inspect': { en: 'OPEN DOSSIER', uk: 'ДОСЬЄ', ru: 'ДОСЬЕ' },
  'lot.hotIntercept': { en: 'High intercept risk', uk: 'Ризик перехоплення', ru: 'Риск перехвата' },
  'lot.customsRisk': { en: 'Customs bust risk', uk: 'Ризик облави', ru: 'Риск облавы' },
  'lot.empty': {
    en: 'No active lots in this tier right now. Advance turn or switch tier.',
    uk: 'Наразі в цьому тирі немає лотів. Зробіть хід або змініть тир.',
    ru: 'Сейчас в этом тире нет лотов. Сделайте ход или переключите тир.'
  },

  'wh.title': { en: 'CARGO WAREHOUSE', uk: 'ВАНТАЖНИЙ СКЛАД', ru: 'ГРУЗОВОЙ СКЛАД' },
  'wh.empty': {
    en: 'Your warehouse holds are empty. Buy lots on any exchange floor.',
    uk: 'Склад порожній. Купуйте лоти на біржах систем.',
    ru: 'Склад пуст. Покупайте лоты на биржах систем.'
  },
  'wh.split': { en: 'SPLIT', uk: 'РОЗДІЛИТИ', ru: 'РАЗДЕЛИТЬ' },
  'wh.merge': { en: 'MERGE ALL', uk: 'ОБ’ЄДНАТИ', ru: 'ОБЪЕДИНИТЬ' },
  'wh.sell': { en: 'LIST FOR SALE', uk: 'ВИСТАВИТИ', ru: 'ВЫСТАВИТЬ' },
  'wh.consume': { en: 'USE ON SELF', uk: 'ЗАСТОСУВАТИ', ru: 'ПРИМЕНИТЬ' },
  'wh.avgCost': { en: 'Avg Cost', uk: 'Собівартість', ru: 'Себестоимость' },
  'wh.bestMarket': { en: 'Best exchange now', uk: 'Краща біржа зараз', ru: 'Лучшая биржа сейчас' },
  'wh.bestBadge': { en: '★ BEST PRICE', uk: '★ КРАЩА ЦІНА', ru: '★ ЛУЧШАЯ ЦЕНА' },
  'wh.listModalTitle': { en: 'EXCHANGE LISTING TERMINAL', uk: 'ТЕРМІНАЛ ВИСТАВЛЕННЯ ЛОТУ', ru: 'ТЕРМИНАЛ ВЫСТАВЛЕНИЯ ЛОТА' },
  'wh.selectSystemPrompt': { en: '1. Choose Target Exchange (Current Market Ref)', uk: '1. Оберіть біржу системи (поточний Орієнтир)', ru: '1. Выберите биржу системы (текущий Ориентир)' },
  'wh.selectTierPrompt': { en: '2. Exchange Tier & Volume Limits', uk: '2. Тир біржі та ліміти суми', ru: '2. Тир биржи и лимиты суммы' },
  'wh.priceDeckTitle': { en: '3. Ask Unit Price', uk: '3. Встановіть ціну за одиницю', ru: '3. Настройте цену за единицу' },
  'wh.targetSystem': { en: 'Target System', uk: 'Система продажу', ru: 'Система продажи' },
  'wh.targetTier': { en: 'Exchange Tier', uk: 'Тир біржі', ru: 'Тир биржи' },
  'wh.askUnitPrice': { en: 'Ask Unit Price (CR)', uk: 'Ціна за одиницю (CR)', ru: 'Цена за единицу (CR)' },
  'wh.listingFee': { en: 'Listing Fee', uk: 'Комісія лістингу', ru: 'Комиссия листинга' },
  'wh.presetFast': { en: 'Fast (-15%)', uk: 'Швидко (-15%)', ru: 'Быстро (-15%)' },
  'wh.presetMarket': { en: 'Ref (100%)', uk: 'Орієнтир', ru: 'Ориентир' },
  'wh.presetMargin': { en: 'Margin (+10%)', uk: 'Маржа (+10%)', ru: 'Маржа (+10%)' },
  'wh.presetBreakeven': { en: 'Break-even', uk: 'Беззбиток', ru: 'Безубыток' },
  'wh.forecastTitle': { en: 'LIVE LOT FORECAST', uk: 'ПРОГНОЗ РОБОТИ ЛОТУ', ru: 'ПРОГНОЗ РИСКА И ПРОДАЖИ' },
  'wh.chancePerTurn': { en: 'Buyout / turn', uk: 'Викуп за хід', ru: 'Выкуп за ход' },
  'wh.chance4Turns': { en: '4-turn sell odds', uk: 'Шанс за 4 ходи', ru: 'Шанс за 4 хода' },
  'wh.vsRef': { en: 'vs Market Ref', uk: 'До орієнтира', ru: 'К ориентиру' },
  'wh.netRevenue': { en: 'Net payout', uk: 'Чиста виручка', ru: 'Чистая выручка' },
  'wh.netProfit': { en: 'Profit vs avg cost', uk: 'Прибуток до собівартості', ru: 'Прибыль к себестоимости' },
  'wh.tierFitBtn': { en: 'Auto-fit Tier', uk: 'Підібрати тир', ru: 'Подобрать тир' },
  'wh.tierLimits': { en: 'Tier limits', uk: 'Ліміти тиру', ru: 'Лимиты тира' },
  'wh.minTotalErr': { en: 'Minimum lot total is 10 CR.', uk: 'Мінімальна сума лоту — 10 CR.', ru: 'Минимальная сумма лота — 10 CR.' },
  'wh.sysBlockedErr': { en: 'Access to this system is blocked!', uk: 'Доступ до цієї системи заблоковано!', ru: 'Доступ в эту систему заблокирован!' },
  'wh.riskLow': { en: 'FAST SALE // LOW RISK', uk: 'ШВИДКИЙ ЗБУТ // НИЗЬКИЙ РИЗИК', ru: 'БЫСТРЫЙ СБЫТ // НИЗКИЙ РИСК' },
  'wh.riskMed': { en: 'MODERATE RISK', uk: 'ПОМІРНИЙ РИЗИК', ru: 'УМЕРЕННЫЙ РИСК' },
  'wh.riskHigh': { en: 'HIGH EXPIRY RISK', uk: 'ВИСОКИЙ РИЗИК ПРОСТОЮ', ru: 'ВЫСОКИЙ РИСК ПРОСТОЯ' },
  'wh.riskCrit': { en: 'CRITICAL RISK (UNLIKELY TO SELL)', uk: 'КРИТИЧНИЙ РИЗИК (МАЙЖЕ НЕ КУПЛЯТЬ)', ru: 'КРИТИЧЕСКИЙ РИСК (ПОЧТИ НЕ КУПЯТ)' },
  'wh.lotHowItWorks': {
    en: 'How lots work: Listed for 4 turns. Each turn AI buyers check your ask price vs that system’s Market Ref. If unsold after 4 turns, cargo returns to Warehouse and the listing fee is lost.',
    uk: 'Як працює лот: Стоїть 4 ходи. Щоходу ІІ порівнює вашу ціну з Орієнтиром цієї системи. Якщо не куплять — вантаж повернеться на склад, а комісія згорить.',
    ru: 'Как работает лот: стоит 4 хода. Каждый ход ИИ сравнивает вашу цену с Ориентиром именно этой системы. Если за 4 хода не выкупят — груз вернётся на склад, а комиссия сгорит.'
  },
  'wh.tierMismatch': {
    en: 'Lot total does not match selected exchange tier limits.',
    uk: 'Сума лоту не відповідає лімітам обраного тиру біржі.',
    ru: 'Сумма лота не соответствует лимитам выбранного тира биржи.'
  },
  'wh.splitPrompt': {
    en: 'Enter quantity for the new split stack:',
    uk: 'Введіть кількість для відокремлення партії:',
    ru: 'Введите количество для отделения партии:'
  },

  'dos.dealsTitle': { en: 'AUTONOMOUS CONTRACTS & LEADS', uk: 'АВТОНОМНІ КОНТРАКТИ ТА НАВОДКИ', ru: 'АВТОНОМНЫЕ КОНТРАКТЫ И НАВОДКИ' },
  'dos.activeTitle': { en: 'ACTIVE CONTRACTS (IN PROGRESS)', uk: 'АКТИВНІ УГОДИ (У РОБОТІ)', ru: 'ЗАКЛЮЧЁННЫЕ СДЕЛКИ (В РАБОТЕ)' },
  'dos.offersTitle': { en: 'AVAILABLE OFFERS', uk: 'ДОСТУПНІ ПРОПОЗИЦІЇ', ru: 'ДОСТУПНЫЕ ПРЕДЛОЖЕНИЯ' },
  'dos.filterAll': { en: 'All Tiers', uk: 'Усі тири', ru: 'Все тиры' },
  'dos.outcomesTitle': { en: 'RECENT OUTCOMES', uk: 'ОСТАННІ РЕЗУЛЬТАТИ', ru: 'НЕДАВНИЕ ИСХОДЫ' },
  'dos.inProgress': { en: 'IN PROGRESS', uk: 'У РОБОТІ', ru: 'В РАБОТЕ' },
  'dos.outcomeDone': { en: 'COMPLETED', uk: 'ВИКОНАНО', ru: 'ВЫПОЛНЕНО' },
  'dos.outcomeFailed': { en: 'FAILED', uk: 'ПРОВАЛЕНО', ru: 'ПРОВАЛЕНО' },
  'dos.outcomeBroken': { en: 'ABORTED', uk: 'РОЗІРВАНО', ru: 'РАСТОРГНУТО' },
  'dos.signDeal': { en: 'SIGN CONTRACT', uk: 'УКЛАСТИ УГОДУ', ru: 'ЗАКЛЮЧИТЬ СДЕЛКУ' },
  'dos.declineOffer': { en: 'DECLINE', uk: 'ВІДХИЛИТИ', ru: 'ОТКЛОНИТЬ' },
  'dos.romanceTitle': { en: 'ROMANCE & INTIMATE BONDS', uk: 'РОМАНИ ТА ОСОБИСТІ ЗВ’ЯЗКИ', ru: 'РОМАНЫ И ЛИЧНЫЕ СВЯЗИ' },
  'dos.noDeals': {
    en: 'No matching contracts or leads right now. Advance turn.',
    uk: 'Немає відповідних контрактів зараз. Наступний хід принесе нові пропозиції.',
    ru: 'Нет подходящих контрактов сейчас. Сделайте ход.'
  },
  'dos.noRomance': {
    en: 'No active romantic bonds. Flirt with compatible partners on contract cards.',
    uk: 'Немає активних любовних зв’язків. Заводьте знайомства на картках контрактів.',
    ru: 'Нет активных любовных связей. Заводите связи на карточках контрактов.'
  },
  'dos.redacted': { en: '[DATA REDACTED]', uk: '[ДАНІ ПРИХОВАНО]', ru: '[ДАННЫЕ СКРЫТЫ]' },
  'dos.noGuarantees': { en: 'NO GUARANTEES', uk: 'БЕЗ ГАРАНТІЙ', ru: 'БЕЗ ГАРАНТИЙ' },
  'dos.probePartial': { en: 'PARTIAL PROBE', uk: 'ЧАСТКОВИЙ ПРОБИВ', ru: 'ЧАСТИЧНЫЙ ПРОБИВ' },
  'dos.probeFull': { en: 'FULL PROBE', uk: 'ПОВНИЙ ПРОБИВ', ru: 'ПОЛНЫЙ ПРОБИВ' },
  'dos.acceptDeal': { en: 'EXECUTE CONTRACT', uk: 'ВИКОНАТИ УГОДУ', ru: 'ВЫПОЛНИТЬ СДЕЛКУ' },
  'dos.breakDeal': { en: 'ABORT / BREAK', uk: 'РОЗІРВАТИ', ru: 'РАСТОРГНУТЬ' },
  'dos.flirt': { en: 'START AFFAIR', uk: 'ЗАВЕСТИ РОМАН', ru: 'ЗАВЕСТИ РОМАН' },
  'dos.court': { en: 'COURT / GIFT', uk: 'ЗАЛИЦЯННЯ', ru: 'УХАЖИВАНИЕ' },
  'dos.breakRomance': { en: 'END AFFAIR', uk: 'ПОРВАТИ ЗВ’ЯЗОК', ru: 'ПОРВАТЬ СВЯЗЬ' },
  'dos.trustedLead': { en: 'TRUSTED ROMANCE LEAD // LOW RISK', uk: 'ПО ДОВІРІ ВІД КОХАНЦЯ // МАЙЖЕ БЕЗ РИЗИКУ', ru: 'ПО ДОВЕРИЮ ОТ РОМАНА // ПОЧТИ БЕЗ РИСКА' },
  'dos.risk': { en: 'Risk', uk: 'Ризик', ru: 'Риск' },
  'dos.reward': { en: 'Payout', uk: 'Виплата', ru: 'Выплата' },
  'dos.cost': { en: 'Stake', uk: 'Внесок', ru: 'Взнос' },
  'dos.selectPrompt': {
    en: 'Select any contract or romance card on the table to inspect full dossier.',
    uk: 'Оберіть будь-яку картку контракту чи роману для перегляду досьє.',
    ru: 'Выберите карточку контракта или романа для просмотра досье.'
  },
  'dos.feedTitle': { en: 'TERMINAL DISPATCH LOG', uk: 'СТРІЧКА ПОДІЙ ТЕРМІНАЛУ', ru: 'ЛЕНТА СОБЫТИЙ ТЕРМИНАЛА' },

  'rel.reliable': { en: 'Reliable Pipeline', uk: 'Надійний конвеєр', ru: 'Надёжный конвейер' },
  'rel.scammer': { en: 'Serial Scammer', uk: 'Серійний кидала', ru: 'Серийный кидала' },
  'rel.watched': { en: 'Under Security Watch', uk: 'Під ковпаком СБ', ru: 'Под колпаком СБ' },
  'rel.greedy': { en: 'Cutthroat Shark', uk: 'Жорстка акула', ru: 'Жёсткая акула' },

  'bank.title': { en: 'SYSTEM BANKING TERMINAL', uk: 'БАНКІВСЬКИЙ ТЕРМІНАЛ СИСТЕМИ', ru: 'БАНКОВСКИЙ ТЕРМИНАЛ СИСТЕМЫ' },
  'bank.collapsed': { en: 'BANK FROZEN / COLLAPSED', uk: 'БАНК ЗАМОРОЖЕНО / КРАХ', ru: 'БАНК ЗАМОРОЖЕН / КРАХ' },
  'bank.creditLimit': { en: 'Credit Limit', uk: 'Кредитний ліміт', ru: 'Кредитный лимит' },
  'bank.loanRate': { en: 'Loan Rate / Turn', uk: 'Ставка кредиту / хід', ru: 'Ставка кредита / ход' },
  'bank.takeLoan': { en: 'TAKE LOAN', uk: 'ВЗЯТИ КРЕДИТ', ru: 'ВЗЯТЬ КРЕДИТ' },
  'bank.repayLoan': { en: 'REPAY IN FULL', uk: 'ПОГАСИТИ ПОВНІСТЮ', ru: 'ПОГАСИТЬ ПОЛНОСТЬЮ' },
  'bank.repayPart': { en: 'PAY PART', uk: 'СПЛАТИТИ ЧАСТИНУ', ru: 'ОПЛАТИТЬ ЧАСТЬ' },
  'bank.totalReturn': { en: 'Total Return', uk: 'До повернення', ru: 'Сумма возврата' },
  'bank.dueIn': { en: 'Due in', uk: 'Термін', ru: 'Срок' },
  'bank.revocable': { en: 'Revocable Deposit', uk: 'Відкличний депозит', ru: 'Отзывной депозит' },
  'bank.term': { en: 'Term Deposit', uk: 'Строковий депозит', ru: 'Срочный депозит' },
  'bank.openDeposit': { en: 'OPEN DEPOSIT', uk: 'ВІДКРИТИ ВКЛАД', ru: 'ОТКРЫТЬ ВКЛАД' },
  'bank.withdraw': { en: 'WITHDRAW', uk: 'ЗНЯТИ', ru: 'СНЯТЬ' },
  'bank.expectedPayout': { en: 'Expected Payout', uk: 'Очікувана виплата', ru: 'Ожидаемая выплата' },
  'bank.syndicateWarn': {
    en: 'High political instability: power shift here may freeze or wipe deposits!',
    uk: 'Високий політичний ризик: зміна влади може спалити вклади!',
    ru: 'Высокий политический риск: смена власти может сжечь вклады!'
  },
  'bank.activeLoans': { en: 'ACTIVE LOANS', uk: 'АКТИВНІ КРЕДИТИ', ru: 'АКТИВНЫЕ КРЕДИТЫ' },
  'bank.activeDeposits': { en: 'ACTIVE DEPOSITS', uk: 'АКТИВНІ ДЕПОЗИТИ', ru: 'АКТИВНЫЕ ДЕПОЗИТЫ' },

  'guild.current': { en: 'YOUR GUILD', uk: 'ВАША ГІЛЬДІЯ', ru: 'ВАША ГИЛЬДИЯ' },
  'guild.available': { en: 'TRADE UNIONS & GUILDS', uk: 'ТОРГОВІ ГІЛЬДІЇ ТА СОЮЗИ', ru: 'ТОРГОВЫЕ ГИЛЬДИИ И СОЮЗЫ' },
  'guild.join': { en: 'JOIN GUILD', uk: 'ВСТУПИТИ', ru: 'ВСТУПИТЬ' },
  'guild.leave': { en: 'LEAVE GUILD', uk: 'ВИЙТИ З ГІЛЬДІЇ', ru: 'ВЫЙТИ ИЗ ГИЛЬДИИ' },
  'guild.roster': { en: 'GUILD ROSTER', uk: 'УЧАСНИКИ ГІЛЬДІЇ', ru: 'УЧАСТНИКИ ГИЛЬДИИ' },
  'guild.rosterHidden': {
    en: 'Join this guild to view its live roster of traders.',
    uk: 'Вступіть до гільдії, щоб бачити її поточний склад.',
    ru: 'Вступите в гильдию, чтобы видеть её текущий состав.'
  },
  'guild.expelledTitle': { en: 'GUILD EXPULSION NOTICE', uk: 'ПОВІДОМЛЕННЯ ПРО ВИКЛЮЧЕННЯ', ru: 'УВЕДОМЛЕНИЕ ОБ ИСКЛЮЧЕНИИ' },
  'guild.stayFreelance': { en: 'REMAIN FREELANCE', uk: 'ЗАЛИШИТИСЬ ВІЛЬНИМ', ru: 'ОСТАТЬСЯ ВОЛЬНЫМ' },
  'guild.downgradeTo': { en: 'SWITCH TO LOWER GUILD', uk: 'ПЕРЕЙТИ В ГІЛЬДІЮ НИЖЧЕ', ru: 'ПЕРЕЙТИ В ГИЛЬДИЮ НИЖЕ' },
  'guild.reqStatus': { en: 'Min Status', uk: 'Мін. статус', ru: 'Мин. статус' },
  'guild.reqRep': { en: 'Min Avg Rep', uk: 'Мін. реп.', ru: 'Мин. реп.' },
  'guild.reqSys': { en: 'System Rep', uk: 'Реп. системи', ru: 'Реп. системы' },
  'guild.perks': { en: 'Union Perks', uk: 'Бонуси союзу', ru: 'Бонусы союза' },

  'asset.realEstate': { en: 'PLANETARY REAL ESTATE', uk: 'ПЛАНЕТАРНА НЕРУХОМІСТЬ', ru: 'ПЛАНЕТАРНАЯ НЕДВИЖИМОСТЬ' },
  'asset.yachts': { en: 'SPACE YACHTS', uk: 'КОСМІЧНІ ЯХТИ', ru: 'КОСМИЧЕСКИЕ ЯХТЫ' },
  'asset.charity': { en: 'CHARITY & PHILANTHROPY', uk: 'БЛАГОДІЙНІСТЬ', ru: 'БЛАГОТВОРИТЕЛЬНОСТЬ' },
  'asset.bribes': { en: 'CORRUPTION & BRIBES', uk: 'КОРУПЦІЯ ТА ПІДКУП', ru: 'КОРРУПЦИЯ И ПОДКУП' },
  'asset.owned': { en: 'OWNED', uk: 'У ВЛАСНОСТІ', ru: 'В СОБСТВЕННОСТИ' },
  'asset.buy': { en: 'ACQUIRE', uk: 'ПРИДБАТИ', ru: 'ПРИОБРЕСТИ' },
  'asset.sell': { en: 'SELL ASSET', uk: 'ПРОДАТИ', ru: 'ПРОДАТЬ' },
  'asset.donate': { en: 'DONATE', uk: 'ПОЖЕРТВУВАТИ', ru: 'ПОЖЕРТВОВАТЬ' },
  'asset.bribe': { en: 'BRIBE OFFICIALS', uk: 'ПІДКУПИТИ', ru: 'ПОДКУПИТЬ' },
  'asset.taxPerCycle': { en: 'Tax / cycle', uk: 'Податок / цикл', ru: 'Налог / цикл' },
  'asset.upkeepPerCycle': { en: 'Upkeep / cycle', uk: 'Утримання / цикл', ru: 'Обслуживание / цикл' },

  'rank.title': { en: 'GALACTIC TRADER RANKING', uk: 'ГАЛАКТИЧНИЙ РЕЙТИНГ ТОРГОВЦІВ', ru: 'ГАЛАКТИЧЕСКИЙ РЕЙТИНГ ТОРГОВЦЕВ' },
  'rank.filter.all': { en: 'Global Top', uk: 'Загальний топ', ru: 'Общий топ' },
  'rank.filter.guild': { en: 'My Guild', uk: 'Моя гільдія', ru: 'Моя гильдия' },
  'rank.filter.oligarch': { en: 'Public Oligarchs', uk: 'Публічні олігархи', ru: 'Публичные олигархи' },
  'rank.filter.shadow': { en: 'Shadow Brokers', uk: 'Тіньові брокери', ru: 'Теневые брокеры' },
  'rank.filter.system': { en: 'By System', uk: 'За системою', ru: 'По системе' },
  'rank.search': { en: 'Search trader...', uk: 'Пошук торговця...', ru: 'Поиск торговца...' },
  'rank.you': { en: 'YOU', uk: 'ВИ', ru: 'ВЫ' },

  'ed.title': { en: 'CONTENT & ASSET EDITOR', uk: 'РЕДАКТОР КОНТЕНТУ ТА АРТІВ', ru: 'РЕДАКТОР КОНТЕНТА И АРТОВ' },
  'ed.saveContent': { en: 'SAVE CONTENT TO DISK', uk: 'ЗБЕРЕГТИ КОНТЕНТ НА ДИСК', ru: 'СОХРАНИТЬ КОНТЕНТ НА ДИСК' },
  'ed.close': { en: 'RETURN TO GAME [ESC]', uk: 'ПОВЕРНУТИСЬ У ГРУ [ESC]', ru: 'ВЕРНУТЬСЯ В ИГРУ [ESC]' },
  'ed.savedOk': { en: 'Saved to public/data/content.json', uk: 'Збережено у public/data/content.json', ru: 'Сохранено в public/data/content.json' },

  'tip.balance': {
    en: 'Liquid Credits (CR). Used to buy lots, pay listing fees, stake contracts, and pay cycle taxes.',
    uk: 'Ліквідні кредити (CR). Потрібні для купівлі лотів, комісій лістингу, угод і сплати податків.',
    ru: 'Свободные кредиты (CR). Нужны для покупки лотов, комиссий листинга, сделок и оплаты налогов.'
  },
  'tip.turn': {
    en: 'Current turn. Clicking NEXT TURN updates market prices, AI buyouts, deals, bank interest, and timers.',
    uk: 'Поточний хід. Кнопка НАСТУПНИЙ ХІД оновлює ціни, викуп ваших лотів, контракти та відсотки банків.',
    ru: 'Текущий ход. Кнопка СЛЕДУЮЩИЙ ХОД обновляет рынки, выкуп ваших лотов, сделки и проценты банков.'
  },
  'tip.tax': {
    en: 'Taxes & upkeep billed every 6 turns. If CR is short, assets are auctioned below market!',
    uk: 'Податки та утримання списуються раз на 6 ходів. Якщо не вистачить CR — майно продадуть з молотка дешевше ринку!',
    ru: 'Налоги и содержание списываются раз в 6 ходов. Если не хватит CR — имущество уйдёт с молотка ниже рынка!'
  },
  'tip.status': {
    en: 'Social prestige. Unlocks higher Guilds, boosts galactic ranking score, and grows via yachts, real estate & charity.',
    uk: 'Соціальний престиж. Відкриває вищі Гільдії та піднімає рейтинг.',
    ru: 'Социальный престиж. Открывает высшие Гильдии и поднимает рейтинг.'
  },
  'tip.rep': {
    en: 'Average reputation across all 5 political systems. Dropping below -25 in a system locks its legal exchange!',
    uk: 'Середня репутація в 5 системах. Нижче -25 — блокування біржі.',
    ru: 'Средняя репутация по 5 системам. Падение ниже -25 блокирует биржу!'
  },
  'tip.guild': {
    en: 'Trade Union membership. Grants deal bonuses and better bank credit limits & rates.',
    uk: 'Торгова гільдія. Дає бонус до маржі контрактів та кращі кредитні умови в банках.',
    ru: 'Членство в гильдии. Даёт бонус к выплатам по сделкам и улучшенные условия банков.'
  },
  'tip.int': {
    en: 'Intellect (INT): lowers customs bust risk and improves dark-trade & negotiation odds.',
    uk: 'Інтелект (ІНТ): знижує ризик митної облави й допомагає в тіньових угодах.',
    ru: 'Интеллект (ИНТ): снижает риск облавы и помогает в дарк-трейде.'
  },
  'tip.cha': {
    en: 'Charisma (CHA): increases deal success and romance affinity. Boosted by Yachts & affairs.',
    uk: 'Харизма (ХАР): підвищує успіх контрактів і романів.',
    ru: 'Харизма (ХАР): повышает успех контрактов и романов.'
  },
  'tip.cyn': {
    en: 'Cynicism (CYN): appreciated by Cybers & shadow nodes; unlocks dark-trade leverage.',
    uk: 'Цинізм (ЦИН): цінується Кіберами й тіньовими брокерами.',
    ru: 'Цинизм (ЦИН): ценится Киберами и теневыми брокерами.'
  },
  'tip.hum': {
    en: 'Humanism (HUM): required (>= 20) to enter the Isolationist Enclave cleanly.',
    uk: 'Гуманізм (ГУМ): потрібен (>= 20) для входу в Анклав без хак-пропуску.',
    ru: 'Гуманизм (ГУМ): нужен (>= 20) для доступа в Анклав без хак-пропуска.'
  },
  'tip.romance': {
    en: 'Active intimate bonds. Each bond boosts CHA & trade margin, but 2+ bonds risk Jealousy scandals!',
    uk: 'Активні романи. Підіймають ХАР і маржу, але 2+ зв’язки створюють ризик ревнощів!',
    ru: 'Активные романы. Повышают ХАР и маржу, но 2+ связи создают риск ревности!'
  },
  'tip.addiction': {
    en: 'Substance/AI addiction. At 35%+ without an active dose, withdrawal lowers INT and CHA.',
    uk: 'Залежність. При 35%+ без активної дози ломка знижує ІНТ та ХАР.',
    ru: 'Зависимость. При 35%+ без активной дозы ломка режет ИНТ и ХАР.'
  },
  'tip.sysRep': { en: 'Your standing in this system.', uk: 'Репутація в цій системі.', ru: 'Репутация в этой системе.' },
  'tip.sysLoyalty': { en: 'Political loyalty bought via bribes.', uk: 'Лояльність влади від підкупів.', ru: 'Лояльность властей от подкупов.' },
  'tip.sysDuty': { en: 'Import duty for DUTY-tagged goods.', uk: 'Митний збір для товарів зі статусом МИТО.', ru: 'Таможенная пошлина для товаров ПОШЛИНА.' },
  'tip.sysInspection': { en: 'Base customs strictness here.', uk: 'Базова жорсткість митниці.', ru: 'Базовая жёсткость таможни.' },
  'tip.marketNoise': { en: 'Live category demand trends.', uk: 'Поточні тренди категорій.', ru: 'Сводка трендов категорий.' },
  'tip.tier': { en: 'Exchanges have 3 volume tiers: Minor, Mid, High.', uk: 'Тири біржі: Мала, Середня, Вища.', ru: 'Тиры биржи: Малая, Средняя, Высшая.' },
  'tip.refPrice': { en: 'Market Ref = current fair price for 1 unit IN THIS SYSTEM.', uk: 'Орієнтир = поточна ціна 1 од. у цій системі.', ru: 'Ориентир = текущая цена 1 ед. в этой системе.' },
  'tip.trend': { en: 'Demand trend in this system.', uk: 'Тренд попиту в системі.', ru: 'Тренд спроса в системе.' },
  'tip.legality': { en: 'Legality status in this system.', uk: 'Легальність категорії тут.', ru: 'Легальность категории в этой системе.' },
  'tip.intercept': { en: 'Competing bots may snatch underpriced lots!', uk: 'Боти можуть перехопити задешевий лот!', ru: 'Боты могут перехватить дешёвый лот!' },
  'tip.customsRisk': { en: 'Chance of customs bust upon purchase.', uk: 'Ймовірність облави при купівлі.', ru: 'Шанс облавы при покупке.' },
  'tip.whAvgCost': { en: 'Average purchase cost per unit.', uk: 'Середня собівартість за одиницю.', ru: 'Средняя себестоимость за 1 ед.' },
  'tip.whSplit': { en: 'Split stack into two smaller stacks.', uk: 'Розділити партію на дві.', ru: 'Разделить партию на две.' },
  'tip.whMerge': { en: 'Combine all stacks of this item.', uk: 'Об’єднати всі партії товару.', ru: 'Объединить все партии товара.' },
  'tip.whConsume': { en: 'Activate 1 unit on yourself for buffs.', uk: 'Застосувати 1 од. на себе.', ru: 'Применить 1 ед. на себя.' },
  'tip.whSell': { en: 'Open the Exchange Listing Terminal.', uk: 'Відкрити термінал продажу.', ru: 'Открыть терминал продажи.' },
  'tip.bankLoan': { en: 'Borrow CR up to your credit limit.', uk: 'Кредит у CR.', ru: 'Кредит в CR.' },
  'tip.bankRev': { en: 'Revocable deposit: withdraw any time.', uk: 'Відкличний депозит.', ru: 'Отзывной депозит.' },
  'tip.bankTerm': { en: 'Term deposit: higher interest, locked until maturity.', uk: 'Строковий депозит.', ru: 'Срочный депозит.' },
  'tip.dosProbe': { en: 'Probe dark-trade node to reveal terms and trader.', uk: 'Пробийте дарк-вузол перед угодою.', ru: 'Пробейте дарк-узел перед сделкой.' },
  'tip.assetBribe': { en: 'Cuts customs risk; burns on Power Shift!', uk: 'Знижує ризик облав; згорає при зміні влади!', ru: 'Снижает риск облав; сгорает при смене власти!' },

  'ui.close': { en: 'CLOSE', uk: 'ЗАКРИТИ', ru: 'ЗАКРЫТЬ' },
  'ui.confirm': { en: 'CONFIRM', uk: 'ПІДТВЕРДИТИ', ru: 'ПОДТВЕРДИТЬ' },
  'ui.cancel': { en: 'CANCEL', uk: 'СКАСУВАТИ', ru: 'ОТМЕНИТЬ' },
  'ui.insufficientFunds': { en: 'Insufficient CR.', uk: 'Недостатньо CR.', ru: 'Недостаточно CR.' }
};

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  if (!SUPPORTED_LANGS.includes(lang)) return;
  if (currentLang === lang) return;
  currentLang = lang;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch (_) {}
  for (const fn of listeners) {
    try { fn(lang); } catch (_) {}
  }
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function tf(val, fallback = '') {
  if (val == null) return fallback;
  if (typeof val === 'string' || typeof val === 'number') return String(val);
  if (typeof val === 'object') {
    const order = [currentLang, 'en', 'uk', 'ru'];
    for (const code of order) {
      if (val[code] != null && val[code] !== '') return String(val[code]);
    }
  }
  return fallback;
}

export function t(key, params = null) {
  const entry = DICT[key] || EXTRA_DICT[key];
  let str = entry ? tf(entry, key) : key;
  if (params && typeof params === 'object') {
    for (const [k, v] of Object.entries(params)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

export function tp(pluralKey, count) {
  const n = Math.abs(Math.trunc(Number(count) || 0));
  const forms = PLURALS[pluralKey];
  if (!forms) return `${n}`;
  const langForms = forms[currentLang] || forms.en;
  const cat = getPluralRule(currentLang).select(n);
  const template = langForms[cat] || langForms.other || '{n}';
  return template.replaceAll('{n}', String(count));
}

export function formatCR(amount) {
  const num = Math.round(Number(amount) || 0);
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (abs >= 1e9) return `${sign}${(abs / 1e9).toFixed(2)}B CR`;
  if (abs >= 1e6) return `${sign}${(abs / 1e6).toFixed(2)}M CR`;
  return `${num.toLocaleString('en-US').replace(/,/g, ' ')} CR`;
}

export function formatCRFull(amount) {
  const num = Math.round(Number(amount) || 0);
  return `${num.toLocaleString('en-US').replace(/,/g, ' ')} CR`;
}