// Space Trader // Dark Dossier — Game State, Persistence & 1050-Bot Ranking Pool

import { getContent, getGuildById, getSystemById } from './content.js';
import { tf } from './i18n.js';

const SAVE_KEY = 'st_dossier_save_v1';

const BOT_FIRST = [
  'Vex', 'Kael', 'Mira', 'Soren', 'Nyx', 'Dorian', 'Lyra', 'Cyrus', 'Talia', 'Orin',
  'Zane', 'Rhea', 'Corvus', 'Elara', 'Draven', 'Cassia', 'Marek', 'Vesper', 'Juno', 'Silas',
  'Kira', 'Thane', 'Aria', 'Lucian', 'Nova', 'Brakk', 'Sable', 'Ivor', 'Freya', 'Dante'
];
const BOT_LAST = [
  'Vance', 'Kestrel', 'Marrow', 'Solis', 'Coil', 'Gravis', 'Orlov', 'Hale', 'Vane', 'Torr',
  'Zero', 'Mercer', 'Reyes', 'Volkov', 'Sato', 'Kowalski', 'Sterling', 'Cross', 'Black', 'Nox',
  'Veren', 'Frost', 'Falk', 'Gale', 'Drago', 'Kain', 'Zel', 'Quill', 'Drake', 'Ash'
];

export function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36).slice(-4)}`;
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function randRange(min, max) {
  return min + Math.random() * (max - min);
}

export function randInt(min, max) {
  return Math.floor(randRange(min, max + 1));
}

export function pickRandom(arr) {
  if (!arr || !arr.length) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

export function computeBotScore(bot) {
  return Math.round(
    (bot.status || 0) * 1200 +
    Math.log10(Math.max(100, bot.credits || 100)) * 8500 +
    (bot.rep || 0) * 240
  );
}

export function getBotStars(rep) {
  return clamp(Math.round((Number(rep || 0) + 50) / 10), 0, 10);
}

export function getLiveBots(state) {
  return (state.bots || []).filter((b) => !b.eliminated);
}

export function getBotById(state, botId) {
  if (!botId) return null;
  return (state.bots || []).find((b) => b.id === botId && !b.eliminated) || null;
}

function generateBots(content) {
  const count = content.balance.botCount || 1050;
  const systems = content.systems.map((s) => s.id);
  const races = content.races.map((r) => r.id);
  const guilds = content.guilds;
  const bots = [];

  for (let i = 0; i < count; i++) {
    const tierRoll = Math.random();
    let credits = 0;
    let status = 0;
    let rep = 0;
    let style = 'balanced';

    if (tierRoll > 0.985) {
      credits = Math.round(randRange(18000000, 220000000));
      status = randInt(240, 620);
      rep = randInt(18, 78);
      style = 'oligarch';
    } else if (tierRoll > 0.88) {
      credits = Math.round(randRange(1200000, 18000000));
      status = randInt(90, 260);
      rep = randInt(-30, 55);
      style = rep < 0 ? 'shadow' : 'oligarch';
    } else if (tierRoll > 0.55) {
      credits = Math.round(randRange(95000, 1200000));
      status = randInt(25, 100);
      rep = randInt(-45, 45);
      style = rep < -5 ? 'shadow' : 'balanced';
    } else {
      credits = Math.round(randRange(3500, 95000));
      status = randInt(0, 35);
      rep = randInt(-50, 35);
      style = rep < -10 ? 'shadow' : 'balanced';
    }

    let guildId = null;
    if (Math.random() < 0.72) {
      const eligible = guilds.filter((g) => status >= g.minStatus && rep >= g.minRepAvg);
      if (eligible.length) {
        guildId = eligible[eligible.length - 1].id;
      }
    }

    const name = `${BOT_FIRST[i % BOT_FIRST.length]} ${BOT_LAST[(i * 7 + 3) % BOT_LAST.length]} #${100 + i}`;
    const bot = {
      id: `bot_${i}`,
      name,
      raceId: races[i % races.length],
      guildId,
      homeSystemId: systems[i % systems.length],
      status,
      rep,
      credits,
      style,
      score: 0
    };
    bot.score = computeBotScore(bot);
    bots.push(bot);
  }
  return bots;
}

export function buildGuildRosters(bots, guilds) {
  const rosters = {};
  for (const g of guilds) rosters[g.id] = [];
  for (const b of bots) {
    if (!b.eliminated && b.guildId && rosters[b.guildId]) {
      rosters[b.guildId].push(b.id);
    }
  }
  return rosters;
}

export function eliminateBot(state, botId, reason = null) {
  const idx = state.bots.findIndex((b) => b.id === botId);
  if (idx === -1) return null;
  const [removed] = state.bots.splice(idx, 1);

  if (!Array.isArray(state.eliminatedBots)) state.eliminatedBots = [];
  state.eliminatedBots.unshift({
    id: removed.id,
    name: removed.name,
    raceId: removed.raceId,
    guildId: removed.guildId,
    status: removed.status,
    rep: removed.rep,
    turn: state.turn,
    reason: reason || {
      en: 'Liquidated after dark-trade breach',
      uk: 'Ліквідовано після провалу в дарк-трейді',
      ru: 'Ликвидирован после срыва сделки в дарк-трейде'
    }
  });
  if (state.eliminatedBots.length > 50) state.eliminatedBots.length = 50;

  if (Array.isArray(state.deals)) {
    state.deals = state.deals.filter((d) => (d.status || 'offer') === 'active' || d.botId !== botId);
  }
  if (Array.isArray(state.darkDeals)) {
    state.darkDeals = state.darkDeals.filter((d) => (d.status || 'offer') === 'active' || d.botId !== botId);
  }

  state.guildRosters = buildGuildRosters(state.bots, getContent().guilds);
  return removed;
}

export function createNewState() {
  const content = getContent();
  const systemsState = {};

  for (const sys of content.systems) {
    const trends = {};
    const priceMultipliers = {};
    for (const cat of content.categories) {
      const tr = pickRandom([-1, 0, 0, 1]);
      trends[cat.id] = tr;
      priceMultipliers[cat.id] = Number((1 + tr * randRange(0.1, 0.28) + randRange(-0.06, 0.06)).toFixed(3));
    }
    systemsState[sys.id] = {
      rep: sys.startRep,
      loyalty: 10,
      bribeReduction: 0,
      bribeTurns: 0,
      lobbyTurns: 0,
      hackPassTurns: 0,
      trends,
      priceMultipliers,
      noise: [],
      bankCollapsed: false
    };
  }

  const bots = generateBots(content);
  const guildRosters = buildGuildRosters(bots, content.guilds);

  return {
    version: 2,
    turn: 1,
    credits: content.balance.startingCredits,
    status: 15,
    loverRep: 50,
    addiction: 0,
    stats: { INT: 12, CHA: 12, CYN: 10, HUM: 14 },
    activeEffects: [],
    activeSystemId: content.systems[1]?.id || content.systems[0].id,
    activeTab: 'system',
    activeSubTab: 'exchange',
    selectedDossierId: null,
    showTooltips: true,
    systems: systemsState,
    marketLots: [],
    playerListings: [],
    warehouse: [],
    deals: [],
    darkDeals: [],
    recentOutcomes: [],
    eliminatedBots: [],
    romances: [],
    exPartnerIds: [],
    loans: [],
    deposits: [],
    ownedRealEstate: [],
    ownedYachts: [],
    guildId: null,
    guildSuspicion: 0,
    guildRosters,
    pendingExpulsion: null,
    bots,
    logs: [
      {
        turn: 1,
        tone: 'info',
        text: {
          en: 'Terminal linked. Unified exchanges open across 5 political systems.',
          uk: 'Термінал підключено. Єдині біржі 5 систем відкриті для аукціонів.',
          ru: 'Терминал подключён. Единые биржи 5 систем открыты для аукционов.'
        }
      }
    ]
  };
}

export function saveState(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (_) {}
}

export function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.systems) return null;
    if (typeof parsed.showTooltips !== 'boolean') parsed.showTooltips = true;
    if (!Array.isArray(parsed.recentOutcomes)) parsed.recentOutcomes = [];
    if (!Array.isArray(parsed.darkDeals)) parsed.darkDeals = [];
    if (!Array.isArray(parsed.eliminatedBots)) parsed.eliminatedBots = [];
    if (Array.isArray(parsed.bots)) parsed.bots = parsed.bots.filter((b) => !b.eliminated);
    for (const ss of Object.values(parsed.systems)) {
      if (typeof ss.lobbyTurns !== 'number') ss.lobbyTurns = 0;
    }
    if (Array.isArray(parsed.warehouse)) {
      for (const w of parsed.warehouse) {
        if (typeof w.storagePaid !== 'number') w.storagePaid = 0;
      }
    }
    if (Array.isArray(parsed.playerListings)) {
      for (const pl of parsed.playerListings) {
        if (!Array.isArray(pl.bids)) pl.bids = [];
        if (typeof pl.storagePaid !== 'number') pl.storagePaid = 0;
        if (typeof pl.minMarkupPct !== 'number') pl.minMarkupPct = 5;
        if (typeof pl.durationTurns !== 'number') pl.durationTurns = Math.max(2, pl.turnsLeft || 3);
      }
    }
    return parsed;
  } catch (_) {
    return null;
  }
}

export function clearSavedState() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (_) {}
}

export function addLog(state, text, tone = 'info') {
  state.logs.unshift({ turn: state.turn, text, tone });
  if (state.logs.length > 65) state.logs.length = 65;
}

export function getSystemState(state, systemId) {
  return state.systems[systemId] || Object.values(state.systems)[0];
}

export function getAvgRep(state) {
  const vals = Object.values(state.systems).map((s) => s.rep);
  if (!vals.length) return 0;
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

export function isSystemBlocked(state, systemId) {
  const content = getContent();
  const sysState = getSystemState(state, systemId);
  const sysDef = getSystemById(systemId);
  const eff = getEffectiveStats(state);
  if (sysDef.minHumRequired && eff.HUM < sysDef.minHumRequired && sysState.hackPassTurns <= 0) {
    return true;
  }
  return sysState.rep < content.balance.illegalRepThreshold && sysState.hackPassTurns <= 0;
}

export function getEffectiveStats(state) {
  const content = getContent();
  const out = { ...state.stats };

  for (const yId of state.ownedYachts) {
    const y = content.assets.yachts.find((item) => item.id === yId);
    if (y && y.chaBonus) out.CHA += y.chaBonus;
  }

  for (const ef of state.activeEffects) {
    if (ef.statBonus) {
      out.INT += ef.statBonus.INT || 0;
      out.CHA += ef.statBonus.CHA || 0;
      out.CYN += ef.statBonus.CYN || 0;
      out.HUM += ef.statBonus.HUM || 0;
    }
  }

  if (state.addiction >= 35 && state.activeEffects.length === 0) {
    const pen = Math.floor((state.addiction - 25) / 15);
    out.INT -= pen;
    out.CHA -= pen;
  }

  out.CHA += Math.min(8, state.romances.length * 2);

  return {
    INT: Math.max(1, out.INT),
    CHA: Math.max(1, out.CHA),
    CYN: Math.max(0, out.CYN),
    HUM: Math.max(0, out.HUM)
  };
}

export function getTradeMarginBonus(state) {
  let bonus = 0;
  for (const ef of state.activeEffects) bonus += ef.tradeBonus || 0;
  bonus += Math.min(0.1, state.romances.length * 0.025);
  const g = getGuildById(state.guildId);
  if (g) bonus += (g.internalDealBonus || 0) * 0.25;
  return bonus;
}

export function getGuildPerks(state) {
  const g = getGuildById(state.guildId);
  if (!g) {
    return {
      guild: null,
      internalDealBonus: 0,
      bankLoanLimitBonusPct: 0,
      bankLoanRateDiscount: 0,
      bankDepositBonusPct: 0
    };
  }
  return {
    guild: g,
    internalDealBonus: g.internalDealBonus || 0,
    bankLoanLimitBonusPct: g.bankLoanLimitBonusPct || 0,
    bankLoanRateDiscount: g.bankLoanRateDiscount || 0,
    bankDepositBonusPct: g.bankDepositBonusPct || 0
  };
}

export function getCycleTaxEstimate(state) {
  const content = getContent();
  let total = 0;
  for (const id of state.ownedRealEstate) {
    const re = content.assets.realEstate.find((x) => x.id === id);
    if (re) total += re.taxPerCycle;
  }
  for (const id of state.ownedYachts) {
    const y = content.assets.yachts.find((x) => x.id === id);
    if (y) total += y.upkeepPerCycle;
  }
  const g = getGuildById(state.guildId);
  if (g) total += g.duesPerTaxCycle || 0;
  return Math.round(total);
}

export function computePlayerScore(state) {
  const avgRep = getAvgRep(state);
  const netCredits = Math.max(100, state.credits);
  return Math.round(state.status * 1200 + Math.log10(netCredits) * 8500 + avgRep * 240);
}

export function getRankingEntries(state, filter = 'all', search = '', systemFilter = '') {
  const avgRep = getAvgRep(state);
  const playerEntry = {
    id: 'PLAYER',
    isPlayer: true,
    name: 'YOU // COMMANDER',
    raceId: 'human',
    guildId: state.guildId,
    homeSystemId: state.activeSystemId,
    status: state.status,
    rep: avgRep,
    credits: state.credits,
    style: avgRep < -10 ? 'shadow' : state.status >= 120 ? 'oligarch' : 'balanced',
    score: computePlayerScore(state)
  };

  let list = [...getLiveBots(state), playerEntry];

  if (filter === 'guild') {
    list = state.guildId ? list.filter((e) => e.guildId === state.guildId) : [playerEntry];
  } else if (filter === 'oligarch') {
    list = list.filter((e) => e.style === 'oligarch' || e.status >= 140);
  } else if (filter === 'shadow') {
    list = list.filter((e) => e.style === 'shadow' || e.rep < -5);
  } else if (filter === 'system' && systemFilter) {
    list = list.filter((e) => e.homeSystemId === systemFilter);
  }

  const q = String(search || '').trim().toLowerCase();
  if (q) {
    list = list.filter((e) => e.name.toLowerCase().includes(q));
  }

  list.sort((a, b) => b.score - a.score);
  return list.map((e, idx) => ({ ...e, rank: idx + 1, labelName: tf(e.name, e.name) }));
}