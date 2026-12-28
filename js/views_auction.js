// Space Trader // Dark Dossier — Auction Launch Modal & Active Auction Cards

import { getAuctionSystemOptions } from './auction.js';
import { getCategoryById, getItemById, getSystemById } from './content.js';
import { getItemIconUrl } from './fallbacks.js';
import { formatCR, formatCRFull, t, tf, tp } from './i18n.js';
import { getSystemState } from './state.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderLegBadge(leg) {
  const map = { legal: 'badge-good', duty: 'badge-warn', gray: 'badge-purple', banned: 'badge-bad' };
  return `<span class="badge ${map[leg] || 'badge-flat'}">${t(`leg.${leg}`)}</span>`;
}

function renderDemandBadge(trend) {
  if (trend > 0) return `<span class="badge badge-good">🔥 ${t('auc.deficitTag')}</span>`;
  if (trend < 0) return `<span class="badge badge-bad">${t('auc.surplusTag')}</span>`;
  return `<span class="badge badge-flat">${t('trend.flat')}</span>`;
}

export function renderAuctionLaunchModal(state, ui) {
  const stack = state.warehouse.find((w) => w.id === ui.listingStackId);
  if (!stack) return '';
  const item = getItemById(stack.itemId);
  const cat = getCategoryById(item?.categoryId);
  const options = getAuctionSystemOptions(state, stack);
  const selSysId = ui.listingSysId || options[0]?.systemId || state.activeSystemId;
  const selDur = Math.max(2, Math.min(5, Number(ui.listingDuration) || 3));
  const selOpt = options.find((o) => o.systemId === selSysId) || options[0];

  const durBtns = [2, 3, 4, 5].map((d) => `
    <button type="button" class="btn btn-sm ${selDur === d ? 'btn-accent' : ''}" data-action="auc-pick-dur" data-dur="${d}">
      ${tp('turn', d)}
    </button>`).join('');

  return `
    <div class="modal-overlay">
      <div class="dossier-card modal-box trade-modal">
        <div class="lot-head" style="justify-content:space-between">
          <div style="display:flex;gap:10px;align-items:center">
            <img class="item-thumb" src="${esc(getItemIconUrl(item?.categoryId, stack.itemId, item?.imgUrl, cat?.illegal))}" alt="">
            <div>
              <div class="sys-kicker">${t('auc.modalTitle')}</div>
              <h3 style="margin:2px 0">${esc(tf(item?.name))} × ${stack.qty}</h3>
              <div class="muted">
                ${t('wh.avgCost')}: <b>${formatCR(stack.avgCost)}</b> •
                ${t('lot.total')}: <b>${formatCRFull(stack.avgCost * stack.qty)}</b>
                ${stack.storagePaid ? ` • ${t('wh.storagePaid')}: <b>${formatCR(stack.storagePaid)}</b>` : ''}
              </div>
            </div>
          </div>
          <button type="button" class="btn btn-sm" data-action="close-modal">✕</button>
        </div>

        <div class="section-label">${t('auc.chooseExchange')}</div>
        <div class="sys-pick-grid">
          ${options.map((opt) => {
            const isSel = opt.systemId === selOpt.systemId;
            const profitSign = opt.estMinProfit >= 0 ? '+' : '';
            const statusLine = opt.blocked
              ? `<span class="badge badge-bad">🔒 ${t('ov.blocked')}</span>`
              : opt.hasLobby
                ? `<span class="badge badge-good">${t('auc.lobbyActive').replace('{turns}', tp('turn', opt.lobbyTurns))}</span>`
                : opt.needsBribe
                  ? `<span class="badge badge-bad">${t('auc.bannedNeedBribe')}</span>`
                  : `<span class="badge badge-good">✓ ${t('auc.allowed')}</span>`;

            return `
              <div class="sys-pick-card ${isSel ? 'active' : ''}" data-action="auc-pick-sys" data-sys="${opt.systemId}" style="text-align:left;cursor:pointer">
                <div class="sys-pick-top">
                  <b>${esc(tf(opt.system.name))}</b>
                  ${renderDemandBadge(opt.trend)}
                </div>
                <div class="sys-pick-mid" style="margin:4px 0">
                  <span class="mono">${formatCR(opt.ref)}/u</span>
                  <span style="color:${opt.estMinProfit >= 0 ? 'var(--good)' : 'var(--bad)'}">
                    ${profitSign}${formatCR(opt.estMinProfit)} (${opt.profitPct >= 0 ? '+' : ''}${opt.profitPct}%)
                  </span>
                </div>
                <div class="kv-grid" style="font-size:11px;margin:2px 0">
                  <span>${t('auc.minMarkup')}: <b>${opt.minMarkupPct >= 0 ? '+' : ''}${opt.minMarkupPct}%</b></span>
                  <span>${t('auc.estStart')}: <b>${formatCR(opt.estMinNetRevenue)}</b></span>
                </div>
                <div class="sys-pick-bot" style="margin-top:4px;gap:4px">
                  ${renderLegBadge(opt.legality)}
                  ${statusLine}
                </div>
                ${!opt.blocked && opt.needsBribe ? `
                  <div class="wrap-btns" style="margin-top:6px">
                    <button type="button" class="btn btn-sm btn-warn" data-action="auc-buy-lobby" data-sys="${opt.systemId}" ${state.credits < opt.lobbyCost ? 'disabled' : ''}>
                      ${t('auc.lobbyBtn').replace('{cost}', formatCR(opt.lobbyCost))}
                    </button>
                  </div>` : ''}
              </div>`;
          }).join('')}
        </div>

        <div class="kv-grid" style="align-items:center;justify-content:space-between;margin-top:10px">
          <div>
            <span class="section-label" style="margin-right:8px">${t('auc.duration')}:</span>
            <span class="wrap-btns" style="display:inline-flex">${durBtns}</span>
          </div>
          ${!selOpt.blocked && !selOpt.hasLobby ? `
            <button type="button" class="btn btn-sm btn-warn" data-action="auc-buy-lobby" data-sys="${selOpt.systemId}" ${state.credits < selOpt.lobbyCost ? 'disabled' : ''}>
              ${t('auc.lobbyBtn').replace('{cost}', formatCR(selOpt.lobbyCost))}
            </button>` : ''}
        </div>

        <div class="forecast-box" style="margin-top:8px">
          <div class="kv-grid">
            <span>${t('auc.minMarkup')}: <b>${selOpt.minMarkupPct >= 0 ? '+' : ''}${selOpt.minMarkupPct}%</b></span>
            <span>${t('auc.estStart')}: <b>${formatCRFull(selOpt.estMinNetRevenue)}</b></span>
            <span>${t('auc.estProfit')}: <b style="color:${selOpt.estMinProfit >= 0 ? 'var(--good)' : 'var(--bad)'}">${selOpt.estMinProfit >= 0 ? '+' : ''}${formatCRFull(selOpt.estMinProfit)}</b></span>
            ${selOpt.dutyCost > 0 ? `<span>${t('sys.duty')}: <b>-${formatCR(selOpt.dutyCost)}</b></span>` : ''}
          </div>
          ${selOpt.needsBribe && !selOpt.blocked ? `
            <div class="warn-line" style="margin-top:4px">
              ⚠ ${t('auc.customsBribeHint').replace('{risk}', selOpt.riskPerTurnPct)}
            </div>` : ''}
          <div class="muted small-note" style="margin-top:4px">${t('auc.lobbyHint')}</div>
        </div>

        <div class="card-foot wrap-btns" style="margin-top:10px">
          <button type="button" class="btn" data-action="close-modal">${t('ui.cancel')}</button>
          ${selOpt.blocked
            ? `<button type="button" class="btn btn-danger" disabled>🔒 ${t('ov.blocked')}</button>`
            : selOpt.needsBribe
              ? `<button type="button" class="btn btn-danger" data-action="auc-confirm-bribe" ${state.credits < selOpt.customsBribeCost ? 'disabled' : ''}>
                  ${t('auc.launchBribeBtn').replace('{cost}', formatCRFull(selOpt.customsBribeCost))}
                </button>`
              : `<button type="button" class="btn btn-accent" data-action="auc-confirm">${t('auc.launchBtn')}</button>`}
        </div>
      </div>
    </div>`;
}

export function renderActiveAuctionCard(state, auc, isHighlight = false) {
  const item = getItemById(auc.itemId);
  const cat = getCategoryById(auc.categoryId);
  const sys = getSystemById(auc.systemId);
  const ss = getSystemState(state, auc.systemId);
  const bids = auc.bids || [];
  const hasLobbyNow = auc.lobbyProtected || (ss.lobbyTurns || 0) > 0;
  const costBasis = auc.qty * (auc.avgCost || 0) + (auc.storagePaid || 0) + (auc.bribePaid || 0);

  return `
    <div class="dossier-card ${isHighlight ? 'card-highlight' : ''} ${auc.usedCustomsBribe ? 'card-dark' : ''}" data-lot-id="${auc.id}">
      <div class="lot-head">
        <img class="item-thumb" src="${esc(getItemIconUrl(auc.categoryId, auc.itemId, item?.imgUrl, cat?.illegal))}" alt="">
        <div>
          <div class="card-title">${esc(tf(item?.name))} × ${auc.qty}</div>
          <div class="muted">${esc(tf(sys?.name))} • ${t('auc.minMarkup')}: ${auc.minMarkupPct >= 0 ? '+' : ''}${auc.minMarkupPct}%</div>
        </div>
        <span class="badge badge-warn">${tp('turn', auc.turnsLeft)}</span>
      </div>

      <div class="wrap-btns" style="margin-bottom:6px">
        ${hasLobbyNow ? `<span class="badge badge-good">${t('auc.lobbyTag')}</span>` : ''}
        ${auc.usedCustomsBribe && !hasLobbyNow ? `<span class="badge badge-warn">${t('auc.bribeTag')}</span>` : ''}
        ${!hasLobbyNow && (auc.riskPerTurnPct || 0) > 0 ? `<span class="badge badge-bad">${t('auc.riskTag').replace('{risk}', auc.riskPerTurnPct)}</span>` : ''}
        ${auc.storagePaid ? `<span class="badge badge-flat">${t('wh.storagePaid')}: ${formatCR(auc.storagePaid)}</span>` : ''}
      </div>

      <div class="section-label" style="margin-top:4px">${t('auc.bidsTitle').replace('{count}', bids.length)}</div>
      ${bids.length ? `
        <div style="display:flex;flex-direction:column;gap:5px;margin-bottom:8px">
          ${bids.map((b, idx) => {
            const profit = b.netPayout - costBasis;
            return `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:4px 7px;border-radius:5px;background:rgba(255,255,255,${idx === 0 ? '0.07' : '0.03'})">
                <div style="font-size:12px">
                  <b>${esc(b.buyerName)}</b>
                  <div class="muted" style="font-size:11px">
                    ${formatCR(b.unitPrice)}/u (${b.markupVsRefPct >= 0 ? '+' : ''}${b.markupVsRefPct}%) •
                    <span style="color:${profit >= 0 ? 'var(--good)' : 'var(--bad)'}">${profit >= 0 ? '+' : ''}${formatCR(profit)}</span>
                  </div>
                </div>
                <div style="display:flex;align-items:center;gap:6px">
                  <b>${formatCRFull(b.netPayout)}</b>
                  <button class="btn btn-sm btn-accent" data-action="auc-accept-bid" data-id="${auc.id}" data-bid="${b.id}">${t('auc.acceptBid')}</button>
                </div>
              </div>`;
          }).join('')}
        </div>` : `<div class="muted small-note" style="margin-bottom:8px">${t('auc.noBidsYet')}</div>`}

      <div class="card-foot">
        <button class="btn btn-danger" data-action="cancel-listing" data-id="${auc.id}">${t('auc.cancelBtn')}</button>
      </div>
    </div>`;
}