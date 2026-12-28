// Space Trader // Dark Dossier — Turn Cycle Orchestrator (tickTurn)

import { chargeDailyStorageFees, tickAuctions } from './auction.js';
import { getContent, getGuildById, getRaceById, getSystemById } from './content.js';
import { tickDarkDeals } from './darktrade.js';
import { updateMarketAI } from './market.js';
import { breakRomance, generateDealsForTurn, resolveActiveDeal, triggerGuildExpulsion } from './social.js';
import { addLog, buildGuildRosters, clamp, computeBotScore, getAvgRep, getCycleTaxEstimate, getSystemState, pickRandom, randInt, randRange, saveState } from './state.js';

function tickEffectsAndAddiction(state) {
  const content = getContent();
  state.activeEffects = state.activeEffects
    .map((ef) => ({ ...ef, turnsLeft: ef.turnsLeft - 1 }))
    .filter((ef) => ef.turnsLeft > 0);

  if (state.addiction > 0) {
    state.addiction = Math.max(0, state.addiction - (content.balance.addictionDecayPerTurn || 2));
  }
}

function tickDeals(state) {
  const kept = [];
  for (const d of state.deals) {
    d.turnsLeft -= 1;
    const isActive = (d.status || 'offer') === 'active';
    if (d.turnsLeft <= 0) {
      if (isActive) {
        resolveActiveDeal(state, d);
      }
      continue;
    }
    kept.push(d);
  }
  state.deals = kept;
  generateDealsForTurn(state, 2);
}

function tickRomances(state) {
  const content = getContent();
  for (const rom of [...state.romances]) {
    rom.turnsSinceCourt += 1;
    rom.affection = clamp(rom.affection - 3, 0, 100);
    if (rom.affection <= 10) {
      breakRomance(state, rom.id, true);
      addLog(state, {
        en: `${rom.name} walked away due to neglect.`,
        uk: `${rom.name} пішов/ла через відсутність уваги.`,
        ru: `${rom.name} ушёл/ушла из-за отсутствия внимания.`
      }, 'warn');
    }
  }

  if (state.romances.length >= 2) {
    const base = content.balance.jealousyBaseRisk || 0.14;
    const risk = clamp(base * (state.romances.length - 1) * (1 - state.loverRep * 0.003), 0.06, 0.72);
    if (Math.random() < risk) {
      const victim = pickRandom(state.romances);
      const race = getRaceById(victim.raceId);
      if (Math.random() < 0.55 * (race?.romanceSensitivity || 1)) {
        breakRomance(state, victim.id, true);
        addLog(state, {
          en: `JEALOUSY SCANDAL! ${victim.name} discovered your other affairs and cut ties forever.`,
          uk: `СКАНДАЛ ЧЕРЕЗ РЕВНОЩІ! ${victim.name} дізнався/лась про інші зв’язки і пішов/ла назавжди.`,
          ru: `СЦЕНА РЕВНОСТИ! ${victim.name} узнал(а) о других связях и порвал(а) с вами навсегда.`
        }, 'bad');
      } else {
        victim.affection = clamp(victim.affection - 22, 0, 100);
        state.loverRep = clamp(state.loverRep - 6, 0, 100);
        addLog(state, {
          en: `Jealousy friction with ${victim.name} (-22 affection, -6 Lover Rep).`,
          uk: `Ревнощі від ${victim.name} (-22 прихильність, -6 реп. коханця).`,
          ru: `Приступ ревности у ${victim.name} (-22 привязанность, -6 реп. любовника).`
        }, 'warn');
      }
    }
  }
}

function seizeAssetsForDebt(state, deficit) {
  const content = getContent();
  let remainingDebt = deficit;
  let seizedSomething = false;

  const minDisc = content.balance.seizureDiscountMin || 0.45;
  const maxDisc = content.balance.seizureDiscountMax || 0.65;

  while (remainingDebt > 0 && (state.ownedYachts.length > 0 || state.ownedRealEstate.length > 0)) {
    seizedSomething = true;
    if (state.ownedYachts.length > 0) {
      const yId = state.ownedYachts.pop();
      const y = content.assets.yachts.find((x) => x.id === yId);
      if (y) {
        const sale = Math.round(y.price * randRange(minDisc, maxDisc));
        state.status = Math.max(0, state.status - y.statusBonus);
        remainingDebt -= sale;
        addLog(state, {
          en: `ASSET SEIZURE! Yacht "${y.name.en}" auctioned below market for ${sale} CR.`,
          uk: `АРЕШТ МАЙНА! Яхту "${y.name.uk}" продано нижче ринку за ${sale} CR.`,
          ru: `АРЕСТ ИМУЩЕСТВА! Яхта «${y.name.ru}» продана ниже рынка за ${sale} CR.`
        }, 'bad');
      }
    } else if (state.ownedRealEstate.length > 0) {
      const rId = state.ownedRealEstate.pop();
      const re = content.assets.realEstate.find((x) => x.id === rId);
      if (re) {
        const sale = Math.round(re.price * randRange(minDisc, maxDisc));
        state.status = Math.max(0, state.status - re.statusBonus);
        remainingDebt -= sale;
        addLog(state, {
          en: `ASSET SEIZURE! "${re.name.en}" auctioned below market for ${sale} CR.`,
          uk: `АРЕШТ МАЙНА! Нерухомість "${re.name.uk}" продано нижче ринку за ${sale} CR.`,
          ru: `АРЕСТ ИМУЩЕСТВА! Недвижимость «${re.name.ru}» продана ниже рынка за ${sale} CR.`
        }, 'bad');
      }
    }
  }

  if (remainingDebt <= 0) {
    state.credits += Math.abs(remainingDebt);
  } else if (seizedSomething) {
    state.credits = 0;
  }

  if (seizedSomething) {
    const sys = getSystemState(state, state.activeSystemId);
    sys.rep = clamp(sys.rep - 10, -100, 100);
  }
}

function tickBanks(state) {
  for (const dep of state.deposits) {
    dep.currentValue = Math.round(dep.currentValue * (1 + dep.ratePerTurn));
    if (dep.kind === 'term' && dep.turnsLeft > 0) {
      dep.turnsLeft -= 1;
      if (dep.turnsLeft === 0) {
        addLog(state, {
          en: `Term deposit matured (+${dep.currentValue} CR ready to withdraw).`,
          uk: `Строковий депозит дозрів (${dep.currentValue} CR готово до зняття).`,
          ru: `Срочный депозит созрел (${dep.currentValue} CR доступно к снятию).`
        }, 'good');
      }
    }
  }

  const keptLoans = [];
  for (const loan of state.loans) {
    loan.turnsLeft -= 1;
    if (loan.turnsLeft <= 0 && loan.remaining > 0) {
      let due = loan.remaining;
      for (let i = state.deposits.length - 1; i >= 0 && due > 0; i--) {
        if (state.deposits[i].systemId === loan.systemId) {
          const take = Math.min(due, state.deposits[i].currentValue);
          state.deposits[i].currentValue -= take;
          due -= take;
          if (state.deposits[i].currentValue <= 10) state.deposits.splice(i, 1);
        }
      }
      if (state.credits >= due) {
        state.credits -= due;
        due = 0;
      } else {
        due -= state.credits;
        state.credits = 0;
        seizeAssetsForDebt(state, due);
      }
      const sysState = getSystemState(state, loan.systemId);
      sysState.rep = clamp(sysState.rep - 18, -100, 100);
      addLog(state, {
        en: `LOAN DEFAULT in ${getSystemById(loan.systemId).name.en}! Deposits/assets seized (-18 rep).`,
        uk: `ДЕФОЛТ ПО КРЕДИТУ в ${getSystemById(loan.systemId).name.uk}! Списання активів (-18 реп.).`,
        ru: `ДЕФОЛТ ПО КРЕДИТУ в ${getSystemById(loan.systemId).name.ru}! Арест счетов/активов (-18 реп.).`
      }, 'bad');
      continue;
    }
    keptLoans.push(loan);
  }
  state.loans = keptLoans;
}

function tickTaxesAndGuildCheck(state) {
  const content = getContent();
  const interval = content.balance.taxIntervalTurns || 6;
  if (state.turn % interval !== 0) return;

  const bill = getCycleTaxEstimate(state);
  if (bill > 0) {
    if (state.credits >= bill) {
      state.credits -= bill;
      addLog(state, {
        en: `Periodic taxes, upkeep & guild dues paid (-${bill} CR).`,
        uk: `Сплачено податки, утримання та внески (-${bill} CR).`,
        ru: `Оплачены налоги, обслуживание и взносы (-${bill} CR).`
      }, 'info');
    } else {
      const deficit = bill - state.credits;
      state.credits = 0;
      seizeAssetsForDebt(state, deficit);
    }
  }

  if (state.guildId) {
    const g = getGuildById(state.guildId);
    const avgRep = getAvgRep(state);
    const sysOk = !g.preferredSystem || getSystemState(state, g.preferredSystem).rep >= g.minSystemRep;
    if (state.status < g.minStatus || avgRep < g.minRepAvg || !sysOk) {
      triggerGuildExpulsion(state, g.id, {
        en: 'Status or reputation fell below union requirements after asset loss.',
        uk: 'Ваш статус чи репутація впали нижче порогу гільдії.',
        ru: 'Ваш статус или репутация упали ниже порога гильдии.'
      });
    }
  }
}

function tickSystemTimersAndPowerShift(state) {
  const content = getContent();

  for (const sys of content.systems) {
    const ss = getSystemState(state, sys.id);
    if (ss.hackPassTurns > 0) ss.hackPassTurns -= 1;
    if (ss.bribeTurns > 0) {
      ss.bribeTurns -= 1;
      if (ss.bribeTurns === 0) ss.bribeReduction = 0;
    }
    if ((ss.lobbyTurns || 0) > 0) {
      ss.lobbyTurns -= 1;
      if (ss.lobbyTurns === 0) {
        addLog(state, {
          en: `Lobby term expired in ${sys.name.en}.`,
          uk: `Термін лобі в ${sys.name.uk} завершився.`,
          ru: `Срок действия лобби в ${sys.name.ru} истёк.`
        }, 'info');
      }
    }
    if (ss.bankCollapsed && Math.random() < 0.25) {
      ss.bankCollapsed = false;
    }
  }

  if (Math.random() < (content.balance.powerShiftChancePerTurn || 0.045)) {
    const sysDef = pickRandom(content.systems);
    const ss = getSystemState(state, sysDef.id);
    const hadLobby = (ss.lobbyTurns || 0) > 0;
    ss.bribeReduction = 0;
    ss.bribeTurns = 0;
    ss.lobbyTurns = 0;
    ss.loyalty = 0;
    // Standing rep is preserved when lobby breaks on power shift

    let bankMsgEn = '';
    let bankMsgUk = '';
    let bankMsgRu = '';

    if (sysDef.bank.collapseRiskOnPowerShift > 0 && Math.random() < sysDef.bank.collapseRiskOnPowerShift) {
      ss.bankCollapsed = true;
      const wiped = state.deposits.filter((d) => d.systemId === sysDef.id).length;
      state.deposits = state.deposits.filter((d) => d.systemId !== sysDef.id);
      if (wiped > 0) {
        bankMsgEn = ' System bank collapsed — deposits lost!';
        bankMsgUk = ' Банк системи збанкрутував — депозити згоріли!';
        bankMsgRu = ' Банк системы рухнул — депозиты сгорели!';
      } else {
        bankMsgEn = ' System bank temporarily frozen!';
        bankMsgUk = ' Банк системи тимчасово заморожено!';
        bankMsgRu = ' Банк системы временно заморожен!';
      }
    }

    const lobbyNoteEn = hadLobby ? ' Lobby severed (rating kept).' : '';
    const lobbyNoteUk = hadLobby ? ' Лобі обірвано (рейтинг збережено).' : '';
    const lobbyNoteRu = hadLobby ? ' Лобби оборвалось (рейтинг сохранён).' : '';

    addLog(state, {
      en: `POWER SHIFT in ${sysDef.name.en}! Bribes burned, loyalty reset.${lobbyNoteEn}${bankMsgEn}`,
      uk: `ЗМІНА ВЛАДИ в ${sysDef.name.uk}! Підкупи згоріли, лояльність обнулена.${lobbyNoteUk}${bankMsgUk}`,
      ru: `СМЕНА ВЛАСТИ в ${sysDef.name.ru}! Подкупы сгорели, лояльность обнулена.${lobbyNoteRu}${bankMsgRu}`
    }, 'bad');
    return true;
  }
  return false;
}

function evolveBotsAndGuildRosters(state) {
  const content = getContent();
  if (!state.bots.length) return;
  const step = Math.min(120, state.bots.length);
  const start = ((state.turn - 1) * step) % state.bots.length;
  for (let i = 0; i < step; i++) {
    const b = state.bots[(start + i) % state.bots.length];
    if (!b || b.eliminated) continue;
    b.credits = Math.max(1000, Math.round(b.credits * randRange(0.94, 1.08)));
    b.status = clamp(b.status + randInt(-3, 5), 0, 900);
    b.rep = clamp(b.rep + randInt(-4, 4), -90, 90);
    b.score = computeBotScore(b);

    if (Math.random() < 0.2) {
      if (Math.random() < 0.15) {
        b.guildId = null;
      } else {
        const eligible = content.guilds.filter((g) => b.status >= g.minStatus && b.rep >= g.minRepAvg);
        b.guildId = eligible.length ? pickRandom(eligible).id : null;
      }
    }
  }
  state.guildRosters = buildGuildRosters(state.bots, content.guilds);
}

export function tickTurn(state) {
  state.turn += 1;

  tickEffectsAndAddiction(state);
  chargeDailyStorageFees(state);
  updateMarketAI(state);
  tickAuctions(state);
  tickDeals(state);
  tickDarkDeals(state);
  tickRomances(state);
  tickBanks(state);
  tickTaxesAndGuildCheck(state);
  const powerShifted = tickSystemTimersAndPowerShift(state);
  evolveBotsAndGuildRosters(state);

  saveState(state);
  return { powerShifted };
}