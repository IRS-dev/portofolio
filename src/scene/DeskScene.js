import * as THREE from 'three';
import {
  createWoodTexture,
  createPegboardTextures,
  createWallpaperTexture,
  createStaticCityTexture,
  SignboardRenderer,
  CRTScreenRenderer,
  FlipClockRenderer,
  ExplorationGadgetRenderer,
  createCDDiscTexture,
  CDStatusRenderer,
  createPosterTexture,
  createStickyNoteTexture,
  createAboutPolaroidTexture,
  createResumePaperTexture,
  createEnvelopeTexture,
  createWorksCounterTexture,
  createMessageSignTexture,
  createSteamSpriteTexture,
  createGlowSpriteTexture
} from './textures.js';
import { PROJECTS } from '../data/portfolioData.js';

const CAMERA_PRESETS = {
  desk: {
    pos: new THREE.Vector3(0.02, 2.34, 5.25),
    target: new THREE.Vector3(-0.04, 2.18, -0.35),
    minVisibleWidth: 6.3
  },
  exploration: {
    pos: new THREE.Vector3(-0.92, 2.28, 0.72),
    target: new THREE.Vector3(-0.92, 2.28, -0.9),
    minVisibleWidth: 1.48
  },
  works: {
    pos: new THREE.Vector3(0.55, 2.42, 3.25),
    target: new THREE.Vector3(0.52, 2.32, -0.2),
    minVisibleWidth: 3.6
  },
  about: {
    pos: new THREE.Vector3(0.28, 2.32, 3.35),
    target: new THREE.Vector3(0.32, 2.28, -0.2),
    minVisibleWidth: 3.6
  },
  resume: {
    pos: new THREE.Vector3(1.55, 2.55, 2.45),
    target: new THREE.Vector3(1.78, 1.56, 0.42),
    minVisibleWidth: 2.6
  },
  message: {
    pos: new THREE.Vector3(-1.12, 2.45, 2.45),
    target: new THREE.Vector3(-1.26, 1.58, 0.42),
    minVisibleWidth: 2.6
  }
};

export class DeskScene {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.clock = new THREE.Clock();
    this.elapsed = 0;

    this.mouse = new THREE.Vector2(0, 0);
    this.ndc = new THREE.Vector2(-10, -10);
    this.raycaster = new THREE.Raycaster();
    this.lastRaycastTime = 0;
    this.desiredPos = new THREE.Vector3();
    this.desiredLook = new THREE.Vector3();

    // Mobile portrait horizontal swipe-to-pan state
    this.panX = 0;
    this.panTargetX = 0;
    this.touchDragging = false;
    this.touchMoved = false;
    this.touchStartX = 0;
    this.touchStartY = 0;
    this.touchStartPanX = 0;

    this.interactives = [];
    this.hoveredItem = null;
    this.currentView = 'desk';
    this.warmLampOn = true;
    this.audioPlaying = false;
    this.paused = false;
    this.rafId = null;
    this.isDisposed = false;

    this.camPosTarget = CAMERA_PRESETS.desk.pos.clone();
    this.camLookCurrent = CAMERA_PRESETS.desk.target.clone();
    this.camLookTarget = CAMERA_PRESETS.desk.target.clone();

    this.initRenderer();
    this.initScene();
    this.initLighting();
    this.buildRoom();
    this.buildDeskAndStand();
    this.buildPegboardAndSignboard();
    this.buildComputerStation();
    this.buildWorksRack();
    this.buildDeskAccessories();
    this.buildHologram();
    this.buildDeskLamp();
    this.buildPlantAndChair();

    // Bake static shadows ONCE on startup (0% per-frame shadow render cost!)
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;

    this.bindEvents();
    this.onResize();
    this.startLoop();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      stencil: false
    });
    // Cap pixel ratio at 1.25 on mobile and 1.5 on desktop for smooth 60 FPS
    const maxDpr = window.innerWidth < 768 ? 1.25 : 1.5;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#07090e');
    this.scene.fog = new THREE.FogExp2('#080b12', 0.044);

    this.camera = new THREE.PerspectiveCamera(
      38,
      window.innerWidth / window.innerHeight,
      0.1,
      30
    );
    this.camera.position.copy(CAMERA_PRESETS.desk.pos);
    this.camera.lookAt(CAMERA_PRESETS.desk.target);
  }

  initScene() {
    this.signRenderer = new SignboardRenderer();
    this.crtRenderer = new CRTScreenRenderer();
    this.clockRenderer = new FlipClockRenderer();
    this.explorationRenderer = new ExplorationGadgetRenderer();
    this.cdStatusRenderer = new CDStatusRenderer();

    this.cyanGlowTex = createGlowSpriteTexture('rgba(125,211,252,0.52)');
    this.warmGlowTex = createGlowSpriteTexture('rgba(255,214,153,0.48)');
    this.blueGlowTex = createGlowSpriteTexture('rgba(59,130,246,0.34)');
  }

  initLighting() {
    const hemi = new THREE.HemisphereLight('#6284b5', '#15121a', 0.72);
    this.scene.add(hemi);

    // Subtle cool moonlight through the right window (single static shadow caster)
    const windowLight = new THREE.DirectionalLight('#7fa8d8', 0.95);
    windowLight.position.set(2.4, 4.2, -1.8);
    windowLight.target.position.set(-0.2, 1.4, 0.5);
    this.scene.add(windowLight);
    this.scene.add(windowLight.target);

    // Warm desk lamp spotlight (baked shadow once)
    this.lampLight = new THREE.SpotLight('#ffbe78', 7.5, 9.5, Math.PI * 0.38, 0.65, 1.4);
    this.lampLight.position.set(2.36, 2.86, 0.02);
    this.lampLight.target.position.set(1.15, 1.5, 0.25);
    this.lampLight.castShadow = true;
    this.lampLight.shadow.mapSize.set(512, 512);
    this.lampLight.shadow.bias = -0.0008;
    this.scene.add(this.lampLight);
    this.scene.add(this.lampLight.target);

    // Warm soft bounce on desktop
    this.deskWarmFill = new THREE.PointLight('#ffb877', 2.2, 6.4, 1.6);
    this.deskWarmFill.position.set(1.25, 2.25, 0.95);
    this.scene.add(this.deskWarmFill);

    // Front rim fill so PC bezel & desk props pop cleanly
    const frontRimFill = new THREE.PointLight('#cbd5e1', 1.0, 7.2, 1.7);
    frontRimFill.position.set(-0.2, 2.65, 2.35);
    this.scene.add(frontRimFill);

    // Cobalt CRT glow
    this.crtLight = new THREE.PointLight('#2b6cf6', 2.4, 4.2, 1.8);
    this.crtLight.position.set(0.42, 2.45, 0.62);
    this.scene.add(this.crtLight);

    // Cyan hologram glow
    this.holoLight = new THREE.PointLight('#38bdf8', 1.9, 3.4, 2.0);
    this.holoLight.position.set(2.08, 2.05, -0.1);
    this.scene.add(this.holoLight);

    // Lightbox signboard glow
    const signLight = new THREE.PointLight('#dbeafe', 1.4, 3.8, 1.8);
    signLight.position.set(-1.42, 3.2, -0.35);
    this.scene.add(signLight);
  }

  registerInteractive(object, config) {
    object.traverse((child) => {
      if (child.isMesh) {
        child.userData.interactive = config;
        this.interactives.push(child);
      }
    });
  }

  buildRoom() {
    const darkWallMat = new THREE.MeshStandardMaterial({
      color: '#171922',
      roughness: 0.92,
      metalness: 0.05
    });

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 12),
      new THREE.MeshStandardMaterial({ color: '#0c0d12', roughness: 0.95 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const backLeft = new THREE.Mesh(new THREE.BoxGeometry(5.2, 5.4, 0.14), darkWallMat);
    backLeft.position.set(-2.55, 2.7, -1.08);
    backLeft.receiveShadow = true;
    this.scene.add(backLeft);

    const backUnderWin = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.65, 0.14), darkWallMat);
    backUnderWin.position.set(1.9, 0.82, -1.08);
    this.scene.add(backUnderWin);

    const backAboveWin = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.2, 0.14), darkWallMat);
    backAboveWin.position.set(1.9, 4.9, -1.08);
    this.scene.add(backAboveWin);

    const backRightStrip = new THREE.Mesh(new THREE.BoxGeometry(1.5, 5.4, 0.14), darkWallMat);
    backRightStrip.position.set(3.45, 2.7, -1.08);
    this.scene.add(backRightStrip);

    const leftSide = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 5.4), darkWallMat);
    leftSide.position.set(-3.45, 2.7, 2.0);
    leftSide.rotation.y = Math.PI / 2;
    this.scene.add(leftSide);

    const wallpaperTex = createWallpaperTexture();
    const rightSide = new THREE.Mesh(
      new THREE.PlaneGeometry(7.5, 5.4),
      new THREE.MeshStandardMaterial({ map: wallpaperTex, roughness: 0.86, metalness: 0.04 })
    );
    rightSide.position.set(3.22, 2.7, 2.0);
    rightSide.rotation.y = -Math.PI / 2;
    this.scene.add(rightSide);

    const wallPoster = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 1.25),
      new THREE.MeshStandardMaterial({ map: createPosterTexture('wall'), roughness: 0.55 })
    );
    wallPoster.position.set(3.19, 2.95, 0.45);
    wallPoster.rotation.y = -Math.PI / 2;
    this.scene.add(wallPoster);

    // Pre-baked static Night City Skyline + lightweight 3D moving car headlights!
    const cityPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.5, 3.1),
      new THREE.MeshBasicMaterial({ map: createStaticCityTexture() })
    );
    cityPlane.position.set(1.42, 2.98, -1.55);
    this.scene.add(cityPlane);

    // 6 lightweight 3D traffic light streaks gliding across the elevated highway
    this.cityCars = [];
    const carGeo = new THREE.PlaneGeometry(0.11, 0.022);
    for (let i = 0; i < 6; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const car = new THREE.Mesh(
        carGeo,
        new THREE.MeshBasicMaterial({ color: dir > 0 ? '#ffd89a' : '#ff5f6d' })
      );
      car.position.set(0.1 + i * 0.48, 2.48 + (i % 2) * 0.045, -1.48);
      car.userData = { speed: dir * (0.35 + (i % 3) * 0.14) };
      this.scene.add(car);
      this.cityCars.push(car);
    }

    // Window frame + 2x2 mullions
    const frameMat = new THREE.MeshStandardMaterial({ color: '#1b1e28', roughness: 0.5, metalness: 0.5 });
    const winGroup = new THREE.Group();
    winGroup.position.set(1.38, 2.98, -1.05);

    const sill = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.1, 0.24), frameMat);
    sill.position.set(0, -1.36, 0.05);
    winGroup.add(sill);

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.1, 0.18), frameMat);
    topBar.position.set(0, 1.36, 0.02);
    winGroup.add(topBar);

    const vMullion = new THREE.Mesh(new THREE.BoxGeometry(0.075, 2.72, 0.09), frameMat);
    winGroup.add(vMullion);

    const hMullion = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.075, 0.09), frameMat);
    hMullion.position.set(0, 0.06, 0);
    winGroup.add(hMullion);
    this.scene.add(winGroup);

    // Curtains
    const curtainMat = new THREE.MeshStandardMaterial({ color: '#736557', roughness: 0.92, metalness: 0.02 });
    const pleatGeo = new THREE.CylinderGeometry(0.085, 0.095, 2.95, 8);
    [-0.08, 2.78].forEach((cx) => {
      for (let i = 0; i < 4; i++) {
        const pleat = new THREE.Mesh(pleatGeo, curtainMat);
        pleat.position.set(cx + (i - 1.5) * 0.09, 2.94, -0.94 + Math.sin(i) * 0.03);
        this.scene.add(pleat);
      }
    });

    // Warm fairy lights with soft glow sprites
    const bulbGeo = new THREE.SphereGeometry(0.022, 6, 6);
    const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff3d6' });
    const glowMat = new THREE.SpriteMaterial({
      map: this.warmGlowTex,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    for (let i = 0; i < 11; i++) {
      const fx = 0.22 + i * 0.23;
      const sag = Math.sin((i / 10) * Math.PI) * 0.05;
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(fx, 4.24 - sag, -0.94);
      this.scene.add(bulb);

      const halo = new THREE.Sprite(glowMat);
      halo.position.copy(bulb.position);
      halo.scale.set(0.18, 0.18, 1);
      this.scene.add(halo);
    }
  }

  buildDeskAndStand() {
    const woodTex = createWoodTexture();
    const deskMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.52, metalness: 0.06 });
    const darkLegMat = new THREE.MeshStandardMaterial({ color: '#1b1410', roughness: 0.72, metalness: 0.15 });

    const top = new THREE.Mesh(new THREE.BoxGeometry(4.05, 0.12, 1.72), deskMat);
    top.position.set(0.32, 1.44, 0.06);
    top.castShadow = true;
    top.receiveShadow = true;
    this.scene.add(top);

    const apron = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.14, 1.48), darkLegMat);
    apron.position.set(0.32, 1.32, 0.04);
    this.scene.add(apron);

    const legGeo = new THREE.BoxGeometry(0.11, 1.36, 0.11);
    [
      [-1.56, 0.68, -0.64],
      [2.2, 0.68, -0.64],
      [-1.56, 0.68, 0.76],
      [2.2, 0.68, 0.76]
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(legGeo, darkLegMat);
      leg.position.set(lx, ly, lz);
      this.scene.add(leg);
    });

    const sideStand = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 1.36, 1.32),
      new THREE.MeshStandardMaterial({ color: '#111218', roughness: 0.85 })
    );
    sideStand.position.set(-2.46, 0.68, -0.14);
    this.scene.add(sideStand);

    const bookColors = ['#1d4ed8', '#991b1b', '#e2e8f0'];
    const bookGeo = new THREE.BoxGeometry(0.62, 0.07, 0.45);
    bookColors.forEach((col, i) => {
      const book = new THREE.Mesh(bookGeo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.75 }));
      book.position.set(-2.05, 0.92 + i * 0.075, 0.36);
      book.rotation.y = (i - 1) * 0.04;
      this.scene.add(book);
    });
  }

  buildPegboardAndSignboard() {
    const signGroup = new THREE.Group();
    signGroup.position.set(-1.42, 3.36, -0.88);

    const signHousing = new THREE.Mesh(
      new THREE.BoxGeometry(2.38, 0.56, 0.16),
      new THREE.MeshStandardMaterial({ color: '#10131a', roughness: 0.45, metalness: 0.55 })
    );
    signGroup.add(signHousing);

    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.26, 0.46),
      new THREE.MeshBasicMaterial({ map: this.signRenderer.texture })
    );
    signFace.position.z = 0.082;
    signGroup.add(signFace);

    const trimMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.7, roughness: 0.35 });
    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.025, 0.18), trimMat);
    topTrim.position.y = 0.285;
    signGroup.add(topTrim);
    const botTrim = topTrim.clone();
    botTrim.position.y = -0.285;
    signGroup.add(botTrim);
    this.scene.add(signGroup);

    const { map: pegMap, bumpMap: pegBump } = createPegboardTextures();
    const pegboard = new THREE.Mesh(
      new THREE.BoxGeometry(2.38, 1.68, 0.045),
      new THREE.MeshStandardMaterial({
        map: pegMap,
        bumpMap: pegBump,
        bumpScale: 0.02,
        roughness: 0.62,
        metalness: 0.48
      })
    );
    pegboard.position.set(-1.42, 2.22, -0.97);
    this.scene.add(pegboard);

    const posterGeo = new THREE.PlaneGeometry(0.4, 0.52);
    const poster1 = new THREE.Mesh(posterGeo, new THREE.MeshStandardMaterial({ map: createPosterTexture('fullstack'), roughness: 0.48 }));
    poster1.position.set(-2.22, 2.62, -0.94);
    this.scene.add(poster1);

    const poster2 = new THREE.Mesh(posterGeo, new THREE.MeshStandardMaterial({ map: createPosterTexture('orbit'), roughness: 0.48 }));
    poster2.position.set(-1.74, 2.62, -0.94);
    this.scene.add(poster2);

    const sticky = new THREE.Mesh(
      new THREE.PlaneGeometry(0.21, 0.21),
      new THREE.MeshStandardMaterial({ map: createStickyNoteTexture('hi :)'), roughness: 0.82 })
    );
    sticky.position.set(-1.56, 2.15, -0.94);
    sticky.rotation.z = -0.05;
    this.scene.add(sticky);

    const keyTag = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.16, 0.015),
      new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.45 })
    );
    keyTag.position.set(-1.82, 2.12, -0.94);
    keyTag.rotation.z = 0.08;
    this.scene.add(keyTag);

    // Exploration Hardware Gadget
    this.explorationGroup = new THREE.Group();
    this.explorationGroup.position.set(-0.92, 2.34, -0.9);

    const caseMat = new THREE.MeshStandardMaterial({ color: '#1e1d1c', roughness: 0.5, metalness: 0.62 });
    const gadgetCase = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.09), caseMat);
    this.explorationGroup.add(gadgetCase);

    [-0.24, 0.24].forEach((tx) => {
      const tab = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.04), caseMat);
      tab.position.set(tx, 0.48, -0.01);
      this.explorationGroup.add(tab);
    });

    const gadgetFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.84, 0.84),
      new THREE.MeshBasicMaterial({ map: this.explorationRenderer.texture })
    );
    gadgetFace.position.z = 0.047;
    this.explorationGroup.add(gadgetFace);

    this.registerInteractive(gadgetCase, { id: 'exploration', label: 'Exploration', action: 'exploration' });
    this.registerInteractive(gadgetFace, { id: 'exploration', label: 'Exploration', action: 'exploration' });

    const makeArrowBtn = (colorHex, emissiveHex, arrowText, xPos, actionName, label) => {
      const btnCanvas = document.createElement('canvas');
      btnCanvas.width = 64;
      btnCanvas.height = 64;
      const bctx = btnCanvas.getContext('2d');
      bctx.fillStyle = colorHex;
      bctx.fillRect(0, 0, 64, 64);
      bctx.strokeStyle = 'rgba(255,255,255,0.45)';
      bctx.lineWidth = 4;
      bctx.strokeRect(4, 4, 56, 56);
      bctx.fillStyle = '#ffffff';
      bctx.font = '900 36px sans-serif';
      bctx.textAlign = 'center';
      bctx.textBaseline = 'middle';
      bctx.fillText(arrowText, 32, 34);
      const tex = new THREE.CanvasTexture(btnCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;

      const btnMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.125, 0.125, 0.036),
        new THREE.MeshStandardMaterial({
          map: tex,
          emissive: new THREE.Color(emissiveHex),
          emissiveIntensity: 0.45,
          roughness: 0.25,
          metalness: 0.1
        })
      );
      btnMesh.position.set(xPos, 0.195, 0.06);
      this.explorationGroup.add(btnMesh);
      this.registerInteractive(btnMesh, { id: actionName, label, action: actionName });
      return btnMesh;
    };

    this.expPrevBtn = makeArrowBtn('#2563eb', '#3b82f6', '←', 0.185, 'exploration-prev', 'Previous Slide');
    this.expNextBtn = makeArrowBtn('#dc2626', '#ef4444', '→', 0.325, 'exploration-next', 'Next Slide');

    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.011, 6, 6),
      new THREE.MeshBasicMaterial({ color: '#4ade80' })
    );
    led.position.set(0.415, 0.22, 0.052);
    this.explorationGroup.add(led);

    const charmGroup = new THREE.Group();
    charmGroup.position.set(0.48, 0.28, 0.02);
    const ringMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.25 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 12), ringMat);
    charmGroup.add(ring);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 6), ringMat);
    chain.position.y = -0.09;
    charmGroup.add(chain);
    const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.018, 14), ringMat);
    medallion.rotation.x = Math.PI / 2;
    medallion.scale.set(0.75, 1, 1.15);
    medallion.position.y = -0.19;
    charmGroup.add(medallion);
    this.keychainCharm = charmGroup;
    this.explorationGroup.add(charmGroup);

    this.scene.add(this.explorationGroup);
  }

  buildComputerStation() {
    const pcGroup = new THREE.Group();
    pcGroup.position.set(0.42, 1.5, -0.16);

    const chassisMat = new THREE.MeshStandardMaterial({ color: '#323744', roughness: 0.44, metalness: 0.46 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#111318', roughness: 0.6, metalness: 0.5 });

    const pcBase = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.36, 0.98), chassisMat);
    pcBase.position.set(0, 0.18, 0);
    pcBase.castShadow = true;
    pcBase.receiveShadow = true;
    pcGroup.add(pcBase);

    const pcFront = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.28, 0.04), darkMetalMat);
    pcFront.position.set(0, 0.18, 0.48);
    pcGroup.add(pcFront);

    const driveBay = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.05), chassisMat);
    driveBay.position.set(0.38, 0.2, 0.49);
    pcGroup.add(driveBay);

    const floppySlot = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.025, 0.06),
      new THREE.MeshBasicMaterial({ color: '#050608' })
    );
    floppySlot.position.set(0.38, 0.21, 0.495);
    pcGroup.add(floppySlot);

    const pwrLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.022, 0.02),
      new THREE.MeshBasicMaterial({ color: '#4ade80' })
    );
    pwrLed.position.set(0.38, 0.09, 0.5);
    pcGroup.add(pwrLed);

    this.diskLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.02, 0.02),
      new THREE.MeshBasicMaterial({ color: '#431407' })
    );
    this.diskLed.position.set(0.54, 0.16, 0.5);
    pcGroup.add(this.diskLed);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.12, 16), darkMetalMat);
    neck.position.set(0, 0.4, -0.02);
    pcGroup.add(neck);

    const crtOuter = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.02, 0.72), chassisMat);
    crtOuter.position.set(0, 0.96, -0.05);
    crtOuter.castShadow = true;
    pcGroup.add(crtOuter);

    const crtBack = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.78, 0.36), darkMetalMat);
    crtBack.position.set(0, 0.96, -0.54);
    pcGroup.add(crtBack);

    const handleMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.85, roughness: 0.22 });
    const handleTop = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.58, 8), handleMat);
    handleTop.rotation.z = Math.PI / 2;
    handleTop.position.set(0, 1.54, -0.04);
    pcGroup.add(handleTop);
    [-0.26, 0.26].forEach((hx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 8), handleMat);
      post.position.set(hx, 1.5, -0.04);
      pcGroup.add(post);
    });

    const bezelInner = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.84, 0.06), darkMetalMat);
    bezelInner.position.set(0, 0.98, 0.295);
    pcGroup.add(bezelInner);

    const crtScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.06, 0.76),
      new THREE.MeshBasicMaterial({ map: this.crtRenderer.texture })
    );
    crtScreen.position.set(0, 0.98, 0.328);
    pcGroup.add(crtScreen);

    // Subtle soft blue halo over CRT (cheap replacement for full-screen bloom!)
    const crtGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.blueGlowTex,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    crtGlow.position.set(0, 0.98, 0.36);
    crtGlow.scale.set(1.85, 1.35, 1);
    pcGroup.add(crtGlow);

    const coralTab = new THREE.Mesh(
      new THREE.PlaneGeometry(0.14, 0.09),
      new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.75 })
    );
    coralTab.position.set(-0.56, 1.38, 0.315);
    coralTab.rotation.z = -0.14;
    pcGroup.add(coralTab);

    const yellowTab = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 0.09),
      new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.75 })
    );
    yellowTab.position.set(0.55, 0.53, 0.315);
    yellowTab.rotation.z = 0.08;
    pcGroup.add(yellowTab);

    const smiley = new THREE.Mesh(
      new THREE.CircleGeometry(0.045, 14),
      new THREE.MeshBasicMaterial({ color: '#3b82f6' })
    );
    smiley.position.set(0.56, 0.7, 0.318);
    pcGroup.add(smiley);

    this.scene.add(pcGroup);

    this.registerInteractive(crtScreen, { id: 'crt', label: 'About Irsdev', action: 'about' });
    this.registerInteractive(crtOuter, { id: 'crt', label: 'About Irsdev', action: 'about' });

    // ABOUT Portrait Stand
    this.aboutCard = new THREE.Group();
    this.aboutCard.position.set(0.08, 1.71, 0.42);
    this.aboutCard.rotation.x = -0.16;

    const cardBacking = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.37, 0.025),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35, metalness: 0.25 })
    );
    this.aboutCard.add(cardBacking);

    const cardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.295, 0.345),
      new THREE.MeshStandardMaterial({ map: createAboutPolaroidTexture(), roughness: 0.3 })
    );
    cardFace.position.z = 0.014;
    this.aboutCard.add(cardFace);

    this.scene.add(this.aboutCard);
    this.registerInteractive(this.aboutCard, { id: 'about', label: 'About', action: 'about' });
  }

  buildWorksRack() {
    this.worksGroup = new THREE.Group();
    this.worksGroup.position.set(1.5, 1.5, 0.06);

    const rackMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.4, metalness: 0.65 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.56), rackMat);
    base.position.y = 0.025;
    this.worksGroup.add(base);

    const sideGeo = new THREE.BoxGeometry(0.035, 0.26, 0.54);
    [-0.26, 0.26].forEach((sx) => {
      const side = new THREE.Mesh(sideGeo, rackMat);
      side.position.set(sx, 0.14, 0);
      this.worksGroup.add(side);
    });

    const counterFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.48, 0.115),
      new THREE.MeshBasicMaterial({ map: createWorksCounterTexture() })
    );
    counterFace.position.set(0, 0.09, 0.285);
    this.worksGroup.add(counterFace);

    this.cartridges = [];
    const bodyGeo = new THREE.BoxGeometry(0.42, 0.34, 0.042);
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#1e2430', roughness: 0.45, metalness: 0.25 });
    const labelGeo = new THREE.BoxGeometry(0.32, 0.22, 0.046);
    const shutterGeo = new THREE.BoxGeometry(0.16, 0.08, 0.048);
    const shutterMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.25 });

    const count = PROJECTS.length;
    const zSpan = 0.38;
    PROJECTS.forEach((proj, idx) => {
      const cart = new THREE.Group();
      const tPos = count > 1 ? idx / (count - 1) : 0.5;
      cart.position.set(0, 0.22, -zSpan / 2 + tPos * zSpan);
      cart.userData.baseY = 0.22;

      cart.add(new THREE.Mesh(bodyGeo, bodyMat));

      const labelSticker = new THREE.Mesh(
        labelGeo,
        new THREE.MeshStandardMaterial({
          color: proj.folderColor,
          emissive: new THREE.Color(proj.folderColor),
          emissiveIntensity: 0.2,
          roughness: 0.4
        })
      );
      labelSticker.position.y = 0.03;
      cart.add(labelSticker);

      const shutter = new THREE.Mesh(shutterGeo, shutterMat);
      shutter.position.set(0.06, 0.13, 0);
      cart.add(shutter);

      this.worksGroup.add(cart);
      this.cartridges.push(cart);
    });

    this.scene.add(this.worksGroup);
    this.registerInteractive(this.worksGroup, { id: 'works', label: `Works (${PROJECTS.length} Projects)`, action: 'works' });
  }

  buildDeskAccessories() {
    // 1. Flip Clock
    const clockGroup = new THREE.Group();
    clockGroup.position.set(-1.14, 1.69, -0.15);

    const clockBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.36, 0.24),
      new THREE.MeshStandardMaterial({ color: '#171a22', roughness: 0.5, metalness: 0.4 })
    );
    clockGroup.add(clockBody);

    const clockFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.7, 0.31),
      new THREE.MeshBasicMaterial({ map: this.clockRenderer.texture })
    );
    clockFace.position.z = 0.122;
    clockGroup.add(clockFace);
    this.scene.add(clockGroup);

    // 2. Steaming Coffee Cup
    const cupGroup = new THREE.Group();
    cupGroup.position.set(-0.54, 1.5, 0.05);

    const ceramicMat = new THREE.MeshStandardMaterial({ color: '#c4b8ad', roughness: 0.32, metalness: 0.08 });
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.026, 16), ceramicMat);
    saucer.position.y = 0.013;
    cupGroup.add(saucer);

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.105, 0.17, 16), ceramicMat);
    cup.position.y = 0.105;
    cupGroup.add(cup);

    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 6, 12, Math.PI * 1.3), ceramicMat);
    handle.position.set(0.135, 0.11, 0);
    handle.rotation.z = -Math.PI * 0.65;
    cupGroup.add(handle);

    const coffeeSurface = new THREE.Mesh(
      new THREE.CircleGeometry(0.132, 16),
      new THREE.MeshStandardMaterial({ color: '#3b1f0e', roughness: 0.18 })
    );
    coffeeSurface.rotation.x = -Math.PI / 2;
    coffeeSurface.position.y = 0.176;
    cupGroup.add(coffeeSurface);

    const steamTex = createSteamSpriteTexture();
    this.steamParticles = [];
    for (let i = 0; i < 4; i++) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0.25, depthWrite: false })
      );
      sprite.position.set(0, 0.24 + i * 0.14, 0);
      sprite.scale.set(0.18, 0.22, 1);
      sprite.userData.phase = i / 4;
      cupGroup.add(sprite);
      this.steamParticles.push(sprite);
    }
    this.scene.add(cupGroup);

    // 3. Message Envelope
    this.messageGroup = new THREE.Group();
    this.messageGroup.position.set(-1.18, 1.512, 0.48);
    this.messageGroup.rotation.y = 0.12;

    const envMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.022, 0.36),
      new THREE.MeshStandardMaterial({ map: createEnvelopeTexture(), roughness: 0.72 })
    );
    this.messageGroup.add(envMesh);

    const msgSign = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.14),
      new THREE.MeshBasicMaterial({ map: createMessageSignTexture(), transparent: true, depthWrite: false })
    );
    msgSign.position.set(0, 0.12, -0.04);
    this.messageSignMesh = msgSign;
    this.messageGroup.add(msgSign);

    this.scene.add(this.messageGroup);
    this.registerInteractive(this.messageGroup, { id: 'message', label: 'Message Me', action: 'message' });

    // 4. Resume Sheet
    this.resumeGroup = new THREE.Group();
    this.resumeGroup.position.set(1.82, 1.512, 0.5);
    this.resumeGroup.rotation.y = -0.14;

    const resumeSheet = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.018, 0.68),
      new THREE.MeshStandardMaterial({ map: createResumePaperTexture(), roughness: 0.78 })
    );
    this.resumeGroup.add(resumeSheet);
    this.scene.add(this.resumeGroup);
    this.registerInteractive(this.resumeGroup, { id: 'resume', label: 'Resume / CV', action: 'resume' });

    // 5. Red Arcade Lamp Button
    this.arcadeBtnGroup = new THREE.Group();
    this.arcadeBtnGroup.position.set(1.22, 1.5, 0.52);

    const btnBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.135, 0.055, 16),
      new THREE.MeshStandardMaterial({ color: '#181b22', roughness: 0.4, metalness: 0.6 })
    );
    btnBase.position.y = 0.027;
    this.arcadeBtnGroup.add(btnBase);

    this.arcadeCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.088, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({
        color: '#ef4444',
        emissive: '#dc2626',
        emissiveIntensity: 0.55,
        roughness: 0.2
      })
    );
    this.arcadeCap.position.y = 0.045;
    this.arcadeBtnGroup.add(this.arcadeCap);

    this.scene.add(this.arcadeBtnGroup);
    this.registerInteractive(this.arcadeBtnGroup, { id: 'lamp-toggle', label: 'Toggle Desk Lamp', action: 'lamp-toggle' });

    // 6. GPU-Spun CD Player (ZERO per-frame canvas redraws!)
    this.cdGroup = new THREE.Group();
    this.cdGroup.position.set(-2.06, 1.62, -0.14);

    const cdBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.52, 0.54),
      new THREE.MeshStandardMaterial({ color: '#1a1e28', roughness: 0.42, metalness: 0.5 })
    );
    this.cdGroup.add(cdBody);

    const cdWindow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.64, 0.34),
      new THREE.MeshBasicMaterial({ color: '#0d111a' })
    );
    cdWindow.position.set(0, 0.055, 0.272);
    this.cdGroup.add(cdWindow);

    // Real 3D Disc spun purely on GPU
    this.cdDiscMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.155, 24),
      new THREE.MeshBasicMaterial({ map: createCDDiscTexture() })
    );
    this.cdDiscMesh.position.set(0, 0.055, 0.276);
    this.cdGroup.add(this.cdDiscMesh);

    const cdStatusFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.64, 0.1),
      new THREE.MeshBasicMaterial({ map: this.cdStatusRenderer.texture })
    );
    cdStatusFace.position.set(0, -0.18, 0.274);
    this.cdGroup.add(cdStatusFace);

    this.scene.add(this.cdGroup);
    this.registerInteractive(this.cdGroup, { id: 'audio-toggle', label: 'Lukrembo — Rose', action: 'audio-toggle' });
  }

  buildHologram() {
    const holoBaseGroup = new THREE.Group();
    holoBaseGroup.position.set(2.08, 1.5, -0.14);

    const puck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.165, 0.075, 16),
      new THREE.MeshStandardMaterial({ color: '#181c24', roughness: 0.35, metalness: 0.7 })
    );
    puck.position.y = 0.038;
    holoBaseGroup.add(puck);

    const emitterLens = new THREE.Mesh(
      new THREE.CircleGeometry(0.095, 16),
      new THREE.MeshBasicMaterial({ color: '#e0f2fe' })
    );
    emitterLens.rotation.x = -Math.PI / 2;
    emitterLens.position.y = 0.078;
    holoBaseGroup.add(emitterLens);

    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.65, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0.085,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    cone.rotation.x = Math.PI;
    cone.position.y = 0.42;
    holoBaseGroup.add(cone);

    // Lightweight additive glow sprite behind hologram "I"
    const holoGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.cyanGlowTex,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    holoGlow.position.y = 0.56;
    holoGlow.scale.set(0.95, 0.95, 1);
    holoBaseGroup.add(holoGlow);

    this.holoPivot = new THREE.Group();
    this.holoPivot.position.y = 0.56;

    const pts = [];
    const sampleBox = (cx, cy, cz, sx, sy, sz, count) => {
      for (let i = 0; i < count; i++) {
        pts.push(
          cx + (Math.random() - 0.5) * sx,
          cy + (Math.random() - 0.5) * sy,
          cz + (Math.random() - 0.5) * sz
        );
      }
    };

    sampleBox(0, 0, 0, 0.11, 0.54, 0.08, 220);
    sampleBox(0, 0.25, 0, 0.34, 0.085, 0.08, 110);
    sampleBox(0, -0.25, 0, 0.34, 0.085, 0.08, 110);

    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const r = 0.3 + (Math.random() - 0.5) * 0.025;
      pts.push(Math.cos(a) * r, Math.sin(a) * 0.06, Math.sin(a) * r);
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const pMat = new THREE.PointsMaterial({
      color: '#bae6fd',
      size: 0.022,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.holoPivot.add(new THREE.Points(pGeo, pMat));

    const wireMat = new THREE.MeshBasicMaterial({
      color: '#7dd3fc',
      wireframe: true,
      transparent: true,
      opacity: 0.25
    });
    const stemWire = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.54, 0.08), wireMat);
    const topWire = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.085, 0.08), wireMat);
    topWire.position.y = 0.25;
    const botWire = topWire.clone();
    botWire.position.y = -0.25;
    this.holoPivot.add(stemWire, topWire, botWire);

    holoBaseGroup.add(this.holoPivot);
    this.scene.add(holoBaseGroup);
  }

  buildDeskLamp() {
    const lampGroup = new THREE.Group();
    lampGroup.position.set(2.68, 0, -0.25);

    const metalMat = new THREE.MeshStandardMaterial({ color: '#1e2128', roughness: 0.42, metalness: 0.72 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.06, 16), metalMat);
    base.position.y = 0.03;
    lampGroup.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 3.2, 8), metalMat);
    pole.position.y = 1.62;
    lampGroup.add(pole);

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.72, 8), metalMat);
    arm.position.set(-0.22, 3.04, 0.12);
    arm.rotation.z = 0.72;
    arm.rotation.x = 0.3;
    lampGroup.add(arm);

    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.34, 16, 1, true),
      new THREE.MeshStandardMaterial({ color: '#14171f', roughness: 0.45, metalness: 0.65, side: THREE.DoubleSide })
    );
    shade.position.set(-0.42, 2.86, 0.26);
    shade.rotation.z = -0.45;
    shade.rotation.x = 0.22;
    lampGroup.add(shade);

    this.lampBulbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#ffd99e' })
    );
    this.lampBulbMesh.position.set(-0.4, 2.81, 0.27);
    lampGroup.add(this.lampBulbMesh);

    this.lampGlowSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.warmGlowTex,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    this.lampGlowSprite.position.set(-0.4, 2.78, 0.27);
    this.lampGlowSprite.scale.set(0.65, 0.65, 1);
    lampGroup.add(this.lampGlowSprite);

    this.scene.add(lampGroup);
  }

  buildPlantAndChair() {
    const plantGroup = new THREE.Group();
    plantGroup.position.set(-2.78, 1.36, -0.22);

    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.14, 0.32, 14),
      new THREE.MeshStandardMaterial({ color: '#6b3a24', roughness: 0.85 })
    );
    pot.position.y = 0.16;
    plantGroup.add(pot);

    const leafMat = new THREE.MeshStandardMaterial({ color: '#1f4d2e', roughness: 0.68, side: THREE.DoubleSide });
    const leafGeo = new THREE.SphereGeometry(0.13, 8, 6);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.scale.set(1.4, 0.22, 0.85);
      leaf.position.set(Math.cos(a) * 0.16, 0.36 + (i % 3) * 0.08, Math.sin(a) * 0.16);
      leaf.rotation.y = -a;
      leaf.rotation.z = 0.35 + (i % 2) * 0.25;
      plantGroup.add(leaf);
    }
    this.scene.add(plantGroup);

    const chairGroup = new THREE.Group();
    chairGroup.position.set(0.86, 0.62, 1.72);
    chairGroup.rotation.y = -0.18;

    const backrest = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.92, 0.12),
      new THREE.MeshStandardMaterial({ color: '#11141c', roughness: 0.72, metalness: 0.18 })
    );
    backrest.position.y = 0.56;
    chairGroup.add(backrest);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 0.04, 0.14),
      new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.7, roughness: 0.3 })
    );
    trim.position.y = 1.02;
    chairGroup.add(trim);

    this.scene.add(chairGroup);
  }

  bindEvents() {
    this._onPointerMove = (e) => {
      if (this.paused) return;
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
      this.ndc.set(this.mouse.x, this.mouse.y);

      // Throttle raycasting to ~30 Hz (saves CPU!)
      const now = performance.now();
      if (now - this.lastRaycastTime > 32) {
        this.lastRaycastTime = now;
        this.updateHover(e.clientX, e.clientY);
      } else if (this.hoveredItem && this.callbacks.onHoverMove) {
        this.callbacks.onHoverMove(e.clientX, e.clientY);
      }
    };

    this._onClick = (e) => {
      if (this.paused || this.touchMoved || e.target !== this.renderer.domElement) return;
      this.ndc.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
      this.raycaster.setFromCamera(this.ndc, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactives, false);
      if (hits.length > 0) {
        const info = hits[0].object.userData.interactive;
        if (info && this.callbacks.onInteract) {
          this.callbacks.onInteract(info.action);
        }
      }
    };

    this._onTouchStart = (e) => {
      if (this.paused || e.target !== this.renderer.domElement || e.touches.length !== 1) return;
      this.touchDragging = true;
      this.touchMoved = false;
      this.touchStartX = e.touches[0].clientX;
      this.touchStartY = e.touches[0].clientY;
      this.touchStartPanX = this.panTargetX;
    };

    this._onTouchMove = (e) => {
      if (!this.touchDragging || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - this.touchStartX;
      const dy = e.touches[0].clientY - this.touchStartY;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        this.touchMoved = true;
      }
      if (this.currentView === 'desk' && window.innerWidth / window.innerHeight < 1.05) {
        const panScale = 3.8 / Math.max(320, window.innerWidth);
        this.panTargetX = THREE.MathUtils.clamp(
          this.touchStartPanX - dx * panScale,
          -1.65,
          1.45
        );
      }
    };

    this._onTouchEnd = () => {
      this.touchDragging = false;
      setTimeout(() => {
        this.touchMoved = false;
      }, 60);
    };

    this._onResize = () => this.onResize();
    this._onVisibility = () => {
      if (document.hidden) {
        this.stopLoop();
      } else if (!this.paused) {
        this.clock.getDelta();
        this.startLoop();
      }
    };

    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('click', this._onClick);
    window.addEventListener('touchstart', this._onTouchStart, { passive: true });
    window.addEventListener('touchmove', this._onTouchMove, { passive: true });
    window.addEventListener('touchend', this._onTouchEnd, { passive: true });
    window.addEventListener('resize', this._onResize);
    document.addEventListener('visibilitychange', this._onVisibility);
  }

  updateHover(clientX, clientY) {
    if (this.currentView !== 'desk' && this.currentView !== 'exploration') return;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactives, false);
    const hitInfo = hits.length > 0 ? hits[0].object.userData.interactive : null;

    const prevId = this.hoveredItem ? this.hoveredItem.id : null;
    const nextId = hitInfo ? hitInfo.id : null;

    if (prevId !== nextId) {
      this.hoveredItem = hitInfo;
      this.renderer.domElement.style.cursor = hitInfo ? 'pointer' : 'default';
      if (this.callbacks.onHoverChange) {
        this.callbacks.onHoverChange(hitInfo, clientX, clientY);
      }
    } else if (hitInfo && this.callbacks.onHoverMove) {
      this.callbacks.onHoverMove(clientX, clientY);
    }
  }

  setPaused(flag) {
    this.paused = flag;
    if (flag) {
      this.stopLoop();
    } else if (!document.hidden) {
      this.clock.getDelta();
      this.startLoop();
    }
  }

  setView(viewName) {
    this.currentView = viewName;
    if (viewName !== 'desk') {
      this.panTargetX = 0;
    }
    const preset = CAMERA_PRESETS[viewName] || CAMERA_PRESETS.desk;
    this.camPosTarget.copy(preset.pos);
    this.camLookTarget.copy(preset.target);
    this.adjustCameraForAspect();
  }

  setCRTMode(mode) {
    this.crtRenderer.setMode(mode);
  }

  setExplorationIndex(index) {
    this.explorationRenderer.setIndex(index);
  }

  setAudioPlaying(isPlaying) {
    this.audioPlaying = isPlaying;
    this.cdStatusRenderer.setPlaying(isPlaying);
  }

  toggleLamp() {
    this.warmLampOn = !this.warmLampOn;
    if (this.arcadeCap) {
      this.arcadeCap.position.y = 0.032;
      setTimeout(() => {
        if (this.arcadeCap) this.arcadeCap.position.y = 0.045;
      }, 120);
    }
    return this.warmLampOn;
  }

  adjustCameraForAspect() {
    const rawAspect = window.innerWidth / Math.max(1, window.innerHeight);
    const isPortraitPhone = rawAspect < 0.92;
    const preset = CAMERA_PRESETS[this.currentView] || CAMERA_PRESETS.desk;

    this.camPosTarget.copy(preset.pos);
    this.camLookTarget.copy(preset.target);

    if (!isPortraitPhone) {
      this.panTargetX = 0;
    }

    // On portrait phones, frame desk closer (~3.15 units wide) so CRT & props stay crisp,
    // and user can swipe left/right to explore the entire desk naturally!
    let targetWidth = preset.minVisibleWidth;
    if (isPortraitPhone) {
      if (this.currentView === 'desk') {
        targetWidth = 3.15;
        this.camPosTarget.y = 2.24;
        this.camLookTarget.y = 2.08;
      } else if (this.currentView === 'exploration') {
        targetWidth = 1.24;
        this.camPosTarget.y = 2.16;
        this.camLookTarget.y = 2.16;
      }
    }

    if (targetWidth) {
      const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
      const baseDist = Math.max(0.5, preset.pos.z - preset.target.z);
      const visibleWidthAtBase = 2 * baseDist * Math.tan(vFovRad / 2) * rawAspect;
      if (visibleWidthAtBase < targetWidth) {
        const requiredDist =
          targetWidth / (2 * Math.tan(vFovRad / 2) * Math.max(0.42, rawAspect));
        this.camPosTarget.z = preset.target.z + requiredDist;
      }
    }
  }

  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const maxDpr = w < 768 ? 1.25 : 1.5;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.adjustCameraForAspect();
  }

  startLoop() {
    if (this.rafId !== null || this.isDisposed) return;
    const tick = () => {
      if (this.isDisposed || this.paused) {
        this.rafId = null;
        return;
      }
      this.rafId = requestAnimationFrame(tick);
      this.renderFrame();
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  renderFrame() {
    const dt = Math.min(0.05, this.clock.getDelta());
    this.elapsed += dt;
    const t = this.elapsed;

    // Dirty-checked texture updates (almost ZERO canvas work per frame!)
    this.signRenderer.update(t);
    this.crtRenderer.update(t, dt);
    this.clockRenderer.update();
    this.explorationRenderer.update(t, this.currentView === 'exploration');

    // Pure GPU animations (super cheap!)
    if (this.cdDiscMesh) {
      this.cdDiscMesh.rotation.z -= dt * (this.audioPlaying ? 2.4 : 0.25);
    }

    for (let i = 0; i < this.cityCars.length; i++) {
      const car = this.cityCars[i];
      car.position.x += car.userData.speed * dt;
      if (car.position.x > 3.1) car.position.x = -0.25;
      else if (car.position.x < -0.25) car.position.x = 3.1;
    }

    // Smooth camera lerp + pointer parallax + mobile swipe pan
    const lerpFactor = 1 - Math.exp(-5.4 * dt);
    this.panX += (this.panTargetX - this.panX) * lerpFactor;

    const isTouchWidth = window.innerWidth < 768;
    const parallaxStrength = isTouchWidth ? 0 : this.currentView === 'desk' ? 0.14 : 0.025;
    this.desiredPos.copy(this.camPosTarget);
    this.desiredPos.x += this.panX + this.mouse.x * parallaxStrength;
    this.desiredPos.y += this.mouse.y * parallaxStrength * 0.5;

    this.desiredLook.copy(this.camLookTarget);
    this.desiredLook.x += this.panX;

    this.camera.position.lerp(this.desiredPos, lerpFactor);
    this.camLookCurrent.lerp(this.desiredLook, lerpFactor);
    this.camera.lookAt(this.camLookCurrent);

    if (this.holoPivot) {
      this.holoPivot.rotation.y = t * 0.72;
      this.holoPivot.position.y = 0.56 + Math.sin(t * 2.1) * 0.026;
    }

    if (this.keychainCharm) {
      this.keychainCharm.rotation.z = Math.sin(t * 1.45) * 0.065;
    }

    for (let i = 0; i < this.steamParticles.length; i++) {
      const sprite = this.steamParticles[i];
      const progress = (t * 0.24 + sprite.userData.phase) % 1;
      sprite.position.y = 0.22 + progress * 0.58;
      sprite.position.x = Math.sin(progress * Math.PI * 2 + sprite.userData.phase * 6) * 0.04;
      sprite.material.opacity = Math.sin(progress * Math.PI) * 0.24;
      const s = 0.12 + progress * 0.2;
      sprite.scale.set(s, s * 1.25, 1);
    }

    const worksHovered = this.hoveredItem && this.hoveredItem.id === 'works';
    for (let i = 0; i < this.cartridges.length; i++) {
      const cart = this.cartridges[i];
      const targetY = cart.userData.baseY + (worksHovered ? 0.065 + i * 0.015 : 0);
      cart.position.y += (targetY - cart.position.y) * Math.min(1, dt * 10);
    }

    if (this.messageSignMesh) {
      const msgHovered = this.hoveredItem && this.hoveredItem.id === 'message';
      const targetY = (msgHovered ? 0.16 : 0.12) + Math.sin(t * 2.5) * 0.01;
      this.messageSignMesh.position.y += (targetY - this.messageSignMesh.position.y) * Math.min(1, dt * 8);
    }

    const targetLampIntensity = this.warmLampOn ? 7.5 : 0.6;
    const targetFillIntensity = this.warmLampOn ? 2.2 : 0.35;
    this.lampLight.intensity += (targetLampIntensity - this.lampLight.intensity) * Math.min(1, dt * 6);
    this.deskWarmFill.intensity += (targetFillIntensity - this.deskWarmFill.intensity) * Math.min(1, dt * 6);
    if (this.lampBulbMesh) {
      this.lampBulbMesh.material.color.set(this.warmLampOn ? '#ffd99e' : '#334155');
    }
    if (this.lampGlowSprite) {
      this.lampGlowSprite.material.opacity = this.warmLampOn ? 0.68 : 0.05;
    }

    if (this.diskLed) {
      const reading = this.crtRenderer.mode === 'reading';
      this.diskLed.visible = reading ? Math.floor(t * 14) % 2 === 0 : true;
      this.diskLed.material.color.set(reading ? '#fb923c' : '#431407');
    }

    // Direct WebGL render (no heavy multi-pass bloom overhead!)
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.isDisposed = true;
    this.stopLoop();
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('click', this._onClick);
    window.removeEventListener('touchstart', this._onTouchStart);
    window.removeEventListener('touchmove', this._onTouchMove);
    window.removeEventListener('touchend', this._onTouchEnd);
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibility);
    this.renderer.dispose();
  }
}
