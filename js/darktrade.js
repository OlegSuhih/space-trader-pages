// Space Trader // Dark Dossier — Shadow Dark-Trade Engine

import { getContent, getItemById, getRaceById, getSystemById } from './content.js';
import { getRefUnitPrice } from './market.js';
import {
  addLog, clamp, computeBotScore, eliminateBot, getBotById, getEffectiveStats,
  getLiveBots, getSystemState, getTradeMarginBonus, pickRandom, randInt, randRange, uid
} from './state.js';

const DARK_CATEGORIES = ['narco', 'hackware', 'ai_banned', 'slaves', 'entheogens'];

function pushDarkOutcome(state, entry) {
  if (!Array.isArray(state.recentOutcomes)) state.recentOutcomes = [];
  state.recentOutcomes.unshift(entry);
  if (state.recentOutcomes.length > 14) state.recentOutcomes.length = 14;
}

export function getDarkProbeCost(deal) {
  return Math.max(1000, Math.round((deal.stakeCR || 0) * 0.01));
}

export function getDarkRoofCost(deal) {
  return Math.max(500, Math.round((deal.stakeCR || 0) * 0.06));
}

export function getDarkEffectiveRiskPct(state, deal, withRoof = true) {
  const eff = getEffectiveStats(state);
  const statMitigation = eff.INT * 0.18 + eff.CYN * 0.22;
  const rawAfterStats = clamp((deal.riskPct || 28) - statMitigation, 12, 55);
  if (!withRoof) return Math.round(rawAfterStats);
  return Math.max(5, Math.round(rawAfterStats / 3));
}

export function generateDarkDealsForTurn(state, count = 2) {
  if (!Array.isArray(state.darkDeals)) state.darkDeals = [];
  const openCount = state.darkDeals.filter((d) => (d.status || 'offer') === 'offer').length;
  if (openCount >= 5) return;

  const content = getContent();
  const liveBots = getLiveBots(state);
  if (!liveBots.length) return;

  const darkItems = content.items.filter((x) => DARK_CATEGORIES.includes(x.categoryId));
  const itemPool = darkItems.length ? darkItems : content.items;

  for (let i = 0; i < count; i++) {
    if (state.darkDeals.filter((d) => (d.status || 'offer') === 'offer').length >= 5) break;

    const sysDef = pickRandom(content.systems) || getSystemById(state.activeSystemId);
    const item = pickRandom(itemPool);
    if (!item) continue;

    // Prefer mid/high/shadow traders so dark deals connect to meaningful ranking rivals
    const shadowPool = liveBots.filter((b) => b.style === 'shadow' || b.credits >= 30000);
    const bot = pickRandom(shadowPool.length ? shadowPool : liveBots);
    if (!bot) continue;

    const qty = randInt(3, 18);
    const ref = getRefUnitPrice(state, sysDef.id, item.id);
    const scale = clamp(1 + state.status * 0.015, 1, 9);
    const stakeCR = Math.max(2500, Math.round(ref * qty * 0.72 * Math.min(3, scale)));
    const payoutCR = Math.round(stakeCR * randRange(1.45, 1.95));

    let baseRisk = randInt(20, 38);
    if (bot.style === 'shadow') baseRisk += 4;
    if (bot.rep < -20) baseRisk += 6;
    if (bot.rep > 25) baseRisk -= 5;
    baseRisk = clamp(baseRisk, 16, 46);

    state.darkDeals.push({
      id: uid('dark'),
      kind: 'dark',
      status: 'offer',
      systemId: sysDef.id,
      itemId: item.id,
      categoryId: item.categoryId,
      qty,
      stakeCR,
      payoutCR,
      roofCostCR: Math.max(500, Math.round(stakeCR * 0.06)),
      roofPaid: false,
      execTurns: randInt(2, 4),
      turnsLeft: randInt(2, 4),
      probeLevel: 0,
      darkNodeCode: `NODE-${randInt(104, 989)}`,
      riskPct: baseRisk,
      botId: bot.id,
      traderSnapshot: {
        id: bot.id,
        name: bot.name,
        raceId: bot.raceId,
        guildId: bot.guildId,
        rep: bot.rep,
        status: bot.status
      }
    });
  }
}

export function probeDarkTradeDeal(state, dealId) {
  const deal = (state.darkDeals || []).find((d) => d.id === dealId && (d.status || 'offer') === 'offer');
  if (!deal || deal.probeLevel >= 1) return { ok: false };

  const cost = getDarkProbeCost(deal);
  if (state.credits < cost) return { ok: false, msg: 'Insufficient CR.' };

  state.credits -= cost;
  deal.probeLevel = 1;

  const liveBot = getBotById(state, deal.botId);
  if (liveBot) {
    deal.traderSnapshot = {
      id: liveBot.id,
      name: liveBot.name,
      raceId: liveBot.raceId,
      guildId: liveBot.guildId,
      rep: liveBot.rep,
      status: liveBot.status
    };
  }

  const traderName = liveBot?.name || deal.traderSnapshot?.name || deal.darkNodeCode;
  addLog(state, {
    en: `Intel agency uncovered ${deal.darkNodeCode} -> ${traderName} (-${cost} CR).`,
    uk: `Спецслужба розкрила ${deal.darkNodeCode} -> ${traderName} (-${cost} CR).`,
    ru: `Спецслужба вскрыла ${deal.darkNodeCode} -> ${traderName} (-${cost} CR).`
  }, 'info');

  return { ok: true };
}

export function signDarkDealWithRoof(state, dealId) {
  const deal = (state.darkDeals || []).find((d) => d.id === dealId && (d.status || 'offer') === 'offer');
  if (!deal || deal.probeLevel < 1) return { ok: false };

  const roofCost = getDarkRoofCost(deal);
  const totalCost = deal.stakeCR + roofCost;
  if (state.credits < totalCost) return { ok: false, msg: 'Insufficient CR.' };

  state.credits -= totalCost;
  deal.roofCostCR = roofCost;
  deal.roofPaid = true;
  deal.status = 'active';
  deal.turnsLeft = deal.execTurns || 2;

  const item = getItemById(deal.itemId);
  const traderName = getBotById(state, deal.botId)?.name || deal.traderSnapshot?.name || deal.darkNodeCode;
  const effRisk = getDarkEffectiveRiskPct(state, deal, true);

  addLog(state, {
    en: `Dark deal signed under "Roof" (${traderName}): ${deal.qty}x ${item?.name.en} (-${totalCost} CR, risk ${effRisk}%).`,
    uk: `Дарк-угоду укладено під «кришею» (${traderName}): ${deal.qty}x ${item?.name.uk} (-${totalCost} CR, ризик ${effRisk}%).`,
    ru: `Дарк-сделка заключена под «крышей» (${traderName}): ${deal.qty}x ${item?.name.ru} (-${totalCost} CR, риск ${effRisk}%).`
  }, 'info');

  return { ok: true };
}

export function dismissDarkDeal(state, dealId) {
  const idx = (state.darkDeals || []).findIndex((d) => d.id === dealId && (d.status || 'offer') === 'offer');
  if (idx === -1) return false;
  state.darkDeals.splice(idx, 1);
  return true;
}

export function resolveActiveDarkDeal(state, deal) {
  const eff = getEffectiveStats(state);
  const sysState = getSystemState(state, deal.systemId);
  const marginBonus = 1 + getTradeMarginBonus(state);
  const item = getItemById(deal.itemId);
  const liveBot = getBotById(state, deal.botId);
  const traderName = liveBot?.name || deal.traderSnapshot?.name || deal.darkNodeCode;
  const roofCost = deal.roofCostCR || getDarkRoofCost(deal);
  const totalInvested = deal.stakeCR + (deal.roofPaid ? roofCost : 0);

  const failChance = getDarkEffectiveRiskPct(state, deal, Boolean(deal.roofPaid)) / 100;

  if (Math.random() < failChance) {
    if (deal.roofPaid) {
      const recovery = Math.round(deal.stakeCR * 0.70);
      const cleanupFee = deal.stakeCR - recovery;
      state.credits += recovery;

      const eliminated = eliminateBot(state, deal.botId, {
        en: `Liquidated by syndicate roof after dark-trade betrayal (${deal.darkNodeCode}).`,
        uk: `Ліквідовано «кришею» за зрив дарк-угоди (${deal.darkNodeCode}).`,
        ru: `Ликвидирован «крышей» за срыв дарк-сделки (${deal.darkNodeCode}).`
      });

      const net = recovery - totalInvested;
      pushDarkOutcome(state, {
        id: deal.id,
        turn: state.turn,
        outcome: 'recovered',
        kind: 'dark',
        partnerName: eliminated?.name || traderName,
        itemName: item?.name || deal.itemId,
        netCR: net
      });

      addLog(state, {
        en: `DARK DEAL FAILED (${traderName})! "Roof" recovered 70% (+${recovery} CR, ${cleanupFee} CR for liquidation). Trader permanently eliminated!`,
        uk: `ДАРКТРЕЙД ПРОВАЛЕНО (${traderName})! «Криша» повернула 70% (+${recovery} CR, ${cleanupFee} CR — ліквідація). Торговець назавжди вибув!`,
        ru: `ДАРКТРЕЙД ПРОВАЛЕН (${traderName})! «Крыша» вернула 70% (+${recovery} CR, ${cleanupFee} CR — ликвидация). Торговец навсегда выбыл!`
      }, 'warn');
      return false;
    }

    // Legacy fallback for unroofed saves
    sysState.rep = clamp(sysState.rep - 10, -100, 100);
    pushDarkOutcome(state, {
      id: deal.id,
      turn: state.turn,
      outcome: 'failed',
      kind: 'dark',
      partnerName: traderName,
      itemName: item?.name || deal.itemId,
      netCR: -totalInvested
    });
    addLog(state, {
      en: `Dark deal FAILED (${traderName})! Stake lost.`,
      uk: `Дарк-угоду ПРОВАЛЕНО (${traderName})! Внесок втрачено.`,
      ru: `Дарк-сделка ПРОВАЛЕНА (${traderName})! Ставка потеряна.`
    }, 'bad');
    return false;
  }

  const race = getRaceById(liveBot?.raceId || deal.traderSnapshot?.raceId);
  let finalPayout = Math.round(deal.payoutCR * marginBonus);
  if (race?.favoredStat && eff[race.favoredStat] >= 18) {
    finalPayout += Math.round(finalPayout * 0.05);
  }

  state.credits += finalPayout;
  state.stats.CYN = clamp(state.stats.CYN + 1, 0, 100);
  state.status += 2;
  sysState.rep = clamp(sysState.rep - 1, -100, 100);

  if (liveBot) {
    liveBot.credits += Math.round((finalPayout - deal.stakeCR) * 0.25);
    liveBot.rep = clamp(liveBot.rep + 2, -100, 100);
    liveBot.score = computeBotScore(liveBot);
  }

  const net = finalPayout - totalInvested;
  pushDarkOutcome(state, {
    id: deal.id,
    turn: state.turn,
    outcome: 'done',
    kind: 'dark',
    partnerName: traderName,
    itemName: item?.name || deal.itemId,
    netCR: net
  });

  addLog(state, {
    en: `Dark deal COMPLETED (${traderName}): +${finalPayout} CR (net +${net} CR).`,
    uk: `Дарк-угоду ВИКОНАНО (${traderName}): +${finalPayout} CR (чистий +${net} CR).`,
    ru: `Дарк-сделка ВЫПОЛНЕНА (${traderName}): +${finalPayout} CR (чистыми +${net} CR).`
  }, 'good');
  return true;
}

export function tickDarkDeals(state) {
  if (!Array.isArray(state.darkDeals)) state.darkDeals = [];
  const kept = [];
  for (const d of state.darkDeals) {
    d.turnsLeft -= 1;
    const isActive = (d.status || 'offer') === 'active';
    if (d.turnsLeft <= 0) {
      if (isActive) {
        resolveActiveDarkDeal(state, d);
      }
      continue;
    }
    kept.push(d);
  }
  state.darkDeals = kept;
  generateDarkDealsForTurn(state, 2);
}