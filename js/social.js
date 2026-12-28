// Space Trader // Dark Dossier — Legal Deals, Romances, Banks, Assets & Guilds

import { getContent, getGuildById, getItemById, getRaceById, getSystemById } from './content.js';
import {
  addLog, clamp, computeBotScore, getAvgRep, getBotById, getBotStars, getEffectiveStats,
  getGuildPerks, getLiveBots, getSystemState, getTradeMarginBonus, pickRandom, randInt, randRange, uid
} from './state.js';
import { getRefUnitPrice } from './market.js';

function getPortraitForRace(state, raceId, forceBot = null) {
  const race = getRaceById(raceId) || getContent().races[0];
  const pool = (race.portraits || []).filter((p) => !state.exPartnerIds.includes(p.id));
  const list = pool.length ? pool : (race.portraits || []);
  if (!list.length) return { id: uid('npc'), name: 'Agent K', gender: 'M', url: '' };
  if (forceBot) {
    const idx = Math.abs(forceBot.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % list.length;
    return list[idx];
  }
  return pickRandom(list);
}

function pushOutcome(state, entry) {
  if (!Array.isArray(state.recentOutcomes)) state.recentOutcomes = [];
  state.recentOutcomes.unshift(entry);
  if (state.recentOutcomes.length > 14) state.recentOutcomes.length = 14;
}

export function getLegalDealFailRiskPct(stars) {
  const s = clamp(Math.round(Number(stars) || 0), 0, 10);
  if (s >= 10) return 0;
  return Math.max(1, Math.round((10 - s) * 1.2));
}

export function generateDealsForTurn(state, count = 2) {
  const content = getContent();
  const openOffers = state.deals.filter((d) => (d.status || 'offer') === 'offer').length;
  if (openOffers >= 6) return;

  const liveBots = getLiveBots(state);

  for (let i = 0; i < count; i++) {
    if (state.deals.filter((d) => (d.status || 'offer') === 'offer').length >= 6) break;
    const sysDef = getSystemById(state.activeSystemId);

    if (state.romances.length > 0 && Math.random() < 0.22) {
      const lover = pickRandom(state.romances);
      const item = pickRandom(content.items.filter((x) => ['gems', 'ai_legal', 'luxury', 'meds'].includes(x.categoryId))) || pickRandom(content.items);
      const qty = randInt(2, 12);
      const ref = getRefUnitPrice(state, sysDef.id, item.id);
      const stakeCR = Math.max(800, Math.round(ref * qty * 0.78));
      const payoutCR = Math.round(stakeCR * randRange(1.24, 1.42));
      state.deals.push({
        id: uid('deal'),
        status: 'offer',
        execTurns: 1,
        kind: 'romance_lead',
        systemId: sysDef.id,
        itemId: item.id,
        categoryId: item.categoryId,
        qty,
        stakeCR,
        payoutCR,
        turnsLeft: randInt(3, 5),
        probeLevel: 2,
        darkNodeCode: `TRUSTED // ${lover.name.toUpperCase()}`,
        riskPct: 0,
        stars: 10,
        botId: null,
        romanceId: lover.id,
        partner: {
          id: lover.id,
          name: lover.name,
          raceId: lover.raceId,
          gender: lover.gender,
          portraitUrl: lover.portraitUrl,
          guildId: lover.guildId,
          reliability: 'reliable'
        }
      });
      continue;
    }

    const useGuild = state.guildId && Math.random() < 0.45;
    let botPool = liveBots;
    if (useGuild) {
      const gPool = liveBots.filter((b) => b.guildId === state.guildId);
      if (gPool.length) botPool = gPool;
    }
    const bot = pickRandom(botPool);
    const raceId = bot?.raceId || pickRandom(content.races).id;
    const portrait = getPortraitForRace(state, raceId, bot);
    const botRep = bot ? bot.rep : randInt(-20, 45);
    const stars = getBotStars(botRep);
    const failRiskPct = getLegalDealFailRiskPct(stars);

    const legalItems = content.items.filter((x) => sysDef.legality[x.categoryId] !== 'banned');
    const item = pickRandom(legalItems.length ? legalItems : content.items) || content.items[0];
    const ref = getRefUnitPrice(state, sysDef.id, item.id);
    const qty = randInt(4, 28);
    const stakeCR = Math.max(500, Math.round(ref * qty * 0.82));
    const guild = useGuild ? getGuildById(state.guildId) : null;
    const bonus = guild ? (1 + (guild.internalDealBonus || 0)) : 1;
    const payoutCR = Math.round(stakeCR * randRange(1.12, 1.28) * bonus);

    const reliability = stars >= 8 ? 'reliable' : stars >= 4 ? 'greedy' : 'watched';

    state.deals.push({
      id: uid('deal'),
      status: 'offer',
      execTurns: randInt(1, 2),
      kind: 'contract',
      systemId: sysDef.id,
      itemId: item.id,
      categoryId: item.categoryId,
      qty,
      stakeCR,
      payoutCR,
      turnsLeft: randInt(3, 5),
      probeLevel: 2,
      darkNodeCode: '',
      riskPct: failRiskPct,
      stars,
      botId: bot ? bot.id : null,
      romanceId: null,
      partner: {
        id: bot ? `${bot.id}_${portrait.id}` : portrait.id,
        name: bot ? bot.name : portrait.name,
        raceId,
        gender: portrait.gender || 'M',
        portraitUrl: portrait.url || '',
        guildId: bot ? bot.guildId : (useGuild ? state.guildId : null),
        reliability
      }
    });
  }
}

export function executeDeal(state, dealId) {
  const deal = state.deals.find((d) => d.id === dealId);
  if (!deal || (deal.status || 'offer') !== 'offer') return { ok: false };
  if (state.credits < deal.stakeCR) return { ok: false, msg: 'Insufficient CR.' };

  state.credits -= deal.stakeCR;
  deal.status = 'active';
  deal.turnsLeft = deal.execTurns || 1;

  const item = getItemById(deal.itemId);
  const label = deal.partner?.name || deal.darkNodeCode;
  addLog(state, {
    en: `Signed contract (${label}): ${deal.qty}x ${item?.name.en}. Settlement in ${deal.turnsLeft} turn(s).`,
    uk: `Укладено угоду (${label}): ${deal.qty}x ${item?.name.uk}. Завершення через ${deal.turnsLeft} х.`,
    ru: `Заключена сделка (${label}): ${deal.qty}x ${item?.name.ru}. Исполнение через ${deal.turnsLeft} х.`
  }, 'info');
  return { ok: true, signed: true };
}

export function resolveActiveDeal(state, deal) {
  const eff = getEffectiveStats(state);
  const sysState = getSystemState(state, deal.systemId);
  const marginBonus = 1 + getTradeMarginBonus(state);
  const race = getRaceById(deal.partner.raceId);
  const item = getItemById(deal.itemId);
  const bot = getBotById(state, deal.botId);
  const label = bot?.name || deal.partner?.name || deal.darkNodeCode;

  const currentStars = bot ? getBotStars(bot.rep) : (deal.stars ?? 5);
  const baseFailPct = deal.kind === 'romance_lead' ? 0 : getLegalDealFailRiskPct(currentStars);
  // 10 stars strictly guarantees 0% disruption risk; lower stars have mild CHA mitigation
  const risk = baseFailPct === 0 ? 0 : clamp((baseFailPct / 100) - eff.CHA * 0.001, 0.01, 0.2);

  if (Math.random() < risk) {
    const refund = Math.round(deal.stakeCR * 0.95);
    const fee = deal.stakeCR - refund;
    state.credits += refund;

    if (bot) {
      bot.rep = clamp(bot.rep - 10, -100, 100);
      bot.score = computeBotScore(bot);
    }

    pushOutcome(state, {
      id: deal.id,
      turn: state.turn,
      outcome: 'disrupted',
      kind: deal.kind,
      partnerName: label,
      itemName: item?.name || deal.itemId,
      netCR: -fee
    });
    addLog(state, {
      en: `Deal with ${label} fell through — ${refund} CR refunded (5% fee: ${fee} CR). Trader reputation dropped.`,
      uk: `Угода з ${label} не відбулась — повернуто ${refund} CR (комісія 5%: ${fee} CR). Репутацію торговця знижено.`,
      ru: `Сделка с ${label} не состоялась — деньги возвращены (${refund} CR, удержана комиссия 5%: ${fee} CR). Репутация торговца снижена.`
    }, 'warn');
    return false;
  }

  let finalPayout = Math.round(deal.payoutCR * marginBonus);
  if (race?.favoredStat && eff[race.favoredStat] >= 18) {
    finalPayout += Math.round(finalPayout * 0.05);
  }
  state.credits += finalPayout;
  sysState.rep = clamp(sysState.rep + 3, -100, 100);
  state.status += 1;

  if (bot) {
    bot.credits += Math.round((finalPayout - deal.stakeCR) * 0.2);
    bot.rep = clamp(bot.rep + 1, -100, 100);
    bot.score = computeBotScore(bot);
  }

  const net = finalPayout - deal.stakeCR;
  pushOutcome(state, {
    id: deal.id,
    turn: state.turn,
    outcome: 'done',
    kind: deal.kind,
    partnerName: label,
    itemName: item?.name || deal.itemId,
    netCR: net
  });
  addLog(state, {
    en: `Deal COMPLETED (${label}): +${finalPayout} CR (net +${net} CR).`,
    uk: `Угоду ВИКОНАНО (${label}): +${finalPayout} CR (чистий +${net} CR).`,
    ru: `Сделка ВЫПОЛНЕНА (${label}): +${finalPayout} CR (прибыль +${net} CR).`
  }, 'good');
  return true;
}

export function breakDeal(state, dealId) {
  const idx = state.deals.findIndex((d) => d.id === dealId);
  if (idx === -1) return false;
  const deal = state.deals[idx];
  state.deals.splice(idx, 1);

  if ((deal.status || 'offer') !== 'active') return true;

  const refund = Math.round(deal.stakeCR * 0.6);
  state.credits += refund;
  const race = getRaceById(deal.partner.raceId);
  const repHit = Math.round(5 * (race?.delayPenaltyMul || 1));
  const sysState = getSystemState(state, deal.systemId);
  sysState.rep = clamp(sysState.rep - repHit, -100, 100);
  const item = getItemById(deal.itemId);
  const label = deal.partner?.name || deal.darkNodeCode;

  pushOutcome(state, {
    id: deal.id,
    turn: state.turn,
    outcome: 'broken',
    kind: deal.kind,
    partnerName: label,
    itemName: item?.name || deal.itemId,
    netCR: refund - deal.stakeCR
  });
  addLog(state, {
    en: `Signed contract aborted (+${refund} CR refunded, -${repHit} rep).`,
    uk: `Активну угоду розірвано (повернуто ${refund} CR, -${repHit} реп.).`,
    ru: `Заключённая сделка расторгнута (возврат ${refund} CR, -${repHit} реп.).`
  }, 'warn');
  return true;
}

// --- ROMANCES ---
export function startRomanceFromDeal(state, dealId) {
  const deal = state.deals.find((d) => d.id === dealId);
  if (!deal || deal.kind === 'romance_lead') return { ok: false };
  const p = deal.partner;
  if (state.exPartnerIds.includes(p.id) || state.romances.some((r) => r.id === p.id)) {
    return { ok: false, msg: 'Already involved or ex-partner.' };
  }
  const courtCost = Math.max(1500, Math.round(1800 + state.status * 35));
  if (state.credits < courtCost) return { ok: false, msg: 'Insufficient CR.' };

  state.credits -= courtCost;
  state.romances.push({
    id: p.id,
    name: p.name,
    raceId: p.raceId,
    gender: p.gender,
    portraitUrl: p.portraitUrl,
    guildId: p.guildId,
    systemId: deal.systemId,
    affection: 55,
    turnsSinceCourt: 0,
    courtCost
  });
  state.loverRep = clamp(state.loverRep + 2, 0, 100);
  addLog(state, {
    en: `New intimate bond started with ${p.name} (-${courtCost} CR).`,
    uk: `Новий роман із ${p.name} (-${courtCost} CR).`,
    ru: `Начался роман с ${p.name} (-${courtCost} CR).`
  }, 'good');
  return { ok: true };
}

export function courtRomance(state, romanceId) {
  const rom = state.romances.find((r) => r.id === romanceId);
  if (!rom) return { ok: false };
  if (state.credits < rom.courtCost) return { ok: false, msg: 'Insufficient CR.' };
  state.credits -= rom.courtCost;
  rom.affection = clamp(rom.affection + 16, 0, 100);
  rom.turnsSinceCourt = 0;
  state.loverRep = clamp(state.loverRep + 3, 0, 100);
  state.stats.CHA = clamp(state.stats.CHA + 1, 0, 100);
  addLog(state, {
    en: `Courted ${rom.name} (-${rom.courtCost} CR). Affection: ${rom.affection}%.`,
    uk: `Залицяння до ${rom.name} (-${rom.courtCost} CR). Прихильність: ${rom.affection}%.`,
    ru: `Ухаживание за ${rom.name} (-${rom.courtCost} CR). Привязанность: ${rom.affection}%.`
  }, 'good');
  return { ok: true };
}

export function breakRomance(state, romanceId, silent = false) {
  const idx = state.romances.findIndex((r) => r.id === romanceId);
  if (idx === -1) return false;
  const rom = state.romances[idx];
  state.romances.splice(idx, 1);
  if (!state.exPartnerIds.includes(rom.id)) state.exPartnerIds.push(rom.id);
  state.loverRep = clamp(state.loverRep - 12, 0, 100);
  if (!silent) {
    addLog(state, {
      en: `Ended affair with ${rom.name}. Lover Rep dropped; ex-partners never return.`,
      uk: `Розірвано зв’язок із ${rom.name}. Колишні не повертаються.`,
      ru: `Роман с ${rom.name} разорван. Бывшие не возвращаются.`
    }, 'warn');
  }
  return true;
}

// --- BANKS ---
export function getSystemBankTerms(state, systemId) {
  const sysDef = getSystemById(systemId);
  const sysState = getSystemState(state, systemId);
  const bank = sysDef.bank;
  const perks = getGuildPerks(state);

  const maxLimit = Math.round((bank.maxLoanBase + state.status * 2200) * (1 + perks.bankLoanLimitBonusPct));
  const usedPrincipal = state.loans.filter((l) => l.systemId === systemId).reduce((s, l) => s + l.principal, 0);
  const availLimit = Math.max(0, maxLimit - usedPrincipal);
  const loanRate = Math.max(0.008, bank.loanRatePerTurn - perks.bankLoanRateDiscount);
  const revRate = bank.depositRevocableRate + perks.bankDepositBonusPct;
  const termRate = bank.depositTermRate + perks.bankDepositBonusPct;

  return {
    bank,
    collapsed: Boolean(sysState.bankCollapsed),
    repOk: sysState.rep >= bank.minRepForLoan,
    maxLimit,
    availLimit,
    loanRate,
    loanTerm: bank.loanTermTurns,
    revRate,
    termRate,
    termTurns: bank.depositTermTurns
  };
}

export function takeBankLoan(state, systemId, amount) {
  const terms = getSystemBankTerms(state, systemId);
  const amt = Math.round(Number(amount) || 0);
  if (terms.collapsed || !terms.repOk || amt <= 0 || amt > terms.availLimit) return { ok: false };

  const totalReturn = Math.round(amt * (1 + terms.loanRate * terms.loanTerm));
  state.credits += amt;
  state.loans.push({
    id: uid('loan'),
    systemId,
    bankId: terms.bank.id,
    principal: amt,
    totalReturn,
    remaining: totalReturn,
    turnsLeft: terms.loanTerm
  });
  addLog(state, {
    en: `Loan taken from ${terms.bank.name.en}: +${amt} CR (Return ${totalReturn} CR in ${terms.loanTerm} turns).`,
    uk: `Взято кредит у ${terms.bank.name.uk}: +${amt} CR (повернення ${totalReturn} CR за ${terms.loanTerm} х.).`,
    ru: `Взят кредит в ${terms.bank.name.ru}: +${amt} CR (возврат ${totalReturn} CR за ${terms.loanTerm} х.).`
  }, 'info');
  return { ok: true };
}

export function repayBankLoan(state, loanId, amount = null) {
  const idx = state.loans.findIndex((l) => l.id === loanId);
  if (idx === -1) return { ok: false };
  const loan = state.loans[idx];
  const pay = amount === null ? loan.remaining : Math.min(loan.remaining, Math.round(Number(amount) || 0));
  if (pay <= 0 || state.credits < pay) return { ok: false };

  state.credits -= pay;
  loan.remaining -= pay;
  if (loan.remaining <= 0) {
    state.loans.splice(idx, 1);
    addLog(state, { en: `Loan fully repaid.`, uk: `Кредит повністю погашено.`, ru: `Кредит полностью погашен.` }, 'good');
  }
  return { ok: true };
}

export function openBankDeposit(state, systemId, kind, amount) {
  const terms = getSystemBankTerms(state, systemId);
  const amt = Math.round(Number(amount) || 0);
  if (terms.collapsed || amt < 500 || state.credits < amt) return { ok: false };

  state.credits -= amt;
  const isTerm = kind === 'term';
  const rate = isTerm ? terms.termRate : terms.revRate;
  const turnsLeft = isTerm ? terms.termTurns : 0;

  state.deposits.push({
    id: uid('dep'),
    systemId,
    bankId: terms.bank.id,
    kind: isTerm ? 'term' : 'revocable',
    principal: amt,
    currentValue: amt,
    ratePerTurn: rate,
    turnsLeft,
    expectedPayout: isTerm ? Math.round(amt * (1 + rate * turnsLeft)) : amt
  });
  addLog(state, {
    en: `Opened ${kind} deposit in ${terms.bank.name.en}: ${amt} CR.`,
    uk: `Відкрито депозит у ${terms.bank.name.uk}: ${amt} CR.`,
    ru: `Открыт вклад в ${terms.bank.name.ru}: ${amt} CR.`
  }, 'info');
  return { ok: true };
}

export function withdrawDeposit(state, depId) {
  const idx = state.deposits.findIndex((d) => d.id === depId);
  if (idx === -1) return { ok: false };
  const dep = state.deposits[idx];
  if (dep.kind === 'term' && dep.turnsLeft > 0) return { ok: false };
  const payout = Math.round(dep.currentValue);
  state.credits += payout;
  state.deposits.splice(idx, 1);
  addLog(state, {
    en: `Withdrew deposit: +${payout} CR.`,
    uk: `Знято депозит: +${payout} CR.`,
    ru: `Снят депозит: +${payout} CR.`
  }, 'good');
  return { ok: true };
}

// --- ASSETS, CHARITY & BRIBES ---
export function buyRealEstate(state, assetId) {
  const item = getContent().assets.realEstate.find((x) => x.id === assetId);
  if (!item || state.ownedRealEstate.includes(assetId) || state.credits < item.price) return false;
  state.credits -= item.price;
  state.ownedRealEstate.push(assetId);
  state.status += item.statusBonus;
  addLog(state, {
    en: `Acquired ${item.name.en} (+${item.statusBonus} Status).`,
    uk: `Придбано ${item.name.uk} (+${item.statusBonus} Статус).`,
    ru: `Куплена недвижимость ${item.name.ru} (+${item.statusBonus} Статус).`
  }, 'good');
  return true;
}

export function sellRealEstate(state, assetId) {
  const item = getContent().assets.realEstate.find((x) => x.id === assetId);
  const idx = state.ownedRealEstate.indexOf(assetId);
  if (!item || idx === -1) return false;
  const sellPrice = Math.round(item.price * 0.8);
  state.ownedRealEstate.splice(idx, 1);
  state.credits += sellPrice;
  state.status = Math.max(0, state.status - item.statusBonus);
  return true;
}

export function buyYacht(state, assetId) {
  const item = getContent().assets.yachts.find((x) => x.id === assetId);
  if (!item || state.ownedYachts.includes(assetId) || state.credits < item.price) return false;
  state.credits -= item.price;
  state.ownedYachts.push(assetId);
  state.status += item.statusBonus;
  addLog(state, {
    en: `Commissioned yacht ${item.name.en} (+${item.statusBonus} Status).`,
    uk: `Придбано яхту ${item.name.uk} (+${item.statusBonus} Статус).`,
    ru: `Куплена яхта ${item.name.ru} (+${item.statusBonus} Статус).`
  }, 'good');
  return true;
}

export function sellYacht(state, assetId) {
  const item = getContent().assets.yachts.find((x) => x.id === assetId);
  const idx = state.ownedYachts.indexOf(assetId);
  if (!item || idx === -1) return false;
  const sellPrice = Math.round(item.price * 0.78);
  state.ownedYachts.splice(idx, 1);
  state.credits += sellPrice;
  state.status = Math.max(0, state.status - item.statusBonus);
  return true;
}

export function doCharity(state, charityId) {
  const item = getContent().assets.charity.find((x) => x.id === charityId);
  if (!item || state.credits < item.cost) return false;
  state.credits -= item.cost;
  state.status += item.statusGain;
  state.stats.HUM = clamp(state.stats.HUM + item.humGain, 0, 100);
  for (const sys of Object.values(state.systems)) {
    sys.rep = clamp(sys.rep + item.repGainAll, -100, 100);
  }
  addLog(state, {
    en: `Charity grant: ${item.name.en} (+${item.statusGain} Status, +${item.humGain} HUM).`,
    uk: `Благодійність: ${item.name.uk} (+${item.statusGain} Статус, +${item.humGain} ГУМ).`,
    ru: `Благотворительность: ${item.name.ru} (+${item.statusGain} Статус, +${item.humGain} ГУМ).`
  }, 'good');
  return true;
}

export function doBribe(state, bribeId) {
  const item = getContent().assets.bribes.find((x) => x.id === bribeId);
  if (!item || state.credits < item.cost) return false;
  state.credits -= item.cost;
  state.status += item.statusGain;
  state.stats.CYN = clamp(state.stats.CYN + item.cynGain, 0, 100);

  const sysState = getSystemState(state, state.activeSystemId);
  sysState.loyalty = clamp(sysState.loyalty + item.loyaltyGain, 0, 100);
  sysState.bribeReduction = Math.max(sysState.bribeReduction, item.inspectionReduction);
  sysState.bribeTurns = Math.max(sysState.bribeTurns, 8);

  const sysDef = getSystemById(state.activeSystemId);
  addLog(state, {
    en: `Bribed officials in ${sysDef.name.en}: ${item.name.en}.`,
    uk: `Підкуп чиновників у ${sysDef.name.uk}: ${item.name.uk}.`,
    ru: `Подкуп чиновников в ${sysDef.name.ru}: ${item.name.ru}.`
  }, 'warn');
  return true;
}

// --- GUILDS ---
export function canJoinGuild(state, guild) {
  const avgRep = getAvgRep(state);
  if (state.status < guild.minStatus) return { ok: false, reason: 'status' };
  if (avgRep < guild.minRepAvg) return { ok: false, reason: 'rep' };
  if (guild.preferredSystem) {
    const sysRep = getSystemState(state, guild.preferredSystem).rep;
    if (sysRep < guild.minSystemRep) return { ok: false, reason: 'sysRep' };
  }
  if (state.credits < guild.entryFee) return { ok: false, reason: 'credits' };
  return { ok: true };
}

export function joinGuild(state, guildId) {
  const guild = getGuildById(guildId);
  if (!guild) return false;
  const check = canJoinGuild(state, guild);
  if (!check.ok) return false;
  if (state.guildId && state.guildId !== guildId) leaveGuild(state, true);
  state.credits -= guild.entryFee;
  state.guildId = guildId;
  state.guildSuspicion = 0;
  addLog(state, {
    en: `Joined ${guild.name.en}. Union perks active.`,
    uk: `Ви вступили до гільдії "${guild.name.uk}".`,
    ru: `Вы вступили в гильдию «${guild.name.ru}».`
  }, 'good');
  return true;
}

export function leaveGuild(state, silent = false) {
  const oldId = state.guildId;
  if (!oldId) return false;
  const oldGuild = getGuildById(oldId);
  state.guildId = null;
  state.guildSuspicion = 0;
  state.deals = state.deals.filter((d) => d.partner.guildId !== oldId);
  if (!silent) {
    addLog(state, {
      en: `Left ${oldGuild?.name.en || oldId}. Guild contracts severed (romances preserved).`,
      uk: `Ви вийшли з "${oldGuild?.name.uk || oldId}". Контракти гільдії розірвані (романи збережені).`,
      ru: `Вы вышли из «${oldGuild?.name.ru || oldId}». Контракты гильдии разорваны (романы сохранены).`
    }, 'warn');
  }
  return true;
}

export function triggerGuildExpulsion(state, oldGuildId, reason) {
  const oldGuild = getGuildById(oldGuildId);
  if (!oldGuild) return;
  leaveGuild(state, true);

  const avgRep = getAvgRep(state);
  const downgradeOptions = getContent().guilds.filter((g) => {
    if (g.tier >= oldGuild.tier) return false;
    if (state.status < g.minStatus || avgRep < g.minRepAvg) return false;
    if (g.preferredSystem && getSystemState(state, g.preferredSystem).rep < g.minSystemRep) return false;
    return true;
  }).map((g) => g.id);

  state.pendingExpulsion = { oldGuildId, reason, downgradeOptions };

  addLog(state, {
    en: `EXPELLED from ${oldGuild.name.en}!`,
    uk: `ВАС ВИКЛЮЧЕНО з "${oldGuild.name.uk}"!`,
    ru: `ВЫ ИСКЛЮЧЕНЫ из «${oldGuild.name.ru}»!`
  }, 'bad');
}

export function resolveGuildExpulsion(state, choiceGuildId = null) {
  if (!state.pendingExpulsion) return;
  if (choiceGuildId) {
    const g = getGuildById(choiceGuildId);
    if (g) {
      state.guildId = g.id;
      addLog(state, {
        en: `Transferred to lower-tier union: ${g.name.en}.`,
        uk: `Перехід у нижчу гільдію: ${g.name.uk}.`,
        ru: `Переход в гильдию ниже статусом: ${g.name.ru}.`
      }, 'info');
    }
  }
  state.pendingExpulsion = null;
}