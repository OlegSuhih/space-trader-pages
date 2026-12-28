// Space Trader // Dark Dossier — Market AI, Unified Exchanges, Warehouse Limit & Bypass

import { getContent, getItemById, getSystemById } from './content.js';
import { addLog, clamp, getEffectiveStats, getSystemState, isSystemBlocked, pickRandom, randInt, randRange, uid } from './state.js';
import { tf, t } from './i18n.js';

export const WAREHOUSE_MAX_LOTS = 10;

export function getUsedCargoSlots(state) {
  return (state.warehouse?.length || 0) + (state.playerListings?.length || 0);
}

export function getRefUnitPrice(state, systemId, itemId) {
  const item = getItemById(itemId);
  if (!item) return 10;
  const sysDef = getSystemById(systemId);
  const sysState = getSystemState(state, systemId);
  const mul = sysState.priceMultipliers[item.categoryId] || 1;
  const leg = sysDef.legality[item.categoryId] || 'legal';
  let legBonus = 1.0;
  if (leg === 'duty') legBonus = 1.08;
  else if (leg === 'gray') legBonus = 1.24;
  else if (leg === 'banned') legBonus = 1.48;
  return Math.max(1, Math.round(item.basePrice * mul * legBonus));
}

export function getLotCustomsRiskPct(state, lot) {
  const sysDef = getSystemById(lot.systemId);
  const sysState = getSystemState(state, lot.systemId);
  const leg = sysDef.legality[lot.categoryId] || 'legal';
  if (leg !== 'gray' && leg !== 'banned') return 0;
  const eff = getEffectiveStats(state);
  const baseRisk = leg === 'banned' ? sysDef.inspectionStrictness * 0.55 : sysDef.inspectionStrictness * 0.22;
  const mitigated = baseRisk * (1 - sysState.bribeReduction) * clamp(1 - eff.INT * 0.008, 0.55, 1);
  return Math.round(clamp(mitigated, 0, 1) * 100);
}

function buildMarketLot(state, systemId) {
  const content = getContent();
  const sysDef = getSystemById(systemId);
  const sysState = getSystemState(state, systemId);

  const pool = content.items.filter((it) => {
    const leg = sysDef.legality[it.categoryId] || 'legal';
    if (leg === 'banned' && sysDef.id !== 'syndicate') return Math.random() < 0.14;
    return true;
  });

  const item = pickRandom(pool) || content.items[0];
  const ref = getRefUnitPrice(state, systemId, item.id);
  const vol = item.volatility || 0.24;
  const variance = randRange(1 - vol, 1 + vol);
  const unitPrice = Math.max(1, Math.round(ref * variance));

  // Natural mix of small, mid, and large lots without tier locks
  const scaleRoll = Math.random();
  let targetCap = 45000;
  if (scaleRoll > 0.84) targetCap = 32000000;
  else if (scaleRoll > 0.45) targetCap = 1200000;

  const minFloor = Math.max(1, Math.ceil(120 / unitPrice));
  const maxByCap = Math.max(minFloor, Math.floor(targetCap / unitPrice));
  const qty = randInt(minFloor, Math.max(minFloor, Math.min(maxByCap, minFloor * 14)));
  const totalPrice = qty * unitPrice;

  const race = pickRandom(content.races);
  const portrait = pickRandom(race.portraits);
  const trend = sysState.trends[item.categoryId] || 0;

  return {
    id: uid('lot'),
    systemId,
    itemId: item.id,
    categoryId: item.categoryId,
    qty,
    unitPrice,
    totalPrice,
    refPrice: ref,
    turnsLeft: randInt(2, 5),
    sellerName: portrait ? portrait.name : 'Independent Broker',
    sellerRace: race.id,
    sellerGuildId: Math.random() < 0.55 ? pickRandom(content.guilds).id : null,
    isInterceptRisk: unitPrice < ref * 0.89,
    trend
  };
}

export function ensureInitialMarkets(state) {
  const content = getContent();
  if (state.marketLots.length > 0) return;
  for (const sys of content.systems) {
    const count = randInt(8, 10);
    for (let i = 0; i < count; i++) {
      state.marketLots.push(buildMarketLot(state, sys.id));
    }
    refreshMarketNoise(state, sys.id);
  }
}

export function refreshMarketNoise(state, systemId) {
  const content = getContent();
  const sysDef = getSystemById(systemId);
  const sysState = getSystemState(state, systemId);
  const entries = [];

  for (let i = 0; i < 3; i++) {
    const cat = pickRandom(content.categories);
    const tr = sysState.trends[cat.id] || 0;
    const catEn = tf(cat.name);
    if (tr > 0) {
      entries.push({
        tone: 'up',
        text: {
          en: `${sysDef.name.en}: Surge in ${cat.name.en} orders (+demand).`,
          uk: `${sysDef.name.uk}: Стрибок попиту на "${cat.name.uk}".`,
          ru: `${sysDef.name.ru}: Всплеск спроса на «${cat.name.ru}».`
        }
      });
    } else if (tr < 0) {
      entries.push({
        tone: 'down',
        text: {
          en: `${sysDef.name.en}: Dock warehouses flooded with ${cat.name.en}.`,
          uk: `${sysDef.name.uk}: Надлишок товару "${cat.name.uk}" на складах.`,
          ru: `${sysDef.name.ru}: Избыток категории «${cat.name.ru}» в доках.`
        }
      });
    } else {
      entries.push({
        tone: 'flat',
        text: {
          en: `${sysDef.name.en}: Brokers holding steady margins on ${catEn}.`,
          uk: `${sysDef.name.uk}: Рівні котирування на "${cat.name.uk}".`,
          ru: `${sysDef.name.ru}: Ровные котировки по «${cat.name.ru}».`
        }
      });
    }
  }
  sysState.noise = entries;
}

export function updateMarketAI(state) {
  const content = getContent();

  // 1. Dynamic trends & demand spikes/slumps across systems
  for (const sys of content.systems) {
    const sysState = getSystemState(state, sys.id);
    for (const cat of content.categories) {
      if (Math.random() < 0.42) {
        sysState.trends[cat.id] = pickRandom([-1, 0, 1]);
      }
      const tr = sysState.trends[cat.id] || 0;
      let targetMul = 1 + tr * randRange(0.14, 0.34) + randRange(-0.08, 0.08);
      if (Math.random() < 0.14) {
        if (tr >= 0) targetMul += randRange(0.18, 0.32);
        else targetMul -= randRange(0.12, 0.22);
      }
      sysState.priceMultipliers[cat.id] = Number(clamp(targetMul, 0.6, 1.65).toFixed(3));
    }
    refreshMarketNoise(state, sys.id);
  }

  // 2. Intercepts & expiration on market lots
  const keptLots = [];
  for (const lot of state.marketLots) {
    lot.turnsLeft -= 1;
    if (lot.turnsLeft <= 0) continue;
    if (lot.isInterceptRisk && Math.random() < 0.42) {
      if (lot.systemId === state.activeSystemId) {
        const item = getItemById(lot.itemId);
        addLog(state, {
          en: `Competitor intercepted cheap lot: ${item?.name.en || lot.itemId}.`,
          uk: `Конкуренти перехопили вигідний лот: ${item?.name.uk || lot.itemId}.`,
          ru: `Конкуренты перехватили выгодный лот: ${item?.name.ru || lot.itemId}.`
        }, 'warn');
      }
      continue;
    }
    keptLots.push(lot);
  }
  state.marketLots = keptLots;

  // 3. Replenish unified exchange floor (9 lots per system)
  for (const sys of content.systems) {
    const existing = state.marketLots.filter((l) => l.systemId === sys.id);
    while (existing.length < 9) {
      const nl = buildMarketLot(state, sys.id);
      state.marketLots.push(nl);
      existing.push(nl);
    }
  }
}

export function addCargo(state, itemId, qty, unitCost, storagePaid = 0) {
  const existing = state.warehouse.find((w) => w.itemId === itemId && Math.abs(w.avgCost - unitCost) < 1);
  if (existing) {
    const totalVal = existing.qty * existing.avgCost + qty * unitCost;
    existing.qty += qty;
    existing.avgCost = Math.round(totalVal / existing.qty);
    existing.storagePaid = (existing.storagePaid || 0) + (storagePaid || 0);
  } else {
    state.warehouse.push({
      id: uid('wh'),
      itemId,
      qty,
      avgCost: Math.max(1, Math.round(unitCost)),
      storagePaid: Math.max(0, Math.round(storagePaid || 0))
    });
  }
}

export function buyMarketLot(state, lotId) {
  const idx = state.marketLots.findIndex((l) => l.id === lotId);
  if (idx === -1) return { ok: false, msg: 'Lot unavailable.' };
  const lot = state.marketLots[idx];

  if (isSystemBlocked(state, lot.systemId)) {
    return { ok: false, msg: 'System access blocked!' };
  }

  const sysDef = getSystemById(lot.systemId);
  const sysState = getSystemState(state, lot.systemId);
  const leg = sysDef.legality[lot.categoryId] || 'legal';
  const dutyCost = leg === 'duty' ? Math.round(lot.totalPrice * sysDef.dutyRate) : 0;
  const totalCost = lot.totalPrice + dutyCost;
  const estUnit = Math.max(1, Math.round(totalCost / lot.qty));

  const willMerge = state.warehouse.some((w) => w.itemId === lot.itemId && Math.abs(w.avgCost - estUnit) < 1);
  if (!willMerge && getUsedCargoSlots(state) >= WAREHOUSE_MAX_LOTS) {
    return { ok: false, msg: t('wh.fullErr') };
  }

  if (state.credits < totalCost) {
    return { ok: false, msg: 'Insufficient CR.' };
  }

  state.credits -= totalCost;
  state.marketLots.splice(idx, 1);

  if (leg === 'gray' || leg === 'banned') {
    const eff = getEffectiveStats(state);
    const baseRisk = leg === 'banned' ? sysDef.inspectionStrictness * 0.55 : sysDef.inspectionStrictness * 0.22;
    const mitigated = baseRisk * (1 - sysState.bribeReduction) * clamp(1 - eff.INT * 0.008, 0.55, 1);
    if (Math.random() < mitigated) {
      const fine = Math.round(lot.totalPrice * (leg === 'banned' ? 0.35 : 0.15));
      state.credits = Math.max(0, state.credits - fine);
      const repHit = leg === 'banned' ? -14 : -6;
      sysState.rep -= Math.abs(repHit);
      addLog(state, {
        en: `Customs bust in ${sysDef.name.en}! Fined ${fine} CR, rep ${repHit}. Cargo confiscated.`,
        uk: `Митна облава в ${sysDef.name.uk}! Штраф ${fine} CR, реп. ${repHit}. Вантаж вилучено.`,
        ru: `Таможенная облава в ${sysDef.name.ru}! Штраф ${fine} CR, реп. ${repHit}. Груз изъят.`
      }, 'bad');
      return { ok: true, busted: true };
    }
  }

  addCargo(state, lot.itemId, lot.qty, estUnit, 0);
  sysState.rep = clamp(sysState.rep + 1, -100, 100);
  const item = getItemById(lot.itemId);
  addLog(state, {
    en: `Purchased ${lot.qty}x ${item?.name.en} for ${totalCost} CR.`,
    uk: `Куплено ${lot.qty}x ${item?.name.uk} за ${totalCost} CR.`,
    ru: `Куплено ${lot.qty}x ${item?.name.ru} за ${totalCost} CR.`
  }, 'good');
  return { ok: true };
}

export function splitWarehouseStack(state, stackId, splitQty) {
  if (getUsedCargoSlots(state) >= WAREHOUSE_MAX_LOTS) return false;
  const stack = state.warehouse.find((w) => w.id === stackId);
  if (!stack) return false;
  const q = Math.floor(Number(splitQty) || 0);
  if (q <= 0 || q >= stack.qty) return false;

  const paidTotal = stack.storagePaid || 0;
  const paidShare = Math.round(paidTotal * (q / stack.qty));
  stack.storagePaid = Math.max(0, paidTotal - paidShare);
  stack.qty -= q;

  state.warehouse.push({
    id: uid('wh'),
    itemId: stack.itemId,
    qty: q,
    avgCost: stack.avgCost,
    storagePaid: paidShare
  });
  return true;
}

export function mergeWarehouseStacks(state, itemId) {
  const matches = state.warehouse.filter((w) => w.itemId === itemId);
  if (matches.length < 2) return false;
  let totalQty = 0;
  let totalVal = 0;
  let totalPaid = 0;
  for (const m of matches) {
    totalQty += m.qty;
    totalVal += m.qty * m.avgCost;
    totalPaid += m.storagePaid || 0;
  }
  state.warehouse = state.warehouse.filter((w) => w.itemId !== itemId);
  state.warehouse.push({
    id: uid('wh'),
    itemId,
    qty: totalQty,
    avgCost: Math.round(totalVal / totalQty),
    storagePaid: totalPaid
  });
  return true;
}

export function consumeWarehouseItem(state, stackId) {
  const idx = state.warehouse.findIndex((w) => w.id === stackId);
  if (idx === -1) return { ok: false };
  const stack = state.warehouse[idx];
  const item = getItemById(stack.itemId);
  if (!item || !item.consumable) return { ok: false };

  stack.qty -= 1;
  if (stack.qty <= 0) state.warehouse.splice(idx, 1);

  const c = item.consumable;
  state.addiction = clamp(state.addiction + (c.addictionGain || 0), 0, 100);

  if (Math.random() < (c.riskBackfire || 0)) {
    state.stats.INT = Math.max(4, state.stats.INT - 1);
    addLog(state, {
      en: `Backfire using ${item.name.en}! Neural shock (-1 base INT, +addiction).`,
      uk: `Збій від ${item.name.uk}! Нейрошок (-1 баз. ІНТ, +залежність).`,
      ru: `Сбой от ${item.name.ru}! Нейрошок (-1 баз. ИНТ, +зависимость).`
    }, 'bad');
    return { ok: true, backfire: true };
  }

  state.activeEffects.push({
    id: uid('ef'),
    itemId: item.id,
    label: c.effectLabel,
    turnsLeft: c.effectDuration || 3,
    statBonus: c.statBonus || {},
    tradeBonus: c.tradeBonus || 0
  });

  addLog(state, {
    en: `Activated ${item.name.en}: ${tf(c.effectLabel)}.`,
    uk: `Активовано ${item.name.uk}: ${tf(c.effectLabel)}.`,
    ru: `Применено ${item.name.ru}: ${tf(c.effectLabel)}.`
  }, 'good');
  return { ok: true, backfire: false };
}

export function buyOfficialBailout(state, systemId) {
  const content = getContent();
  const sysState = getSystemState(state, systemId);
  const sysDef = getSystemById(systemId);
  const deficit = Math.max(10, Math.abs(content.balance.illegalRepThreshold - sysState.rep) + 12);
  const cost = Math.round(deficit * 1400 + state.status * 250);

  if (state.credits < cost) return { ok: false, cost };
  state.credits -= cost;
  sysState.rep = Math.max(content.balance.illegalRepThreshold + 10, 0);
  addLog(state, {
    en: `Official bailout paid in ${sysDef.name.en} (${cost} CR). Legal access restored.`,
    uk: `Офіційний відкуп сплачено в ${sysDef.name.uk} (${cost} CR). Доступ відновлено.`,
    ru: `Официальный откуп оплачен в ${sysDef.name.ru} (${cost} CR). Доступ восстановлен.`
  }, 'good');
  return { ok: true, cost };
}

export function buyForgedHackPass(state, systemId) {
  const sysState = getSystemState(state, systemId);
  const sysDef = getSystemById(systemId);
  const cost = Math.max(1800, Math.round(3500 + state.status * 40));

  if (state.credits < cost) return { ok: false, cost };
  state.credits -= cost;

  if (Math.random() < 0.36) {
    const fine = Math.round(cost * 1.8);
    state.credits = Math.max(0, state.credits - fine);
    sysState.rep = clamp(sysState.rep - 12, -100, 100);
    addLog(state, {
      en: `Forged Hack-Pass traced in ${sysDef.name.en}! Fined ${fine} CR, ban deepened.`,
      uk: `Хак-пропуск викрито в ${sysDef.name.uk}! Штраф ${fine} CR, бан посилено.`,
      ru: `Хак-пропуск засвечен в ${sysDef.name.ru}! Штраф ${fine} CR, бан усилен.`
    }, 'bad');
    return { ok: true, busted: true };
  }

  sysState.hackPassTurns = 3;
  addLog(state, {
    en: `Forged Hack-Pass active in ${sysDef.name.en} for 3 turns.`,
    uk: `Хак-пропуск активний у ${sysDef.name.uk} на 3 ходи.`,
    ru: `Хак-пропуск активен в ${sysDef.name.ru} на 3 хода.`
  }, 'warn');
  return { ok: true, busted: false };
}