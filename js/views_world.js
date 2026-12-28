// Space Trader // Dark Dossier — World Views: Unified Exchange, Bank, Legality, Warehouse + AI, Assets

import { analyzeWarehouseLot, getLotStorageFeePerTurn, getTotalStorageFeePerTurn } from './auction.js';
import { getCategoryById, getContent, getItemById, getSystemById } from './content.js';
import { getAssetImgUrl, getItemIconUrl, getSystemBgUrl } from './fallbacks.js';
import { formatCR, formatCRFull, t, tf, tp } from './i18n.js';
import { getLotCustomsRiskPct, getRefUnitPrice, getUsedCargoSlots, WAREHOUSE_MAX_LOTS } from './market.js';
import { getSystemBankTerms } from './social.js';
import { getSystemState, isSystemBlocked } from './state.js';
import { renderActiveAuctionCard } from './views_auction.js';

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function backingImgHtml(kind) {
  const url = getContent().backings?.[kind] || '';
  return url ? `<img class="card-backing-img" src="${esc(url)}" alt="">` : '';
}

export function renderTrendBadge(trend) {
  if (trend > 0) return `<span class="badge badge-good" data-tip="tip.trend">${t('trend.up')}</span>`;
  if (trend < 0) return `<span class="badge badge-bad" data-tip="tip.trend">${t('trend.down')}</span>`;
  return `<span class="badge badge-flat" data-tip="tip.trend">${t('trend.flat')}</span>`;
}

export function renderLegalityBadge(leg) {
  const map = { legal: 'badge-good', duty: 'badge-warn', gray: 'badge-purple', banned: 'badge-bad' };
  return `<span class="badge ${map[leg] || 'badge-flat'}" data-tip="tip.legality">${t(`leg.${leg}`)}</span>`;
}

export function renderSystemView(state, ui = {}) {
  const content = getContent();
  const sysDef = getSystemById(state.activeSystemId);
  const sysState = getSystemState(state, sysDef.id);
  const blocked = isSystemBlocked(state, sysDef.id);
  const bgUrl = getSystemBgUrl(sysDef.id, sysDef.bgUrl, sysDef.accent);

  const subTabs = `
    <div class="subtabs-row">
      <button class="btn ${state.activeSubTab === 'exchange' ? 'btn-accent' : ''}" data-action="set-subtab" data-sub="exchange">${t('sys.sub.exchange')}</button>
      <button class="btn ${state.activeSubTab === 'bank' ? 'btn-accent' : ''}" data-action="set-subtab" data-sub="bank">${t('sys.sub.bank')}</button>
      <button class="btn ${state.activeSubTab === 'legality' ? 'btn-accent' : ''}" data-action="set-subtab" data-sub="legality">${t('sys.sub.legality')}</button>
    </div>`;

  const banner = `
    <div class="dossier-card sys-banner">
      <img class="sys-banner-bg" src="${esc(bgUrl)}" alt="">
      <div class="sys-banner-body">
        <div>
          <div class="sys-kicker">${esc(tf(sysDef.subtitle))}</div>
          <h2 class="sys-title">${esc(tf(sysDef.name))}</h2>
          <p class="sys-desc">${esc(tf(sysDef.description))}</p>
        </div>
        <div class="sys-metrics">
          <div data-tip="tip.sysRep"><span>${t('sys.rep')}:</span> <b>${sysState.rep}</b></div>
          <div data-tip="tip.sysLoyalty"><span>${t('sys.loyalty')}:</span> <b>${sysState.loyalty}</b></div>
          <div data-tip="tip.sysDuty"><span>${t('sys.duty')}:</span> <b>${Math.round(sysDef.dutyRate * 100)}%</b></div>
          <div data-tip="tip.sysInspection"><span>${t('sys.inspection')}:</span> <b>${Math.round(sysDef.inspectionStrictness * (1 - sysState.bribeReduction) * 100)}%</b></div>
          ${(sysState.lobbyTurns || 0) > 0 ? `<div class="badge badge-good">${t('sys.lobbyActive')} (${tp('turn', sysState.lobbyTurns)})</div>` : ''}
          ${sysState.bribeTurns > 0 ? `<div class="badge badge-warn">${t('sys.bribeActive')} (${tp('turn', sysState.bribeTurns)})</div>` : ''}
          ${sysState.hackPassTurns > 0 ? `<div class="badge badge-bad">${t('sys.hackActive')} (${tp('turn', sysState.hackPassTurns)})</div>` : ''}
        </div>
      </div>
    </div>`;

  if (state.activeSubTab === 'bank') {
    return `${banner}${subTabs}${renderBankSection(state, sysDef)}`;
  }
  if (state.activeSubTab === 'legality') {
    return `${banner}${subTabs}${renderLegalityMatrix(sysDef)}`;
  }

  const noiseHtml = `
    <div class="dossier-card noise-strip" data-tip="tip.marketNoise">
      <div class="section-label">${t('sys.marketNoise')}</div>
      <div class="noise-list">
        ${(sysState.noise || []).map((n) => `<div class="noise-item noise-${n.tone}">• ${esc(tf(n.text))}</div>`).join('')}
      </div>
    </div>`;

  if (blocked) {
    const bailCost = Math.round(Math.max(10, Math.abs(content.balance.illegalRepThreshold - sysState.rep) + 12) * 1400 + state.status * 250);
    const hackCost = Math.max(1800, Math.round(3500 + state.status * 40));
    return `
      ${banner}${subTabs}
      <div class="dossier-card card-dark blocked-box">
        <div class="stamp-red">${t('sys.blockedTitle')}</div>
        <p>${t('sys.blockedDesc')}</p>
        <div class="cards-grid two-col">
          <div class="dossier-card">
            <h4>${t('sys.bypass.bailout')}</h4>
            <p class="muted">${t('sys.bypass.bailoutDesc')}</p>
            <div class="card-foot">
              <b>${formatCRFull(bailCost)}</b>
              <button class="btn btn-accent" data-action="bailout-sys" data-id="${sysDef.id}">${t('ui.confirm')}</button>
            </div>
          </div>
          <div class="dossier-card card-dark">
            <h4>${t('sys.bypass.hack')}</h4>
            <p class="muted">${t('sys.bypass.hackDesc')}</p>
            <div class="card-foot">
              <b>${formatCRFull(hackCost)}</b>
              <button class="btn btn-danger" data-action="hackpass-sys" data-id="${sysDef.id}">${t('ui.confirm')}</button>
            </div>
          </div>
        </div>
      </div>`;
  }

  const playerAuctions = state.playerListings.filter((l) => l.systemId === sysDef.id);
  const marketLots = state.marketLots.filter((l) => l.systemId === sysDef.id);

  const playerHtml = playerAuctions.length ? `
    <div class="section-label">${t('auc.activeTitle')} (${playerAuctions.length})</div>
    <div class="cards-grid">
      ${playerAuctions.map((pl) => renderActiveAuctionCard(state, pl, ui?.highlightLotId === pl.id)).join('')}
    </div>` : '';

  const lotsHtml = marketLots.length ? `
    <div class="section-label">${t('sys.marketLots')} (${marketLots.length})</div>
    <div class="cards-grid">
      ${marketLots.map((lot) => {
        const item = getItemById(lot.itemId);
        const cat = getCategoryById(lot.categoryId);
        const leg = sysDef.legality[lot.categoryId] || 'legal';
        const dutyExtra = leg === 'duty' ? Math.round(lot.totalPrice * sysDef.dutyRate) : 0;
        const customsRisk = getLotCustomsRiskPct(state, lot);
        return `
          <div class="dossier-card ${cat?.illegal ? 'card-dark' : ''}">
            ${backingImgHtml(cat?.illegal ? 'dark' : 'default')}
            <div class="lot-head">
              <img class="item-thumb" src="${esc(getItemIconUrl(lot.categoryId, lot.itemId, item?.imgUrl, cat?.illegal))}" alt="">
              <div>
                <div class="card-title">${esc(tf(item?.name))}</div>
                <div class="muted">${esc(tf(cat?.name))} • ${esc(lot.sellerName)}</div>
              </div>
              <div class="lot-badges">
                ${renderLegalityBadge(leg)}
                ${renderTrendBadge(lot.trend)}
              </div>
            </div>
            <div class="kv-grid">
              <span>${t('lot.qty')}: <b>${lot.qty}</b></span>
              <span>${t('lot.unitPrice')}: <b>${formatCR(lot.unitPrice)}</b></span>
              <span data-tip="tip.refPrice">${t('lot.refPrice')}: <b>${formatCR(lot.refPrice)}</b></span>
              <span>${t('lot.expires')}: <b>${tp('turn', lot.turnsLeft)}</b></span>
            </div>
            ${lot.isInterceptRisk ? `<div class="warn-line" data-tip="tip.intercept">⚠ ${t('lot.hotIntercept')}</div>` : ''}
            ${customsRisk > 0 ? `<div class="warn-line" data-tip="tip.customsRisk">⚠ ${t('lot.customsRisk')}: <b>${customsRisk}%</b></div>` : ''}
            <div class="card-foot">
              <div>
                <b>${formatCRFull(lot.totalPrice + dutyExtra)}</b>
                ${dutyExtra ? `<span class="muted"> (+${formatCR(dutyExtra)} ${t('sys.duty')})</span>` : ''}
              </div>
              <button class="btn btn-accent" data-action="buy-lot" data-id="${lot.id}">${t('lot.buy')}</button>
            </div>
          </div>`;
      }).join('')}
    </div>` : `<div class="dossier-card muted">${t('lot.empty')}</div>`;

  return `${banner}${subTabs}${noiseHtml}${playerHtml}${lotsHtml}`;
}

function renderLegalityMatrix(sysDef) {
  const cats = getContent().categories;
  return `
    <div class="dossier-card">
      <div class="section-label">${t('sys.sub.legality')} — ${esc(tf(sysDef.name))}</div>
      <div class="matrix-grid">
        ${cats.map((c) => {
          const leg = sysDef.legality[c.id] || 'legal';
          return `
            <div class="matrix-cell">
              <span>${esc(tf(c.name))}</span>
              ${renderLegalityBadge(leg)}
            </div>`;
        }).join('')}
      </div>
    </div>`;
}

function renderBankSection(state, sysDef) {
  const terms = getSystemBankTerms(state, sysDef.id);
  const sysLoans = state.loans.filter((l) => l.systemId === sysDef.id);
  const sysDeps = state.deposits.filter((d) => d.systemId === sysDef.id);
  const suggestedLoan = Math.min(terms.availLimit, Math.max(5000, Math.round(terms.availLimit * 0.25)));

  return `
    <div class="dossier-card card-bank">
      ${backingImgHtml('bank')}
      <div class="section-label">${t('bank.title')}: ${esc(tf(terms.bank.name))}</div>
      ${terms.collapsed ? `<div class="stamp-red">${t('bank.collapsed')}</div>` : ''}
      ${terms.bank.collapseRiskOnPowerShift >= 0.3 ? `<div class="warn-line">⚠ ${t('bank.syndicateWarn')}</div>` : ''}

      <div class="cards-grid two-col">
        <div class="dossier-card" data-tip="tip.bankLoan">
          <h4>${t('bank.takeLoan')}</h4>
          <div class="kv-grid">
            <span>${t('bank.creditLimit')}: <b>${formatCRFull(terms.availLimit)}</b></span>
            <span>${t('bank.loanRate')}: <b>${(terms.loanRate * 100).toFixed(1)}%</b></span>
            <span>${t('bank.dueIn')}: <b>${tp('turn', terms.loanTerm)}</b></span>
          </div>
          <div class="inline-form">
            <input id="loan-amount-input" class="input-inline" type="number" min="500" max="${terms.availLimit}" value="${suggestedLoan}">
            <button class="btn btn-accent" data-action="take-loan" ${terms.collapsed || !terms.repOk || terms.availLimit < 500 ? 'disabled' : ''}>${t('bank.takeLoan')}</button>
          </div>
        </div>

        <div class="dossier-card">
          <h4>${t('bank.openDeposit')}</h4>
          <div class="kv-grid">
            <span data-tip="tip.bankRev">${t('bank.revocable')}: <b>${(terms.revRate * 100).toFixed(1)}% / turn</b></span>
            <span data-tip="tip.bankTerm">${t('bank.term')} (${tp('turn', terms.termTurns)}): <b>${(terms.termRate * 100).toFixed(1)}% / turn</b></span>
          </div>
          <div class="inline-form">
            <input id="dep-amount-input" class="input-inline" type="number" min="500" value="5000">
            <button class="btn" data-action="open-dep-rev" data-tip="tip.bankRev" ${terms.collapsed ? 'disabled' : ''}>${t('bank.revocable')}</button>
            <button class="btn btn-accent" data-action="open-dep-term" data-tip="tip.bankTerm" ${terms.collapsed ? 'disabled' : ''}>${t('bank.term')}</button>
          </div>
        </div>
      </div>

      ${sysLoans.length ? `
        <div class="section-label">${t('bank.activeLoans')}</div>
        <div class="cards-grid">
          ${sysLoans.map((l) => `
            <div class="dossier-card">
              <div><b>${formatCRFull(l.remaining)}</b> (${t('bank.totalReturn')})</div>
              <div class="muted">${t('bank.dueIn')}: ${tp('turn', l.turnsLeft)}</div>
              <div class="card-foot">
                <button class="btn btn-accent" data-action="repay-loan" data-id="${l.id}">${t('bank.repayLoan')}</button>
              </div>
            </div>`).join('')}
        </div>` : ''}

      ${sysDeps.length ? `
        <div class="section-label">${t('bank.activeDeposits')}</div>
        <div class="cards-grid">
          ${sysDeps.map((d) => `
            <div class="dossier-card">
              <div><b>${formatCRFull(d.currentValue)}</b> (${d.kind === 'term' ? t('bank.term') : t('bank.revocable')})</div>
              <div class="muted">${d.kind === 'term' ? `${t('bank.dueIn')}: ${tp('turn', d.turnsLeft)}` : `${(d.ratePerTurn * 100).toFixed(1)}% / turn`}</div>
              <div class="card-foot">
                <button class="btn btn-accent" data-action="withdraw-dep" data-id="${d.id}" ${d.kind === 'term' && d.turnsLeft > 0 ? 'disabled' : ''}>${t('bank.withdraw')}</button>
              </div>
            </div>`).join('')}
        </div>` : ''}
    </div>`;
}

export function renderWarehouseView(state) {
  const usedSlots = getUsedCargoSlots(state);
  const dailyFee = getTotalStorageFeePerTurn(state);
  const capBanner = `
    <div class="dossier-card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">
      <div>
        <div class="section-label" style="margin:0">${t('wh.title')}</div>
        <b>${t('wh.capacity').replace('{used}', usedSlots).replace('{max}', WAREHOUSE_MAX_LOTS)}</b>
      </div>
      <div class="badge ${usedSlots >= WAREHOUSE_MAX_LOTS ? 'badge-bad' : 'badge-warn'}">
        ${t('wh.storageFeeTurn')}: <b>${formatCRFull(dailyFee)}</b>
      </div>
    </div>`;

  if (!state.warehouse.length) {
    return `${capBanner}<div class="dossier-card muted">${t('wh.empty')}</div>`;
  }

  const countsByItem = {};
  for (const w of state.warehouse) {
    countsByItem[w.itemId] = (countsByItem[w.itemId] || 0) + 1;
  }

  const verdictMeta = {
    SELL_NOW: { cls: 'badge-good', key: 'wh.aiVerdictSell' },
    SELL_BRIBE: { cls: 'badge-warn', key: 'wh.aiVerdictBribe' },
    HOLD: { cls: 'badge-flat', key: 'wh.aiVerdictHold' },
    DUMP: { cls: 'badge-bad', key: 'wh.aiVerdictDump' }
  };

  return `
    ${capBanner}
    <div class="cards-grid">
      ${state.warehouse.map((w) => {
        const item = getItemById(w.itemId);
        const cat = getCategoryById(item?.categoryId);
        const ref = getRefUnitPrice(state, state.activeSystemId, w.itemId);
        const feePerTurn = getLotStorageFeePerTurn(w.qty, w.avgCost);
        const ai = analyzeWarehouseLot(state, w);
        const best = ai.chosen;
        const vm = verdictMeta[ai.verdict] || verdictMeta.HOLD;
        const canMerge = countsByItem[w.itemId] > 1;
        return `
          <div class="dossier-card ${cat?.illegal ? 'card-dark' : ''}">
            ${backingImgHtml(cat?.illegal ? 'dark' : 'default')}
            <div class="lot-head">
              <img class="item-thumb" src="${esc(getItemIconUrl(item?.categoryId, w.itemId, item?.imgUrl, cat?.illegal))}" alt="">
              <div>
                <div class="card-title">${esc(tf(item?.name))}</div>
                <div class="muted">${esc(tf(cat?.name))}</div>
              </div>
              <span class="badge badge-flat">${tp('unit', w.qty)}</span>
            </div>
            <div class="kv-grid">
              <span data-tip="tip.whAvgCost">${t('wh.avgCost')}: <b>${formatCR(w.avgCost)}</b></span>
              <span data-tip="tip.refPrice">${t('lot.refPrice')}: <b>${formatCR(ref)}</b></span>
              <span>${t('wh.storageFeeTurn')}: <b>${formatCR(feePerTurn)}</b></span>
              ${w.storagePaid ? `<span>${t('wh.storagePaid')}: <b>${formatCR(w.storagePaid)}</b></span>` : ''}
            </div>
            ${best ? `
              <div class="forecast-box" style="margin:6px 0;padding:8px">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px">
                  <span style="font-size:11px;font-weight:700;opacity:0.85">🤖 ${t('wh.aiDayTitle')}</span>
                  <span class="badge ${vm.cls}">${t(vm.key)}</span>
                </div>
                <div class="kv-grid" style="margin:0;font-size:12px">
                  <span>${t('wh.aiBestEx')}: <b>${esc(tf(best.system.name))}</b>${best.trend > 0 ? ' 🔥' : ''}</span>
                  <span>${t('auc.estStart')}: <b>${formatCR(best.estMinNetRevenue)}</b></span>
                  <span>${t('wh.aiExpectedNet')}: <b style="color:${best.estMinProfit >= 0 ? 'var(--good)' : 'var(--bad)'}">${best.estMinProfit >= 0 ? '+' : ''}${formatCR(best.estMinProfit)} (${best.profitPct >= 0 ? '+' : ''}${best.profitPct}%)</b></span>
                </div>
              </div>` : ''}
            ${item?.consumable ? `<div class="muted small-note">⚡ ${esc(tf(item.consumable.effectLabel))}</div>` : ''}
            <div class="card-foot wrap-btns">
              <button class="btn" data-action="wh-split" data-id="${w.id}" data-tip="tip.whSplit" ${w.qty < 2 || usedSlots >= WAREHOUSE_MAX_LOTS ? 'disabled' : ''}>${t('wh.split')}</button>
              ${canMerge ? `<button class="btn" data-action="wh-merge" data-item="${w.itemId}" data-tip="tip.whMerge">${t('wh.merge')}</button>` : ''}
              ${item?.consumable ? `<button class="btn btn-warn" data-action="wh-consume" data-id="${w.id}" data-tip="tip.whConsume">${t('wh.consume')}</button>` : ''}
              <button class="btn btn-accent" data-action="wh-open-list" data-id="${w.id}" data-tip="tip.whSell">${t('wh.toAuction')}</button>
            </div>
          </div>`;
      }).join('')}
    </div>`;
}

export function renderAssetsView(state) {
  const assets = getContent().assets;
  return `
    <div class="section-label">${t('asset.realEstate')}</div>
    <div class="cards-grid">
      ${assets.realEstate.map((re) => {
        const owned = state.ownedRealEstate.includes(re.id);
        return `
          <div class="dossier-card card-asset">
            ${backingImgHtml('asset')}
            <img class="asset-art-16-9" src="${esc(getAssetImgUrl('estate', re.id, re.imgUrl, '#38bdf8'))}" alt="">
            <div class="card-title">${esc(tf(re.name))} ${owned ? `<span class="badge badge-good">${t('asset.owned')}</span>` : ''}</div>
            <p class="muted">${esc(tf(re.desc))}</p>
            <div class="kv-grid">
              <span>${t('top.status')}: <b>+${re.statusBonus}</b></span>
              <span data-tip="tip.tax">${t('asset.taxPerCycle')}: <b>${formatCR(re.taxPerCycle)}</b></span>
            </div>
            <div class="card-foot">
              <b>${formatCRFull(re.price)}</b>
              ${owned
                ? `<button class="btn btn-danger" data-action="sell-estate" data-id="${re.id}">${t('asset.sell')}</button>`
                : `<button class="btn btn-accent" data-action="buy-estate" data-id="${re.id}">${t('asset.buy')}</button>`}
            </div>
          </div>`;
      }).join('')}
    </div>

    <div class="section-label">${t('asset.yachts')}</div>
    <div class="cards-grid">
      ${assets.yachts.map((y) => {
        const owned = state.ownedYachts.includes(y.id);
        return `
          <div class="dossier-card card-asset">
            ${backingImgHtml('asset')}
            <img class="asset-art-16-9" src="${esc(getAssetImgUrl('yacht', y.id, y.imgUrl, '#f59e0b'))}" alt="">
            <div class="card-title">${esc(tf(y.name))} ${owned ? `<span class="badge badge-good">${t('asset.owned')}</span>` : ''}</div>
            <p class="muted">${esc(tf(y.desc))}</p>
            <div class="kv-grid">
              <span>${t('top.status')}: <b>+${y.statusBonus}</b></span>
              <span>${t('stat.CHA')}: <b>+${y.chaBonus}</b></span>
              <span data-tip="tip.tax">${t('asset.upkeepPerCycle')}: <b>${formatCR(y.upkeepPerCycle)}</b></span>
            </div>
            <div class="card-foot">
              <b>${formatCRFull(y.price)}</b>
              ${owned
                ? `<button class="btn btn-danger" data-action="sell-yacht" data-id="${y.id}">${t('asset.sell')}</button>`
                : `<button class="btn btn-accent" data-action="buy-yacht" data-id="${y.id}">${t('asset.buy')}</button>`}
            </div>
          </div>`;
      }).join('')}
    </div>

    <div class="cards-grid two-col">
      <div>
        <div class="section-label">${t('asset.charity')}</div>
        ${assets.charity.map((ch) => `
          <div class="dossier-card">
            <div class="card-title">${esc(tf(ch.name))}</div>
            <p class="muted">${esc(tf(ch.desc))}</p>
            <div class="card-foot">
              <b>${formatCRFull(ch.cost)}</b>
              <button class="btn btn-accent" data-action="do-charity" data-id="${ch.id}">${t('asset.donate')}</button>
            </div>
          </div>`).join('')}
      </div>
      <div>
        <div class="section-label">${t('asset.bribes')} (${esc(tf(getSystemById(state.activeSystemId).name))})</div>
        ${assets.bribes.map((br) => `
          <div class="dossier-card card-dark" data-tip="tip.assetBribe">
            <div class="card-title">${esc(tf(br.name))}</div>
            <p class="muted">${esc(tf(br.desc))}</p>
            <div class="card-foot">
              <b>${formatCRFull(br.cost)}</b>
              <button class="btn btn-danger" data-action="do-bribe" data-id="${br.id}">${t('asset.bribe')}</button>
            </div>
          </div>`).join('')}
      </div>
    </div>`;
}