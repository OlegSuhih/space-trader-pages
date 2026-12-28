// Space Trader // Dark Dossier — Auctions, Storage Fees, Bribes/Lobby & AI Daily Analysis

import { getContent, getItemById, getSystemById } from './content.js';
import { addCargo, getRefUnitPrice, getUsedCargoSlots, WAREHOUSE_MAX_LOTS } from './market.js';
import {
  addLog, clamp, getEffectiveStats, getLiveBots, getSystemState,
  getTradeMarginBonus, isSystemBlocked, pickRandom, randInt, randRange, uid
} from './state.js';

export function getLotStorageFeePerTurn(qty, avgCost) {
  const lotCost = Math.max(1, Number(qty) || 1) * Math.max(1, Number(avgCost) || 1);
  return Math.max(50, Math.round(lotCost * 0.004));
}

export function getTotalStorageFeePerTurn(state) {
  let total = 0;
  for (const w of state.warehouse || []) {
    total += getLotStorageFeePerTurn(w.qty, w.avgCost);
  }
  for (const pl of state.playerListings || []) {
    total += getLotStorageFeePerTurn(pl.qty, pl.avgCost || pl.refPriceAtStart || 10);
  }
  return total;
}

export function chargeDailyStorageFees(state) {
  let totalCharged = 0;
  let lotsCount = 0;

  for (const w of state.warehouse || []) {
    const fee = getLotStorageFeePerTurn(w.qty, w.avgCost);
    w.storagePaid = (w.storagePaid || 0) + fee;
    totalCharged += fee;
    lotsCount += 1;
  }
  for (const pl of state.playerListings || []) {
    const fee = getLotStorageFeePerTurn(pl.qty, pl.avgCost || pl.refPriceAtStart || 10);
    pl.storagePaid = (pl.storagePaid || 0) + fee;
    totalCharged += fee;
    lotsCount += 1;
  }

  if (totalCharged <= 0) return 0;

  if (state.credits >= totalCharged) {
    state.credits -= totalCharged;
  } else {
    state.credits = 0;
    addLog(state, {
      en: `Warehouse storage fee due (${totalCharged} CR for ${lotsCount} lots) — balance depleted!`,
      uk: `Плата за зберігання (${totalCharged} CR за ${lotsCount} лотів) — баланс обнулено!`,
      ru: `Плата за хранение (${totalCharged} CR за ${lotsCount} лотов) — баланс исчерпан!`
    }, 'warn');
  }
  return totalCharged;
}

export function getSystemMinMarkupPct(state, systemId) {
  const ss = getSystemState(state, systemId);
  let base = 3;
  if (ss.rep < -15) base = -4;
  else if (ss.rep < 0) base = 0;
  else if (ss.rep < 25 && ss.loyalty < 25) base = 3;
  else if (ss.rep < 55 && ss.loyalty < 50) base = 8;
  else base = 14;

  const loyaltyBonus = Math.floor(clamp(ss.loyalty || 0, 0, 100) / 25);
  let total = base + loyaltyBonus;
  if ((ss.lobbyTurns || 0) > 0) {
    total = Math.max(14, total + 6);
  }
  return clamp(total, -4, 22);
}

export function getLobbyCost(state, systemId) {
  const sysDef = getSystemById(systemId);
  const strict = sysDef.inspectionStrictness || 0.25;
  return Math.round((22000 + state.status * 450) * (0.85 + strict * 0.45));
}

export function getCustomsBribeCost(state, systemId, itemId, qty) {
  const ref = getRefUnitPrice(state, systemId, itemId);
  return Math.max(500, Math.round(ref * qty * 0.06));
}

export function getCustomsCheckRiskPerTurn(state, systemId, isGrayOnly = false) {
  const sysDef = getSystemById(systemId);
  const eff = getEffectiveStats(state);
  const base = 0.03 + (sysDef.inspectionStrictness || 0.25) * 0.09;
  const intFactor = clamp(1 - eff.INT * 0.006, 0.7, 1);
  const raw = base * intFactor * (isGrayOnly ? 0.5 : 1);
  return Math.round(clamp(raw, 0.02, 0.1) * 100);
}

export function buySystemLobby(state, systemId) {
  const sysDef = getSystemById(systemId);
  const ss = getSystemState(state, systemId);
  if (isSystemBlocked(state, systemId)) return { ok: false, msg: 'System access blocked!' };
  const cost = getLobbyCost(state, systemId);
  if (state.credits < cost) return { ok: false, msg: 'Insufficient CR.' };

  state.credits -= cost;
  ss.lobbyTurns = 10;
  ss.loyalty = clamp((ss.loyalty || 0) + 15, 0, 100);
  ss.rep = clamp((ss.rep || 0) + 5, -100, 100);

  addLog(state, {
    en: `Lobby established in ${sysDef.name.en} for 10 turns (-${cost} CR, +5 rep, +15 loyalty).`,
    uk: `Лобі оформлено в ${sysDef.name.uk} на 10 ходів (-${cost} CR, +5 реп., +15 лояльності).`,
    ru: `Лобби оформлено в ${sysDef.name.ru} на 10 ходов (-${cost} CR, +5 реп., +15 лояльности).`
  }, 'good');
  return { ok: true };
}

export function getAuctionSystemOptions(state, stack) {
  const content = getContent();
  const item = getItemById(stack.itemId);
  if (!item) return [];

  return content.systems.map((sys) => {
    const ss = getSystemState(state, sys.id);
    const legality = sys.legality[item.categoryId] || 'legal';
    const blocked = isSystemBlocked(state, sys.id);
    const hasLobby = (ss.lobbyTurns || 0) > 0;
    const needsBribe = legality === 'banned' && !hasLobby;
    const dutyRate = legality === 'duty' ? (sys.dutyRate || 0) : 0;
    const minMarkupPct = getSystemMinMarkupPct(state, sys.id);
    const ref = getRefUnitPrice(state, sys.id, stack.itemId);
    const trend = ss.trends[item.categoryId] || 0;
    const minBidUnit = Math.max(1, Math.round(ref * (1 + minMarkupPct / 100)));
    const minGrossTotal = minBidUnit * stack.qty;
    const dutyCost = Math.round(minGrossTotal * dutyRate);
    const customsBribeCost = needsBribe ? getCustomsBribeCost(state, sys.id, stack.itemId, stack.qty) : 0;
    const lobbyCost = getLobbyCost(state, sys.id);
    const riskPerTurnPct = hasLobby
      ? 0
      : needsBribe
        ? getCustomsCheckRiskPerTurn(state, sys.id, false)
        : legality === 'gray'
          ? getCustomsCheckRiskPerTurn(state, sys.id, true)
          : 0;

    const estMinNetRevenue = minGrossTotal - dutyCost;
    const baseCost = stack.qty * stack.avgCost + (stack.storagePaid || 0);
    const estMinProfit = estMinNetRevenue - baseCost - customsBribeCost;
    const profitPct = stack.avgCost > 0
      ? Math.round(((estMinNetRevenue - customsBribeCost - stack.qty * stack.avgCost) / (stack.qty * stack.avgCost)) * 100)
      : 0;

    return {
      systemId: sys.id,
      system: sys,
      legality,
      blocked,
      hasLobby,
      lobbyTurns: ss.lobbyTurns || 0,
      needsBribe,
      dutyRate,
      minMarkupPct,
      ref,
      trend,
      minBidUnit,
      minGrossTotal,
      dutyCost,
      customsBribeCost,
      lobbyCost,
      riskPerTurnPct,
      estMinNetRevenue,
      estMinProfit,
      profitPct
    };
  });
}

export function startAuction(state, stackId, systemId, durationTurns = 3, useCustomsBribe = false) {
  const stackIdx = state.warehouse.findIndex((w) => w.id === stackId);
  if (stackIdx === -1) return { ok: false, msg: 'Cargo not found.' };
  if (isSystemBlocked(state, systemId)) return { ok: false, msg: 'System access blocked!' };

  const stack = state.warehouse[stackIdx];
  const item = getItemById(stack.itemId);
  const sysDef = getSystemById(systemId);
  const ss = getSystemState(state, systemId);
  const legality = sysDef.legality[item.categoryId] || 'legal';
  const hasLobby = (ss.lobbyTurns || 0) > 0;
  const needsBribe = legality === 'banned' && !hasLobby;

  let bribePaid = 0;
  if (needsBribe) {
    if (!useCustomsBribe) {
      return { ok: false, msg: 'Customs bribe or Lobby required for banned cargo.' };
    }
    bribePaid = getCustomsBribeCost(state, systemId, stack.itemId, stack.qty);
    if (state.credits < bribePaid) {
      return { ok: false, msg: 'Insufficient CR for customs bribe.' };
    }
    state.credits -= bribePaid;
  }

  const dur = clamp(Math.round(Number(durationTurns) || 3), 2, 5);
  const minMarkupPct = getSystemMinMarkupPct(state, systemId);
  const ref = getRefUnitPrice(state, systemId, stack.itemId);
  const riskPerTurnPct = hasLobby
    ? 0
    : needsBribe
      ? getCustomsCheckRiskPerTurn(state, systemId, false)
      : legality === 'gray'
        ? getCustomsCheckRiskPerTurn(state, systemId, true)
        : 0;

  state.warehouse.splice(stackIdx, 1);
  state.playerListings.push({
    id: uid('auc'),
    kind: 'auction',
    systemId,
    itemId: stack.itemId,
    categoryId: item.categoryId,
    qty: stack.qty,
    avgCost: stack.avgCost,
    storagePaid: stack.storagePaid || 0,
    durationTurns: dur,
    turnsLeft: dur,
    minMarkupPct,
    refPriceAtStart: ref,
    usedCustomsBribe: needsBribe,
    bribePaid,
    lobbyProtected: hasLobby,
    riskPerTurnPct,
    bids: []
  });

  addLog(state, {
    en: `Auction launched (${sysDef.name.en}, ${dur}t): ${stack.qty}x ${item.name.en} (min ${minMarkupPct >= 0 ? '+' : ''}${minMarkupPct}%).`,
    uk: `Аукціон запущено (${sysDef.name.uk}, ${dur}х): ${stack.qty}x ${item.name.uk} (мін. ${minMarkupPct >= 0 ? '+' : ''}${minMarkupPct}%).`,
    ru: `Аукцион запущен (${sysDef.name.ru}, ${dur}х): ${stack.qty}x ${item.name.ru} (мин. ${minMarkupPct >= 0 ? '+' : ''}${minMarkupPct}%).`
  }, 'info');
  return { ok: true };
}

function generateAuctionBids(state, auc) {
  const sysDef = getSystemById(auc.systemId);
  const ss = getSystemState(state, auc.systemId);
  const trend = ss.trends[auc.categoryId] || 0;
  const leg = sysDef.legality[auc.categoryId] || 'legal';
  const dutyRate = leg === 'duty' ? (sysDef.dutyRate || 0) : 0;

  let bidCount = 0;
  if (trend > 0) {
    bidCount = randInt(1, 2) + (Math.random() < 0.35 ? 1 : 0);
  } else if (trend === 0) {
    bidCount = Math.random() < 0.78 ? (Math.random() < 0.38 ? 2 : 1) : 0;
  } else {
    bidCount = Math.random() < 0.52 ? 1 : 0;
  }

  const liveBots = getLiveBots(state);
  const sysBots = liveBots.filter((b) => b.homeSystemId === auc.systemId);
  const pool = sysBots.length >= 10 ? sysBots : liveBots;
  const refNow = getRefUnitPrice(state, auc.systemId, auc.itemId);
  const chaEdge = clamp(getTradeMarginBonus(state) * 40, 0, 5);

  for (let i = 0; i < bidCount; i++) {
    const bot = pickRandom(pool);
    const extraPct = trend > 0
      ? randRange(8, 38)
      : trend === 0
        ? randRange(1, 16)
        : randRange(0, 7);

    const finalPct = auc.minMarkupPct + extraPct + chaEdge;
    const unitPrice = Math.max(1, Math.round(refNow * (1 + finalPct / 100)));
    const totalPrice = unitPrice * auc.qty;
    const dutyCost = Math.round(totalPrice * dutyRate);

    auc.bids.push({
      id: uid('bid'),
      buyerName: bot ? bot.name : `Broker-${randInt(100, 999)}`,
      buyerBotId: bot ? bot.id : null,
      unitPrice,
      totalPrice,
      dutyCost,
      netPayout: totalPrice - dutyCost,
      markupVsRefPct: Math.round(((unitPrice / Math.max(1, refNow)) - 1) * 100),
      turn: state.turn
    });
  }

  auc.bids.sort((a, b) => b.totalPrice - a.totalPrice);
  if (auc.bids.length > 5) auc.bids.length = 5;
}

function settleAuctionSale(state, auc, bid, isAuto = false) {
  const sysDef = getSystemById(auc.systemId);
  const ss = getSystemState(state, auc.systemId);
  const item = getItemById(auc.itemId);

  state.credits += bid.netPayout;
  ss.rep = clamp(ss.rep + (isAuto ? 1 : 2), -100, 100);
  ss.loyalty = clamp((ss.loyalty || 0) + 2, 0, 100);

  const totalCost = auc.qty * (auc.avgCost || 0) + (auc.storagePaid || 0) + (auc.bribePaid || 0);
  const netProfit = bid.netPayout - totalCost;
  const sign = netProfit >= 0 ? '+' : '';

  addLog(state, {
    en: `Auction SOLD (${sysDef.name.en}): ${auc.qty}x ${item?.name.en} to ${bid.buyerName} for ${bid.netPayout} CR (net ${sign}${netProfit} CR).`,
    uk: `Аукціон ПРОДАНО (${sysDef.name.uk}): ${auc.qty}x ${item?.name.uk} → ${bid.buyerName} за ${bid.netPayout} CR (чистими ${sign}${netProfit} CR).`,
    ru: `Аукцион ПРОДАН (${sysDef.name.ru}): ${auc.qty}x ${item?.name.ru} → ${bid.buyerName} за ${bid.netPayout} CR (чистыми ${sign}${netProfit} CR).`
  }, netProfit >= 0 ? 'good' : 'info');
}

export function acceptAuctionBid(state, auctionId, bidId) {
  const idx = state.playerListings.findIndex((p) => p.id === auctionId);
  if (idx === -1) return { ok: false };
  const auc = state.playerListings[idx];
  const bid = (auc.bids || []).find((b) => b.id === bidId);
  if (!bid) return { ok: false };

  state.playerListings.splice(idx, 1);
  settleAuctionSale(state, auc, bid, false);
  return { ok: true };
}

export function cancelAuction(state, auctionId) {
  const idx = state.playerListings.findIndex((p) => p.id === auctionId);
  if (idx === -1) return false;
  const auc = state.playerListings[idx];
  state.playerListings.splice(idx, 1);
  addCargo(state, auc.itemId, auc.qty, auc.avgCost || auc.refPriceAtStart || 10, auc.storagePaid || 0);
  return true;
}

export function tickAuctions(state) {
  const kept = [];
  for (const auc of state.playerListings || []) {
    const sysDef = getSystemById(auc.systemId);
    const ss = getSystemState(state, auc.systemId);
    const item = getItemById(auc.itemId);
    const hasLobbyNow = auc.lobbyProtected || (ss.lobbyTurns || 0) > 0;

    // Inspection check on bribed/gray auctions without lobby
    if (!hasLobbyNow && (auc.riskPerTurnPct || 0) > 0) {
      if (Math.random() < auc.riskPerTurnPct / 100) {
        ss.rep = clamp(ss.rep - 8, -100, 100);
        addCargo(state, auc.itemId, auc.qty, auc.avgCost || 10, auc.storagePaid || 0);
        addLog(state, {
          en: `Inspection busted auction in ${sysDef.name.en}! ${item?.name.en} returned to warehouse, bribe lost, -8 rep.`,
          uk: `Перевірка зірвала аукціон у ${sysDef.name.uk}! ${item?.name.uk} повернуто на склад, хабар згорів, -8 реп.`,
          ru: `Проверка сорвала аукцион в ${sysDef.name.ru}! ${item?.name.ru} возвращён на склад, взятка сгорела, -8 реп.`
        }, 'bad');
        continue;
      }
    }

    if (!Array.isArray(auc.bids)) auc.bids = [];
    generateAuctionBids(state, auc);
    auc.turnsLeft -= 1;

    if (auc.turnsLeft <= 0) {
      if (auc.bids.length > 0) {
        settleAuctionSale(state, auc, auc.bids[0], true);
      } else {
        addCargo(state, auc.itemId, auc.qty, auc.avgCost || 10, auc.storagePaid || 0);
        addLog(state, {
          en: `Auction ended with no bids (${sysDef.name.en}): ${auc.qty}x ${item?.name.en} returned to warehouse.`,
          uk: `Аукціон завершився без ставок (${sysDef.name.uk}): ${auc.qty}x ${item?.name.uk} повернуто на склад.`,
          ru: `Аукцион завершился без ставок (${sysDef.name.ru}): ${auc.qty}x ${item?.name.ru} возвращён на склад.`
        }, 'warn');
      }
      continue;
    }
    kept.push(auc);
  }
  state.playerListings = kept;
}

export function analyzeWarehouseLot(state, stack) {
  const options = getAuctionSystemOptions(state, stack).filter((o) => !o.blocked);
  const pool = options.length ? options : getAuctionSystemOptions(state, stack);
  const legalPool = pool.filter((o) => !o.needsBribe);
  const sortedLegal = [...legalPool].sort((a, b) => b.estMinProfit - a.estMinProfit);
  const sortedAll = [...pool].sort((a, b) => b.estMinProfit - a.estMinProfit);

  const bestLegal = sortedLegal[0] || null;
  const bestOverall = sortedAll[0] || null;

  let chosen = bestLegal || bestOverall;
  let verdict = 'HOLD';

  if (bestOverall && bestOverall.needsBribe && bestOverall.estMinProfit > 0) {
    if (!bestLegal || bestOverall.estMinProfit > bestLegal.estMinProfit * 1.15 + 1500) {
      chosen = bestOverall;
      verdict = 'SELL_BRIBE';
    }
  }

  if (chosen && verdict !== 'SELL_BRIBE') {
    if (chosen.profitPct >= 10 || (chosen.trend > 0 && chosen.profitPct >= 3)) verdict = 'SELL_NOW';
    else if (chosen.profitPct >= -5) verdict = 'HOLD';
    else verdict = 'DUMP';
  }

  return {
    chosen,
    bestLegal,
    bestOverall,
    verdict
  };
}

export function getTrackerAiSummary(state) {
  const usedSlots = getUsedCargoSlots(state);
  const maxSlots = WAREHOUSE_MAX_LOTS;
  const dailyStorageFee = getTotalStorageFeePerTurn(state);

  const picks = (state.warehouse || []).map((stack) => {
    const item = getItemById(stack.itemId);
    const analysis = analyzeWarehouseLot(state, stack);
    return { stack, item, analysis };
  }).filter((x) => x.analysis.chosen)
    .sort((a, b) => b.analysis.chosen.estMinProfit - a.analysis.chosen.estMinProfit);

  const bestAuctionBid = (state.playerListings || []).reduce((best, auc) => {
    const top = auc.bids?.[0];
    if (!top) return best;
    if (!best || top.netPayout > best.bid.netPayout) {
      return { auc, bid: top, item: getItemById(auc.itemId) };
    }
    return best;
  }, null);

  return {
    usedSlots,
    maxSlots,
    dailyStorageFee,
    topPicks: picks.slice(0, 2),
    bestAuctionBid
  };
}