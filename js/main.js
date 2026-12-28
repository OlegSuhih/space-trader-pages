// Space Trader // Dark Dossier — Application Boot, Shell, Tooltips, Events & Modals

import { audio } from './audio.js';
import { acceptAuctionBid, analyzeWarehouseLot, buySystemLobby, cancelAuction, startAuction } from './auction.js';
import { getContent, getGuildById, getSystemById, loadContent } from './content.js';
import { dismissDarkDeal, generateDarkDealsForTurn, probeDarkTradeDeal, signDarkDealWithRoof } from './darktrade.js';
import { DossierEditor } from './editor.js';
import { formatCR, formatCRFull, getLang, onLangChange, setLang, SUPPORTED_LANGS, t, tf, tp } from './i18n.js';
import {
  buyForgedHackPass, buyMarketLot, buyOfficialBailout, consumeWarehouseItem,
  ensureInitialMarkets, getUsedCargoSlots, mergeWarehouseStacks, splitWarehouseStack, WAREHOUSE_MAX_LOTS
} from './market.js';
import {
  breakDeal, breakRomance, buyRealEstate, buyYacht, courtRomance, doBribe, doCharity,
  executeDeal, generateDealsForTurn, joinGuild, leaveGuild, openBankDeposit,
  repayBankLoan, resolveGuildExpulsion, sellRealEstate, sellYacht, startRomanceFromDeal,
  takeBankLoan, withdrawDeposit
} from './social.js';
import { clearSavedState, createNewState, getAvgRep, getCycleTaxEstimate, getEffectiveStats, isSystemBlocked, loadState, saveState } from './state.js';
import { tickTurn } from './turn.js';
import { renderAuctionLaunchModal } from './views_auction.js';
import { renderDarkTradeView } from './views_darktrade.js';
import { renderDossierView, renderGuildsView, renderOverviewView, renderRankingView, renderRightColumn } from './views_meta.js';
import { esc, renderAssetsView, renderSystemView, renderWarehouseView } from './views_world.js';

let state = null;
let booted = false;
let tooltipEl = null;

const ui = {
  rankFilter: 'all',
  rankSearch: '',
  rankSystem: 'directorate',
  listingStackId: null,
  listingSysId: null,
  listingDuration: 3,
  splitStackId: null,
  highlightLotId: null
};

const editor = new DossierEditor(() => render());

function injectUiPatches() {
  if (document.getElementById('st-ui-patches')) return;
  const st = document.createElement('style');
  st.id = 'st-ui-patches';
  st.textContent = `
    body.st-lock-scroll { overflow: hidden !important; }
    .st-editor-overlay { position: fixed; inset: 0; z-index: 9999; overflow: hidden; display: flex; align-items: center; justify-content: center; padding: 16px; }
    .ed-shell { display: flex; flex-direction: column; max-height: 92vh; width: min(1180px, 96vw); overflow: hidden; }
    .ed-header, .ed-nav { flex: 0 0 auto; }
    .ed-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding-right: 6px; }
    .topbar { display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; justify-content: space-between; }
    .top-group { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .top-stat {
      display: inline-flex; align-items: baseline; gap: 7px; padding: 4px 9px; border-radius: 6px;
      background: rgba(255, 255, 255, 0.045); border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .top-stat span { font-size: 11px; opacity: 0.72; letter-spacing: 0.04em; text-transform: uppercase; }
    .top-stat b { font-size: 13px; font-weight: 700; white-space: nowrap; }
    :where(.cards-grid) { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 12px; }
    :where(.cards-grid.two-col) { grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); }
    :where(.wrap-btns, .subtabs-row, .nav-systems, .nav-meta, .lang-switch) { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    :where(.lot-head) { display: flex; gap: 10px; align-items: center; margin-bottom: 8px; }
    :where(.item-thumb, .portrait-thumb) { width: 52px; height: 52px; object-fit: cover; border-radius: 6px; flex-shrink: 0; }
    :where(.portrait-large) { width: 100%; max-height: 240px; object-fit: cover; border-radius: 8px; margin-bottom: 8px; }
    :where(.asset-art-16-9) { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 6px; margin-bottom: 8px; }
    :where(.kv-grid) { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 12px; margin: 6px 0; }
    :where(.card-foot) { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 10px; }
    :where(.sys-banner) { position: relative; overflow: hidden; }
    :where(.sys-banner-bg) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.28; pointer-events: none; }
    :where(.sys-banner-body) { position: relative; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    :where(.matrix-grid) { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 6px; }
    :where(.matrix-cell) { display: flex; justify-content: space-between; align-items: center; padding: 5px 8px; border-radius: 5px; background: rgba(255,255,255,0.03); }
    :where(.badge) { display: inline-block; padding: 2px 7px; border-radius: 4px; font-size: 11px; font-weight: 700; }
    :where(.stamp-red) { display: inline-block; padding: 4px 10px; border: 2px solid #f43f5e; color: #fb7185; font-weight: 800; letter-spacing: 0.08em; margin-bottom: 8px; }
    :where(.rank-table-wrap) { overflow-x: auto; max-height: 540px; overflow-y: auto; }
    :where(.rank-table) { width: 100%; border-collapse: collapse; font-size: 13px; }
    :where(.rank-table th, .rank-table td) { padding: 6px 8px; border-bottom: 1px solid rgba(255,255,255,0.08); text-align: left; }
    :where(.log-list) { max-height: 360px; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; font-size: 12px; }
  `;
  document.head.appendChild(st);
}

function getRoot() {
  let root = document.getElementById('app') || document.getElementById('st-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'st-root';
    document.body.appendChild(root);
  }
  return root;
}

function applySystemTheme() {
  const sys = getSystemById(state.activeSystemId);
  const el = document.documentElement;
  el.style.setProperty('--sys-accent', sys.accent);
  el.style.setProperty('--sys-glow', sys.glow);
  el.style.setProperty('--sys-tint', sys.tint);
  document.body.dataset.tipsEnabled = state.showTooltips ? '1' : '0';
}

function syncScrollLock() {
  const hasModal = editor.isOpen || Boolean(state?.pendingExpulsion || ui.splitStackId || ui.listingStackId);
  document.body.classList.toggle('st-lock-scroll', hasModal);
}

function ensureTooltipEl() {
  if (!tooltipEl) {
    tooltipEl = document.createElement('div');
    tooltipEl.id = 'st-tooltip';
    tooltipEl.className = 'st-tooltip';
    tooltipEl.hidden = true;
    document.body.appendChild(tooltipEl);
  }
  return tooltipEl;
}

function hideTooltip() {
  if (tooltipEl) tooltipEl.hidden = true;
}

function positionTooltip(x, y) {
  const tip = ensureTooltipEl();
  const pad = 12;
  const rect = tip.getBoundingClientRect();
  let left = x + 14;
  let top = y + 14;
  if (left + rect.width > window.innerWidth - pad) left = Math.max(pad, x - rect.width - 14);
  if (top + rect.height > window.innerHeight - pad) top = Math.max(pad, y - rect.height - 14);
  tip.style.left = `${left}px`;
  tip.style.top = `${top}px`;
}

function showTooltipForTarget(target, clientX, clientY) {
  if (!booted || !state?.showTooltips) { hideTooltip(); return; }
  const el = target?.closest?.('[data-tip], [data-tip-raw]');
  if (!el) { hideTooltip(); return; }
  const raw = el.dataset.tipRaw || (el.dataset.tip ? t(el.dataset.tip) : '');
  if (!raw) { hideTooltip(); return; }
  const tip = ensureTooltipEl();
  tip.innerHTML = esc(raw).replace(/\n/g, '<br>');
  tip.hidden = false;
  positionTooltip(clientX, clientY);
}

function renderBootOverlay() {
  return `
    <div class="boot-overlay">
      <div class="dossier-card boot-card">
        <div class="sys-kicker">SPACE TRADER // PROTOCOL 18+</div>
        <h1>${t('boot.title')}</h1>
        <p class="muted">${t('boot.subtitle')}</p>
        <div class="wrap-btns" style="margin-top:16px">
          <button class="btn btn-accent" data-action="boot-connect">${t('boot.connect')}</button>
          <button class="btn" data-action="boot-silent">${t('boot.connectSilent')}</button>
        </div>
      </div>
    </div>`;
}

function renderTopbar() {
  const eff = getEffectiveStats(state);
  const guild = state.guildId ? getGuildById(state.guildId) : null;
  const interval = getContent().balance.taxIntervalTurns || 6;
  const nextTaxTurns = state.turn % interval === 0 ? interval : interval - (state.turn % interval);
  const taxEst = getCycleTaxEstimate(state);

  return `
    <header class="topbar">
      <div class="top-group">
        <div class="top-stat" data-tip="tip.balance"><span>${t('top.balance')}:</span><b>${formatCRFull(state.credits)}</b></div>
        <div class="top-stat" data-tip="tip.turn"><span>${t('top.turn')}:</span><b>${state.turn}</b></div>
        <div class="top-stat" data-tip="tip.tax"><span>${t('top.taxIn')}:</span><b>${tp('turn', nextTaxTurns)} (${formatCR(taxEst)})</b></div>
        <div class="top-stat" data-tip="tip.status"><span>${t('top.status')}:</span><b>${state.status}</b></div>
        <div class="top-stat" data-tip="tip.rep"><span>${t('top.rep')}:</span><b>${getAvgRep(state)}</b></div>
        <div class="top-stat" data-tip="tip.guild"><span>${t('top.guild')}:</span><b>${guild ? esc(tf(guild.name)) : t('top.noGuild')}</b></div>
      </div>
      <div class="top-group">
        <div class="top-stat" data-tip="tip.int"><span>${t('stat.INT')}:</span><b>${eff.INT}</b></div>
        <div class="top-stat" data-tip="tip.cha"><span>${t('stat.CHA')}:</span><b>${eff.CHA}</b></div>
        <div class="top-stat" data-tip="tip.cyn"><span>${t('stat.CYN')}:</span><b>${eff.CYN}</b></div>
        <div class="top-stat" data-tip="tip.hum"><span>${t('stat.HUM')}:</span><b>${eff.HUM}</b></div>
        <div class="top-stat" data-tip="tip.romance"><span>${t('top.romance')}:</span><b>${state.romances.length} (${t('top.loverRep')}: ${state.loverRep})</b></div>
        <div class="top-stat" data-tip="tip.addiction"><span>${t('top.addiction')}:</span><b>${state.addiction}%</b></div>
      </div>
      <div class="top-group">
        <div class="lang-switch">
          ${SUPPORTED_LANGS.map((l) => `<button class="btn ${getLang() === l ? 'btn-accent' : ''}" data-action="set-lang" data-lang="${l}">${l.toUpperCase()}</button>`).join('')}
        </div>
        <button class="btn ${state.showTooltips ? 'btn-accent' : ''}" data-action="toggle-tooltips">💡 ${state.showTooltips ? t('ui.tipsOn') : t('ui.tipsOff')}</button>
        <button class="btn" data-action="toggle-audio">${audio.isMuted() ? t('ui.audioOff') : t('ui.audioOn')}</button>
        <button class="btn" data-action="open-editor">${t('ui.editorBtn')}</button>
        <button class="btn btn-danger" data-action="new-run">${t('ui.newGame')}</button>
        <button class="btn btn-accent btn-turn" data-action="next-turn">${t('top.nextTurn')}</button>
      </div>
    </header>`;
}

function renderNavbar() {
  const systems = getContent().systems;
  const totalLots = state.playerListings.length;
  const darkCount = (state.darkDeals || []).length;
  const usedSlots = getUsedCargoSlots(state);
  return `
    <nav class="navbar">
      <div class="nav-systems">
        ${systems.map((s) => {
          const active = state.activeTab === 'system' && state.activeSystemId === s.id;
          const blocked = isSystemBlocked(state, s.id);
          const sysLots = state.playerListings.filter((l) => l.systemId === s.id).length;
          return `
            <button class="btn ${active ? 'btn-accent' : ''}" style="--tab-accent:${s.accent}" data-action="select-system" data-id="${s.id}">
              ${esc(tf(s.name))}${sysLots ? ` [${sysLots}]` : ''} ${blocked ? '🔒' : ''}
            </button>`;
        }).join('')}
      </div>
      <div class="nav-meta">
        <button class="btn ${state.activeTab === 'overview' ? 'btn-accent' : ''}" data-action="set-tab" data-tab="overview">${t('nav.overview')}${totalLots ? ` (${totalLots})` : ''}</button>
        <button class="btn ${state.activeTab === 'warehouse' ? 'btn-accent' : ''}" data-action="set-tab" data-tab="warehouse">${t('nav.warehouse')} (${usedSlots}/${WAREHOUSE_MAX_LOTS})</button>
        <button class="btn ${state.activeTab === 'dossier' ? 'btn-accent' : ''}" data-action="set-tab" data-tab="dossier">${t('nav.dossier')} (${state.deals.length})</button>
        <button class="btn ${state.activeTab === 'darktrade' ? 'btn-accent' : 'btn-warn'}" data-action="set-tab" data-tab="darktrade">🕵 ${t('nav.darktrade')} (${darkCount})</button>
        <button class="btn ${state.activeTab === 'guilds' ? 'btn-accent' : ''}" data-action="set-tab" data-tab="guilds">${t('nav.guilds')}</button>
        <button class="btn ${state.activeTab === 'ranking' ? 'btn-accent' : ''}" data-action="set-tab" data-tab="ranking">${t('nav.ranking')}</button>
        <button class="btn ${state.activeTab === 'assets' ? 'btn-accent' : ''}" data-action="set-tab" data-tab="assets">${t('nav.assets')}</button>
      </div>
    </nav>`;
}

function renderModals() {
  if (state.pendingExpulsion) {
    const exp = state.pendingExpulsion;
    const oldG = getGuildById(exp.oldGuildId);
    return `
      <div class="modal-overlay">
        <div class="dossier-card modal-box card-dark">
          <div class="stamp-red">${t('guild.expelledTitle')}</div>
          <p><b>${esc(tf(oldG?.name))}</b></p>
          <p class="muted">${esc(tf(exp.reason))}</p>
          <div class="wrap-btns" style="margin-top:14px">
            <button class="btn" data-action="expel-stay">${t('guild.stayFreelance')}</button>
            ${exp.downgradeOptions.map((gid) => {
              const dg = getGuildById(gid);
              return `<button class="btn btn-accent" data-action="expel-downgrade" data-id="${gid}">${t('guild.downgradeTo')}: ${esc(tf(dg?.name))}</button>`;
            }).join('')}
          </div>
        </div>
      </div>`;
  }

  if (ui.splitStackId) {
    const st = state.warehouse.find((w) => w.id === ui.splitStackId);
    if (st) {
      return `
        <div class="modal-overlay">
          <div class="dossier-card modal-box">
            <h3>${t('wh.split')}</h3>
            <p class="muted">${t('wh.splitPrompt')} (1 .. ${st.qty - 1})</p>
            <input id="modal-split-qty" class="input-game" type="number" min="1" max="${st.qty - 1}" value="${Math.max(1, Math.floor(st.qty / 2))}">
            <div class="wrap-btns" style="margin-top:12px">
              <button class="btn btn-accent" data-action="confirm-split">${t('ui.confirm')}</button>
              <button class="btn" data-action="close-modal">${t('ui.cancel')}</button>
            </div>
          </div>
        </div>`;
    }
  }

  if (ui.listingStackId) {
    return renderAuctionLaunchModal(state, ui);
  }
  return '';
}

function render() {
  applySystemTheme();
  syncScrollLock();
  hideTooltip();
  const root = getRoot();
  if (!booted) { root.innerHTML = renderBootOverlay(); return; }

  let stageHtml = '';
  if (state.activeTab === 'system') stageHtml = renderSystemView(state, ui);
  else if (state.activeTab === 'overview') stageHtml = renderOverviewView(state);
  else if (state.activeTab === 'warehouse') stageHtml = renderWarehouseView(state);
  else if (state.activeTab === 'dossier') stageHtml = renderDossierView(state);
  else if (state.activeTab === 'darktrade') stageHtml = renderDarkTradeView(state);
  else if (state.activeTab === 'guilds') stageHtml = renderGuildsView(state);
  else if (state.activeTab === 'ranking') stageHtml = renderRankingView(state, ui);
  else if (state.activeTab === 'assets') stageHtml = renderAssetsView(state);

  root.innerHTML = `
    ${renderTopbar()}
    ${renderNavbar()}
    <main class="workspace">
      <section class="table-stage">${stageHtml}</section>
      <aside class="right-col">${renderRightColumn(state)}</aside>
    </main>
    ${renderModals()}`;

  if (ui.highlightLotId) {
    const hlId = ui.highlightLotId;
    requestAnimationFrame(() => {
      const card = document.querySelector(`[data-lot-id="${hlId}"]`);
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
}

function openAuctionModal(stackId) {
  const st = state.warehouse.find((w) => w.id === stackId);
  if (!st) return;
  const ai = analyzeWarehouseLot(state, st);
  ui.listingStackId = stackId;
  ui.listingSysId = ai.chosen ? ai.chosen.systemId : state.activeSystemId;
  ui.listingDuration = 3;
}

function handleAction(el) {
  const act = el.dataset.action;
  if (!act) return;
  if (act !== 'jump-to-lot') ui.highlightLotId = null;

  if (act === 'boot-connect') { booted = true; audio.unlock(false); audio.playTurn(); render(); return; }
  if (act === 'boot-silent') { booted = true; audio.unlock(true); render(); return; }
  if (act === 'set-lang') { audio.playClick(); setLang(el.dataset.lang); return; }
  if (act === 'toggle-audio') { audio.toggleMute(); render(); return; }
  if (act === 'toggle-tooltips') { audio.playClick(); state.showTooltips = !state.showTooltips; saveState(state); render(); return; }
  if (act === 'open-editor') { audio.playClick(); editor.open(); return; }

  if (act === 'new-run') {
    if (confirm(t('ui.newGameConfirm'))) {
      clearSavedState();
      state = createNewState();
      ensureInitialMarkets(state);
      generateDealsForTurn(state, 3);
      generateDarkDealsForTurn(state, 3);
      saveState(state);
      audio.playTurn();
      render();
    }
    return;
  }

  if (act === 'next-turn') {
    const res = tickTurn(state);
    if (res.powerShifted) audio.playPowerShift(); else audio.playTurn();
    render();
    return;
  }

  if (act === 'select-system') { audio.playTab(); state.activeTab = 'system'; state.activeSystemId = el.dataset.id; render(); return; }
  if (act === 'set-tab') { audio.playTab(); state.activeTab = el.dataset.tab; render(); return; }
  if (act === 'set-subtab') { audio.playTab(); state.activeSubTab = el.dataset.sub; render(); return; }

  if (act === 'jump-to-lot') {
    const pl = state.playerListings.find((x) => x.id === el.dataset.id);
    if (pl) {
      audio.playTab();
      state.activeTab = 'system'; state.activeSystemId = pl.systemId;
      state.activeSubTab = 'exchange';
      ui.highlightLotId = pl.id;
      saveState(state); render();
    }
    return;
  }

  if (act === 'jump-to-bank') {
    audio.playTab(); state.activeTab = 'system'; state.activeSystemId = el.dataset.sys; state.activeSubTab = 'bank';
    saveState(state); render(); return;
  }

  if (act === 'jump-to-dossier') {
    audio.playTab(); state.activeTab = 'dossier'; state.selectedDossierId = el.dataset.id;
    saveState(state); render(); return;
  }

  if (act === 'find-bot-in-ranking') {
    audio.playTab(); state.activeTab = 'ranking'; ui.rankFilter = 'all'; ui.rankSearch = el.dataset.name || '';
    render(); return;
  }

  if (act === 'auc-pick-sys') { audio.playClick(); ui.listingSysId = el.dataset.sys; render(); return; }
  if (act === 'auc-pick-dur') { audio.playClick(); ui.listingDuration = Number(el.dataset.dur) || 3; render(); return; }

  if (act === 'auc-buy-lobby') {
    const sysId = el.dataset.sys || ui.listingSysId || state.activeSystemId;
    const r = buySystemLobby(state, sysId);
    if (r.ok) { ui.listingSysId = sysId; audio.playDark(); }
    else { audio.playError(); if (r.msg) alert(r.msg); }
  } else if (act === 'auc-confirm' || act === 'auc-confirm-bribe') {
    const useBribe = act === 'auc-confirm-bribe';
    const r = startAuction(state, ui.listingStackId, ui.listingSysId || state.activeSystemId, ui.listingDuration || 3, useBribe);
    if (r.ok) {
      if (useBribe) audio.playDark(); else audio.playTrade();
      ui.listingStackId = null; ui.listingSysId = null;
    } else {
      audio.playError();
      if (r.msg) alert(r.msg);
    }
  } else if (act === 'auc-accept-bid') {
    if (acceptAuctionBid(state, el.dataset.id, el.dataset.bid).ok) audio.playTrade();
    else audio.playError();
  } else if (act === 'buy-lot') {
    const r = buyMarketLot(state, el.dataset.id);
    if (r.busted) audio.playAlarm();
    else if (r.ok) audio.playTrade();
    else { audio.playError(); if (r.msg) alert(r.msg); }
  } else if (act === 'cancel-listing') { audio.playClick(); cancelAuction(state, el.dataset.id); }
  else if (act === 'bailout-sys') { if (buyOfficialBailout(state, el.dataset.id).ok) audio.playBank(); else audio.playError(); }
  else if (act === 'hackpass-sys') {
    const r = buyForgedHackPass(state, el.dataset.id);
    if (r.busted) audio.playAlarm(); else if (r.ok) audio.playDark(); else audio.playError();
  } else if (act === 'take-loan') {
    const val = document.getElementById('loan-amount-input')?.value;
    if (takeBankLoan(state, state.activeSystemId, val).ok) audio.playBank(); else audio.playError();
  } else if (act === 'repay-loan') { if (repayBankLoan(state, el.dataset.id).ok) audio.playBank(); else audio.playError(); }
  else if (act === 'open-dep-rev') {
    const val = document.getElementById('dep-amount-input')?.value;
    if (openBankDeposit(state, state.activeSystemId, 'revocable', val).ok) audio.playBank(); else audio.playError();
  } else if (act === 'open-dep-term') {
    const val = document.getElementById('dep-amount-input')?.value;
    if (openBankDeposit(state, state.activeSystemId, 'term', val).ok) audio.playBank(); else audio.playError();
  } else if (act === 'withdraw-dep') { if (withdrawDeposit(state, el.dataset.id).ok) audio.playBank(); else audio.playError(); }
  else if (act === 'wh-split') { audio.playClick(); ui.splitStackId = el.dataset.id; }
  else if (act === 'confirm-split') {
    const qty = document.getElementById('modal-split-qty')?.value;
    if (splitWarehouseStack(state, ui.splitStackId, qty)) audio.playClick(); else audio.playError();
    ui.splitStackId = null;
  } else if (act === 'wh-merge') { if (mergeWarehouseStacks(state, el.dataset.item)) audio.playClick(); }
  else if (act === 'wh-consume') {
    const r = consumeWarehouseItem(state, el.dataset.id);
    if (r.backfire) audio.playAlarm(); else if (r.ok) audio.playConsume();
  } else if (act === 'wh-open-list') { audio.playClick(); openAuctionModal(el.dataset.id); }
  else if (act === 'close-modal') { ui.splitStackId = null; ui.listingStackId = null; ui.listingSysId = null; }
  else if (act === 'select-dossier') { audio.playClick(); state.selectedDossierId = el.dataset.id; }
  else if (act === 'exec-deal') { if (executeDeal(state, el.dataset.id).ok) audio.playTrade(); else audio.playError(); }
  else if (act === 'break-deal') { audio.playStamp(); breakDeal(state, el.dataset.id); state.selectedDossierId = null; }
  else if (act === 'dark-probe') { if (probeDarkTradeDeal(state, el.dataset.id).ok) audio.playDark(); else audio.playError(); }
  else if (act === 'dark-sign-roof') { if (signDarkDealWithRoof(state, el.dataset.id).ok) audio.playTrade(); else audio.playError(); }
  else if (act === 'dark-dismiss') { audio.playClick(); dismissDarkDeal(state, el.dataset.id); }
  else if (act === 'start-romance') { if (startRomanceFromDeal(state, el.dataset.id).ok) audio.playRomance(); else audio.playError(); }
  else if (act === 'court-romance') { if (courtRomance(state, el.dataset.id).ok) audio.playRomance(); else audio.playError(); }
  else if (act === 'break-romance') { audio.playStamp(); breakRomance(state, el.dataset.id); state.selectedDossierId = null; }
  else if (act === 'join-guild') { if (joinGuild(state, el.dataset.id)) audio.playBank(); else audio.playError(); }
  else if (act === 'leave-guild') { audio.playStamp(); leaveGuild(state); }
  else if (act === 'expel-stay') { audio.playClick(); resolveGuildExpulsion(state, null); }
  else if (act === 'expel-downgrade') { audio.playClick(); resolveGuildExpulsion(state, el.dataset.id); }
  else if (act === 'buy-estate') { if (buyRealEstate(state, el.dataset.id)) audio.playBank(); else audio.playError(); }
  else if (act === 'sell-estate') { if (sellRealEstate(state, el.dataset.id)) audio.playTrade(); }
  else if (act === 'buy-yacht') { if (buyYacht(state, el.dataset.id)) audio.playBank(); else audio.playError(); }
  else if (act === 'sell-yacht') { if (sellYacht(state, el.dataset.id)) audio.playTrade(); }
  else if (act === 'do-charity') { if (doCharity(state, el.dataset.id)) audio.playRomance(); else audio.playError(); }
  else if (act === 'do-bribe') { if (doBribe(state, el.dataset.id)) audio.playDark(); else audio.playError(); }
  else if (act === 'rank-filter') { audio.playClick(); ui.rankFilter = el.dataset.filter; }

  saveState(state);
  render();
}

async function init() {
  injectUiPatches();
  await loadContent();
  state = loadState();
  if (!state) state = createNewState();
  ensureInitialMarkets(state);
  if (!state.deals.length) generateDealsForTurn(state, 3);
  if (!state.darkDeals?.length) generateDarkDealsForTurn(state, 3);
  saveState(state);

  const root = getRoot();
  root.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (target) handleAction(target);
  });

  root.addEventListener('change', (e) => {
    if (e.target.id === 'rank-sys-select') { ui.rankSystem = e.target.value; render(); }
  });

  root.addEventListener('input', (e) => {
    if (e.target.id === 'rank-search-input') {
      ui.rankSearch = e.target.value;
      render();
      const inp = document.getElementById('rank-search-input');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    }
  });

  document.addEventListener('mouseover', (e) => showTooltipForTarget(e.target, e.clientX, e.clientY));
  document.addEventListener('mousemove', (e) => { if (tooltipEl && !tooltipEl.hidden) positionTooltip(e.clientX, e.clientY); });
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget || !e.relatedTarget.closest?.('[data-tip], [data-tip-raw]')) hideTooltip(); });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'F9') { e.preventDefault(); editor.toggle(); }
    else if (e.key === 'Escape') {
      hideTooltip();
      if (editor.isOpen) editor.close();
      else if (ui.splitStackId || ui.listingStackId) {
        ui.splitStackId = null; ui.listingStackId = null; ui.listingSysId = null;
        render();
      }
    }
  });

  onLangChange(() => render());
  render();
}

init();