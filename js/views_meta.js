// Space Trader // Dark Dossier — Meta Views: Overview Snapshot, Dossier, Right Inspector, Guilds, Ranking

import { getTrackerAiSummary } from './auction.js';
import { getContent, getGuildById, getItemById, getRaceById, getSystemById } from './content.js';
import { getGuildEmblemUrl, getPortraitUrl } from './fallbacks.js';
import { formatCR, formatCRFull, t, tf, tp } from './i18n.js';
import { getRefUnitPrice } from './market.js';
import { canJoinGuild, getLegalDealFailRiskPct } from './social.js';
import {
  getAvgRep, getBotById, getBotStars, getCycleTaxEstimate, getEffectiveStats,
  getRankingEntries, getSystemState, isSystemBlocked
} from './state.js';
import { renderActiveAuctionCard } from './views_auction.js';
import { esc } from './views_world.js';

function renderStarsBar(stars) {
  const s = Math.max(0, Math.min(10, Math.round(stars ?? 5)));
  return `<span style="color:#fbbf24;letter-spacing:1px">${'★'.repeat(s)}</span><span style="opacity:0.25;letter-spacing:1px">${'☆'.repeat(10 - s)}</span> <b>${s}/10</b>`;
}

function getLegalDealTraderInfo(state, d) {
  const liveBot = getBotById(state, d.botId);
  const stars = d.kind === 'romance_lead' ? 10 : (liveBot ? getBotStars(liveBot.rep) : (d.stars ?? 5));
  const failRisk = d.kind === 'romance_lead' ? 0 : getLegalDealFailRiskPct(stars);
  const name = liveBot?.name || d.partner?.name || 'Agent';
  return { liveBot, stars, failRisk, name };
}

function renderDealCard(state, d) {
  const isLead = d.kind === 'romance_lead';
  const isActive = (d.status || 'offer') === 'active';
  const item = getItemById(d.itemId);
  const sys = getSystemById(d.systemId);
  const { stars, failRisk, name } = getLegalDealTraderInfo(state, d);
  const avatar = getPortraitUrl(d.partner.raceId, d.partner.id, d.partner.portraitUrl);
  const selected = state.selectedDossierId === d.id ? 'card-selected' : '';
  const profitPct = Math.round(((d.payoutCR - d.stakeCR) / Math.max(1, d.stakeCR)) * 100);

  return `
    <div class="dossier-card ${isLead ? 'card-romance' : ''} ${selected}" data-action="select-dossier" data-id="${d.id}">
      <div class="lot-head">
        <img class="portrait-thumb" src="${esc(avatar)}" alt="">
        <div>
          <div class="card-title">${esc(name)}</div>
          <div class="muted">${esc(tf(sys.name))}</div>
        </div>
        ${isActive
          ? `<span class="badge badge-good">${t('dos.inProgress')} • ${tp('turn', d.turnsLeft)}</span>`
          : `<span class="badge badge-warn">${tp('turn', d.turnsLeft)}</span>`}
      </div>
      <div class="kv-grid" data-tip="tip.legalStars">
        <span>${t('dos.traderRating')}: ${renderStarsBar(stars)}</span>
      </div>
      <div class="kv-grid">
        <span>${esc(tf(item?.name))} × <b>${d.qty}</b></span>
        <span>${t('dos.cost')}: <b>${formatCR(d.stakeCR)}</b></span>
        <span>${t('dos.reward')}: <b style="color:var(--good)">${formatCR(d.payoutCR)} (+${profitPct}%)</b></span>
        <span class="badge ${failRisk === 0 ? 'badge-good' : 'badge-warn'}">${failRisk === 0 ? t('dos.disruptZero') : `${t('dos.disruptRisk')}: ${failRisk}%`}</span>
      </div>
      ${isLead ? `<div class="badge badge-purple">${t('dos.trustedLead')}</div>` : ''}
    </div>`;
}

export function renderOverviewView(state) {
  const content = getContent();
  const eff = getEffectiveStats(state);
  const guild = state.guildId ? getGuildById(state.guildId) : null;
  const taxEst = getCycleTaxEstimate(state);

  let warehouseVal = 0;
  for (const w of state.warehouse) {
    warehouseVal += w.qty * getRefUnitPrice(state, state.activeSystemId, w.itemId);
  }
  const depsVal = state.deposits.reduce((sum, d) => sum + d.currentValue, 0);
  const loansVal = state.loans.reduce((sum, l) => sum + l.remaining, 0);
  let assetsResale = 0;
  for (const rid of state.ownedRealEstate) {
    const re = content.assets.realEstate.find((x) => x.id === rid);
    if (re) assetsResale += Math.round(re.price * 0.7);
  }
  for (const yid of state.ownedYachts) {
    const y = content.assets.yachts.find((x) => x.id === yid);
    if (y) assetsResale += Math.round(y.price * 0.7);
  }
  const netWorth = state.credits + warehouseVal + depsVal + assetsResale - loansVal;

  const profileHtml = `
    <div class="dossier-card">
      <div class="section-label">${t('ov.profileTitle')}</div>
      <div class="ov-stats-grid">
        <div class="ov-kpi" data-tip="tip.balance"><span>${t('top.balance')}</span><b>${formatCRFull(state.credits)}</b></div>
        <div class="ov-kpi"><span>${t('ov.warehouseVal')}</span><b>${formatCRFull(warehouseVal)}</b></div>
        <div class="ov-kpi"><span>${t('ov.netWorth')}</span><b style="color:var(--good)">${formatCRFull(netWorth)}</b></div>
        <div class="ov-kpi" data-tip="tip.tax"><span>${t('top.taxIn')}</span><b>${formatCRFull(taxEst)}</b></div>
        <div class="ov-kpi" data-tip="tip.status"><span>${t('top.status')}</span><b>${state.status}</b></div>
        <div class="ov-kpi" data-tip="tip.rep"><span>${t('top.rep')}</span><b>${getAvgRep(state)}</b></div>
        <div class="ov-kpi" data-tip="tip.guild"><span>${t('top.guild')}</span><b>${guild ? esc(tf(guild.name)) : t('top.noGuild')}</b></div>
        <div class="ov-kpi"><span>${t('stat.INT')}/${t('stat.CHA')}/${t('stat.CYN')}/${t('stat.HUM')}</span><b>${eff.INT} / ${eff.CHA} / ${eff.CYN} / ${eff.HUM}</b></div>
      </div>
      <div class="kv-grid" style="margin-top:8px">
        <span>${t('ov.activeEffects')}: ${state.activeEffects.length
          ? state.activeEffects.map((ef) => `<span class="badge badge-good">${esc(tf(ef.label))} (${tp('turn', ef.turnsLeft)})</span>`).join(' ')
          : `<span class="muted">${t('ov.noEffects')}</span>`}
        </span>
      </div>
    </div>`;

  const lotsHtml = state.playerListings.length ? `
    <div class="cards-grid">
      ${state.playerListings.map((pl) => renderActiveAuctionCard(state, pl, false)).join('')}
    </div>` : `<div class="dossier-card muted">${t('ov.noLots')}</div>`;

  const activeDeals = state.deals.filter((d) => (d.status || 'offer') === 'active');
  const offerDeals = state.deals.filter((d) => (d.status || 'offer') === 'offer');
  const activeDark = (state.darkDeals || []).filter((d) => (d.status || 'offer') === 'active');
  const dealsList = [...activeDeals, ...offerDeals];

  const dealsHtml = (dealsList.length || activeDark.length) ? `
    <div class="cards-grid">
      ${activeDark.map((d) => {
        const item = getItemById(d.itemId);
        const sys = getSystemById(d.systemId);
        const traderName = getBotById(state, d.botId)?.name || d.traderSnapshot?.name || d.darkNodeCode;
        return `
          <div class="dossier-card card-dark">
            <div class="lot-head">
              <div>
                <div class="card-title">${esc(traderName)}</div>
                <div class="muted">${esc(tf(sys?.name))} • ${esc(tf(item?.name))} × ${d.qty}</div>
              </div>
              <span class="badge badge-good">${t('dt.protectedBadge')} • ${tp('turn', d.turnsLeft)}</span>
            </div>
            <div class="kv-grid">
              <span>${t('dos.cost')}: <b>${formatCR(d.stakeCR)}</b></span>
              <span>${t('dos.reward')}: <b>${formatCR(d.payoutCR)}</b></span>
            </div>
            <div class="card-foot">
              <button class="btn btn-accent" data-action="set-tab" data-tab="darktrade">${t('nav.darktrade')} →</button>
            </div>
          </div>`;
      }).join('')}
      ${dealsList.map((d) => {
        const isActive = (d.status || 'offer') === 'active';
        const item = getItemById(d.itemId);
        const sys = getSystemById(d.systemId);
        const { stars, failRisk, name } = getLegalDealTraderInfo(state, d);
        return `
          <div class="dossier-card">
            <div class="lot-head">
              <div>
                <div class="card-title">${esc(name)}</div>
                <div class="muted">${esc(tf(sys.name))} • ${esc(tf(item?.name))} × ${d.qty}</div>
              </div>
              <span class="badge ${isActive ? 'badge-good' : 'badge-warn'}">${isActive ? t('dos.inProgress') : t('dos.offersTitle').split(' ')[0]} • ${tp('turn', d.turnsLeft)}</span>
            </div>
            <div class="kv-grid">
              <span>${renderStarsBar(stars)}</span>
              <span>${t('dos.cost')}: <b>${formatCR(d.stakeCR)}</b></span>
              <span>${t('dos.reward')}: <b>${formatCR(d.payoutCR)}</b></span>
              <span>${failRisk}%</span>
            </div>
            <div class="card-foot">
              <button class="btn btn-accent" data-action="jump-to-dossier" data-id="${d.id}">${t('ov.goDossier')}</button>
            </div>
          </div>`;
      }).join('')}
    </div>` : `<div class="dossier-card muted">${t('dos.noDeals')}</div>`;

  const hasBank = state.deposits.length > 0 || state.loans.length > 0;
  const bankHtml = hasBank ? `
    <div class="cards-grid">
      ${state.deposits.map((d) => `
        <div class="dossier-card card-bank">
          <div class="card-title">${esc(tf(getSystemById(d.systemId).name))} — ${d.kind === 'term' ? t('bank.term') : t('bank.revocable')}</div>
          <div class="kv-grid">
            <span><b>${formatCRFull(d.currentValue)}</b></span>
            <span>${d.kind === 'term' ? tp('turn', d.turnsLeft) : `${(d.ratePerTurn * 100).toFixed(1)}%/t`}</span>
          </div>
          <div class="card-foot">
            <button class="btn btn-accent" data-action="jump-to-bank" data-sys="${d.systemId}">${t('ov.goBank')}</button>
          </div>
        </div>`).join('')}
      ${state.loans.map((l) => `
        <div class="dossier-card card-dark">
          <div class="card-title">${esc(tf(getSystemById(l.systemId).name))} — ${t('bank.activeLoans')}</div>
          <div class="kv-grid">
            <span><b>${formatCRFull(l.remaining)}</b></span>
            <span>${t('bank.dueIn')}: ${tp('turn', l.turnsLeft)}</span>
          </div>
          <div class="card-foot">
            <button class="btn btn-accent" data-action="jump-to-bank" data-sys="${l.systemId}">${t('ov.goBank')}</button>
          </div>
        </div>`).join('')}
    </div>` : `<div class="dossier-card muted">${t('ov.noBank')}</div>`;

  const systemsHtml = `
    <div class="ov-sys-strip">
      ${content.systems.map((s) => {
        const ss = getSystemState(state, s.id);
        const blocked = isSystemBlocked(state, s.id);
        return `
          <div class="dossier-card ov-sys-chip clickable-row" style="border-color:${s.accent}" data-action="select-system" data-id="${s.id}">
            <div class="card-title">${esc(tf(s.name))}</div>
            <div class="kv-grid">
              <span>${t('sys.rep')}: <b>${ss.rep}</b></span>
              <span class="badge ${blocked ? 'badge-bad' : 'badge-good'}">${blocked ? t('ov.blocked') : t('ov.open')}</span>
            </div>
          </div>`;
      }).join('')}
    </div>`;

  return `
    <div class="section-label">${t('ov.title')}</div>
    ${profileHtml}
    <div class="section-label">${t('auc.activeTitle')} (${state.playerListings.length})</div>
    ${lotsHtml}
    <div class="section-label">${t('ov.dealsTitle')} (${dealsList.length + activeDark.length})</div>
    ${dealsHtml}
    <div class="section-label">${t('ov.bankTitle')} (${state.deposits.length + state.loans.length})</div>
    ${bankHtml}
    <div class="section-label">${t('ov.systemsTitle')}</div>
    ${systemsHtml}`;
}

export function renderDossierView(state) {
  const activeDeals = state.deals.filter((d) => (d.status || 'offer') === 'active');
  const offerDeals = state.deals.filter((d) => (d.status || 'offer') === 'offer');
  const outcomes = state.recentOutcomes || [];

  const activeHtml = activeDeals.length
    ? `<div class="cards-grid">${activeDeals.map((d) => renderDealCard(state, d)).join('')}</div>`
    : `<div class="dossier-card muted">—</div>`;

  const offersHtml = offerDeals.length
    ? `<div class="cards-grid">${offerDeals.map((d) => renderDealCard(state, d)).join('')}</div>`
    : `<div class="dossier-card muted">${t('dos.noDeals')}</div>`;

  const romHtml = state.romances.length ? `
    <div class="cards-grid">
      ${state.romances.map((r) => {
        const race = getRaceById(r.raceId);
        const selected = state.selectedDossierId === `rom:${r.id}` ? 'card-selected' : '';
        return `
          <div class="dossier-card card-romance ${selected}" data-action="select-dossier" data-id="rom:${r.id}">
            <div class="lot-head">
              <img class="portrait-thumb" src="${esc(getPortraitUrl(r.raceId, r.id, r.portraitUrl))}" alt="">
              <div>
                <div class="card-title">${esc(r.name)}</div>
                <div class="muted">${esc(tf(race.name))} • ${esc(tf(getSystemById(r.systemId).name))}</div>
              </div>
              <span class="badge badge-purple">${r.affection}%</span>
            </div>
            <div class="card-foot">
              <button class="btn btn-accent" data-action="court-romance" data-id="${r.id}">${t('dos.court')} (${formatCR(r.courtCost)})</button>
              <button class="btn btn-danger" data-action="break-romance" data-id="${r.id}">${t('dos.breakRomance')}</button>
            </div>
          </div>`;
      }).join('')}
    </div>` : `<div class="dossier-card muted">${t('dos.noRomance')}</div>`;

  const outcomesHtml = outcomes.length ? `
    <div class="section-label">${t('dos.outcomesTitle')}</div>
    <div class="dossier-card">
      ${outcomes.map((o) => {
        const badgeKey = o.outcome === 'done'
          ? 'dos.outcomeDone'
          : o.outcome === 'disrupted'
            ? 'dos.outcomeDisrupted'
            : o.outcome === 'recovered'
              ? 'dt.outcomeRecovered'
              : o.outcome === 'failed'
                ? 'dos.outcomeFailed'
                : 'dos.outcomeBroken';
        const badgeCls = o.outcome === 'done' ? 'badge-good' : (o.outcome === 'failed' ? 'badge-bad' : 'badge-warn');
        const sign = o.netCR >= 0 ? '+' : '';
        return `
          <div class="kv-grid" style="border-bottom:1px solid rgba(255,255,255,0.07);padding:4px 0">
            <span>[T${o.turn}]</span>
            <span class="badge ${badgeCls}">${t(badgeKey)}</span>
            <b>${esc(o.partnerName)}</b>
            <span>${esc(tf(o.itemName))}</span>
            <b>${sign}${formatCRFull(o.netCR)}</b>
          </div>`;
      }).join('')}
    </div>` : '';

  return `
    <div class="section-label">${t('dos.activeTitle')} (${activeDeals.length})</div>
    ${activeHtml}
    <div class="section-label">${t('dos.offersTitle')} (${offerDeals.length})</div>
    ${offersHtml}
    <div class="section-label">${t('dos.romanceTitle')}</div>
    ${romHtml}
    ${outcomesHtml}`;
}

export function renderRightColumn(state) {
  let inspector = `<div class="dossier-card muted">${t('dos.selectPrompt')}</div>`;

  if (state.selectedDossierId) {
    if (state.selectedDossierId.startsWith('rom:')) {
      const rid = state.selectedDossierId.slice(4);
      const r = state.romances.find((x) => x.id === rid);
      if (r) {
        const race = getRaceById(r.raceId);
        inspector = `
          <div class="dossier-card card-romance">
            <img class="portrait-large" src="${esc(getPortraitUrl(r.raceId, r.id, r.portraitUrl))}" alt="">
            <h3>${esc(r.name)}</h3>
            <div class="muted">${esc(tf(race.name))} • ${r.guildId ? esc(tf(getGuildById(r.guildId)?.name)) : t('top.noGuild')}</div>
            <p class="small-note">${t('top.loverRep')}: <b>${state.loverRep}</b> • Affection: <b>${r.affection}%</b></p>
            <div class="wrap-btns">
              <button class="btn btn-accent" data-action="court-romance" data-id="${r.id}">${t('dos.court')} (${formatCR(r.courtCost)})</button>
              <button class="btn btn-danger" data-action="break-romance" data-id="${r.id}">${t('dos.breakRomance')}</button>
            </div>
          </div>`;
      }
    } else {
      const d = state.deals.find((x) => x.id === state.selectedDossierId);
      if (d) {
        const isActive = (d.status || 'offer') === 'active';
        const race = getRaceById(d.partner.raceId);
        const guild = d.partner.guildId ? getGuildById(d.partner.guildId) : null;
        const avatar = getPortraitUrl(d.partner.raceId, d.partner.id, d.partner.portraitUrl);
        const { liveBot, stars, failRisk, name } = getLegalDealTraderInfo(state, d);
        const canFlirt = d.kind !== 'romance_lead' && !state.exPartnerIds.includes(d.partner.id) && !state.romances.some((x) => x.id === d.partner.id);

        inspector = `
          <div class="dossier-card ${d.kind === 'romance_lead' ? 'card-romance' : ''}">
            <img class="portrait-large" src="${esc(avatar)}" alt="">
            <h3>${esc(name)}</h3>
            ${isActive ? `<div class="badge badge-good" style="margin-bottom:6px">${t('dos.inProgress')} • ${tp('turn', d.turnsLeft)}</div>` : ''}
            <div class="kv-grid" data-tip="tip.legalStars">
              <span>${t('dos.traderRating')}: ${renderStarsBar(stars)}</span>
            </div>
            <div class="kv-grid">
              <span>Race: <b>${esc(tf(race.name))}</b></span>
              <span>${t('top.guild')}: <b>${guild ? esc(tf(guild.name)) : t('top.noGuild')}</b></span>
              <span>${failRisk === 0 ? t('dos.disruptZero') : `${t('dos.disruptRisk')}: <b>${failRisk}%</b>`}</span>
            </div>
            <div class="wrap-btns" style="margin-top:10px">
              ${!isActive ? `<button class="btn btn-accent" data-action="exec-deal" data-id="${d.id}">${t('dos.signDeal')} (${formatCR(d.stakeCR)})</button>` : ''}
              ${liveBot ? `<button class="btn btn-sm" data-action="find-bot-in-ranking" data-name="${esc(name)}">${t('dt.findInRank')}</button>` : ''}
              ${canFlirt ? `<button class="btn" data-action="start-romance" data-id="${d.id}">${t('dos.flirt')}</button>` : ''}
              <button class="btn btn-danger" data-action="break-deal" data-id="${d.id}">${isActive ? t('dos.breakDeal') : t('dos.declineOffer')}</button>
            </div>
          </div>`;
      }
    }
  }

  const aiSum = getTrackerAiSummary(state);
  const aiSummaryHtml = `
    <div class="dossier-card">
      <div class="section-label">🤖 ${t('trk.aiTitle')}</div>
      <div class="kv-grid" style="margin-bottom:4px">
        <span>${t('trk.warehouse')}: <b>${aiSum.usedSlots} / ${aiSum.maxSlots}</b></span>
        <span>${t('trk.storageTurn')}: <b>${formatCR(aiSum.dailyStorageFee)}</b></span>
      </div>
      ${aiSum.topPicks.map((p) => {
        const ch = p.analysis.chosen;
        return `
          <div class="kv-grid clickable-row" data-action="set-tab" data-tab="warehouse" style="font-size:12px">
            <span class="badge ${ch.estMinProfit >= 0 ? 'badge-good' : 'badge-warn'}">${t('trk.topPick')}</span>
            <b>${esc(tf(p.item?.name))}</b>
            <span>→ ${esc(tf(ch.system.name))}</span>
            <b style="color:${ch.estMinProfit >= 0 ? 'var(--good)' : 'var(--bad)'}">${ch.profitPct >= 0 ? '+' : ''}${ch.profitPct}%</b>
          </div>`;
      }).join('')}
      ${aiSum.bestAuctionBid ? `
        <div class="kv-grid clickable-row" data-action="jump-to-lot" data-id="${aiSum.bestAuctionBid.auc.id}" style="font-size:12px">
          <span class="badge badge-good">${t('trk.activeBids')}</span>
          <b>${esc(tf(aiSum.bestAuctionBid.item?.name))}</b>
          <span>${formatCR(aiSum.bestAuctionBid.bid.netPayout)} →</span>
        </div>` : ''}
    </div>`;

  const activeDeals = state.deals.filter((d) => (d.status || 'offer') === 'active');
  const activeDark = (state.darkDeals || []).filter((d) => (d.status || 'offer') === 'active');
  const trackerHtml = (activeDeals.length || activeDark.length || state.playerListings.length) ? `
    <div class="dossier-card">
      <div class="section-label">${t('dos.activeTitle')} (${activeDeals.length + activeDark.length}) • ${t('auc.activeTitle')} (${state.playerListings.length})</div>
      ${activeDark.map((d) => {
        const traderName = getBotById(state, d.botId)?.name || d.traderSnapshot?.name || d.darkNodeCode;
        return `
          <div class="kv-grid clickable-row" data-action="set-tab" data-tab="darktrade">
            <span class="badge badge-bad">${tp('turn', d.turnsLeft)}</span>
            <b>🛡 ${esc(traderName)}</b>
            <span>→ ${formatCR(d.payoutCR)}</span>
          </div>`;
      }).join('')}
      ${activeDeals.map((d) => `
        <div class="kv-grid clickable-row" data-action="select-dossier" data-id="${d.id}">
          <span class="badge badge-good">${tp('turn', d.turnsLeft)}</span>
          <b>${esc(getBotById(state, d.botId)?.name || d.partner.name)}</b>
          <span>→ ${formatCR(d.payoutCR)}</span>
        </div>`).join('')}
      ${state.playerListings.map((pl) => {
        const sys = getSystemById(pl.systemId);
        const topBid = pl.bids?.[0];
        return `
          <div class="kv-grid clickable-row" data-action="jump-to-lot" data-id="${pl.id}">
            <span class="badge badge-warn">${tp('turn', pl.turnsLeft)}</span>
            <span>${esc(tf(getItemById(pl.itemId)?.name))} × ${pl.qty}</span>
            <span class="muted">(${esc(tf(sys.name))})</span>
            <b>${topBid ? `${formatCR(topBid.netPayout)} (${pl.bids.length})` : '0 bids'} →</b>
          </div>`;
      }).join('')}
    </div>` : '';

  const logHtml = `
    <div class="dossier-card log-panel">
      <div class="section-label">${t('dos.feedTitle')}</div>
      <div class="log-list">
        ${state.logs.slice(0, 28).map((l) => `
          <div class="log-entry log-${l.tone}">
            <span class="log-turn">[T${l.turn}]</span> ${esc(tf(l.text))}
          </div>`).join('')}
      </div>
    </div>`;

  return `${inspector}${aiSummaryHtml}${trackerHtml}${logHtml}`;
}

export function renderGuildsView(state) {
  const content = getContent();
  const current = state.guildId ? getGuildById(state.guildId) : null;
  const rosterIds = current ? (state.guildRosters[current.id] || []) : [];
  const rosterBots = rosterIds.map((id) => state.bots.find((b) => b.id === id)).filter(Boolean).slice(0, 40);

  return `
    ${current ? `
      <div class="dossier-card">
        <div class="lot-head">
          <img class="item-thumb" src="${esc(getGuildEmblemUrl(current.id, current.emblemUrl, current.accent))}" alt="">
          <div>
            <div class="sys-kicker">${t('guild.current')} • Tier ${current.tier}</div>
            <h3>${esc(tf(current.name))}</h3>
            <p class="muted">${esc(tf(current.desc))}</p>
          </div>
          <button class="btn btn-danger" data-action="leave-guild">${t('guild.leave')}</button>
        </div>
        <div class="section-label">${t('guild.roster')} (${tp('member', rosterIds.length)})</div>
        <div class="roster-grid">
          ${rosterBots.map((b) => `<div class="roster-chip">${esc(b.name)} <span>S:${b.status}</span></div>`).join('')}
        </div>
      </div>` : `<div class="dossier-card muted">${t('guild.rosterHidden')}</div>`}

    <div class="section-label">${t('guild.available')}</div>
    <div class="cards-grid">
      ${content.guilds.map((g) => {
        const isCurrent = state.guildId === g.id;
        const elig = canJoinGuild(state, g);
        return `
          <div class="dossier-card">
            <div class="lot-head">
              <img class="item-thumb" src="${esc(getGuildEmblemUrl(g.id, g.emblemUrl, g.accent))}" alt="">
              <div>
                <div class="card-title">${esc(tf(g.name))}</div>
                <div class="muted">Tier ${g.tier} • ${t('guild.perks')}: +${Math.round(g.internalDealBonus * 100)}% deals, +${Math.round(g.bankLoanLimitBonusPct * 100)}% bank</div>
              </div>
            </div>
            <p class="muted">${esc(tf(g.desc))}</p>
            <div class="kv-grid">
              <span>${t('guild.reqStatus')}: <b>${g.minStatus}</b></span>
              <span>${t('guild.reqRep')}: <b>${g.minRepAvg}</b></span>
              ${g.preferredSystem ? `<span>${t('guild.reqSys')} (${esc(tf(getSystemById(g.preferredSystem).name))}): <b>${g.minSystemRep}</b></span>` : ''}
              <span>Fee: <b>${formatCR(g.entryFee)}</b></span>
            </div>
            <div class="card-foot">
              ${isCurrent
                ? `<span class="badge badge-good">${t('guild.current')}</span>`
                : `<button class="btn btn-accent" data-action="join-guild" data-id="${g.id}" ${!elig.ok ? 'disabled' : ''}>${t('guild.join')}</button>`}
            </div>
          </div>`;
      }).join('')}
    </div>`;
}

export function renderRankingView(state, ui) {
  const entries = getRankingEntries(state, ui.rankFilter, ui.rankSearch, ui.rankSystem);
  const playerRow = entries.find((e) => e.isPlayer);
  const topRows = entries.slice(0, 120);
  const systems = getContent().systems;

  return `
    <div class="dossier-card">
      <div class="section-label">${t('rank.title')} (${entries.length})</div>
      <div class="wrap-btns" style="margin-bottom:10px">
        ${['all', 'guild', 'oligarch', 'shadow', 'system'].map((f) => `
          <button class="btn ${ui.rankFilter === f ? 'btn-accent' : ''}" data-action="rank-filter" data-filter="${f}">${t(`rank.filter.${f}`)}</button>
        `).join('')}
        ${ui.rankFilter === 'system' ? `
          <select id="rank-sys-select" data-action="rank-sys-filter">
            ${systems.map((s) => `<option value="${s.id}" ${ui.rankSystem === s.id ? 'selected' : ''}>${esc(tf(s.name))}</option>`).join('')}
          </select>` : ''}
        <input id="rank-search-input" type="search" placeholder="${t('rank.search')}" value="${esc(ui.rankSearch)}">
      </div>
      ${playerRow ? `<div class="rank-self-banner">#${playerRow.rank} — ${t('rank.you')} • Score: <b>${playerRow.score}</b> • ${t('top.status')}: <b>${playerRow.status}</b></div>` : ''}
      <div class="rank-table-wrap">
        <table class="rank-table">
          <thead>
            <tr><th>#</th><th>Trader</th><th>Guild</th><th>Status</th><th>Rep (★)</th><th>Balance</th><th>Score</th></tr>
          </thead>
          <tbody>
            ${topRows.map((e) => `
              <tr class="${e.isPlayer ? 'rank-row-player' : ''}">
                <td>${e.rank}</td>
                <td>${e.isPlayer ? `<b>${t('rank.you')}</b>` : esc(e.name)}</td>
                <td>${e.guildId ? esc(tf(getGuildById(e.guildId)?.name)) : '—'}</td>
                <td>${e.status}</td>
                <td>${e.rep} (${getBotStars(e.rep)}★)</td>
                <td>${formatCR(e.credits)}</td>
                <td><b>${e.score}</b></td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}