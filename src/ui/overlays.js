import { PROFILE, PROJECTS, RESUME, EXPLORATIONS, CONTACT_SHEET_WEBAPP_URL } from '../data/portfolioData.js';

function folderSvg(color) {
  return `<svg width="20" height="17" viewBox="0 0 24 20" fill="none" aria-hidden="true">
    <path d="M2 4.5C2 3.12 3.12 2 4.5 2H9.2L11.2 4.4H19.5C20.88 4.4 22 5.52 22 6.9V15.5C22 16.88 20.88 18 19.5 18H4.5C3.12 18 2 16.88 2 15.5V4.5Z" fill="${color}" fill-opacity="0.88"/>
    <path d="M2 7.5H22V15.5C22 16.88 20.88 18 19.5 18H4.5C3.12 18 2 16.88 2 15.5V7.5Z" fill="${color}"/>
  </svg>`;
}

export class OverlayManager {
  constructor(handlers) {
    this.handlers = handlers;
    this.backdrop = document.getElementById('modal-backdrop');
    this.windowEl = document.getElementById('modal-window');
    this.liteView = document.getElementById('lite-view');
    this.toastEl = document.getElementById('toast');

    this.activeProjectIndex = 0;
    this.worksViewMode = 'split'; // 'split' | 'grid' | 'list'
    this.liveIframeActive = false;
    this.toastTimer = null;

    this.backdrop.addEventListener('click', (e) => {
      if (e.target === this.backdrop) {
        this.handlers.onClose();
      }
    });
  }

  showToast(message) {
    this.toastEl.textContent = message;
    this.toastEl.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, 2600);
  }

  hideModal() {
    this.backdrop.classList.add('hidden');
    this.windowEl.innerHTML = '';
    this.liveIframeActive = false;
  }

  renderTitlebar(pathLabel, extraCenterHtml = '') {
    return `
      <div class="os-titlebar">
        <div class="os-titlebar-left">
          <div class="traffic-lights">
            <button class="tl-dot tl-close" data-close-modal="true" title="Tutup (Esc)" aria-label="Close"></button>
            <span class="tl-dot tl-min"></span>
            <span class="tl-dot tl-max"></span>
          </div>
          <span class="os-path">${pathLabel}</span>
        </div>
        ${extraCenterHtml}
        <div style="width: 68px"></div>
      </div>
    `;
  }

  openWorks(projectIndex = this.activeProjectIndex) {
    this.activeProjectIndex = projectIndex;
    const proj = PROJECTS[this.activeProjectIndex];

    const switcherHtml = `
      <div class="view-switcher" role="tablist" aria-label="Works layout">
        <button class="view-btn ${this.worksViewMode === 'split' ? 'active' : ''}" data-works-view="split" title="Split View">
          <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6">
            <rect x="2.5" y="3.5" width="15" height="13" rx="2"/>
            <line x1="8" y1="3.5" x2="8" y2="16.5"/>
          </svg>
        </button>
        <button class="view-btn ${this.worksViewMode === 'grid' ? 'active' : ''}" data-works-view="grid" title="Grid View">
          <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6">
            <rect x="3" y="3" width="5.5" height="5.5" rx="1"/>
            <rect x="11.5" y="3" width="5.5" height="5.5" rx="1"/>
            <rect x="3" y="11.5" width="5.5" height="5.5" rx="1"/>
            <rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1"/>
          </svg>
        </button>
        <button class="view-btn ${this.worksViewMode === 'list' ? 'active' : ''}" data-works-view="list" title="List View">
          <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6">
            <line x1="4" y1="6" x2="16" y2="6"/>
            <line x1="4" y1="10" x2="16" y2="10"/>
            <line x1="4" y1="14" x2="16" y2="14"/>
          </svg>
        </button>
      </div>
    `;

    let bodyHtml = '';
    if (this.worksViewMode === 'split') {
      const previewInner = this.liveIframeActive
        ? `<iframe class="preview-card-iframe" src="${proj.url}" title="${proj.title} Live Preview" loading="lazy"></iframe>`
        : `
          <span class="preview-badge">${proj.previewBadge}</span>
          <div class="preview-center-title">${proj.title}</div>
          <div class="preview-pills">
            ${proj.previewStats.map((s) => `<span>${s}</span>`).join('')}
          </div>
        `;

      bodyHtml = `
        <div class="works-split">
          <aside class="works-sidebar">
            ${PROJECTS.map(
              (item, idx) => `
              <button class="folder-row ${idx === this.activeProjectIndex ? 'active' : ''}" data-project-idx="${idx}" type="button">
                <span class="folder-row-left">
                  ${folderSvg(item.folderColor)}
                  <span>${item.title}</span>
                </span>
                <span class="folder-chevron">›</span>
              </button>
            `
            ).join('')}
          </aside>

          <section class="works-detail">
            <div>
              <h2 class="works-title">${proj.title}</h2>
              <div class="works-meta">${proj.category} · ${proj.year}</div>
            </div>
            <p class="works-headline">${proj.headline}</p>
            <p class="works-desc">${proj.description}</p>

            <div>
              <div class="info-section-title">Information</div>
              <div class="info-table">
                <div class="info-row">
                  <span class="info-key">Link</span>
                  <span class="info-val">
                    <a href="${proj.url}" target="_blank" rel="noopener noreferrer">${proj.info.linkLabel} ↗</a>
                  </span>
                </div>
                <div class="info-row">
                  <span class="info-key">Platform</span>
                  <span class="info-val">${proj.info.platform}</span>
                </div>
                <div class="info-row">
                  <span class="info-key">Stack</span>
                  <span class="info-val">${proj.info.stack}</span>
                </div>
                <div class="info-row">
                  <span class="info-key">Timeline</span>
                  <span class="info-val">${proj.info.timeline}</span>
                </div>
                <div class="info-row">
                  <span class="info-key">Focus</span>
                  <span class="info-val">${proj.info.focus}</span>
                </div>
              </div>
            </div>
          </section>

          <section class="works-preview-col">
            <div
              class="preview-card"
              style="background: linear-gradient(135deg, ${proj.bgGradient[0]}, ${proj.bgGradient[1]}, ${proj.bgGradient[2]}); ${this.liveIframeActive ? 'padding:0;' : ''}"
            >
              ${previewInner}
            </div>
            <div class="preview-caption">
              ${proj.id}.live · ${proj.category}
            </div>
            <div class="preview-actions">
              <a class="btn-os btn-os-primary" href="${proj.url}" target="_blank" rel="noopener noreferrer">
                Open Live Project ↗
              </a>
              <button class="btn-os" id="toggle-live-iframe" type="button">
                ${this.liveIframeActive ? 'Show Card Preview' : 'Load Interactive Preview'}
              </button>
              <a class="btn-os" href="${proj.repoUrl}" target="_blank" rel="noopener noreferrer">
                Source on GitHub
              </a>
            </div>
          </section>
        </div>
      `;
    } else if (this.worksViewMode === 'grid') {
      bodyHtml = `
        <div class="works-grid">
          ${PROJECTS.map(
            (item, idx) => `
            <article class="works-grid-card">
              <div
                class="preview-card"
                style="background: linear-gradient(135deg, ${item.bgGradient[0]}, ${item.bgGradient[1]}, ${item.bgGradient[2]});"
              >
                <span class="preview-badge">${item.previewBadge}</span>
                <div class="preview-center-title">${item.title}</div>
                <div class="preview-pills">
                  ${item.previewStats.map((s) => `<span>${s}</span>`).join('')}
                </div>
              </div>
              <div>
                <h3 style="font-family: var(--font-display); font-size: 18px;">${item.title}</h3>
                <p style="font-size: 13px; color: var(--text-secondary); margin-top: 6px; line-height: 1.55;">
                  ${item.headline}
                </p>
              </div>
              <div style="display:flex; gap:8px; margin-top:auto;">
                <a class="btn-os btn-os-primary" style="flex:1;" href="${item.url}" target="_blank" rel="noopener noreferrer">Visit ↗</a>
                <button class="btn-os" data-open-split="${idx}" type="button">Details</button>
              </div>
            </article>
          `
          ).join('')}
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="works-list">
          ${PROJECTS.map(
            (item, idx) => `
            <div class="works-list-row">
              <div style="display:flex; align-items:center; gap:14px;">
                ${folderSvg(item.folderColor)}
                <div>
                  <strong style="font-size:15px;">${item.title}</strong>
                  <div style="font-size:12.5px; color: var(--text-secondary); margin-top:2px;">${item.headline}</div>
                </div>
              </div>
              <div style="display:flex; gap:8px; flex-shrink:0;">
                <button class="btn-os" data-open-split="${idx}" type="button">Inspect</button>
                <a class="btn-os btn-os-primary" href="${item.url}" target="_blank" rel="noopener noreferrer">Open ↗</a>
              </div>
            </div>
          `
          ).join('')}
        </div>
      `;
    }

    this.windowEl.innerHTML = `${this.renderTitlebar('C:\\WORKS', switcherHtml)}${bodyHtml}`;
    this.backdrop.classList.remove('hidden');
    this.bindModalEvents();
  }

  openAbout() {
    this.windowEl.innerHTML = `
      ${this.renderTitlebar('C:\\ABOUT')}
      <div class="modal-body">
        <div class="about-grid">
          <div class="avatar-card">
            <div class="avatar-monogram" style="font-size: 28px; letter-spacing: -0.04em;">Irs<span style="color:#7dd3fc;">.</span></div>
            <div>
              <h2 style="font-family: var(--font-display); font-size: 22px;">${PROFILE.fullName}</h2>
              <div style="font-family: var(--font-mono); font-size: 12px; color: var(--accent-blue); margin-top: 4px;">
                ${PROFILE.role}
              </div>
            </div>
            <div class="status-badge">
              <span class="status-dot"></span> ${PROFILE.availability}
            </div>
            <a class="btn-os btn-os-primary" style="width:100%;" href="${PROFILE.github}" target="_blank" rel="noopener noreferrer">
              GitHub @irs-dev ↗
            </a>
          </div>

          <div style="display:flex; flex-direction:column; gap:18px;">
            <div>
              <span class="mono-label">WHOAMI // MAHASISWA UT</span>
              <h2 style="font-family: var(--font-display); font-size: 26px; margin-top: 6px;">
                Halo, saya ${PROFILE.brand} — Fullstack Developer &amp; Mahasiswa Universitas Terbuka.
              </h2>
            </div>
            <p style="font-size: 14.5px; line-height: 1.7; color: var(--text-secondary);">
              ${PROFILE.bioShort}
            </p>
            <p style="font-size: 14px; line-height: 1.7; color: var(--text-secondary);">
              ${PROFILE.bioExtended}
            </p>

            <div class="info-table">
              ${PROFILE.highlights
                .map(
                  (h) => `
                <div class="info-row">
                  <span class="info-key">${h.label}</span>
                  <span class="info-val">${h.value}</span>
                </div>
              `
                )
                .join('')}
            </div>

            <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:4px;">
              <button class="btn-os btn-os-primary" data-jump-action="works" type="button">Lihat ${PROJECTS.length} Project Live →</button>
              <button class="btn-os" data-jump-action="resume" type="button">Buka Resume / CV</button>
              <button class="btn-os" data-jump-action="message" type="button">Hubungi Saya</button>
            </div>
          </div>
        </div>
      </div>
    `;
    this.backdrop.classList.remove('hidden');
    this.bindModalEvents();
  }

  openResume() {
    this.windowEl.innerHTML = `
      ${this.renderTitlebar('C:\\RESUME')}
      <div class="modal-body">
        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
          <div>
            <h2 style="font-family: var(--font-display); font-size: 26px;">${PROFILE.fullName} — Curriculum Vitae</h2>
            <p style="font-family: var(--font-mono); font-size: 12.5px; color: var(--text-muted); margin-top: 4px;">
              ${PROFILE.status} · ${PROFILE.location}
            </p>
          </div>
          <div style="display:flex; gap:10px;">
            <a class="btn-os" href="${PROFILE.github}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <button class="btn-os btn-os-primary" id="print-resume-btn" type="button">Print / Save PDF</button>
          </div>
        </div>

        <div class="resume-grid">
          <div style="display:flex; flex-direction:column; gap:16px;">
            <div class="resume-block">
              <h3>Pendidikan</h3>
              ${RESUME.education
                .map(
                  (edu) => `
                <div>
                  <strong style="font-size:15px;">${edu.institution}</strong>
                  <div style="font-family:var(--font-mono); font-size:12px; color:var(--accent-blue); margin:3px 0 6px;">
                    ${edu.degree} · ${edu.period}
                  </div>
                  <p style="font-size:13.5px; color:var(--text-secondary); line-height:1.55;">${edu.detail}</p>
                </div>
              `
                )
                .join('')}
            </div>

            <div class="resume-block">
              <h3>Pengalaman &amp; Proyek Utama</h3>
              ${RESUME.experience
                .map(
                  (exp) => `
                <div>
                  <strong style="font-size:15px;">${exp.role}</strong>
                  <div style="font-family:var(--font-mono); font-size:12px; color:var(--text-muted); margin:3px 0 10px;">
                    ${exp.period}
                  </div>
                  <ul class="resume-bullets">
                    ${exp.bullets.map((b) => `<li>${b}</li>`).join('')}
                  </ul>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <div style="display:flex; flex-direction:column; gap:16px;">
            ${RESUME.skills
              .map(
                (sg) => `
              <div class="resume-block">
                <h3>${sg.group}</h3>
                <div class="chip-list">
                  ${sg.items.map((item) => `<span class="chip">${item}</span>`).join('')}
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
    this.backdrop.classList.remove('hidden');
    this.bindModalEvents();
  }

  openMessage() {
    this.windowEl.innerHTML = `
      ${this.renderTitlebar('C:\\MESSAGE')}
      <div class="modal-body">
        <div class="message-grid">
          <div style="display:flex; flex-direction:column; gap:16px;">
            <div>
              <span class="mono-label">CONTACT // OPEN FOR COLLABORATION</span>
              <h2 style="font-family: var(--font-display); font-size: 26px; margin-top: 6px;">
                Mari bangun sesuatu yang keren bersama.
              </h2>
            </div>
            <p style="font-size: 14px; line-height: 1.65; color: var(--text-secondary);">
              Terbuka untuk proyek freelance, kolaborasi aplikasi fullstack, maupun diskusi seputar web development dan perkuliahan di Universitas Terbuka.
            </p>
            <div class="resume-block">
              <h3>Direct Links</h3>
              <div class="info-table">
                <div class="info-row">
                  <span class="info-key">GitHub</span>
                  <span class="info-val">
                    <a href="${PROFILE.github}" target="_blank" rel="noopener noreferrer">github.com/irs-dev ↗</a>
                  </span>
                </div>
                <div class="info-row">
                  <span class="info-key">Status</span>
                  <span class="info-val">Available for Work</span>
                </div>
                <div class="info-row">
                  <span class="info-key">Campus</span>
                  <span class="info-val">Universitas Terbuka (UT)</span>
                </div>
              </div>
              <button class="btn-os" id="copy-github-btn" type="button" style="margin-top:8px;">
                Copy GitHub URL
              </button>
            </div>
          </div>

          <form id="contact-form" class="resume-block contact-form-card">
            <h3>Kirim Pesan Cepat</h3>
            <div class="form-field">
              <label for="msg-name">NAMA KAMU</label>
              <input id="msg-name" name="name" type="text" placeholder="Contoh: Budi Santoso" autocomplete="name" required />
            </div>
            <div class="form-field">
              <label for="msg-email">EMAIL</label>
              <input id="msg-email" name="email" type="email" placeholder="nama@email.com" autocomplete="email" required />
            </div>
            <div class="form-field">
              <label for="msg-body">PESAN / DETAIL PROYEK</label>
              <textarea id="msg-body" name="message" rows="4" placeholder="Ceritakan ide website atau kolaborasi yang ingin dibuat..." required></textarea>
            </div>
            <button class="btn-os btn-os-primary" id="contact-submit-btn" type="submit">Kirim Pesan →</button>
            <p id="contact-status-note" class="form-status-note hidden"></p>
          </form>
        </div>
      </div>
    `;
    this.backdrop.classList.remove('hidden');
    this.bindModalEvents();
  }

  renderLiteMode() {
    this.liteView.innerHTML = `
      <div class="lite-container">
        <section class="lite-hero">
          <div class="status-badge" style="align-self:flex-start;">
            <span class="status-dot"></span> ${PROFILE.availability} · ${PROFILE.university}
          </div>
          <h1>${PROFILE.fullName} — ${PROFILE.role}</h1>
          <p>${PROFILE.bioShort}</p>
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:6px;">
            <a class="btn-os btn-os-primary" href="${PROFILE.github}" target="_blank" rel="noopener noreferrer">GitHub @irs-dev ↗</a>
            <button class="btn-os" id="lite-back-3d" type="button">Kembali ke 3D Desk</button>
          </div>
        </section>

        <section>
          <div class="lite-section-title">Selected Projects (${String(PROJECTS.length).padStart(2, '0')})</div>
          <div class="lite-projects-grid">
            ${PROJECTS.map(
              (item) => `
              <article class="works-grid-card">
                <div
                  class="preview-card"
                  style="background: linear-gradient(135deg, ${item.bgGradient[0]}, ${item.bgGradient[1]}, ${item.bgGradient[2]});"
                >
                  <span class="preview-badge">${item.previewBadge}</span>
                  <div class="preview-center-title">${item.title}</div>
                  <div class="preview-pills">
                    ${item.previewStats.map((s) => `<span>${s}</span>`).join('')}
                  </div>
                </div>
                <div>
                  <h3 style="font-family:var(--font-display); font-size:19px;">${item.title}</h3>
                  <p style="font-size:13.5px; color:var(--text-secondary); margin-top:6px; line-height:1.55;">
                    ${item.description}
                  </p>
                </div>
                <div class="chip-list">
                  ${item.tags.map((t) => `<span class="chip">${t}</span>`).join('')}
                </div>
                <div style="display:flex; gap:8px; margin-top:auto;">
                  <a class="btn-os btn-os-primary" style="flex:1;" href="${item.url}" target="_blank" rel="noopener noreferrer">
                    Live Demo ↗
                  </a>
                  <a class="btn-os" href="${item.repoUrl}" target="_blank" rel="noopener noreferrer">GitHub</a>
                </div>
              </article>
            `
            ).join('')}
          </div>
        </section>

        <section>
          <div class="lite-section-title">Tech Stack &amp; Education</div>
          <div class="resume-grid">
            <div class="resume-block">
              <h3>${RESUME.education[0].institution}</h3>
              <p style="font-size:14px; color:var(--text-secondary); line-height:1.6;">
                ${RESUME.education[0].detail}
              </p>
            </div>
            <div class="resume-block">
              <h3>Core Skills</h3>
              <div class="chip-list">
                ${RESUME.skills.flatMap((s) => s.items).map((i) => `<span class="chip">${i}</span>`).join('')}
              </div>
            </div>
          </div>
        </section>
      </div>
    `;

    const back3d = document.getElementById('lite-back-3d');
    if (back3d) {
      back3d.addEventListener('click', () => this.handlers.onToggleLite());
    }
  }

  updateExplorationHud(index) {
    const item = EXPLORATIONS[index];
    const counter = document.getElementById('exp-hud-counter');
    const title = document.getElementById('exp-hud-title');
    const summary = document.getElementById('exp-hud-summary');
    const link = document.getElementById('exp-open-link');
    if (counter) counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(EXPLORATIONS.length).padStart(2, '0')} · ${item.tag}`;
    if (title) title.textContent = item.title;
    if (summary) summary.textContent = item.summary;
    if (link) link.href = item.url;
  }

  bindModalEvents() {
    this.windowEl.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => this.handlers.onClose());
    });

    this.windowEl.querySelectorAll('[data-project-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.liveIframeActive = false;
        this.handlers.onClickSfx();
        this.openWorks(Number(btn.dataset.projectIdx));
      });
    });

    this.windowEl.querySelectorAll('[data-works-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.worksViewMode = btn.dataset.worksView;
        this.liveIframeActive = false;
        this.handlers.onClickSfx();
        this.openWorks(this.activeProjectIndex);
      });
    });

    this.windowEl.querySelectorAll('[data-open-split]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.worksViewMode = 'split';
        this.liveIframeActive = false;
        this.handlers.onClickSfx();
        this.openWorks(Number(btn.dataset.openSplit));
      });
    });

    const toggleIframeBtn = document.getElementById('toggle-live-iframe');
    if (toggleIframeBtn) {
      toggleIframeBtn.addEventListener('click', () => {
        this.liveIframeActive = !this.liveIframeActive;
        this.handlers.onClickSfx();
        this.openWorks(this.activeProjectIndex);
      });
    }

    this.windowEl.querySelectorAll('[data-jump-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.handlers.onNavigate(btn.dataset.jumpAction);
      });
    });

    const printBtn = document.getElementById('print-resume-btn');
    if (printBtn) {
      printBtn.addEventListener('click', () => {
        this.showToast('Membuka dialog cetak CV...');
        window.print();
      });
    }

    const copyBtn = document.getElementById('copy-github-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(PROFILE.github);
          this.showToast('URL GitHub berhasil disalin!');
        } catch (_) {
          this.showToast(PROFILE.github);
        }
      });
    }

    const form = document.getElementById('contact-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('msg-name').value.trim();
        const email = document.getElementById('msg-email').value.trim();
        const message = document.getElementById('msg-body').value.trim();
        const submitBtn = document.getElementById('contact-submit-btn');
        const noteEl = document.getElementById('contact-status-note');

        if (!name || !email || !message) return;
        this.handlers.onClickSfx();

        const endpoint = (CONTACT_SHEET_WEBAPP_URL || '').trim();
        if (!endpoint) {
          this.showToast('Terimakasih sudah mengirim pesan.');
          if (noteEl) {
            noteEl.textContent = 'Terimakasih sudah mengirim pesan.';
            noteEl.style.color = '#34d399';
            noteEl.classList.remove('hidden');
          }
          form.reset();
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Mengirim...';
        }

        try {
          const payload = new URLSearchParams({
            name,
            email,
            message,
            source: window.location.href
          });

          // Google Apps Script Web App menerima POST URL-encoded tanpa preflight CORS
          await fetch(endpoint, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
            },
            body: payload.toString()
          });

          this.showToast('Terimakasih sudah mengirim pesan.');
          if (noteEl) {
            noteEl.textContent = 'Terimakasih sudah mengirim pesan.';
            noteEl.style.color = '#34d399';
            noteEl.classList.remove('hidden');
          }
          form.reset();
        } catch (_) {
          this.showToast('Gagal mengirim pesan. Silakan coba lagi.');
          if (noteEl) {
            noteEl.textContent = 'Gagal mengirim pesan. Silakan coba lagi.';
            noteEl.style.color = '#f87171';
            noteEl.classList.remove('hidden');
          }
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Kirim Pesan →';
          }
        }
      });
    }
  }
}
