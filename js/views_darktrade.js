// Space Trader // Dark Dossier — Dedicated Dark-Trade Tab View

import { getCategoryById, getGuildById, getItemById, getRaceById, getSystemById } from './content.js';
import { getDarkEffectiveRiskPct, getDarkProbeCost, getDarkRoofCost } from './darktrade.js';
import { getPortraitUrl, getRedactedAvatarUrl } from './fallbacks.js';
import { formatCR, formatCRFull, t, tf, tp } from './i18n.js';
import { getBotById, getBotStars } from './state.js';
import { esc } from './views_world.js';

function renderStarsCompact(stars) {
  const s = Math.max(0, Math.min(10, Math.round(stars || 0)));
  return `<span style="color:#fbbf24;letter-spacing:1px">${'★'.repeat(s)}</span><span style="opacity:0.25;letter-spacing:1px">${'☆'.repeat(10 - s)}</span> <b>${s}/10</b>`;
}

function renderActiveDarkCard(state, d) {
  const item = getItemById(d.itemId);
  const cat = getCategoryById(d.categoryId);
  const sys = getSystemById(d.systemId);
  const liveBot = getBotById(state, d.botId);
  const snap = liveBot || d.traderSnapshot || {};
  const traderName = snap.name || d.darkNodeCode;
  const race = getRaceById(snap.raceId);
  const effRisk = getDarkEffectiveRiskPct(state, d, true);
  const roofCost = d.roofCostCR || getDarkRoofCost(d);
  const netProfit = d.payoutCR - (d.stakeCR + roofCost);
  const profitPct = Math.round((netProfit / (d.stakeCR + roofCost)) * 100);
  const avatar = snap.raceId ? getPortraitUrl(snap.raceId, snap.id || d.botId, '') : getRedactedAvatarUrl(d.darkNodeCode);

  return `
    <div class="dossier-card card-dark">
      <div class="lot-head">
        <img class="portrait-thumb" src="${esc(avatar)}" alt="">
        <div>
          <div class="card-title">${esc(traderName)}</div>
          <div class="muted">${esc(d.darkNodeCode)} • ${esc(tf(sys?.name))} • ${race ? esc(tf(race.name)) : ''}</div>
        </div>
        <span class="badge badge-good">${t('dt.protectedBadge')} • ${tp('turn', d.turnsLeft)}</span>
      </div>
      <div class="kv-grid">
        <span>${esc(tf(cat?.name))}: <b>${esc(tf(item?.name))} × ${d.qty}</b></span>
        <span>${t('dos.cost')}: <b>${formatCRFull(d.stakeCR)}</b> (+${formatCR(roofCost)})</span>
        <span>${t('dos.reward')}: <b style="color:var(--good)">${formatCRFull(d.payoutCR)}</b> (+${profitPct}%)</span>
      </div>
      <div class="small-note muted" data-tip="tip.dtRoof">${t('dt.roofInfo', { risk: effRisk })}</div>
      <div class="card-foot wrap-btns">
        ${liveBot ? `<button class="btn btn-sm" data-action="find-bot-in-ranking" data-name="${esc(traderName)}">${t('dt.findInRank')}</button>` : ''}
      </div>
    </div>`;
}

function renderDarkOfferCard(state, d) {
  const cat = getCategoryById(d.categoryId);
  const sys = getSystemById(d.systemId);
  const revealed = d.probeLevel >= 1;
  const probeCost = getDarkProbeCost(d);

  if (!revealed) {
    return `
      <div class="dossier-card card-dark">
        <div class="lot-head">
          <img class="portrait-thumb" src="${esc(getRedactedAvatarUrl(d.darkNodeCode))}" alt="">
          <div>
            <div class="card-title">${esc(d.darkNodeCode)}</div>
            <div class="muted">${esc(tf(sys?.name))} • ${t('dt.offerExpires')}: <b>${tp('turn', d.turnsLeft)}</b></div>
          </div>
          <span class="badge badge-bad">${t('dt.category')}: ${esc(tf(cat?.name))}</span>
        </div>
        <div class="kv-grid">
          <span>${t('dt.trader')}: <b class="muted">${t('dt.hidden')}</b></span>
          <span>${t('dos.cost')}: <b class="muted">${t('dt.hidden')}</b></span>
          <span>${t('dos.reward')}: <b class="muted">${t('dt.hidden')}</b></span>
          <span>${t('dos.risk')}: <b class="muted">${t('dt.hidden')}</b></span>
          <span>${t('dt.execTerm')}: <b>${tp('turn', d.execTurns || 2)}</b></span>
        </div>
        <div class="small-note muted">${t('dt.probeHint')}</div>
        <div class="card-foot wrap-btns">
          <button class="btn btn-warn" data-action="dark-probe" data-id="${d.id}" ${state.credits < probeCost ? 'disabled' : ''}>
            ${t('dt.step1Btn', { cost: formatCRFull(probeCost) })}
          </button>
          <button class="btn btn-sm" data-action="dark-dismiss" data-id="${d.id}">${t('dt.decline')}</button>
        </div>
      </div>`;
  }

  const item = getItemById(d.itemId);
  const liveBot = getBotById(state, d.botId);
  const snap = liveBot || d.traderSnapshot || {};
  const traderName = snap.name || d.darkNodeCode;
  const race = getRaceById(snap.raceId);
  const guild = snap.guildId ? getGuildById(snap.guildId) : null;
  const stars = getBotStars(snap.rep ?? 0);

  const roofCost = getDarkRoofCost(d);
  const totalCost = d.stakeCR + roofCost;
  const netProfit = d.payoutCR - totalCost;
  const profitPct = Math.round((netProfit / totalCost) * 100);
  const rawRisk = getDarkEffectiveRiskPct(state, d, false);
  const roofRisk = getDarkEffectiveRiskPct(state, d, true);
  const avatar = snap.raceId ? getPortraitUrl(snap.raceId, snap.id || d.botId, '') : getRedactedAvatarUrl(d.darkNodeCode);

  return `
    <div class="dossier-card card-dark">
      <div class="lot-head">
        <img class="portrait-thumb" src="${esc(avatar)}" alt="">
        <div>
          <div class="card-title">${esc(traderName)}</div>
          <div class="muted">${esc(d.darkNodeCode)} • ${race ? esc(tf(race.name)) : ''} • ${guild ? esc(tf(guild.name)) : t('top.noGuild')}</div>
        </div>
        <span class="badge badge-warn">${tp('turn', d.execTurns || 2)}</span>
      </div>
      <div class="kv-grid">
        <span>${t('dos.traderRating')}: ${renderStarsCompact(stars)}</span>
        <span>${esc(tf(sys?.name))} • ${esc(tf(cat?.name))}</span>
      </div>
      <div class="kv-grid">
        <span><b>${esc(tf(item?.name))} × ${d.qty}</b></span>
        <span>${t('dos.cost')}: <b>${formatCRFull(d.stakeCR)}</b></span>
        <span>${t('dt.roofFee')}: <b>${formatCRFull(roofCost)}</b></span>
        <span>${t('dos.reward')}: <b style="color:var(--good)">${formatCRFull(d.payoutCR)}</b></span>
        <span>${t('dt.netProfit')}: <b style="color:var(--good)">+${formatCRFull(netProfit)} (+${profitPct}%)</b></span>
        <span>${t('dt.baseRisk')}: <b style="color:var(--bad)">${rawRisk}%</b> → ${t('dt.roofRisk')}: <b style="color:var(--warn)">${roofRisk}%</b></span>
      </div>
      <div class="card-foot wrap-btns" data-tip="tip.dtRoof">
        <button class="btn btn-accent" data-action="dark-sign-roof" data-id="${d.id}" ${state.credits < totalCost ? 'disabled' : ''}>
          ${t('dt.step2Btn', { total: formatCRFull(totalCost) })}
        </button>
        ${liveBot ? `<button class="btn btn-sm" data-action="find-bot-in-ranking" data-name="${esc(traderName)}">${t('dt.findInRank')}</button>` : ''}
        <button class="btn btn-sm btn-danger" data-action="dark-dismiss" data-id="${d.id}">${t('dt.decline')}</button>
      </div>
    </div>`;
}

export function renderDarkTradeView(state) {
  const darkDeals = state.darkDeals || [];
  const active = darkDeals.filter((d) => (d.status || 'offer') === 'active');
  const offers = darkDeals.filter((d) => (d.status || 'offer') === 'offer');
  const outcomes = (state.recentOutcomes || []).filter((o) => o.kind === 'dark');
  const eliminated = state.eliminatedBots || [];

  const activeHtml = active.length
    ? `<div class="cards-grid">${active.map((d) => renderActiveDarkCard(state, d)).join('')}</div>`
    : `<div class="dossier-card muted">${t('dt.noActive')}</div>`;

  const offersHtml = offers.length
    ? `<div class="cards-grid">${offers.map((d) => renderDarkOfferCard(state, d)).join('')}</div>`
    : `<div class="dossier-card muted">${t('dt.noOffers')}</div>`;

  const outcomesHtml = outcomes.length ? `
    <div class="section-label">${t('dt.outcomesTitle')}</div>
    <div class="dossier-card">
      ${outcomes.map((o) => {
        const badgeKey = o.outcome === 'done' ? 'dos.outcomeDone' : o.outcome === 'recovered' ? 'dt.outcomeRecovered' : 'dos.outcomeFailed';
        const badgeCls = o.outcome === 'done' ? 'badge-good' : o.outcome === 'recovered' ? 'badge-warn' : 'badge-bad';
        const sign = o.netCR >= 0 ? '+' : '';
        return `
          <div class="kv-grid" style="border-bottom:1px solid rgba(255,255,255,0.07);padding:4px 0">
            <span>[T${o.turn}]</span>
            <span class="badge ${badgeCls}">${t(badgeKey)}</span>
            <b>${esc(o.partnerName)}</b>
            <span>${esc(tf(o.itemName))}</span>
            <b style="color:${o.netCR >= 0 ? 'var(--good)' : 'var(--bad)'}">${sign}${formatCRFull(o.netCR)}</b>
          </div>`;
      }).join('')}
    </div>` : '';

  const elimHtml = `
    <div class="section-label">${t('dt.eliminatedTitle')} (${eliminated.length})</div>
    <div class="dossier-card card-dark">
      ${eliminated.length ? eliminated.slice(0, 20).map((e) => `
        <div class="kv-grid" style="border-bottom:1px solid rgba(255,255,255,0.06);padding:4px 0">
          <span class="badge badge-bad">☠ [T${e.turn}]</span>
          <b>${esc(e.name)}</b>
          <span class="muted">${esc(tf(e.reason))}</span>
        </div>`).join('') : `<div class="muted">${t('dt.eliminatedEmpty')}</div>`}
    </div>`;

  return `
    <div class="dossier-card card-dark" style="margin-bottom:12px">
      <div class="sys-kicker">${t('dt.title')}</div>
      <p class="muted" style="margin:6px 0 0">${t('dt.subtitle')}</p>
    </div>
    <div class="section-label">${t('dt.activeTitle')} (${active.length})</div>
    ${activeHtml}
    <div class="section-label">${t('dt.offersTitle')} (${offers.length})</div>
    ${offersHtml}
    ${outcomesHtml}
    ${elimHtml}`;
}