// Space Trader // Dark Dossier — Built-in F9 Content Editor & .webp Canvas Cropper

import { getContent, resetContentToDefault, saveContent, setContent, uploadAsset } from './content.js';
import { t, tf } from './i18n.js';
import { esc } from './views_world.js';

export class DossierEditor {
  constructor(onCloseAndRefresh) {
    this.onCloseAndRefresh = onCloseAndRefresh;
    this.isOpen = false;
    this.tab = 'systems';
    this.cropMode = '1:1';
    this.cropFolder = 'portraits';
    this.cropFileId = 'custom_01';
    this.cropImg = null;
    this.zoom = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.dragging = false;
    this.dragStart = { x: 0, y: 0 };
    this.statusMsg = '';
    this.targetPathHint = '';

    window.addEventListener('mousemove', (e) => {
      if (!this.dragging || !this.isOpen || this.tab !== 'cropper') return;
      this.offsetX = e.clientX - this.dragStart.x;
      this.offsetY = e.clientY - this.dragStart.y;
      this.drawCanvas();
    });
    window.addEventListener('mouseup', () => {
      this.dragging = false;
    });
  }

  open() {
    this.isOpen = true;
    this.statusMsg = '';
    document.body.classList.add('st-lock-scroll');
    this.render();
  }

  close() {
    this.isOpen = false;
    this.dragging = false;
    document.body.classList.remove('st-lock-scroll');
    const host = document.getElementById('editor-host');
    if (host) host.innerHTML = '';
    if (this.onCloseAndRefresh) this.onCloseAndRefresh();
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  setCropPreset(folder, fileId, aspect = '1:1') {
    this.cropFolder = folder;
    this.cropFileId = fileId;
    this.cropMode = aspect;
    this.tab = 'cropper';
    this.render();
  }

  render() {
    if (!this.isOpen) return;
    let host = document.getElementById('editor-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'editor-host';
      document.body.appendChild(host);
    }

    const tabs = [
      ['systems', 'Systems & Banks'],
      ['items', 'Categories & Items'],
      ['races', 'Races & Portraits'],
      ['guilds', 'Guilds & Assets'],
      ['backings', 'Card Backings'],
      ['balance', 'Balance'],
      ['cropper', 'Art Cropper (.webp)']
    ];

    host.innerHTML = `
      <div class="modal-overlay st-editor-overlay">
        <div class="ed-shell">
          <div class="ed-header">
            <div>
              <strong>${t('ed.title')}</strong>
              ${this.statusMsg ? `<span class="badge badge-good" style="margin-left:10px">${esc(this.statusMsg)}</span>` : ''}
            </div>
            <div class="wrap-btns">
              <button class="btn btn-accent" data-ed="save">${t('ed.saveContent')}</button>
              <button class="btn btn-danger" data-ed="reset">Reset Defaults</button>
              <button class="btn" data-ed="close">${t('ed.close')}</button>
            </div>
          </div>
          <div class="ed-nav">
            ${tabs.map(([id, label]) => `
              <button class="btn ${this.tab === id ? 'btn-accent' : ''}" data-ed="tab" data-tab="${id}">${label}</button>
            `).join('')}
          </div>
          <div class="ed-body">
            ${this.renderTabBody()}
          </div>
        </div>
      </div>`;

    this.bindEvents(host);
    if (this.tab === 'cropper') {
      this.drawCanvas();
    }
  }

  renderTabBody() {
    const c = getContent();

    if (this.tab === 'systems') {
      return c.systems.map((s, idx) => `
        <div class="ed-panel">
          <h4>${esc(s.id)} — ${esc(tf(s.name))}</h4>
          <div class="ed-split">
            <label>Name (EN)<input data-bind="systems.${idx}.name.en" value="${esc(s.name.en)}"></label>
            <label>Name (RU)<input data-bind="systems.${idx}.name.ru" value="${esc(s.name.ru)}"></label>
            <label>Name (UK)<input data-bind="systems.${idx}.name.uk" value="${esc(s.name.uk)}"></label>
            <label>Accent Hex<input data-bind="systems.${idx}.accent" value="${esc(s.accent)}"></label>
            <label>Duty Rate (0..1)<input type="number" step="0.01" data-bind="systems.${idx}.dutyRate" value="${s.dutyRate}"></label>
            <label>Inspection (0..1)<input type="number" step="0.01" data-bind="systems.${idx}.inspectionStrictness" value="${s.inspectionStrictness}"></label>
            <label>Bank Loan Rate/Turn<input type="number" step="0.001" data-bind="systems.${idx}.bank.loanRatePerTurn" value="${s.bank.loanRatePerTurn}"></label>
            <label>BG URL (16:9)<input data-bind="systems.${idx}.bgUrl" value="${esc(s.bgUrl || '')}"></label>
          </div>
          <button class="btn" data-ed="go-crop" data-folder="systems" data-file="${s.id}" data-aspect="16:9">Upload & Crop 16:9 BG</button>
        </div>`).join('');
    }

    if (this.tab === 'items') {
      return `
        <div class="ed-panel">
          <h4>Items (${c.items.length})</h4>
          ${c.items.map((it, idx) => `
            <div class="ed-split" style="border-bottom:1px solid rgba(255,255,255,0.08);padding:6px 0">
              <label>ID: <b>${esc(it.id)}</b> (${esc(it.categoryId)})</label>
              <label>EN<input data-bind="items.${idx}.name.en" value="${esc(it.name.en)}"></label>
              <label>RU<input data-bind="items.${idx}.name.ru" value="${esc(it.name.ru)}"></label>
              <label>Base CR<input type="number" data-bind="items.${idx}.basePrice" value="${it.basePrice}"></label>
              <label>Img URL<input data-bind="items.${idx}.imgUrl" value="${esc(it.imgUrl || '')}"></label>
              <button class="btn" data-ed="go-crop" data-folder="items" data-file="${it.id}" data-aspect="1:1">Crop 1:1</button>
            </div>`).join('')}
        </div>`;
    }

    if (this.tab === 'races') {
      return c.races.map((r, rIdx) => `
        <div class="ed-panel">
          <h4>${esc(tf(r.name))} (${esc(r.id)})</h4>
          <div class="ed-split">
            <label>Favored Stat<input data-bind="races.${rIdx}.favoredStat" value="${esc(r.favoredStat || '')}"></label>
            <label>Delay Mul<input type="number" step="0.05" data-bind="races.${rIdx}.delayPenaltyMul" value="${r.delayPenaltyMul}"></label>
          </div>
          ${(r.portraits || []).map((p, pIdx) => `
            <div class="ed-split" style="margin-top:6px">
              <label>Name<input data-bind="races.${rIdx}.portraits.${pIdx}.name" value="${esc(p.name)}"></label>
              <label>URL<input data-bind="races.${rIdx}.portraits.${pIdx}.url" value="${esc(p.url || '')}"></label>
              <button class="btn" data-ed="go-crop" data-folder="portraits" data-file="${p.id}" data-aspect="1:1">Crop 1:1 Portrait</button>
            </div>`).join('')}
        </div>`).join('');
    }

    if (this.tab === 'guilds') {
      return `
        <div class="ed-panel">
          <h4>Guilds</h4>
          ${c.guilds.map((g, idx) => `
            <div class="ed-split" style="margin-bottom:8px">
              <label>${esc(tf(g.name))} (Tier ${g.tier})</label>
              <label>Min Status<input type="number" data-bind="guilds.${idx}.minStatus" value="${g.minStatus}"></label>
              <label>Emblem URL<input data-bind="guilds.${idx}.emblemUrl" value="${esc(g.emblemUrl || '')}"></label>
              <button class="btn" data-ed="go-crop" data-folder="guilds" data-file="${g.id}" data-aspect="1:1">Crop 1:1 Emblem</button>
            </div>`).join('')}
        </div>
        <div class="ed-panel">
          <h4>Real Estate & Yachts (16:9 Art)</h4>
          ${c.assets.realEstate.map((re, idx) => `
            <div class="ed-split" style="margin-bottom:6px">
              <label>${esc(tf(re.name))}</label>
              <label>Price<input type="number" data-bind="assets.realEstate.${idx}.price" value="${re.price}"></label>
              <label>URL<input data-bind="assets.realEstate.${idx}.imgUrl" value="${esc(re.imgUrl || '')}"></label>
              <button class="btn" data-ed="go-crop" data-folder="assets_img" data-file="${re.id}" data-aspect="16:9">Crop 16:9</button>
            </div>`).join('')}
          ${c.assets.yachts.map((y, idx) => `
            <div class="ed-split" style="margin-bottom:6px">
              <label>${esc(tf(y.name))}</label>
              <label>Price<input type="number" data-bind="assets.yachts.${idx}.price" value="${y.price}"></label>
              <label>URL<input data-bind="assets.yachts.${idx}.imgUrl" value="${esc(y.imgUrl || '')}"></label>
              <button class="btn" data-ed="go-crop" data-folder="assets_img" data-file="${y.id}" data-aspect="16:9">Crop 16:9</button>
            </div>`).join('')}
        </div>`;
    }

    if (this.tab === 'backings') {
      const keys = Object.keys(c.backings || {});
      return `
        <div class="ed-panel">
          <h4>Card Texture Backings (16:9 .webp)</h4>
          ${keys.map((k) => `
            <div class="ed-split" style="margin-bottom:8px">
              <label>Backing: <b>${esc(k)}</b></label>
              <label>URL<input data-bind="backings.${k}" value="${esc(c.backings[k] || '')}"></label>
              <button class="btn" data-ed="go-crop" data-folder="backings" data-file="backing_${k}" data-aspect="16:9">Crop 16:9</button>
            </div>`).join('')}
        </div>`;
    }

    if (this.tab === 'balance') {
      const b = c.balance;
      return `
        <div class="ed-panel">
          <h4>Core Balance Constants</h4>
          <div class="ed-split">
            <label>Starting Credits<input type="number" data-bind="balance.startingCredits" value="${b.startingCredits}"></label>
            <label>Tax Interval Turns<input type="number" data-bind="balance.taxIntervalTurns" value="${b.taxIntervalTurns}"></label>
            <label>Illegal Rep Threshold<input type="number" data-bind="balance.illegalRepThreshold" value="${b.illegalRepThreshold}"></label>
            <label>Power Shift Chance<input type="number" step="0.005" data-bind="balance.powerShiftChancePerTurn" value="${b.powerShiftChancePerTurn}"></label>
            <label>Partial Probe %<input type="number" step="0.01" data-bind="balance.darkProbePartialPct" value="${b.darkProbePartialPct}"></label>
            <label>Full Probe %<input type="number" step="0.01" data-bind="balance.darkProbeFullPct" value="${b.darkProbeFullPct}"></label>
            <label>Jealousy Base Risk<input type="number" step="0.01" data-bind="balance.jealousyBaseRisk" value="${b.jealousyBaseRisk}"></label>
            <label>Bot Count<input type="number" data-bind="balance.botCount" value="${b.botCount}"></label>
          </div>
        </div>`;
    }

    const is169 = this.cropMode === '16:9';
    return `
      <div class="ed-panel">
        <h4>Perchance.org / Local Image Cropper → .webp</h4>
        <div class="ed-split">
          <label>Target Folder
            <select id="crop-folder">
              ${['portraits', 'items', 'systems', 'assets_img', 'guilds', 'backings'].map((f) =>
                `<option value="${f}" ${this.cropFolder === f ? 'selected' : ''}>${f}</option>`
              ).join('')}
            </select>
          </label>
          <label>Filename (no ext)<input id="crop-fileid" value="${esc(this.cropFileId)}"></label>
          <label>Aspect Ratio
            <select id="crop-aspect">
              <option value="1:1" ${!is169 ? 'selected' : ''}>1:1 (512×512)</option>
              <option value="16:9" ${is169 ? 'selected' : ''}>16:9 (960×540)</option>
            </select>
          </label>
          <label>Pick Image File<input id="crop-file-input" type="file" accept="image/*"></label>
        </div>
        <div class="ed-split" style="margin-top:10px;align-items:center">
          <label>Zoom (${this.zoom.toFixed(2)}x)<input id="crop-zoom" type="range" min="0.4" max="3.5" step="0.05" value="${this.zoom}"></label>
          <button class="btn btn-accent" id="crop-upload-btn">CROP & SAVE .WEBP TO DISK</button>
          ${this.targetPathHint ? `<span class="badge badge-good">Saved: ${esc(this.targetPathHint)}</span>` : ''}
        </div>
        <div style="margin-top:12px">
          <canvas id="ed-crop-canvas" class="crop-canvas" width="${is169 ? 640 : 420}" height="${is169 ? 360 : 420}"></canvas>
        </div>
      </div>`;
  }

  bindEvents(host) {
    host.querySelectorAll('[data-ed]').forEach((el) => {
      el.addEventListener('click', async () => {
        const act = el.dataset.ed;
        if (act === 'close') this.close();
        else if (act === 'tab') { this.tab = el.dataset.tab; this.render(); }
        else if (act === 'go-crop') {
          this.setCropPreset(el.dataset.folder, el.dataset.file, el.dataset.aspect);
        } else if (act === 'reset') {
          resetContentToDefault();
          this.statusMsg = 'Reset to defaults (unsaved)';
          this.render();
        } else if (act === 'save') {
          try {
            await saveContent(getContent());
            this.statusMsg = t('ed.savedOk');
            this.render();
          } catch (err) {
            this.statusMsg = err.message;
            this.render();
          }
        }
      });
    });

    host.querySelectorAll('[data-bind]').forEach((input) => {
      input.addEventListener('change', () => {
        const path = input.dataset.bind.split('.');
        const content = getContent();
        let ref = content;
        for (let i = 0; i < path.length - 1; i++) ref = ref[path[i]];
        const key = path[path.length - 1];
        ref[key] = input.type === 'number' ? Number(input.value) : input.value;
        setContent(content);
      });
    });

    if (this.tab === 'cropper') {
      const folderEl = host.querySelector('#crop-folder');
      const fileIdEl = host.querySelector('#crop-fileid');
      const aspectEl = host.querySelector('#crop-aspect');
      const fileIn = host.querySelector('#crop-file-input');
      const zoomEl = host.querySelector('#crop-zoom');
      const upBtn = host.querySelector('#crop-upload-btn');
      const canvas = host.querySelector('#ed-crop-canvas');

      folderEl?.addEventListener('change', () => { this.cropFolder = folderEl.value; });
      fileIdEl?.addEventListener('input', () => { this.cropFileId = fileIdEl.value.trim() || 'asset'; });
      aspectEl?.addEventListener('change', () => { this.cropMode = aspectEl.value; this.render(); });
      zoomEl?.addEventListener('input', () => { this.zoom = Number(zoomEl.value); this.drawCanvas(); });

      fileIn?.addEventListener('change', () => {
        const file = fileIn.files?.[0];
        if (!file) return;
        const img = new Image();
        img.onload = () => {
          this.cropImg = img;
          this.zoom = 1;
          this.offsetX = 0;
          this.offsetY = 0;
          this.drawCanvas();
        };
        img.src = URL.createObjectURL(file);
      });

      canvas?.addEventListener('mousedown', (e) => {
        this.dragging = true;
        this.dragStart = { x: e.clientX - this.offsetX, y: e.clientY - this.offsetY };
      });

      upBtn?.addEventListener('click', async () => {
        if (!this.cropImg) return;
        const outW = this.cropMode === '16:9' ? 960 : 512;
        const outH = this.cropMode === '16:9' ? 540 : 512;
        const off = document.createElement('canvas');
        off.width = outW;
        off.height = outH;
        const octx = off.getContext('2d');
        const preview = host.querySelector('#ed-crop-canvas');
        const scaleRatio = outW / preview.width;
        this.renderImageOnto(octx, outW, outH, this.offsetX * scaleRatio, this.offsetY * scaleRatio);
        const dataUrl = off.toDataURL('image/webp', 0.88);
        const relPath = `${this.cropFolder}/${this.cropFileId}.webp`;
        try {
          const res = await uploadAsset(relPath, dataUrl);
          this.targetPathHint = res.url;
          this.applyUploadedUrl(this.cropFolder, this.cropFileId, res.url);
          this.statusMsg = `Uploaded ${res.url}`;
          this.render();
        } catch (err) {
          this.statusMsg = err.message;
          this.render();
        }
      });
    }
  }

  applyUploadedUrl(folder, fileId, url) {
    const c = getContent();
    if (folder === 'systems') {
      const s = c.systems.find((x) => x.id === fileId);
      if (s) s.bgUrl = url;
    } else if (folder === 'items') {
      const it = c.items.find((x) => x.id === fileId);
      if (it) it.imgUrl = url;
    } else if (folder === 'guilds') {
      const g = c.guilds.find((x) => x.id === fileId);
      if (g) g.emblemUrl = url;
    } else if (folder === 'portraits') {
      for (const r of c.races) {
        const p = r.portraits.find((x) => x.id === fileId);
        if (p) p.url = url;
      }
    } else if (folder === 'assets_img') {
      const re = c.assets.realEstate.find((x) => x.id === fileId);
      const y = c.assets.yachts.find((x) => x.id === fileId);
      if (re) re.imgUrl = url;
      if (y) y.imgUrl = url;
    } else if (folder === 'backings') {
      const key = fileId.replace(/^backing_/, '');
      if (key in c.backings) c.backings[key] = url;
    }
  }

  drawCanvas() {
    const canvas = document.getElementById('ed-crop-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    this.renderImageOnto(ctx, canvas.width, canvas.height, this.offsetX, this.offsetY);
  }

  renderImageOnto(ctx, w, h, ox, oy) {
    ctx.fillStyle = '#070a10';
    ctx.fillRect(0, 0, w, h);
    if (!this.cropImg) {
      ctx.fillStyle = '#64748b';
      ctx.font = '14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Select an image to crop (drag to pan, slider to zoom)', w / 2, h / 2);
      return;
    }
    const baseScale = Math.max(w / this.cropImg.width, h / this.cropImg.height);
    const s = baseScale * this.zoom;
    const dw = this.cropImg.width * s;
    const dh = this.cropImg.height * s;
    ctx.drawImage(this.cropImg, (w - dw) / 2 + ox, (h - dh) / 2 + oy, dw, dh);
  }
}