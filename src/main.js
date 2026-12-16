import './style.css';
import { DeskScene } from './scene/DeskScene.js';
import { OverlayManager } from './ui/overlays.js';
import { soundEngine } from './audio/soundEngine.js';
import { EXPLORATIONS } from './data/portfolioData.js';

const state = {
  view: 'desk', // 'desk' | 'about' | 'works' | 'resume' | 'exploration' | 'message'
  liteMode: false,
  explorationIndex: 0,
  worksTimer: null
};

const tooltipEl = document.getElementById('desk-tooltip');
const bottomNav = document.getElementById('bottom-nav');
const backBtn = document.getElementById('back-to-desk-btn');
const explorationHud = document.getElementById('exploration-hud');
const audioBtn = document.getElementById('audio-toggle-btn');
const liteBtn = document.getElementById('lite-toggle-btn');
const menuBtn = document.getElementById('menu-toggle-btn');
const menuDrawer = document.getElementById('menu-drawer');
const brandBtn = document.getElementById('brand-btn');

const overlays = new OverlayManager({
  onClose: () => returnToDesk(),
  onNavigate: (action) => handleAction(action),
  onToggleLite: () => toggleLiteMode(),
  onClickSfx: () => soundEngine.playClick(560)
});

const deskScene = new DeskScene(document.getElementById('canvas-root'), {
  onInteract: (action) => handleAction(action),
  onHoverChange: (info, x, y) => {
    if (info && state.view === 'desk') {
      tooltipEl.textContent = info.label;
      tooltipEl.style.left = `${x}px`;
      tooltipEl.style.top = `${y}px`;
      tooltipEl.classList.add('visible');
      soundEngine.playHover();
    } else if (info && state.view === 'exploration' && (info.action === 'exploration-prev' || info.action === 'exploration-next')) {
      tooltipEl.textContent = info.label;
      tooltipEl.style.left = `${x}px`;
      tooltipEl.style.top = `${y}px`;
      tooltipEl.classList.add('visible');
      soundEngine.playHover();
    } else {
      tooltipEl.classList.remove('visible');
    }
  },
  onHoverMove: (x, y) => {
    tooltipEl.style.left = `${x}px`;
    tooltipEl.style.top = `${y}px`;
  }
});

function closeMenu() {
  menuDrawer.classList.add('hidden');
}

function returnToDesk() {
  clearTimeout(state.worksTimer);
  state.view = 'desk';
  overlays.hideModal();
  deskScene.setView('desk');
  deskScene.setCRTMode('idle');
  bottomNav.classList.remove('fade-out');
  backBtn.classList.add('hidden');
  explorationHud.classList.add('hidden');
  tooltipEl.classList.remove('visible');
  closeMenu();
}

function stepExploration(delta) {
  state.explorationIndex =
    (state.explorationIndex + delta + EXPLORATIONS.length) % EXPLORATIONS.length;
  deskScene.setExplorationIndex(state.explorationIndex);
  overlays.updateExplorationHud(state.explorationIndex);
  soundEngine.playClick(delta > 0 ? 640 : 480);
}

async function toggleAudio() {
  const result = await soundEngine.toggle();
  audioBtn.classList.toggle('active', result.enabled);
  deskScene.setAudioPlaying(result.enabled);
}

function toggleLiteMode() {
  state.liteMode = !state.liteMode;
  liteBtn.textContent = state.liteMode ? '3D' : 'Lite';
  liteBtn.classList.toggle('active', state.liteMode);
  closeMenu();

  if (state.liteMode) {
    deskScene.setPaused(true);
    overlays.hideModal();
    overlays.renderLiteMode();
    overlays.liteView.classList.remove('hidden');
    bottomNav.classList.add('fade-out');
    backBtn.classList.add('hidden');
    explorationHud.classList.add('hidden');
  } else {
    deskScene.setPaused(false);
    overlays.liteView.classList.add('hidden');
    returnToDesk();
  }
}

function handleAction(action) {
  closeMenu();
  if (state.liteMode && action !== 'audio-toggle') {
    toggleLiteMode();
  }

  switch (action) {
    case 'desk':
      soundEngine.playClick(420);
      returnToDesk();
      break;

    case 'about':
      clearTimeout(state.worksTimer);
      state.view = 'about';
      soundEngine.playClick(540);
      deskScene.setView('about');
      deskScene.setCRTMode('about');
      bottomNav.classList.add('fade-out');
      explorationHud.classList.add('hidden');
      backBtn.classList.remove('hidden');
      tooltipEl.classList.remove('visible');
      overlays.openAbout();
      break;

    case 'works':
      clearTimeout(state.worksTimer);
      state.view = 'works';
      soundEngine.playDiskRead();
      deskScene.setView('works');
      deskScene.setCRTMode('reading');
      bottomNav.classList.add('fade-out');
      explorationHud.classList.add('hidden');
      backBtn.classList.remove('hidden');
      tooltipEl.classList.remove('visible');
      // Brief authentic CRT "READING DISK..." moment just like the Dribbble reference!
      state.worksTimer = setTimeout(() => {
        if (state.view === 'works') {
          overlays.openWorks(0);
        }
      }, 620);
      break;

    case 'resume':
      clearTimeout(state.worksTimer);
      state.view = 'resume';
      soundEngine.playClick(580);
      deskScene.setView('resume');
      deskScene.setCRTMode('resume');
      bottomNav.classList.add('fade-out');
      explorationHud.classList.add('hidden');
      backBtn.classList.remove('hidden');
      tooltipEl.classList.remove('visible');
      overlays.openResume();
      break;

    case 'exploration':
      clearTimeout(state.worksTimer);
      state.view = 'exploration';
      soundEngine.playClick(600);
      overlays.hideModal();
      deskScene.setView('exploration');
      deskScene.setCRTMode('idle');
      deskScene.setExplorationIndex(state.explorationIndex);
      overlays.updateExplorationHud(state.explorationIndex);
      bottomNav.classList.add('fade-out');
      backBtn.classList.remove('hidden');
      explorationHud.classList.remove('hidden');
      tooltipEl.classList.remove('visible');
      break;

    case 'exploration-prev':
      if (state.view !== 'exploration') {
        handleAction('exploration');
      } else {
        stepExploration(-1);
      }
      break;

    case 'exploration-next':
      if (state.view !== 'exploration') {
        handleAction('exploration');
      } else {
        stepExploration(1);
      }
      break;

    case 'message':
      clearTimeout(state.worksTimer);
      state.view = 'message';
      soundEngine.playClick(520);
      deskScene.setView('message');
      deskScene.setCRTMode('message');
      bottomNav.classList.add('fade-out');
      explorationHud.classList.add('hidden');
      backBtn.classList.remove('hidden');
      tooltipEl.classList.remove('visible');
      overlays.openMessage();
      break;

    case 'lamp-toggle': {
      soundEngine.playClick(460);
      const isOn = deskScene.toggleLamp();
      overlays.showToast(isOn ? 'Desk Lamp: Warm Study Mode' : 'Desk Lamp: Late-Night Neon Mode');
      break;
    }

    case 'audio-toggle':
      toggleAudio();
      break;

    default:
      break;
  }
}

// Bind HUD buttons
brandBtn.addEventListener('click', () => {
  if (state.liteMode) toggleLiteMode();
  else returnToDesk();
});

audioBtn.addEventListener('click', () => toggleAudio());
liteBtn.addEventListener('click', () => toggleLiteMode());
backBtn.addEventListener('click', () => {
  soundEngine.playClick(420);
  returnToDesk();
});

menuBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  menuDrawer.classList.toggle('hidden');
});

document.addEventListener('click', (e) => {
  if (!menuDrawer.contains(e.target) && e.target !== menuBtn) {
    closeMenu();
  }
});

document.querySelectorAll('[data-action]').forEach((btn) => {
  btn.addEventListener('click', () => handleAction(btn.dataset.action));
});

document.getElementById('exp-prev-ui').addEventListener('click', () => stepExploration(-1));
document.getElementById('exp-next-ui').addEventListener('click', () => stepExploration(1));

// Keyboard shortcuts matching the HUD: [1]-[5], Esc, ArrowLeft/ArrowRight, L
window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  if (e.key === 'Escape') {
    if (state.liteMode) toggleLiteMode();
    else if (state.view !== 'desk') returnToDesk();
    else closeMenu();
  } else if (e.key === '1') {
    handleAction('about');
  } else if (e.key === '2') {
    handleAction('works');
  } else if (e.key === '3') {
    handleAction('resume');
  } else if (e.key === '4') {
    handleAction('exploration');
  } else if (e.key === '5') {
    handleAction('message');
  } else if (e.key === 'l' || e.key === 'L') {
    handleAction('lamp-toggle');
  } else if (state.view === 'exploration' && e.key === 'ArrowRight') {
    stepExploration(1);
  } else if (state.view === 'exploration' && e.key === 'ArrowLeft') {
    stepExploration(-1);
  }
});
