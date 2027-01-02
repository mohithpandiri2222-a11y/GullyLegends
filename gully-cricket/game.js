/* =====================================================================
   GULLY CRICKET — Complete 2D Cartoon Indian Street Cricket Game
   Pure HTML5 Canvas • Vanilla JS • Web Audio API • LocalStorage
   ===================================================================== */
(() => {
  'use strict';

  // ---------- CONSTANTS & WORLD GEOMETRY ----------
  const WORLD_W = 2280;
  const WORLD_H = 720;
  const GROUND_Y = 548;
  const STUMPS_X = 215;
  const STUMP_H = 74;
  const BATSMAN_X = 266;
  const IMPACT_X = 304;
  const KEEPER_X = 122;
  const BOWL_START_X = 955;
  const BOWL_RELEASE_X = 835;
  const BOUNDARY_X = 1620;
  const GRAVITY = 1360;
  const HIT_GRAVITY = 940; // Slightly floatier cartoon tennis-ball arc for juicy 4s & 6s!
  const MAX_OVERS = 2;
  const BALLS_PER_OVER = 6;
  const MAX_BALLS = MAX_OVERS * BALLS_PER_OVER;
  const MAX_WICKETS = 3;
  const ENDLESS_WICKETS = 10;
  const STORAGE_KEY = 'gully_cricket_save_v1';
  const AUNTY_EVENT_DURATION = 5.0; // Exactly 5-second interruption pause!

  const AUNTY_DIALOGUES = [
    'AYY! ENOUGH OF YOUR CRICKET! HOW MANY TIMES HAVE I TOLD YOU?',
    'GO PLAY SOMEWHERE ELSE!',
    'YOU BROKE MY PEACE!',
    'I AM CALLING YOUR PARENTS!',
    'STOP HITTING THE BALL HERE!'
  ];

  // Five distinct playable Indian street-cricket maps!
  const MAPS = {
    classic: {
      id: 'classic',
      name: 'Classic Indian Gully',
      shortName: 'Classic Gully',
      desc: 'Narrow residential lane, colourful houses, scooters, water tanks & electric wires.',
      skyTop: '#38bdf8',
      skyMid: '#8ce0fb',
      skyBot: '#ffd089',
      skyFill: '#38bdf8',
      sunColor: '#fff9c4',
      roadTop: '#6b7280',
      roadMid: '#58606d',
      roadBot: '#414954',
      pitchTop: '#d6c3a5',
      pitchBot: '#baa382',
      curbA: '#f8fafc',
      curbB: '#f97316',
      saree: '#db2777',
      sareeBorder: '#facc15',
      aunty: { x: 1131, y: GROUND_Y - 130 },
      window: { x: 1090, y: GROUND_Y - 216, w: 82, h: 86 },
      vehicles: ['bike1', 'scooter', 'bike2', 'auto'],
      hasWires: true
    },
    apartment: {
      id: 'apartment',
      name: 'Apartment Street',
      shortName: 'Apartment St',
      desc: 'Modern apartment towers, balconies, parked cars, bikes & security cabin.',
      skyTop: '#0ea5e9',
      skyMid: '#bae6fd',
      skyBot: '#e0f2fe',
      skyFill: '#0ea5e9',
      sunColor: '#fef9c3',
      roadTop: '#475569',
      roadMid: '#334155',
      roadBot: '#1e293b',
      pitchTop: '#cbd5e1',
      pitchBot: '#94a3b8',
      curbA: '#facc15',
      curbB: '#1e293b',
      saree: '#0d9488',
      sareeBorder: '#fde047',
      aunty: { x: 1129, y: GROUND_Y - 130 },
      window: { x: 1086, y: GROUND_Y - 218, w: 86, h: 88 },
      vehicles: ['car1', 'bike2', 'car2'],
      hasWires: false
    },
    village: {
      id: 'village',
      name: 'Village Cricket',
      shortName: 'Village',
      desc: 'Tiled-roof village houses, coconut palms, lush greenery & open mud road.',
      skyTop: '#22a7f0',
      skyMid: '#9de5ff',
      skyBot: '#fff3c4',
      skyFill: '#22a7f0',
      sunColor: '#fff59d',
      roadTop: '#c28d52',
      roadMid: '#a9733d',
      roadBot: '#8b5a2b',
      pitchTop: '#e3c08f',
      pitchBot: '#cc9f67',
      curbA: '#65a30d',
      curbB: '#4d7c0f',
      saree: '#ea580c',
      sareeBorder: '#fef08a',
      aunty: { x: 1134, y: GROUND_Y - 128 },
      window: { x: 1094, y: GROUND_Y - 208, w: 80, h: 80 },
      vehicles: ['bike1', 'tractor'],
      hasWires: false
    },
    market: {
      id: 'market',
      name: 'Market Street',
      shortName: 'Market St',
      desc: 'Busy bazaar with grocery shops, fresh sabzi stalls, tea shop & bright signs.',
      skyTop: '#3b82f6',
      skyMid: '#93c5fd',
      skyBot: '#fed7aa',
      skyFill: '#3b82f6',
      sunColor: '#ffecb3',
      roadTop: '#64748b',
      roadMid: '#52525b',
      roadBot: '#3f3f46',
      pitchTop: '#d6c1a3',
      pitchBot: '#b59c7b',
      curbA: '#ef4444',
      curbB: '#fef9c3',
      saree: '#7c3aed',
      sareeBorder: '#facc15',
      aunty: { x: 1129, y: GROUND_Y - 130 },
      window: { x: 1088, y: GROUND_Y - 216, w: 82, h: 86 },
      vehicles: ['scooter', 'bike2'],
      hasWires: true
    }
  };
  const MAP_ORDER = ['classic', 'apartment', 'village', 'market'];

  // Grounded streetlamp pole X positions for maps that use street lights at night
  const STREET_LAMP_POLES = {
    apartment: [220, 620, 1020, 1400, 1820],
    market: [220, 620, 1020, 1400, 1820]
  };

  const DIFFICULTIES = {
    rookie: {
      label: 'Rookie',
      speedMin: 465,
      speedMax: 575,
      targetMin: 16,
      targetMax: 20,
      catchSkill: 0.78,
      fieldSpeed: 225,
      deliveryPool: ['GOOD', 'GOOD', 'FULL', 'SLOWER', 'SHORT']
    },
    pro: {
      label: 'Gully Pro',
      speedMin: 550,
      speedMax: 695,
      targetMin: 22,
      targetMax: 27,
      catchSkill: 0.96,
      fieldSpeed: 270,
      deliveryPool: ['GOOD', 'FULL', 'SHORT', 'SLOWER', 'FAST', 'CUTTER']
    },
    legend: {
      label: 'Legend',
      speedMin: 635,
      speedMax: 795,
      targetMin: 28,
      targetMax: 35,
      catchSkill: 1.08,
      fieldSpeed: 315,
      deliveryPool: ['GOOD', 'FULL', 'SHORT', 'SLOWER', 'FAST', 'FAST', 'CUTTER', 'FULL']
    }
  };

  // Interactive street props (physical collision + animation!)
  const PROPS = {
    scooter: { x: 1265, y: GROUND_Y, w: 92, h: 66, shake: 0, cooldown: 0 },
    bike1: { x: 560, y: GROUND_Y - 12, w: 78, h: 52, shake: 0, cooldown: 0 },
    bike2: { x: 1500, y: GROUND_Y - 4, w: 78, h: 52, shake: 0, cooldown: 0 },
    auto: { x: 1795, y: GROUND_Y - 4, w: 145, h: 108, shake: 0, cooldown: 0 },
    car1: { x: 1275, y: GROUND_Y, w: 138, h: 64, shake: 0, cooldown: 0 },
    car2: { x: 1785, y: GROUND_Y - 2, w: 144, h: 66, shake: 0, cooldown: 0 },
    tractor: { x: 1320, y: GROUND_Y - 2, w: 130, h: 82, shake: 0, cooldown: 0 }
  };
  const PROP_LIST = Object.values(PROPS);

  const POLES = [460, 1040, 1620, 2120];
  const WIRE_ANCHORS_Y = [152, 174, 196];
  const WEATHER_TYPES = ['sunny', 'cloudy', 'rain', 'night'];
  const WEATHER_META = {
    sunny: { label: '☀️ SUNNY' },
    cloudy: { label: '☁️ CLOUDY' },
    rain: { label: '🌧️ RAIN' },
    night: { label: '🌙 NIGHT' }
  };

  // ---------- PERSISTENT STORAGE ----------
  const defaultSave = {
    settings: {
      sfx: true,
      crowd: true,
      guide: true,
      vibrate: true,
      difficulty: 'pro',
      selectedMap: 'classic',
      weather: 'auto'
    },
    stats: {
      matches: 0,
      wins: 0,
      totalRuns: 0,
      totalFours: 0,
      totalSixes: 0,
      highScore: 0,
      endlessHighScore: 0
    }
  };

  let save = loadSave();

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredCloneSafe(defaultSave);
      const parsed = JSON.parse(raw);
      return {
        settings: Object.assign({}, defaultSave.settings, parsed.settings || {}),
        stats: Object.assign({}, defaultSave.stats, parsed.stats || {})
      };
    } catch {
      return structuredCloneSafe(defaultSave);
    }
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      // ignore quota / restricted storage
    }
  }

  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // ---------- PROCEDURAL WEB AUDIO ENGINE ----------
  const Sound = (() => {
    let ctx = null;
    let noiseBuffer = null;

    function ensure() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function ensureNoiseBuffer() {
      if (!ctx) return null;
      if (!noiseBuffer) {
        const len = Math.floor(ctx.sampleRate * 1.4);
        noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      return noiseBuffer;
    }

    function isReady() {
      return !!ctx;
    }

    function canSfx() {
      return save.settings.sfx && !!ensure();
    }

    function canCrowd() {
      return save.settings.crowd && !!ensure();
    }

    function tone(freqStart, freqEnd, dur, type, vol, delay = 0) {
      if (!ctx) return;
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, t);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(25, freqEnd), t + dur);
      }
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }

    function noise(dur, filterFreq, q, vol, type = 'bandpass', delay = 0) {
      if (!ctx) return;
      const buf = ensureNoiseBuffer();
      if (!buf) return;
      const t = ctx.currentTime + delay;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.setValueAtTime(filterFreq, t);
      filter.Q.setValueAtTime(q, t);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(t);
      src.stop(t + dur + 0.03);
    }

    return {
      unlock: ensure,
      warm() {
        ensure();
        ensureNoiseBuffer();
      },
      isReady,
      clickIfReady() {
        if (ctx && save.settings.sfx) {
          if (ctx.state === 'suspended') ctx.resume().catch(() => {});
          tone(560, 760, 0.06, 'triangle', 0.14);
        }
      },
      click() {
        if (!canSfx()) return;
        tone(560, 760, 0.06, 'triangle', 0.14);
      },
      swing() {
        if (!canSfx()) return;
        noise(0.16, 850, 1.4, 0.13, 'bandpass');
        tone(220, 110, 0.12, 'sine', 0.05);
      },
      bounce(strength = 1) {
        if (!canSfx()) return;
        const v = Math.min(0.24, 0.12 * strength);
        tone(175, 72, 0.09, 'sine', v);
        noise(0.06, 480, 1.0, v * 0.45, 'lowpass');
      },
      batHit(quality) {
        if (!canSfx()) return;
        if (quality === 'perfect') {
          tone(280, 95, 0.14, 'triangle', 0.32);
          tone(920, 610, 0.09, 'square', 0.1);
          tone(1320, 1760, 0.16, 'sine', 0.12, 0.02);
          noise(0.09, 1700, 1.8, 0.22, 'bandpass');
        } else if (quality === 'good') {
          tone(240, 88, 0.12, 'triangle', 0.26);
          noise(0.07, 1300, 1.6, 0.16, 'bandpass');
        } else {
          tone(480, 290, 0.06, 'triangle', 0.16);
          noise(0.05, 2400, 2.2, 0.12, 'highpass');
        }
      },
      stumps() {
        if (!canSfx()) return;
        tone(420, 190, 0.09, 'square', 0.18, 0);
        tone(560, 240, 0.08, 'triangle', 0.2, 0.045);
        tone(340, 160, 0.11, 'square', 0.16, 0.09);
        noise(0.18, 1200, 1.0, 0.2, 'bandpass', 0.01);
      },
      cheer(level = 1) {
        if (!canCrowd()) return;
        const dur = level >= 2 ? 1.25 : 0.8;
        noise(dur, 920, 0.65, 0.12 * Math.min(level, 2), 'bandpass');
        noise(dur * 0.9, 1850, 0.8, 0.07 * Math.min(level, 2), 'bandpass', 0.05);
        if (level >= 2) {
          tone(523.25, 523.25, 0.14, 'triangle', 0.13, 0.04);
          tone(659.25, 659.25, 0.14, 'triangle', 0.13, 0.14);
          tone(783.99, 783.99, 0.16, 'triangle', 0.14, 0.24);
          tone(1046.5, 1046.5, 0.36, 'triangle', 0.16, 0.34);
        } else {
          tone(523.25, 523.25, 0.11, 'triangle', 0.1, 0.03);
          tone(659.25, 659.25, 0.2, 'triangle', 0.11, 0.13);
        }
      },
      gasp() {
        if (!canCrowd()) return;
        noise(0.58, 620, 1.4, 0.11, 'bandpass');
        tone(330, 175, 0.42, 'sawtooth', 0.045, 0.04);
      },
      scooterHorn() {
        if (!canSfx()) return;
        tone(440, 435, 0.12, 'sawtooth', 0.09, 0);
        tone(554, 548, 0.12, 'sawtooth', 0.07, 0);
        tone(440, 435, 0.14, 'sawtooth', 0.09, 0.16);
        tone(554, 548, 0.14, 'sawtooth', 0.07, 0.16);
      },
      bikeBell() {
        if (!canSfx()) return;
        tone(1760, 1720, 0.16, 'sine', 0.12, 0);
        tone(2200, 2150, 0.14, 'sine', 0.08, 0);
        tone(1760, 1720, 0.18, 'sine', 0.11, 0.11);
      },
      wireZap() {
        if (!canSfx()) return;
        tone(190, 820, 0.08, 'sawtooth', 0.08, 0);
        noise(0.08, 2900, 2.5, 0.12, 'highpass');
      },
      runPing() {
        if (!canSfx()) return;
        tone(660, 880, 0.09, 'sine', 0.09);
      },
      victory() {
        if (!canSfx() && !canCrowd()) return;
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          tone(f, f, i === 4 ? 0.48 : 0.14, 'triangle', 0.14, i * 0.11);
        });
        if (canCrowd()) noise(1.3, 1100, 0.6, 0.15, 'bandpass', 0.1);
      },
      defeat() {
        if (!canSfx()) return;
        [392, 349.23, 311.13, 261.63].forEach((f, i) => {
          tone(f, f * 0.96, i === 3 ? 0.48 : 0.18, 'triangle', 0.12, i * 0.16);
        });
      },
      auntyShout() {
        if (!canSfx()) return;
        // Comical dramatic scolding voice sweep ("AYY! ENOUGH!")
        tone(680, 940, 0.16, 'sawtooth', 0.1, 0);
        tone(920, 480, 0.24, 'sawtooth', 0.11, 0.16);
        tone(760, 880, 0.14, 'square', 0.06, 0.45);
        tone(840, 420, 0.28, 'sawtooth', 0.09, 0.59);
      },
      glassBreak() {
        if (!canSfx()) return;
        noise(0.28, 3600, 1.1, 0.26, 'highpass', 0);
        noise(0.36, 5200, 1.6, 0.18, 'bandpass', 0.04);
        [2400, 3100, 1850, 2780, 3450].forEach((f, i) => {
          tone(f, f * 0.72, 0.14 + (i % 2) * 0.06, 'sine', 0.08, i * 0.038);
        });
      },
      crowdLaugh() {
        if (!canCrowd()) return;
        // Rhythmic chuckling "HA-HA-HA-HA!"
        for (let i = 0; i < 5; i++) {
          noise(0.11, 1250 + (i % 2) * 260, 1.5, 0.12, 'bandpass', 0.28 + i * 0.15);
          tone(420 + (i % 2) * 55, 310, 0.09, 'triangle', 0.05, 0.28 + i * 0.15);
        }
      },
      bonusChime() {
        if (!canSfx()) return;
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          tone(f, f * 1.02, 0.16, 'triangle', 0.13, i * 0.065);
        });
      }
    };
  })();

  function vibrate(ms) {
    if (save.settings.vibrate && navigator.vibrate) {
      try { navigator.vibrate(ms); } catch {}
    }
  }

  // ---------- DOM REFERENCES ----------
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });

  const els = {
    homeScreen: document.getElementById('home-screen'),
    gameHud: document.getElementById('game-hud'),
    gameControls: document.getElementById('game-controls'),
    controlsHint: document.getElementById('controls-hint'),
    btnPlay: document.getElementById('btn-play'),
    btnMapsHome: document.getElementById('btn-maps-home'),
    homeSelectedMapLabel: document.getElementById('home-selected-map-label'),
    btnModes: document.getElementById('btn-modes'),
    btnHowto: document.getElementById('btn-howto'),
    btnSettings: document.getElementById('btn-settings'),
    btnAbout: document.getElementById('btn-about'),
    btnShotGround: document.getElementById('btn-shot-ground'),
    btnShotLoft: document.getElementById('btn-shot-loft'),
    btnPause: document.getElementById('btn-pause'),
    btnSoundQuick: document.getElementById('btn-sound-quick'),
    btnRotateLandscape: document.getElementById('btn-rotate-landscape'),
    btnResume: document.getElementById('btn-resume'),
    btnRestartPause: document.getElementById('btn-restart-pause'),
    btnHomePause: document.getElementById('btn-home-pause'),
    btnPlayAgain: document.getElementById('btn-play-again'),
    btnHomeResult: document.getElementById('btn-home-result'),
    btnResetStats: document.getElementById('btn-reset-stats'),
    modeQuick: document.getElementById('mode-quick'),
    modeEndless: document.getElementById('mode-endless'),
    modeEndlessBest: document.getElementById('mode-endless-best'),
    mapsModeQuick: document.getElementById('maps-mode-quick'),
    mapsModeEndless: document.getElementById('maps-mode-endless'),
    modePractice: document.getElementById('mode-practice'),
    modeChallenge: document.getElementById('mode-challenge'),
    optSfx: document.getElementById('opt-sfx'),
    optCrowd: document.getElementById('opt-crowd'),
    optGuide: document.getElementById('opt-guide'),
    optVibrate: document.getElementById('opt-vibrate'),
    hudRuns: document.getElementById('hud-runs'),
    hudWickets: document.getElementById('hud-wickets'),
    hudOvers: document.getElementById('hud-overs'),
    hudOversMax: document.getElementById('hud-overs-max'),
    hudCrr: document.getElementById('hud-crr'),
    hudTargetLabel: document.getElementById('hud-target-label'),
    hudTarget: document.getElementById('hud-target'),
    hudEquation: document.getElementById('hud-equation'),
    hudMapChip: document.getElementById('hud-map-chip'),
    hudWeatherChip: document.getElementById('hud-weather-chip'),
    hudDeliveryChip: document.getElementById('hud-delivery-chip'),
    hudOverBalls: document.getElementById('hud-over-balls'),
    homeBest: document.getElementById('home-best-score'),
    homeWins: document.getElementById('home-wins'),
    homeSixes: document.getElementById('home-sixes'),
    statMatches: document.getElementById('stat-matches'),
    statWins: document.getElementById('stat-wins'),
    statRuns: document.getElementById('stat-runs'),
    statFours: document.getElementById('stat-fours'),
    statSixes: document.getElementById('stat-sixes'),
    statBest: document.getElementById('stat-best'),
    statEndlessBest: document.getElementById('stat-endless-best'),
    eventBanner: document.getElementById('event-banner'),
    eventSub: document.getElementById('event-banner-sub'),
    eventMain: document.getElementById('event-banner-main'),
    timingBadge: document.getElementById('timing-badge'),
    toast: document.getElementById('toast'),
    modalMaps: document.getElementById('modal-maps'),
    mapCardsGrid: document.getElementById('map-cards-grid'),
    auntyOverlay: document.getElementById('aunty-overlay'),
    auntyBonusPill: document.getElementById('aunty-bonus-pill'),
    auntyCountdownNum: document.getElementById('aunty-countdown-num'),
    auntyPortrait: document.getElementById('aunty-portrait'),
    auntyEventTitle: document.getElementById('aunty-event-title'),
    auntyDialogue: document.getElementById('aunty-dialogue'),
    auntyProgressBar: document.getElementById('aunty-progress-bar'),
    auntyResumeNote: document.getElementById('aunty-resume-note'),
    modalModes: document.getElementById('modal-modes'),
    modalHowto: document.getElementById('modal-howto'),
    modalSettings: document.getElementById('modal-settings'),
    modalAbout: document.getElementById('modal-about'),
    modalPause: document.getElementById('modal-pause'),
    modalResult: document.getElementById('modal-result'),
    resultBanner: document.getElementById('result-banner'),
    resultEmoji: document.getElementById('result-emoji'),
    resultTitle: document.getElementById('result-title'),
    resultSubtitle: document.getElementById('result-subtitle'),
    resultBestBadge: document.getElementById('result-highscore-badge'),
    resultMapTag: document.getElementById('result-map-tag'),
    resScore: document.getElementById('res-score'),
    resOvers: document.getElementById('res-overs'),
    resTarget: document.getElementById('res-target'),
    resTargetLabel: document.getElementById('res-target-label'),
    resSr: document.getElementById('res-sr'),
    resFours: document.getElementById('res-fours'),
    resSixes: document.getElementById('res-sixes'),
    resBallSummary: document.getElementById('res-ball-summary')
  };

  // ---------- OFFSCREEN BACKGROUND CACHE (4 UNIQUE INDIAN MAPS) ----------
  let bgCanvas = null;
  let bgCtx = null;
  let bgCanvasMapId = null;
  let bgCanvasIsNight = null;
  let nightOverlayCanvas = null;
  let nightOverlayCtx = null;
  let hutLampGlowCanvas = null;
  let mapCardsBuilt = false;
  const mapCardNodes = new Map();
  let canvasLeft = 0;
  let canvasWidth = 1280;
  let cachedWindowGlassGrad = null;
  let cachedBallGrad = null;
  let cachedNightBallHaloGrad = null;
  let cachedCloudyGrad = null;
  let cachedNightVigGrad = null;
  let cachedRainSkyGrad = null;
  let cachedDiffBtns = [];
  let cachedWeatherBtns = [];
  let auntyPortraitCtx = null;
  let lastCooldownActive = null;
  let lastAuntySecsLeft = -1;
  let activeBuildings = [];
  let activeNightWindows = [];
  let activeNightShops = [];
  let activeNightHutLamps = [];

  function getActiveMap() {
    const id = save.settings.selectedMap;
    return MAPS[id] || MAPS.classic;
  }

  function ensureHutLampGlowSprite() {
    if (hutLampGlowCanvas) return hutLampGlowCanvas;
    hutLampGlowCanvas = document.createElement('canvas');
    hutLampGlowCanvas.width = 260;
    hutLampGlowCanvas.height = 260;
    const gctx = hutLampGlowCanvas.getContext('2d');
    const glow = gctx.createRadialGradient(130, 130, 4, 130, 130, 130);
    glow.addColorStop(0, 'rgba(255, 224, 125, 0.78)');
    glow.addColorStop(0.45, 'rgba(251, 146, 60, 0.24)');
    glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    gctx.fillStyle = glow;
    gctx.beginPath();
    gctx.arc(130, 130, 130, 0, Math.PI * 2);
    gctx.fill();
    return hutLampGlowCanvas;
  }

  function invalidateWeatherGradients() {
    cachedCloudyGrad = null;
    cachedNightVigGrad = null;
    cachedRainSkyGrad = null;
  }

  function buildNightOverlayCanvas(map) {
    if (!nightOverlayCanvas) {
      nightOverlayCanvas = document.createElement('canvas');
      nightOverlayCanvas.width = WORLD_W;
      nightOverlayCanvas.height = WORLD_H;
      nightOverlayCtx = nightOverlayCanvas.getContext('2d');
    } else {
      nightOverlayCtx.clearRect(0, 0, WORLD_W, WORLD_H);
    }
    const n = nightOverlayCtx;

    // Semi-transparent deep navy night wash over buildings & road (sky is already true navy in bgCanvas!)
    n.fillStyle = 'rgba(6, 12, 34, 0.42)';
    n.fillRect(-40, GROUND_Y - 46, WORLD_W + 80, WORLD_H - GROUND_Y + 80);
    n.fillStyle = 'rgba(8, 16, 48, 0.24)';
    n.fillRect(-40, -120, WORLD_W + 80, GROUND_Y + 74);

    if (map.id === 'classic') {
      drawNightLitWindows(n, 0.85, 86);
    } else if (map.id === 'apartment') {
      drawNightLitWindows(n, 0.32, 36);
      drawNightStreetLamps(n, STREET_LAMP_POLES.apartment);
    } else if (map.id === 'market') {
      for (let i = 0; i < activeNightShops.length; i++) {
        const sh = activeNightShops[i];
        const cx = sh.x + sh.w / 2;
        const sg = n.createRadialGradient(cx, sh.awningY + 34, 8, cx, sh.awningY + 52, sh.w * 0.58);
        sg.addColorStop(0, 'rgba(254, 240, 138, 0.22)');
        sg.addColorStop(0.55, 'rgba(251, 191, 36, 0.08)');
        sg.addColorStop(1, 'rgba(251, 191, 36, 0)');
        n.fillStyle = sg;
        n.beginPath();
        n.arc(cx, sh.awningY + 52, sh.w * 0.58, 0, Math.PI * 2);
        n.fill();

        n.fillStyle = 'rgba(254, 243, 199, 0.28)';
        n.fillRect(sh.x + 12, sh.y + 11, sh.w - 24, 5);
        n.fillStyle = 'rgba(254, 240, 138, 0.12)';
        n.fillRect(sh.x, sh.y, sh.w, sh.h);
      }
      drawNightLitWindows(n, 0.38, 36);
      drawNightStreetLamps(n, STREET_LAMP_POLES.market);
    }

    // Soft warm glow from Aunty's window across all maps at night
    const aw = map.window;
    const awx = aw.x + aw.w / 2;
    const awy = aw.y + aw.h / 2;
    const ag = n.createRadialGradient(awx, awy, 10, awx, awy, 92);
    ag.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
    ag.addColorStop(1, 'rgba(254, 240, 138, 0)');
    n.fillStyle = ag;
    n.beginPath();
    n.arc(awx, awy, 92, 0, Math.PI * 2);
    n.fill();
  }

  function buildStaticBackground(mapId, force = false) {
    const map = MAPS[mapId] || getActiveMap();
    const isNight = state.weather === 'night';
    if (!force && bgCanvas && bgCanvasMapId === map.id && bgCanvasIsNight === isNight) {
      return;
    }
    activeBuildings = [];
    activeNightWindows = [];
    activeNightShops = [];
    activeNightHutLamps = [];
    cachedWindowGlassGrad = null;
    if (!bgCanvas) {
      bgCanvas = document.createElement('canvas');
      bgCanvas.width = WORLD_W;
      bgCanvas.height = WORLD_H;
      bgCtx = bgCanvas.getContext('2d', { alpha: false });
    } else {
      bgCtx.clearRect(0, 0, WORLD_W, WORLD_H);
    }
    bgCanvasMapId = map.id;
    bgCanvasIsNight = isNight;
    const b = bgCtx;

    // Map-specific sky gradient (deep navy sky when Night mode is active)
    const sky = b.createLinearGradient(0, 0, 0, GROUND_Y);
    if (isNight) {
      sky.addColorStop(0, '#070e26');
      sky.addColorStop(0.55, '#0f1d45');
      sky.addColorStop(1, '#1e355c');
    } else {
      sky.addColorStop(0, map.skyTop);
      sky.addColorStop(0.56, map.skyMid);
      sky.addColorStop(1, map.skyBot);
    }
    b.fillStyle = sky;
    b.fillRect(0, 0, WORLD_W, GROUND_Y);

    // Daytime sun OR Night stars + crescent moon
    if (isNight) {
      for (let i = 0; i < 65; i++) {
        const sx = (i * 173 + 40) % WORLD_W;
        const sy = 20 + ((i * 61) % 210);
        const sr = (i % 3) === 0 ? 2.6 : 1.5;
        b.fillStyle = i % 5 === 0 ? '#fde68a' : 'rgba(255,255,255,0.85)';
        b.beginPath();
        b.arc(sx, sy, sr, 0, Math.PI * 2);
        b.fill();
      }
      b.save();
      const mx = 1480;
      const my = 112;
      const mg = b.createRadialGradient(mx, my, 12, mx, my, 130);
      mg.addColorStop(0, 'rgba(254, 249, 195, 0.7)');
      mg.addColorStop(1, 'rgba(254, 249, 195, 0)');
      b.fillStyle = mg;
      b.beginPath();
      b.arc(mx, my, 130, 0, Math.PI * 2);
      b.fill();
      b.fillStyle = '#fef9c3';
      b.beginPath();
      b.arc(mx, my, 36, 0, Math.PI * 2);
      b.fill();
      b.fillStyle = '#0f1d45';
      b.beginPath();
      b.arc(mx + 14, my - 8, 30, 0, Math.PI * 2);
      b.fill();
      b.restore();
    } else {
      const sunX = map.id === 'village' ? 1610 : 1480;
      const sunY = map.id === 'apartment' ? 110 : 128;
      const sunGlow = b.createRadialGradient(sunX, sunY, 20, sunX, sunY, 175);
      sunGlow.addColorStop(0, 'rgba(255, 250, 205, 0.95)');
      sunGlow.addColorStop(0.35, 'rgba(255, 226, 125, 0.45)');
      sunGlow.addColorStop(1, 'rgba(255, 226, 125, 0)');
      b.fillStyle = sunGlow;
      b.beginPath();
      b.arc(sunX, sunY, 175, 0, Math.PI * 2);
      b.fill();

      b.fillStyle = map.sunColor;
      b.beginPath();
      b.arc(sunX, sunY, 44, 0, Math.PI * 2);
      b.fill();
    }

    // Map-specific midground & architecture!
    if (map.id === 'classic') {
      drawClassicScenery(b);
    } else if (map.id === 'apartment') {
      drawApartmentScenery(b);
    } else if (map.id === 'village') {
      drawVillageScenery(b);
    } else if (map.id === 'market') {
      drawMarketScenery(b);
    }

    // Sidewalk / verge strip with 2.5D building contact shadow
    b.fillStyle = map.id === 'village' ? '#84cc16' : map.id === 'apartment' ? '#cbd5e1' : '#e7d7c1';
    b.fillRect(0, GROUND_Y - 46, WORLD_W, 46);
    const wallAo = b.createLinearGradient(0, GROUND_Y - 46, 0, GROUND_Y - 22);
    wallAo.addColorStop(0, 'rgba(15, 23, 42, 0.26)');
    wallAo.addColorStop(1, 'rgba(15, 23, 42, 0)');
    b.fillStyle = wallAo;
    b.fillRect(0, GROUND_Y - 46, WORLD_W, 24);
    b.strokeStyle = '#1e2433';
    b.lineWidth = 3;
    b.beginPath();
    b.moveTo(0, GROUND_Y - 46);
    b.lineTo(WORLD_W, GROUND_Y - 46);
    b.stroke();

    // Painted curb stripes (grass verge tufts on village map!)
    if (map.id === 'village') {
      for (let x = 0; x < WORLD_W; x += 48) {
        b.fillStyle = (x / 48) % 2 === 0 ? '#65a30d' : '#4d7c0f';
        b.fillRect(x, GROUND_Y - 12, 48, 12);
        // Cute grass blades
        b.strokeStyle = '#365314';
        b.lineWidth = 2.5;
        b.beginPath();
        b.moveTo(x + 12, GROUND_Y - 10);
        b.lineTo(x + 8, GROUND_Y - 22);
        b.moveTo(x + 22, GROUND_Y - 10);
        b.lineTo(x + 26, GROUND_Y - 24);
        b.stroke();
      }
    } else {
      for (let x = 0; x < WORLD_W; x += 52) {
        b.fillStyle = (x / 52) % 2 === 0 ? map.curbA : map.curbB;
        b.fillRect(x, GROUND_Y - 12, 52, 12);
        // 2.5D top highlight lip on curb step
        b.fillStyle = 'rgba(255,255,255,0.28)';
        b.fillRect(x, GROUND_Y - 12, 52, 3);
        b.strokeStyle = '#1e2433';
        b.lineWidth = 2;
        b.strokeRect(x, GROUND_Y - 12, 52, 12);
      }
    }

    // Road surface (mud road for Village, crisp tarmac for Apartment, classic lane otherwise!)
    const roadGrad = b.createLinearGradient(0, GROUND_Y, 0, WORLD_H);
    roadGrad.addColorStop(0, map.roadTop);
    roadGrad.addColorStop(0.32, map.roadMid);
    roadGrad.addColorStop(1, map.roadBot);
    b.fillStyle = roadGrad;
    b.fillRect(0, GROUND_Y, WORLD_W, WORLD_H - GROUND_Y);

    // Grounded 2.5D curb drop shadow onto road edge
    const curbAo = b.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 18);
    curbAo.addColorStop(0, 'rgba(15, 23, 42, 0.36)');
    curbAo.addColorStop(1, 'rgba(15, 23, 42, 0)');
    b.fillStyle = curbAo;
    b.fillRect(0, GROUND_Y, WORLD_W, 18);

    // Surface speckles / pebbles
    for (let i = 0; i < 650; i++) {
      const px = (i * 197) % WORLD_W;
      const py = GROUND_Y + 6 + ((i * 83) % (WORLD_H - GROUND_Y - 12));
      const r = (i % 3) + 1;
      b.fillStyle = map.id === 'village'
        ? (i % 2 === 0 ? 'rgba(255,235,190,0.16)' : 'rgba(92,51,19,0.22)')
        : (i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.16)');
      b.fillRect(px, py, r * 2, r);
    }

    // Pitch strip with subtle 2.5D bevel & grounded shadow
    b.fillStyle = 'rgba(15, 23, 42, 0.24)';
    b.fillRect(150, GROUND_Y + 46, 742, 7);
    const pitchGrad = b.createLinearGradient(0, GROUND_Y + 2, 0, GROUND_Y + 48);
    pitchGrad.addColorStop(0, map.pitchTop);
    pitchGrad.addColorStop(1, map.pitchBot);
    b.fillStyle = pitchGrad;
    b.fillRect(150, GROUND_Y + 2, 740, 44);
    b.fillStyle = 'rgba(255, 255, 255, 0.2)';
    b.fillRect(152, GROUND_Y + 4, 736, 6);
    b.strokeStyle = 'rgba(255,255,255,0.75)';
    b.lineWidth = 4;
    b.strokeRect(150, GROUND_Y + 2, 740, 44);

    // Crease lines
    b.fillStyle = '#ffffff';
    b.fillRect(STUMPS_X - 4, GROUND_Y + 1, 6, 46);
    b.fillRect(STUMPS_X + 52, GROUND_Y + 1, 6, 46);
    b.fillRect(BOWL_RELEASE_X - 18, GROUND_Y + 1, 6, 46);
    b.fillRect(BOWL_RELEASE_X + 18, GROUND_Y + 1, 6, 46);

    // Map-specific road markings / Rangoli
    if (map.id !== 'village') {
      b.strokeStyle = 'rgba(30, 36, 51, 0.32)';
      b.lineWidth = 2;
      [390, 740, 990, 1210, 1480, 1750].forEach((cx, i) => {
        b.beginPath();
        b.moveTo(cx, GROUND_Y + 62 + (i % 3) * 18);
        b.lineTo(cx + 22, GROUND_Y + 74 + (i % 2) * 10);
        b.lineTo(cx + 12, GROUND_Y + 95);
        b.stroke();
      });

      b.fillStyle = '#334155';
      b.strokeStyle = '#1e2433';
      b.lineWidth = 2.5;
      b.fillRect(675, GROUND_Y + 68, 72, 24);
      b.strokeRect(675, GROUND_Y + 68, 72, 24);
      for (let gx = 684; gx < 742; gx += 11) {
        b.fillStyle = '#0f172a';
        b.fillRect(gx, GROUND_Y + 72, 5, 16);
      }

      b.strokeStyle = 'rgba(250, 204, 21, 0.72)';
      b.lineWidth = 5;
      b.setLineDash([42, 34]);
      b.beginPath();
      b.moveTo(0, GROUND_Y + 114);
      b.lineTo(WORLD_W, GROUND_Y + 114);
      b.stroke();
      b.setLineDash([]);
    }

    // Chalk boundary line & "4 • 6" marker board
    b.save();
    b.strokeStyle = '#ffffff';
    b.lineWidth = 9;
    b.setLineDash([18, 12]);
    b.beginPath();
    b.moveTo(BOUNDARY_X, GROUND_Y - 12);
    b.lineTo(BOUNDARY_X, WORLD_H);
    b.stroke();
    b.setLineDash([]);
    b.restore();

    b.save();
    b.fillStyle = '#78350f';
    b.fillRect(BOUNDARY_X - 4, GROUND_Y - 102, 8, 92);
    b.fillStyle = '#facc15';
    b.strokeStyle = '#1e2433';
    b.lineWidth = 3;
    roundRect(b, BOUNDARY_X - 34, GROUND_Y - 134, 68, 38, 10);
    b.fill();
    b.stroke();
    b.fillStyle = '#1e2433';
    b.font = '900 18px "Trebuchet MS", sans-serif';
    b.textAlign = 'center';
    b.fillText('4 • 6', BOUNDARY_X, GROUND_Y - 109);
    b.restore();

    // Street bunting flags near boundary
    if (map.id !== 'apartment') {
      const flagColors = ['#ff7a18', '#ffffff', '#22c55e', '#facc15', '#ec4899'];
      b.strokeStyle = '#1e2433';
      b.lineWidth = 2;
      b.beginPath();
      b.moveTo(BOUNDARY_X - 240, 215);
      b.quadraticCurveTo(BOUNDARY_X - 10, 260, BOUNDARY_X + 200, 210);
      b.stroke();
      for (let i = 0; i < 13; i++) {
        const t = (i + 0.5) / 13;
        const fx = (BOUNDARY_X - 240) + t * 440;
        const fy = (1 - t) * (1 - t) * 215 + 2 * (1 - t) * t * 260 + t * t * 210;
        b.fillStyle = flagColors[i % flagColors.length];
        b.beginPath();
        b.moveTo(fx - 12, fy - 1);
        b.lineTo(fx + 12, fy - 1);
        b.lineTo(fx, fy + 24);
        b.closePath();
        b.fill();
        b.stroke();
      }
    }

    // Electric poles only on wired maps
    if (map.hasWires) {
      POLES.forEach((px) => {
        b.fillStyle = '#94a3b8';
        b.strokeStyle = '#1e2433';
        b.lineWidth = 3;
        b.fillRect(px - 7, 134, 14, GROUND_Y - 146);
        b.strokeRect(px - 7, 134, 14, GROUND_Y - 146);
        b.fillStyle = '#64748b';
        b.fillRect(px - 28, 146, 56, 8);
        b.strokeRect(px - 28, 146, 56, 8);
        b.fillRect(px - 22, 170, 44, 7);
        b.strokeRect(px - 22, 170, 44, 7);
        b.fillStyle = '#e2e8f0';
        [-20, 0, 20].forEach((ox) => {
          b.beginPath();
          b.arc(px + ox, 144, 4, 0, Math.PI * 2);
          b.fill();
          b.stroke();
        });
      });
    }

    // Street-level chalk doodle
    b.save();
    b.fillStyle = map.id === 'village' ? 'rgba(255,255,255,0.62)' : 'rgba(255,255,255,0.45)';
    b.font = '900 18px "Trebuchet MS", sans-serif';
    b.textAlign = 'center';
    const chalk = map.id === 'market' ? '★ BAZAAR XI ★' : map.id === 'village' ? '★ GRAM XI ★' : map.id === 'apartment' ? '★ TOWER XI ★' : '★ GULLY XI ★';
    b.fillText(chalk, 515, GROUND_Y + 31);
    b.restore();

    // Pre-bake static night overlay once per map/mode change (eliminates dozens of gradients/frame!)
    if (isNight) {
      buildNightOverlayCanvas(map);
      if (map.id === 'village') ensureHutLampGlowSprite();
    } else {
      nightOverlayCanvas = null;
    }
  }

  function drawClassicScenery(b) {
    b.fillStyle = 'rgba(100, 149, 177, 0.35)';
    for (let x = 0; x < WORLD_W; x += 95) {
      const h = 150 + ((x * 37) % 140);
      b.fillRect(x, GROUND_Y - 160 - h * 0.45, 86, h + 160);
    }
    drawBgTree(b, 350, 250, 58, '#4d9a4a');
    drawBgTree(b, 920, 222, 68, '#3f8f45');
    drawBgTree(b, 1560, 210, 74, '#439747');
    drawBgTree(b, 1980, 232, 64, '#3a8440');

    const buildings = [
      { x: -30, w: 230, h: 310, color: '#fde68a', trim: '#d97706', win: '#0ea5a4', floors: 2, roof: 'tank' },
      { x: 196, w: 245, h: 342, color: '#fecaca', trim: '#b91c1c', win: '#2563eb', floors: 2, roof: 'dish' },
      { x: 438, w: 220, h: 280, color: '#bbf7d0', trim: '#15803d', win: '#0284c7', floors: 2, roof: 'plants' },
      { x: 654, w: 258, h: 356, color: '#fed7aa', trim: '#c2410c', win: '#0f766e', floors: 3, roof: 'tank' },
      { x: 908, w: 300, h: 312, color: '#bfdbfe', trim: '#1d4ed8', win: '#ea580c', floors: 2, roof: 'dish' },
      { x: 1204, w: 210, h: 294, color: '#fef08a', trim: '#ca8a04', win: '#0f766e', floors: 2, shop: 'SHARMA CHAI', shopSub: 'TEA • SAMOSA', roof: 'tank' },
      { x: 1410, w: 218, h: 336, color: '#fbcfe8', trim: '#be185d', win: '#0d9488', floors: 2, shop: 'GUPTA KIRANA', shopSub: 'COLD DRINKS', roof: 'plants' },
      { x: 1624, w: 245, h: 312, color: '#c7d2fe', trim: '#4338ca', win: '#f59e0b', floors: 2, roof: 'tank' },
      { x: 1866, w: 238, h: 346, color: '#fde68a', trim: '#b45309', win: '#0891b2', floors: 3, roof: 'dish' },
      { x: 2100, w: 220, h: 300, color: '#a7f3d0', trim: '#047857', win: '#e11d48', floors: 2, roof: 'plants' }
    ];
    activeBuildings = buildings.map((bd) => ({ x: bd.x, w: bd.w, h: bd.h, topY: GROUND_Y - 46 - bd.h }));
    buildings.forEach((bd, idx) => drawBuilding(b, bd, idx));
  }

  function drawApartmentScenery(b) {
    // Distant modern skyline towers
    b.fillStyle = 'rgba(71, 85, 105, 0.25)';
    for (let x = 0; x < WORLD_W; x += 120) {
      const h = 230 + ((x * 53) % 160);
      b.fillRect(x, GROUND_Y - 120 - h * 0.65, 96, h + 120);
    }

    const towers = [
      { x: -20, w: 270, h: 410, color: '#e2e8f0', trim: '#0284c7', glass: '#38bdf8', name: 'BLOCK A' },
      { x: 254, w: 290, h: 430, color: '#f8fafc', trim: '#475569', glass: '#0ea5e9', name: 'SKY RESIDENCY' },
      { x: 548, w: 260, h: 390, color: '#fef3c7', trim: '#d97706', glass: '#0284c7', name: 'BLOCK B' },
      { x: 812, w: 420, h: 420, color: '#e0e7ff', trim: '#4338ca', glass: '#38bdf8', name: 'SHANTI HEIGHTS' },
      { x: 1236, w: 270, h: 400, color: '#f1f5f9', trim: '#0f766e', glass: '#2dd4bf', name: 'BLOCK C' },
      { x: 1510, w: 280, h: 440, color: '#fce7f3', trim: '#be185d', glass: '#38bdf8', name: 'LOTUS TOWERS' },
      { x: 1794, w: 260, h: 410, color: '#e2e8f0', trim: '#1d4ed8', glass: '#60a5fa', name: 'BLOCK D' },
      { x: 2058, w: 250, h: 385, color: '#dcfce7', trim: '#15803d', glass: '#38bdf8', name: 'PARK VIEW' }
    ];
    activeBuildings = towers.map((tw) => ({ x: tw.x, w: tw.w, h: tw.h, topY: GROUND_Y - 46 - tw.h }));

    towers.forEach((tw) => {
      const topY = GROUND_Y - 46 - tw.h;
      b.save();
      b.fillStyle = tw.color;
      b.strokeStyle = '#1e2433';
      b.lineWidth = 3.5;
      b.fillRect(tw.x, topY, tw.w, tw.h);
      // 2.5D side shading & left sunlit bevel
      b.fillStyle = 'rgba(15, 23, 42, 0.14)';
      b.fillRect(tw.x + tw.w - 20, topY, 20, tw.h);
      b.fillStyle = 'rgba(255, 255, 255, 0.22)';
      b.fillRect(tw.x + 2, topY, 9, tw.h);
      b.strokeRect(tw.x, topY, tw.w, tw.h);

      // Top parapet & tower sign with subtle lip shadow
      b.fillStyle = 'rgba(15, 23, 42, 0.2)';
      b.fillRect(tw.x, topY + 26, tw.w, 8);
      b.fillStyle = tw.trim;
      b.fillRect(tw.x - 4, topY, tw.w + 8, 26);
      b.strokeRect(tw.x - 4, topY, tw.w + 8, 26);
      b.fillStyle = '#fff';
      b.font = '900 13px "Trebuchet MS", sans-serif';
      b.textAlign = 'center';
      b.fillText(tw.name, tw.x + tw.w / 2, topY + 17);

      // Clean balcony grid rows
      const cols = Math.max(3, Math.floor(tw.w / 86));
      const cw = (tw.w - 30) / cols;
      for (let fl = 0; fl < 4; fl++) {
        const wy = topY + 42 + fl * 74;
        if (wy > GROUND_Y - 120) break;
        for (let c = 0; c < cols; c++) {
          const wx = tw.x + 15 + c * cw + 6;
          // Record subtle window lights for Apartment night mode (only some windows gently lit!)
          if ((fl + c + Math.floor(tw.x / 100)) % 3 === 0) {
            activeNightWindows.push({ x: wx, y: wy, w: cw - 12, h: 46, strength: 0.34 });
          }
          // Sliding glass door
          b.fillStyle = tw.glass;
          b.fillRect(wx, wy, cw - 12, 46);
          b.strokeRect(wx, wy, cw - 12, 46);
          b.fillStyle = 'rgba(255,255,255,0.3)';
          b.fillRect(wx + 4, wy + 4, 12, 38);
          // Modern cantilevered glass balcony
          b.fillStyle = 'rgba(255,255,255,0.75)';
          b.fillRect(wx - 4, wy + 34, cw - 4, 14);
          b.strokeRect(wx - 4, wy + 34, cw - 4, 14);
        }
      }
      b.restore();
    });

    // Iconic Apartment Security Cabin + striped boom barrier near gate!
    const sx = 1435;
    const sy = GROUND_Y - 148;
    b.save();
    b.fillStyle = '#0284c7';
    b.strokeStyle = '#1e2433';
    b.lineWidth = 3.5;
    b.fillRect(sx, sy, 92, 102);
    b.strokeRect(sx, sy, 92, 102);
    b.fillStyle = '#f8fafc';
    b.fillRect(sx - 10, sy - 14, 112, 16);
    b.strokeRect(sx - 10, sy - 14, 112, 16);
    b.fillStyle = '#bae6fd';
    b.fillRect(sx + 14, sy + 18, 64, 42);
    b.strokeRect(sx + 14, sy + 18, 64, 42);
    b.fillStyle = '#facc15';
    b.font = '900 10px "Trebuchet MS", sans-serif';
    b.textAlign = 'center';
    b.fillText('SECURITY', sx + 46, sy + 82);
    // Striped boom barrier
    b.fillStyle = '#ef4444';
    b.fillRect(sx + 92, sy + 60, 120, 10);
    b.fillStyle = '#ffffff';
    for (let bx = sx + 106; bx < sx + 206; bx += 26) {
      b.fillRect(bx, sy + 60, 12, 10);
    }
    b.strokeRect(sx + 92, sy + 60, 120, 10);
    b.restore();
  }

  function drawVillageScenery(b) {
    // Rolling lush green countryside hills
    b.fillStyle = '#4ade80';
    b.beginPath();
    b.moveTo(0, GROUND_Y - 46);
    for (let x = 0; x <= WORLD_W + 200; x += 220) {
      b.quadraticCurveTo(x + 110, 290 + ((x * 13) % 60), x + 220, GROUND_Y - 95);
    }
    b.lineTo(WORLD_W, GROUND_Y - 46);
    b.closePath();
    b.fill();

    // Tall swaying coconut palm trees
    [130, 410, 680, 910, 1340, 1590, 1870, 2140].forEach((px, i) => {
      drawPalmTree(b, px, GROUND_Y - 46, 210 + (i % 3) * 40, i % 2 === 0 ? 1 : -1);
    });

    // Bamboo/wooden village fence along field
    b.strokeStyle = '#78350f';
    b.lineWidth = 5;
    b.beginPath();
    b.moveTo(0, GROUND_Y - 82);
    b.lineTo(WORLD_W, GROUND_Y - 82);
    b.moveTo(0, GROUND_Y - 62);
    b.lineTo(WORLD_W, GROUND_Y - 62);
    b.stroke();
    for (let x = 18; x < WORLD_W; x += 58) {
      b.fillStyle = '#92400e';
      b.fillRect(x, GROUND_Y - 96, 8, 52);
    }

    // Traditional clay-tiled roof village houses!
    const houses = [
      { x: 185, w: 225, h: 175, wall: '#fef3c7', roof: '#c2410c' },
      { x: 525, w: 235, h: 165, wall: '#dcfce7', roof: '#b45309' },
      { x: 935, w: 295, h: 205, wall: '#fed7aa', roof: '#9a3412' }, // Aunty's village house!
      { x: 1410, w: 220, h: 170, wall: '#fde68a', roof: '#c2410c' },
      { x: 1720, w: 245, h: 180, wall: '#dbeafe', roof: '#b45309' }
    ];
    activeBuildings = houses.map((vh) => ({ x: vh.x, w: vh.w, h: vh.h + 68, topY: GROUND_Y - 46 - vh.h - 68 }));

    houses.forEach((vh) => {
      const topY = GROUND_Y - 46 - vh.h;
      b.save();
      b.fillStyle = vh.wall;
      b.strokeStyle = '#1e2433';
      b.lineWidth = 3.5;
      b.fillRect(vh.x, topY, vh.w, vh.h);
      // 2.5D wall side shade & eave drop shadow
      b.fillStyle = 'rgba(15, 23, 42, 0.14)';
      b.fillRect(vh.x + vh.w - 18, topY, 18, vh.h);
      b.fillStyle = 'rgba(15, 23, 42, 0.22)';
      b.fillRect(vh.x, topY + 6, vh.w, 12);
      b.strokeRect(vh.x, topY, vh.w, vh.h);
      // Sloped terracotta tiled roof (2.5D lit left + shaded right slope!)
      b.fillStyle = vh.roof;
      b.beginPath();
      b.moveTo(vh.x - 22, topY + 6);
      b.lineTo(vh.x + vh.w / 2, topY - 68);
      b.lineTo(vh.x + vh.w + 22, topY + 6);
      b.closePath();
      b.fill();
      b.fillStyle = 'rgba(15, 23, 42, 0.18)';
      b.beginPath();
      b.moveTo(vh.x + vh.w / 2, topY - 68);
      b.lineTo(vh.x + vh.w + 22, topY + 6);
      b.lineTo(vh.x + vh.w / 2, topY + 6);
      b.closePath();
      b.fill();
      b.stroke();
      // Tile ridges
      b.strokeStyle = 'rgba(0,0,0,0.22)';
      b.lineWidth = 2;
      for (let tx = vh.x; tx < vh.x + vh.w; tx += 24) {
        b.beginPath();
        b.moveTo(tx, topY + 4);
        b.lineTo(vh.x + vh.w / 2, topY - 64);
        b.stroke();
      }
      // Doorway
      b.fillStyle = '#78350f';
      b.strokeStyle = '#1e2433';
      b.lineWidth = 3;
      b.fillRect(vh.x + 28, GROUND_Y - 122, 42, 76);
      b.strokeRect(vh.x + 28, GROUND_Y - 122, 42, 76);
      // Record hut lamp/lantern anchor right beside the doorway under the roof eave!
      activeNightHutLamps.push({ x: vh.x + 86, y: GROUND_Y - 128 });
      if (vh.w > 240) {
        activeNightHutLamps.push({ x: vh.x + vh.w - 34, y: GROUND_Y - 134 });
      }
      b.restore();
    });
  }

  function drawPalmTree(b, x, baseY, h, lean) {
    b.save();
    b.strokeStyle = '#78350f';
    b.lineWidth = 14;
    b.lineCap = 'round';
    const topX = x + lean * 28;
    const topY = baseY - h;
    b.beginPath();
    b.moveTo(x, baseY);
    b.quadraticCurveTo(x + lean * 12, baseY - h * 0.5, topX, topY);
    b.stroke();
    // Lush palm fronds
    b.strokeStyle = '#15803d';
    b.lineWidth = 9;
    [-2.4, -1.6, -0.7, 0.2, 1.0, 2.1].forEach((ang) => {
      b.beginPath();
      b.moveTo(topX, topY);
      b.quadraticCurveTo(
        topX + Math.cos(ang) * 42,
        topY + Math.sin(ang) * 28 - 18,
        topX + Math.cos(ang) * 76,
        topY + Math.sin(ang) * 42 + 24
      );
      b.stroke();
    });
    // Coconuts cluster!
    b.fillStyle = '#713f12';
    [[-6, 4], [6, 4], [0, 10]].forEach(([ox, oy]) => {
      b.beginPath();
      b.arc(topX + ox, topY + oy, 6, 0, Math.PI * 2);
      b.fill();
    });
    b.restore();
  }

  function drawMarketScenery(b) {
    // Busy bazaar shops with vibrant signs
    const shops = [
      { x: -20, w: 220, h: 270, color: '#fef08a', trim: '#b45309', win: '#0284c7', floors: 1, shop: 'RAJU SWEETS', shopSub: 'JALEBI • LADDOO', roof: 'tank' },
      { x: 200, w: 225, h: 300, color: '#fbcfe8', trim: '#be185d', win: '#0ea5a4', floors: 2, shop: 'VERMA GROCERY', shopSub: 'RICE • DAL • OIL', roof: 'dish' },
      { x: 425, w: 235, h: 278, color: '#bbf7d0', trim: '#15803d', win: '#ea580c', floors: 1, shop: 'FRESH SABZI', shopSub: 'TOMATO • ONION', roof: 'plants' },
      { x: 660, w: 238, h: 325, color: '#fed7aa', trim: '#c2410c', win: '#2563eb', floors: 2, shop: 'MOHAN DAIRY', shopSub: 'MILK • PANEER', roof: 'tank' },
      { x: 898, w: 308, h: 315, color: '#ddd6fe', trim: '#6d28d9', win: '#0d9488', floors: 2, roof: 'dish' }, // Aunty's building above market!
      { x: 1206, w: 225, h: 280, color: '#fde68a', trim: '#ca8a04', win: '#e11d48', floors: 1, shop: 'SHARMA TEA', shopSub: 'MASALA CHAI', roof: 'tank' },
      { x: 1431, w: 215, h: 310, color: '#bfdbfe', trim: '#1d4ed8', win: '#16a34a', floors: 2, shop: 'GUPTA MART', shopSub: 'SNACKS • JUICE', roof: 'plants' },
      { x: 1646, w: 245, h: 295, color: '#fecaca', trim: '#b91c1c', win: '#0891b2', floors: 2, shop: 'APNA BAZAAR', shopSub: 'DAILY NEEDS', roof: 'dish' },
      { x: 1891, w: 240, h: 320, color: '#a7f3d0', trim: '#047857', win: '#f59e0b', floors: 2, shop: 'KALA TEXTILES', shopSub: 'SAREES • SUITS', roof: 'tank' },
      { x: 2131, w: 200, h: 285, color: '#fef08a', trim: '#b45309', win: '#2563eb', floors: 1, shop: 'CHAI CORNER', shopSub: 'OPEN NOW', roof: 'plants' }
    ];
    activeBuildings = shops.map((bd) => ({ x: bd.x, w: bd.w, h: bd.h, topY: GROUND_Y - 46 - bd.h }));
    shops.forEach((bd, idx) => drawBuilding(b, bd, idx));

    // Colourful vegetable carts/baskets along the market curb!
    [470, 560, 1290, 1510].forEach((vx, i) => {
      b.save();
      // Wooden crate stand
      b.fillStyle = '#92400e';
      b.strokeStyle = '#1e2433';
      b.lineWidth = 2.5;
      b.fillRect(vx - 30, GROUND_Y - 72, 60, 28);
      b.strokeRect(vx - 30, GROUND_Y - 72, 60, 28);
      // Produce mounds (tomatoes, peas, oranges, mangoes!)
      const colors = ['#ef4444', '#22c55e', '#f97316', '#facc15'];
      const col = colors[i % colors.length];
      b.fillStyle = col;
      [-16, 0, 16, -8, 8].forEach((ox, j) => {
        b.beginPath();
        b.arc(vx + ox, GROUND_Y - 76 - (j >= 3 ? 8 : 0), 8, 0, Math.PI * 2);
        b.fill();
        b.stroke();
      });
      b.restore();
    });
  }

  function drawBgTree(b, x, y, r, color) {
    b.save();
    b.fillStyle = '#78350f';
    b.fillRect(x - 10, y + 10, 20, 140);
    b.fillStyle = color;
    b.strokeStyle = '#1e2433';
    b.lineWidth = 3;
    const puffs = [
      [0, 0, r * 0.72],
      [-r * 0.55, 16, r * 0.54],
      [r * 0.52, 12, r * 0.56],
      [-r * 0.2, -r * 0.42, r * 0.5],
      [r * 0.25, -r * 0.34, r * 0.48]
    ];
    puffs.forEach(([ox, oy, rr]) => {
      b.beginPath();
      b.arc(x + ox, y + oy, rr, 0, Math.PI * 2);
      b.fill();
    });
    b.restore();
  }

  function drawBuilding(b, bd, idx) {
    const topY = GROUND_Y - 46 - bd.h;
    const baseY = GROUND_Y - 46;

    b.save();
    // Main facade with 2.5D sunlit edge & right-side depth extrusion
    b.fillStyle = bd.color;
    b.strokeStyle = '#1e2433';
    b.lineWidth = 3.5;
    b.fillRect(bd.x, topY, bd.w, bd.h);

    // Subtle left sunlit bevel & deeper right shaded wall edge for 2.5D depth
    b.fillStyle = 'rgba(255, 255, 255, 0.22)';
    b.fillRect(bd.x + 2, topY, 9, bd.h);
    b.fillStyle = 'rgba(15, 23, 42, 0.15)';
    b.fillRect(bd.x + bd.w - 22, topY, 22, bd.h);
    b.strokeRect(bd.x, topY, bd.w, bd.h);

    // Parapet cornice lip drop shadow
    b.fillStyle = 'rgba(15, 23, 42, 0.2)';
    b.fillRect(bd.x, topY + 16, bd.w, 8);

    // Decorative parapet cornice
    b.fillStyle = bd.trim;
    b.fillRect(bd.x - 4, topY, bd.w + 8, 16);
    b.fillStyle = 'rgba(255, 255, 255, 0.2)';
    b.fillRect(bd.x - 3, topY + 1, bd.w + 6, 4);
    b.strokeRect(bd.x - 4, topY, bd.w + 8, 16);

    // Parapet pillar teeth
    for (let px = bd.x + 14; px < bd.x + bd.w - 18; px += 38) {
      b.fillStyle = bd.color;
      b.fillRect(px, topY - 12, 22, 12);
      b.strokeRect(px, topY - 12, 22, 12);
    }

    // Rooftop details
    if (bd.roof === 'tank') {
      // Classic Indian black/blue rooftop water tank (2.5D cylindrical highlight!)
      const tx = bd.x + bd.w * 0.65;
      b.fillStyle = '#1e293b';
      b.fillRect(tx - 24, topY - 48, 48, 40);
      b.fillStyle = 'rgba(148, 163, 184, 0.3)';
      b.fillRect(tx - 18, topY - 46, 12, 36);
      b.fillStyle = 'rgba(0, 0, 0, 0.28)';
      b.fillRect(tx + 12, topY - 46, 10, 36);
      b.strokeRect(tx - 24, topY - 48, 48, 40);
      b.fillStyle = '#334155';
      b.fillRect(tx - 28, topY - 52, 56, 8);
      b.strokeRect(tx - 28, topY - 52, 56, 8);
      b.fillStyle = '#64748b';
      b.fillRect(tx - 18, topY - 36, 36, 4);
      b.fillRect(tx - 18, topY - 24, 36, 4);
    } else if (bd.roof === 'dish') {
      const dx = bd.x + 48;
      b.strokeStyle = '#1e2433';
      b.lineWidth = 3;
      b.beginPath();
      b.moveTo(dx, topY - 12);
      b.lineTo(dx + 8, topY - 36);
      b.stroke();
      b.fillStyle = '#f8fafc';
      b.beginPath();
      b.arc(dx + 14, topY - 40, 18, Math.PI * 0.72, Math.PI * 1.9);
      b.closePath();
      b.fill();
      b.stroke();
    } else if (bd.roof === 'plants') {
      for (let i = 0; i < 3; i++) {
        const px = bd.x + 40 + i * 36;
        b.fillStyle = '#c2410c';
        b.fillRect(px, topY - 22, 16, 12);
        b.strokeRect(px, topY - 22, 16, 12);
        b.fillStyle = '#22c55e';
        b.beginPath();
        b.arc(px + 8, topY - 26, 9, 0, Math.PI * 2);
        b.fill();
        b.stroke();
      }
    }

    // Upper floor windows & balconies
    const cols = bd.w > 240 ? 3 : 2;
    const winW = 46;
    const winH = 54;
    const spacingX = bd.w / (cols + 1);

    for (let fl = 0; fl < bd.floors; fl++) {
      const wy = topY + 42 + fl * 98;
      if (wy + winH > baseY - 102) continue;
      for (let c = 0; c < cols; c++) {
        const wx = bd.x + spacingX * (c + 1) - winW / 2;
        // Record building window for Classic/Market night mode lighting
        activeNightWindows.push({ x: wx, y: wy, w: winW, h: winH, strength: (idx + fl + c) % 4 === 0 ? 0.55 : 0.92 });
        // Window frame & glass
        b.fillStyle = bd.win;
        b.fillRect(wx, wy, winW, winH);
        b.strokeStyle = '#1e2433';
        b.lineWidth = 3;
        b.strokeRect(wx, wy, winW, winH);

        // Glass sheen
        b.fillStyle = 'rgba(255,255,255,0.28)';
        b.beginPath();
        b.moveTo(wx + 4, wy + 4);
        b.lineTo(wx + 24, wy + 4);
        b.lineTo(wx + 8, wy + 48);
        b.lineTo(wx + 4, wy + 48);
        b.closePath();
        b.fill();

        // Shutters / grill bars
        b.strokeStyle = '#1e2433';
        b.lineWidth = 2;
        b.beginPath();
        b.moveTo(wx + winW / 2, wy);
        b.lineTo(wx + winW / 2, wy + winH);
        b.moveTo(wx, wy + winH / 2);
        b.lineTo(wx + winW, wy + winH / 2);
        b.stroke();

        // Small balcony sill awning + 2.5D cast shadow
        b.fillStyle = 'rgba(15, 23, 42, 0.2)';
        b.fillRect(wx - 2, wy + 1, winW + 6, 7);
        b.fillStyle = bd.trim;
        b.fillRect(wx - 6, wy - 7, winW + 12, 8);
        b.strokeRect(wx - 6, wy - 7, winW + 12, 8);
      }

      // Balcony railing bar on middle floor
      if (fl === 0 && (idx % 2 === 0)) {
        const by = wy + winH + 2;
        b.fillStyle = 'rgba(30, 36, 51, 0.14)';
        b.fillRect(bd.x + 12, by - 4, bd.w - 24, 18);
        b.strokeStyle = '#1e2433';
        b.lineWidth = 2.5;
        b.strokeRect(bd.x + 12, by - 4, bd.w - 24, 18);
        for (let rx = bd.x + 22; rx < bd.x + bd.w - 18; rx += 14) {
          b.beginPath();
          b.moveTo(rx, by - 4);
          b.lineTo(rx, by + 14);
          b.stroke();
        }
      }
    }

    // AC outdoor unit on select buildings
    if (idx % 3 === 1) {
      const ax = bd.x + bd.w - 58;
      const ay = topY + 62;
      b.fillStyle = '#f1f5f9';
      b.strokeStyle = '#1e2433';
      b.lineWidth = 2.5;
      b.fillRect(ax, ay, 40, 26);
      b.strokeRect(ax, ay, 40, 26);
      b.fillStyle = '#475569';
      b.beginPath();
      b.arc(ax + 15, ay + 13, 8, 0, Math.PI * 2);
      b.fill();
      b.stroke();
    }

    // Ground floor: open shop front or residential wooden door + window
    if (bd.shop) {
      // Striped shop awning
      const awY = baseY - 108;
      activeNightShops.push({ x: bd.x + 20, y: baseY - 78, w: bd.w - 40, h: 78, awningY: awY, name: bd.shop });
      b.fillStyle = bd.trim;
      b.fillRect(bd.x + 12, awY, bd.w - 24, 28);
      b.strokeStyle = '#1e2433';
      b.lineWidth = 3;
      b.strokeRect(bd.x + 12, awY, bd.w - 24, 28);
      b.fillStyle = '#fff9c4';
      b.font = '900 18px "Trebuchet MS", sans-serif';
      b.textAlign = 'center';
      b.fillText(bd.shop, bd.x + bd.w / 2, awY + 19);

      // Open Indian shopfront interior!
      const shX = bd.x + 20;
      const shY = baseY - 78;
      const shW = bd.w - 40;
      const shH = 78;

      // Cozy open dark-warm interior
      b.fillStyle = '#3b2b20';
      b.fillRect(shX, shY, shW, shH);

      // Back wooden shelves with colorful goods (jars, boxes, packets)
      const shelfColors = ['#f97316', '#facc15', '#22c55e', '#38bdf8', '#f8fafc', '#ef4444'];
      [shY + 26, shY + 42].forEach((sy, row) => {
        b.fillStyle = '#6b4226';
        b.fillRect(shX + 8, sy, shW - 16, 4);
        for (let gx = shX + 14; gx < shX + shW - 22; gx += 18) {
          b.fillStyle = shelfColors[(idx + row * 2 + Math.floor(gx / 18)) % shelfColors.length];
          b.fillRect(gx, sy - 10, 11, 10);
          b.strokeStyle = '#1e2433';
          b.lineWidth = 1.2;
          b.strokeRect(gx, sy - 10, 11, 10);
        }
      });

      // Small hanging warm shop bulb inside doorway
      b.strokeStyle = '#1e2433';
      b.lineWidth = 1.5;
      b.beginPath();
      b.moveTo(shX + shW / 2, shY + 11);
      b.lineTo(shX + shW / 2, shY + 18);
      b.stroke();
      b.fillStyle = '#fef08a';
      b.beginPath();
      b.arc(shX + shW / 2, shY + 20, 3.5, 0, Math.PI * 2);
      b.fill();

      // Front wooden shop counter
      b.fillStyle = '#92400e';
      b.strokeStyle = '#1e2433';
      b.lineWidth = 2.4;
      b.fillRect(shX + 4, baseY - 24, shW - 8, 24);
      b.strokeRect(shX + 4, baseY - 24, shW - 8, 24);
      b.fillStyle = '#b45309';
      b.fillRect(shX + 2, baseY - 28, shW - 4, 6);
      b.strokeRect(shX + 2, baseY - 28, shW - 4, 6);

      // Rolled-up shutter tucked neatly at the very top of the open shop
      b.fillStyle = '#94a3b8';
      b.fillRect(shX, shY, shW, 11);
      b.strokeRect(shX, shY, shW, 11);

      // Outer shop frame border
      b.strokeStyle = '#1e2433';
      b.lineWidth = 3;
      b.strokeRect(shX, shY, shW, shH);

      // Compact OPEN sub-sign strip along the counter front
      b.fillStyle = '#fde047';
      b.strokeStyle = '#1e2433';
      b.lineWidth = 2;
      b.fillRect(bd.x + 38, baseY - 20, bd.w - 76, 16);
      b.strokeRect(bd.x + 38, baseY - 20, bd.w - 76, 16);
      b.fillStyle = '#1e2433';
      b.font = '900 9.5px "Trebuchet MS", sans-serif';
      b.fillText(`OPEN • ${bd.shopSub}`, bd.x + bd.w / 2, baseY - 9);
    } else {
      // Wooden doorway
      const dx = bd.x + 28;
      b.fillStyle = '#92400e';
      b.strokeStyle = '#1e2433';
      b.lineWidth = 3;
      roundRect(b, dx, baseY - 82, 46, 82, 4);
      b.fill();
      b.stroke();
      b.fillStyle = '#facc15';
      b.beginPath();
      b.arc(dx + 36, baseY - 40, 3.5, 0, Math.PI * 2);
      b.fill();

      // House nameplate
      b.fillStyle = '#fff';
      b.fillRect(dx + 56, baseY - 72, 40, 18);
      b.strokeRect(dx + 56, baseY - 72, 40, 18);
      b.fillStyle = '#1e2433';
      b.font = '900 10px "Trebuchet MS", sans-serif';
      b.textAlign = 'center';
      b.fillText(`#${12 + idx}`, dx + 76, baseY - 59);
    }

    b.restore();
  }

  function roundRect(c, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rr, y);
    c.arcTo(x + w, y, x + w, y + h, rr);
    c.arcTo(x + w, y + h, x, y + h, rr);
    c.arcTo(x, y + h, x, y, rr);
    c.arcTo(x, y, x + w, y, rr);
    c.closePath();
  }

  // ---------- LIVE AMBIENT ELEMENTS ----------
  const clouds = [
    { x: 180, y: 82, s: 1.0, spd: 12 },
    { x: 640, y: 112, s: 0.8, spd: 9 },
    { x: 1140, y: 74, s: 1.15, spd: 14 },
    { x: 1690, y: 105, s: 0.9, spd: 10 },
    { x: 2080, y: 86, s: 1.05, spd: 11 }
  ];

  const spectators = [
    { x: 265, y: 312, shirt: '#f43f5e', skin: '#c68642', phase: 0.2, cheer: 0 },
    { x: 540, y: 356, shirt: '#3b82f6', skin: '#a96b32', phase: 1.3, cheer: 0 },
    { x: 750, y: 294, shirt: '#a855f7', skin: '#d8a16b', phase: 2.1, cheer: 0 },
    { x: 1020, y: 342, shirt: '#f97316', skin: '#b5763c', phase: 0.8, cheer: 0 },
    { x: 1225, y: 350, shirt: '#10b981', skin: '#8d5524', phase: 1.7, cheer: 0 },
    { x: 1320, y: 350, shirt: '#eab308', skin: '#d49a6a', phase: 2.9, cheer: 0 },
    { x: 1510, y: 316, shirt: '#ec4899', skin: '#b5763c', phase: 0.4, cheer: 0 },
    { x: 1745, y: 340, shirt: '#06b6d4', skin: '#c68642', phase: 2.4, cheer: 0 }
  ];

  const birds = [];
  function resetBirds() {
    birds.length = 0;
    [540, 620, 740, 1180, 1340, 1790].forEach((bx, i) => {
      birds.push({
        homeX: bx,
        homeY: 162 + (i % 3) * 18,
        x: bx,
        y: 162 + (i % 3) * 18,
        vx: 0,
        vy: 0,
        flying: false,
        flap: i * 1.4
      });
    });
  }
  resetBirds();

  // Wire vibrations for electric lines
  const wireVibes = [0, 0, 0];

  // ---------- GAME STATE ----------
  const state = {
    mode: 'HOME', // HOME | READY | RUNUP | BOWLED_FLIGHT | HIT_FLIGHT | WICKET_ANIM | BALL_RESULT | INNINGS_END | PAUSED
    prevMode: 'READY',
    time: 0,
    hitstop: 0,
    shake: 0,

    // Camera
    camX: 0,
    camY: 0,
    camZoom: 1,
    viewW: 1280,
    viewH: 720,
    dpr: 1,

    // Match
    gameMode: 'quick', // 'quick' | 'endless'
    endlessNewBest: false,
    endlessBestCelebrated: false,
    runs: 0,
    wickets: 0,
    balls: 0,
    target: 24,
    fours: 0,
    sixes: 0,
    ballHistory: [], // array of '0','1','2','3','4','6','W'
    matchFinished: false,

    // Angry Aunty & Breakable Window event state (3 direct aerial hits = ball confiscated!)
    auntyHits: 0, // 0..3 direct window hits this match
    auntyTookBall: false, // True on 3rd direct hit (ends match)
    auntyTriggeredThisBall: false,
    windowTriggeredThisBall: false,
    bonusRunsThisBall: 0,
    bonusLogThisBall: [],
    eventActive: false,
    eventTimer: 0,
    eventCooldown: 0,
    eventDialogue: AUNTY_DIALOGUES[0],
    auntyMoodT: 0,
    resumeModeAfterAunty: 'HIT_FLIGHT',

    // Market open-shop warning state (20% chance on hit, 5% on PERFECT; 2 warnings, 0 score!)
    shopWarnings: 0,
    shopMatchOver: false,
    willEnterShop: false,
    shopTriggeredThisBall: false,

    // Dynamic weather & time of day (purely cosmetic)
    weather: 'sunny', // 'sunny' | 'cloudy' | 'rain' | 'night'
    rainDrops: [],
    lightningFlash: 0,
    nextThunder: 5.5,

    // Batting shot selection ('ground' | 'loft')
    shotType: 'loft',

    // Current delivery
    deliveryType: 'GOOD',
    deliveryLabel: 'GOOD LENGTH',
    bounceX: 470,
    bounceSeen: false,
    pitchRipple: 0,
    wireHitCooldown: 0,
    timer: 0,
    flightTimer: 0,
    resultPending: null,
    earnedRunsLive: 0,
    hitQuality: null,
    bannerTimer: 0,
    timingTimer: 0,

    // Batsman
    batsman: {
      x: BATSMAN_X,
      y: GROUND_Y,
      swinging: false,
      swingT: 0,
      swingDur: 0.27,
      swingCooldown: 0,
      swingChecked: false,
      running: false,
      runDir: 1,
      runPhase: 0,
      celebrateT: 0,
      outT: 0
    },

    // Bowler
    bowler: {
      x: BOWL_START_X,
      y: GROUND_Y,
      stride: 0,
      armAngle: -0.4,
      released: false,
      jumping: false
    },

    // Wicketkeeper
    keeper: {
      x: KEEPER_X,
      y: GROUND_Y,
      dive: 0
    },

    // Fielders (two outfielders, none on the pitch: original IDs 1 and 2)
    fielders: [
      { id: 1, homeX: 1055, x: 1055, y: GROUND_Y, vy: 0, color: '#22c55e', skin: '#c68642', cap: '#facc15', jumpT: 0, catchT: 0, runPhase: 0, reach: 42, skill: 1.0 },
      { id: 2, homeX: 1425, x: 1425, y: GROUND_Y, vy: 0, color: '#8b5cf6', skin: '#8d5524', cap: '#ffffff', jumpT: 0, catchT: 0, runPhase: 0, reach: 44, skill: 1.06 }
    ],

    // Cosmetic street dog that chases the ball when it stops rolling
    dog: {
      active: false,
      x: 0,
      y: GROUND_Y + 12,
      targetX: 0,
      dir: 1,
      runPhase: 0,
      timer: 0,
      phase: 'hidden', // 'chase' | 'bark' | 'fade' | 'hidden'
      alpha: 1
    },

    // Stumps physics pieces
    stumpsBroken: false,
    stumpPieces: [],

    // Tennis ball physics
    ball: {
      active: false,
      x: BOWL_RELEASE_X,
      y: GROUND_Y - 128,
      vx: 0,
      vy: 0,
      r: 10.5,
      rot: 0,
      hit: false,
      hitBounces: 0,
      hitSpeed: 0,
      maxX: 0,
      caughtBy: -1,
      collected: false,
      trail: []
    },

    // VFX particles & floating text
    particles: [],
    popups: []
  };

  // ---------- RESIZE & VIEWPORT ----------
  function resize() {
    const rect = canvas.getBoundingClientRect();
    canvasLeft = rect.left;
    canvasWidth = rect.width || window.innerWidth;
    const w = Math.max(320, Math.floor(canvasWidth));
    const h = Math.max(320, Math.floor(rect.height || window.innerHeight));
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.viewW = w;
    state.viewH = h;
    canvas.width = Math.floor(w * state.dpr);
    canvas.height = Math.floor(h * state.dpr);
    invalidateWeatherGradients();
  }

  function isPortraitView() {
    return state.viewW < state.viewH;
  }

  function getBottomLiftPx() {
    if (!isPortraitView()) return 0;
    // Lift the street/pitch cleanly above the bottom GROUND & LOFT buttons on portrait phones
    return Math.min(190, Math.max(108, state.viewH * 0.21));
  }

  function getBaseScale() {
    const aspect = state.viewW / state.viewH;
    const hScale = state.viewH / WORLD_H;
    if (aspect < 1.0) {
      // Portrait phone/tablet: always fit keeper (122) through bowler start (955) with breathing room!
      return Math.min(hScale, state.viewW / 900);
    }
    if (aspect < 1.45) {
      // Square-ish foldables / tablets: guarantee full pitch width stays visible
      return Math.min(hScale, state.viewW / 960);
    }
    return hScale;
  }

  // ---------- UI HELPERS ----------
  let toastTimeout = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      els.toast.classList.add('hidden');
    }, 2400);
  }

  function showEventBanner(mainText, subText, kind) {
    els.eventMain.textContent = mainText;
    els.eventSub.textContent = subText;
    els.eventSub.style.display = subText ? 'inline-block' : 'none';
    els.eventBanner.className = `event-banner kind-${kind}`;
    // restart animation
    void els.eventBanner.offsetWidth;
    state.bannerTimer = 1.65;
  }

  function hideEventBanner() {
    els.eventBanner.classList.add('hidden');
    state.bannerTimer = 0;
  }

  function showTimingBadge(text, cls) {
    els.timingBadge.textContent = text;
    els.timingBadge.className = `timing-badge ${cls}`;
    void els.timingBadge.offsetWidth;
    state.timingTimer = 0.88;
  }

  function hideTimingBadge() {
    els.timingBadge.classList.add('hidden');
    state.timingTimer = 0;
  }

  function isEndless() {
    return state.gameMode === 'endless';
  }

  function getMaxWickets() {
    return isEndless() ? ENDLESS_WICKETS : MAX_WICKETS;
  }

  function checkLiveEndlessHighScore() {
    if (!isEndless()) return;
    const prevBest = Number(save.stats.endlessHighScore) || 0;
    if (state.runs > prevBest) {
      save.stats.endlessHighScore = state.runs;
      state.endlessNewBest = true;
      persistSave();
      updateStatsUI();
      if (prevBest > 0 && !state.endlessBestCelebrated) {
        state.endlessBestCelebrated = true;
        Sound.bonusChime();
        showToast(`★ NEW ENDLESS HIGH SCORE: ${state.runs}!`);
        addPopup(state.batsman.x, GROUND_Y - 122, '★ NEW BEST!', '#fde047', 26);
      }
    }
  }

  function updateStatsUI() {
    const s = save.stats;
    els.homeBest.textContent = s.highScore;
    els.homeWins.textContent = s.wins;
    els.homeSixes.textContent = s.totalSixes;

    els.statMatches.textContent = s.matches;
    els.statWins.textContent = s.wins;
    els.statRuns.textContent = s.totalRuns;
    els.statFours.textContent = s.totalFours;
    els.statSixes.textContent = s.totalSixes;
    els.statBest.textContent = s.highScore;
    const eBest = Number(s.endlessHighScore) || 0;
    if (els.statEndlessBest) els.statEndlessBest.textContent = eBest;
    if (els.modeEndlessBest) els.modeEndlessBest.textContent = `BEST: ${eBest}`;
    syncModeSwitchUI();
  }

  function syncModeSwitchUI() {
    const endless = isEndless();
    if (els.mapsModeQuick) els.mapsModeQuick.classList.toggle('active', !endless);
    if (els.mapsModeEndless) {
      els.mapsModeEndless.classList.toggle('active', endless);
      els.mapsModeEndless.textContent = `♾️ Endless (10W • Best ${Number(save.stats.endlessHighScore) || 0})`;
    }
  }

  function updateSettingsUI() {
    els.optSfx.checked = save.settings.sfx;
    els.optCrowd.checked = save.settings.crowd;
    els.optGuide.checked = save.settings.guide;
    els.optVibrate.checked = save.settings.vibrate;
    els.btnSoundQuick.textContent = (save.settings.sfx || save.settings.crowd) ? '🔊' : '🔇';
    if (els.homeSelectedMapLabel) {
      els.homeSelectedMapLabel.textContent = `MAP: ${getActiveMap().name}`;
    }
    const diffBtns = cachedDiffBtns.length ? cachedDiffBtns : document.querySelectorAll('.seg-btn[data-diff]');
    diffBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.diff === save.settings.difficulty);
    });
    const weatherBtns = cachedWeatherBtns.length ? cachedWeatherBtns : document.querySelectorAll('.weather-btn');
    weatherBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.weather === save.settings.weather);
    });
  }

  function resolveMatchWeather() {
    if (save.settings.weather && WEATHER_TYPES.includes(save.settings.weather)) {
      return save.settings.weather;
    }
    return WEATHER_TYPES[Math.floor(Math.random() * WEATHER_TYPES.length)];
  }

  function initRainDrops() {
    state.rainDrops = [];
    for (let i = 0; i < 120; i++) {
      state.rainDrops.push({
        x: Math.random() * (state.viewW + 220),
        y: Math.random() * state.viewH,
        len: 14 + Math.random() * 18,
        spd: 620 + Math.random() * 280,
        alpha: 0.25 + Math.random() * 0.35
      });
    }
  }

  function resetDog() {
    state.dog.active = false;
    state.dog.phase = 'hidden';
    state.dog.timer = 0;
    state.dog.alpha = 1;
  }

  function spawnDog(targetX) {
    const startOffset = targetX > 700 ? -240 : 240;
    state.dog.active = true;
    state.dog.x = Math.max(80, Math.min(WORLD_W - 80, targetX + startOffset));
    state.dog.y = GROUND_Y + 14;
    state.dog.targetX = Math.max(120, Math.min(BOUNDARY_X + 120, targetX));
    state.dog.dir = state.dog.targetX >= state.dog.x ? 1 : -1;
    state.dog.runPhase = 0;
    state.dog.timer = 0;
    state.dog.phase = 'chase';
    state.dog.alpha = 1;
  }

  function formatOvers(balls) {
    const o = Math.floor(balls / BALLS_PER_OVER);
    const b = balls % BALLS_PER_OVER;
    return `${o}.${b}`;
  }

  function ballPillClass(val) {
    if (String(val).includes('★')) return 'b-bonus';
    if (val === 'W') return 'b-w';
    if (val === '6') return 'b-6';
    if (val === '4') return 'b-4';
    if (val === '0') return 'b-0';
    return 'b-run';
  }

  function updateHUD() {
    const map = getActiveMap();
    els.hudRuns.textContent = state.runs;
    els.hudWickets.textContent = state.wickets;
    els.hudOvers.textContent = formatOvers(state.balls);
    if (els.hudOversMax) els.hudOversMax.classList.toggle('hidden', isEndless());
    const crr = state.balls > 0 ? ((state.runs / state.balls) * 6).toFixed(1) : '0.0';
    els.hudCrr.textContent = `RR ${crr}`;

    if (isEndless()) {
      const eBest = Number(save.stats.endlessHighScore) || 0;
      const wLeft = Math.max(0, ENDLESS_WICKETS - state.wickets);
      if (els.hudTargetLabel) els.hudTargetLabel.textContent = 'BEST';
      els.hudTarget.textContent = eBest;
      if (wLeft === 0) {
        els.hudEquation.textContent = state.endlessNewBest ? 'All Out • ★ New Best!' : 'All Out!';
      } else if (state.endlessNewBest) {
        els.hudEquation.textContent = `★ NEW BEST • ${wLeft}w left`;
      } else {
        els.hudEquation.textContent = `${wLeft} wicket${wLeft === 1 ? '' : 's'} left`;
      }
    } else {
      if (els.hudTargetLabel) els.hudTargetLabel.textContent = 'TARGET';
      els.hudTarget.textContent = state.target;
      const need = Math.max(0, state.target - state.runs);
      const ballsLeft = Math.max(0, MAX_BALLS - state.balls);
      if (need === 0) {
        els.hudEquation.textContent = 'Target Chased! 🏆';
      } else if (ballsLeft === 0 || state.wickets >= MAX_WICKETS) {
        els.hudEquation.textContent = `Short by ${need} run${need === 1 ? '' : 's'}`;
      } else {
        els.hudEquation.textContent = `Need ${need} in ${ballsLeft} ball${ballsLeft === 1 ? '' : 's'}`;
      }
    }

    if (els.hudMapChip) els.hudMapChip.textContent = map.shortName;
    if (els.hudWeatherChip) {
      const wm = WEATHER_META[state.weather] || WEATHER_META.sunny;
      els.hudWeatherChip.textContent = wm.label;
    }
    els.hudDeliveryChip.textContent = state.deliveryLabel;

    // Render current over tracker (6 slots)
    const isEndOfOver = state.balls > 0 && state.balls % BALLS_PER_OVER === 0 && (state.mode === 'BALL_RESULT' || state.mode === 'WICKET_ANIM');
    const overStart = isEndOfOver
      ? state.balls - BALLS_PER_OVER
      : Math.floor(state.balls / BALLS_PER_OVER) * BALLS_PER_OVER;
    const startIdx = isEndless()
      ? overStart
      : (state.balls >= MAX_BALLS ? MAX_BALLS - BALLS_PER_OVER : overStart);

    els.hudOverBalls.innerHTML = '';
    for (let i = 0; i < BALLS_PER_OVER; i++) {
      const idx = startIdx + i;
      const pill = document.createElement('div');
      if (idx < state.ballHistory.length) {
        const val = state.ballHistory[idx];
        pill.className = `ball-pill ${ballPillClass(val)}`;
        pill.textContent = val === '0' ? '•' : val;
      } else {
        pill.className = 'ball-pill b-empty';
      }
      els.hudOverBalls.appendChild(pill);
    }
  }

  function openModal(el) {
    Sound.click();
    el.classList.remove('hidden');
  }

  function closeModal(el) {
    Sound.click();
    el.classList.add('hidden');
  }

  function closeAllModals() {
    [els.modalMaps, els.modalModes, els.modalHowto, els.modalSettings, els.modalAbout, els.modalPause, els.modalResult].forEach((m) => {
      if (m) m.classList.add('hidden');
    });
  }

  function openMapSelect() {
    syncModeSwitchUI();
    renderMapCards();
    els.modalMaps.classList.remove('hidden');
    if (Sound.isReady()) {
      Sound.clickIfReady();
    } else {
      setTimeout(() => { Sound.warm(); }, 40);
    }
  }

  function selectMap(mapId, rebuildNow = true) {
    if (!MAPS[mapId]) return;
    const changed = save.settings.selectedMap !== mapId;
    save.settings.selectedMap = mapId;
    if (changed) persistSave();
    updateSettingsUI();
    if (rebuildNow) buildStaticBackground(mapId);
  }

  function buildMapCards() {
    if (mapCardsBuilt || !els.mapCardsGrid) return;
    const frag = document.createDocumentFragment();
    MAP_ORDER.forEach((id) => {
      const map = MAPS[id];
      const card = document.createElement('div');
      card.className = 'map-card';
      card.dataset.mapId = id;

      const previewWrap = document.createElement('div');
      previewWrap.className = 'map-preview-wrap';
      const pCanvas = document.createElement('canvas');
      pCanvas.className = 'map-preview-canvas';
      pCanvas.width = 320;
      pCanvas.height = 180;
      drawMapPreview(pCanvas, map);
      previewWrap.appendChild(pCanvas);

      const badge = document.createElement('span');
      badge.className = 'map-selected-badge hidden';
      badge.textContent = '★ SELECTED';
      previewWrap.appendChild(badge);

      const body = document.createElement('div');
      body.className = 'map-card-body';

      const title = document.createElement('h3');
      title.className = 'map-card-title';
      title.textContent = map.name;

      const desc = document.createElement('p');
      desc.className = 'map-card-desc';
      desc.textContent = map.desc;

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'btn btn-primary map-play-btn';
      playBtn.textContent = '▶ PLAY';
      playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectMap(id, false);
        startNewMatch(id);
      });

      card.addEventListener('click', () => {
        Sound.click();
        if (save.settings.selectedMap !== id) {
          selectMap(id, true);
          renderMapCards();
        }
      });

      body.appendChild(title);
      body.appendChild(desc);
      body.appendChild(playBtn);
      card.appendChild(previewWrap);
      card.appendChild(body);
      frag.appendChild(card);
      mapCardNodes.set(id, { card, badge });
    });
    els.mapCardsGrid.appendChild(frag);
    mapCardsBuilt = true;
  }

  function renderMapCards() {
    if (!els.mapCardsGrid) return;
    if (!mapCardsBuilt) buildMapCards();
    const activeId = getActiveMap().id;
    mapCardNodes.forEach((nodes, id) => {
      const isSelected = id === activeId;
      nodes.card.classList.toggle('selected', isSelected);
      nodes.badge.classList.toggle('hidden', !isSelected);
    });
  }

  function drawMapPreview(pCanvas, map) {
    const c = pCanvas.getContext('2d');
    const w = pCanvas.width;
    const h = pCanvas.height;

    const sky = c.createLinearGradient(0, 0, 0, h * 0.72);
    sky.addColorStop(0, map.skyTop);
    sky.addColorStop(0.56, map.skyMid);
    sky.addColorStop(1, map.skyBot);
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h * 0.74);

    // Sun
    c.fillStyle = map.sunColor;
    c.beginPath();
    c.arc(w * 0.78, h * 0.22, 16, 0, Math.PI * 2);
    c.fill();

    // Road & curb
    c.fillStyle = map.curbA;
    c.fillRect(0, h * 0.72, w, 6);
    c.fillStyle = map.curbB;
    for (let x = 0; x < w; x += 28) c.fillRect(x, h * 0.72, 14, 6);
    const rg = c.createLinearGradient(0, h * 0.75, 0, h);
    rg.addColorStop(0, map.roadTop);
    rg.addColorStop(1, map.roadBot);
    c.fillStyle = rg;
    c.fillRect(0, h * 0.75, w, h * 0.25);

    // Pitch strip
    c.fillStyle = map.pitchTop;
    c.fillRect(28, h * 0.78, 175, 16);
    c.strokeStyle = 'rgba(255,255,255,0.75)';
    c.lineWidth = 2;
    c.strokeRect(28, h * 0.78, 175, 16);

    // Map-specific silhouettes
    if (map.id === 'classic') {
      [['#fde68a', 10, 62], ['#fecaca', 76, 72], ['#bfdbfe', 148, 66], ['#fef08a', 218, 58], ['#fbcfe8', 274, 70]].forEach(([col, x, bh]) => {
        c.fillStyle = col;
        c.strokeStyle = '#1e2433';
        c.lineWidth = 2;
        c.fillRect(x, h * 0.72 - bh, 58, bh);
        c.strokeRect(x, h * 0.72 - bh, 58, bh);
      });
      // Mini teal scooter
      c.fillStyle = '#14b8a6';
      c.fillRect(228, h * 0.72 - 14, 28, 14);
    } else if (map.id === 'apartment') {
      [['#f8fafc', 12, 108], ['#e0e7ff', 88, 118], ['#fef3c7', 178, 96], ['#fce7f3', 246, 112]].forEach(([col, x, bh]) => {
        c.fillStyle = col;
        c.strokeStyle = '#1e2433';
        c.lineWidth = 2;
        c.fillRect(x, h * 0.72 - bh, 68, bh);
        c.strokeRect(x, h * 0.72 - bh, 68, bh);
        c.fillStyle = '#38bdf8';
        for (let r = 0; r < 3; r++) {
          c.fillRect(x + 10, h * 0.72 - bh + 14 + r * 24, 18, 14);
          c.fillRect(x + 38, h * 0.72 - bh + 14 + r * 24, 18, 14);
        }
      });
      // Security cabin
      c.fillStyle = '#0284c7';
      c.fillRect(245, h * 0.72 - 28, 30, 28);
    } else if (map.id === 'village') {
      // Hills
      c.fillStyle = '#4ade80';
      c.beginPath();
      c.arc(80, h * 0.72, 95, Math.PI, 0);
      c.arc(240, h * 0.72, 110, Math.PI, 0);
      c.fill();
      // Coconut palms
      [42, 155, 270].forEach((px) => {
        c.strokeStyle = '#78350f';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(px, h * 0.72);
        c.lineTo(px + 8, h * 0.3);
        c.stroke();
        c.strokeStyle = '#15803d';
        c.lineWidth = 4;
        [-2.2, -0.8, 0.3, 2.0].forEach((a) => {
          c.beginPath();
          c.moveTo(px + 8, h * 0.3);
          c.lineTo(px + 8 + Math.cos(a) * 24, h * 0.3 + Math.sin(a) * 14);
          c.stroke();
        });
      });
      // Tiled village hut
      c.fillStyle = '#fed7aa';
      c.fillRect(92, h * 0.72 - 38, 60, 38);
      c.fillStyle = '#c2410c';
      c.beginPath();
      c.moveTo(84, h * 0.72 - 36);
      c.lineTo(122, h * 0.72 - 64);
      c.lineTo(160, h * 0.72 - 36);
      c.closePath();
      c.fill();
    } else if (map.id === 'market') {
      [['#fef08a', '#b45309', 8], ['#fbcfe8', '#be185d', 74], ['#bbf7d0', '#15803d', 140], ['#ddd6fe', '#6d28d9', 206], ['#fde68a', '#ca8a04', 268]].forEach(([col, trim, x]) => {
        c.fillStyle = col;
        c.strokeStyle = '#1e2433';
        c.lineWidth = 2;
        c.fillRect(x, h * 0.72 - 62, 60, 62);
        c.strokeRect(x, h * 0.72 - 62, 60, 62);
        c.fillStyle = trim;
        c.fillRect(x + 2, h * 0.72 - 32, 56, 12);
      });
      // Vegetable baskets
      ['#ef4444', '#22c55e', '#f97316'].forEach((vc, i) => {
        c.fillStyle = vc;
        c.beginPath();
        c.arc(105 + i * 26, h * 0.72 - 6, 8, Math.PI, 0);
        c.fill();
      });
    }

    // Mini Angry Aunty peeking inside a house/hut window in every preview!
    const pwx = 166;
    const pwy = h * 0.44;
    c.fillStyle = '#78350f';
    c.fillRect(pwx - 3, pwy - 3, 28, 30);
    c.fillStyle = '#1e293b';
    c.fillRect(pwx, pwy, 22, 24);
    c.fillStyle = map.saree;
    c.strokeStyle = '#1e2433';
    c.lineWidth = 1.4;
    c.fillRect(pwx + 4, pwy + 13, 14, 11);
    c.strokeRect(pwx + 4, pwy + 13, 14, 11);
    c.fillStyle = '#c68642';
    c.beginPath();
    c.arc(pwx + 11, pwy + 8, 5, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(186, 230, 253, 0.35)';
    c.fillRect(pwx, pwy, 22, 24);
  }

  // ---------- MATCH FLOW ----------
  function startNewMatch(mapId) {
    Sound.unlock();
    Sound.click();
    if (mapId && MAPS[mapId]) {
      save.settings.selectedMap = mapId;
      persistSave();
    }
    state.weather = resolveMatchWeather();
    state.lightningFlash = 0;
    state.nextThunder = randRange(4.5, 9.0);
    if (state.weather === 'rain') initRainDrops();
    buildStaticBackground(getActiveMap().id);
    closeAllModals();
    hideEventBanner();
    hideTimingBadge();
    hideAuntyOverlay();

    const diff = DIFFICULTIES[save.settings.difficulty] || DIFFICULTIES.pro;
    state.runs = 0;
    state.wickets = 0;
    state.balls = 0;
    state.fours = 0;
    state.sixes = 0;
    state.ballHistory = [];
    state.matchFinished = false;
    state.auntyHits = 0;
    state.auntyTookBall = false;
    state.shopWarnings = 0;
    state.shopMatchOver = false;
    state.willEnterShop = false;
    state.shopTriggeredThisBall = false;
    state.eventActive = false;
    state.eventTimer = 0;
    state.eventCooldown = 0;
    state.auntyMoodT = 0;
    state.target = isEndless() ? 0 : randInt(diff.targetMin, diff.targetMax);
    state.endlessNewBest = false;
    state.endlessBestCelebrated = false;
    state.particles = [];
    state.popups = [];
    state.hitstop = 0;
    state.shake = 0;
    resetDog();
    resetBirds();

    updateSettingsUI();
    els.homeScreen.classList.add('hidden');
    els.gameHud.classList.remove('hidden');
    els.gameControls.classList.remove('hidden');

    prepareNextBall();
    updateHUD();
  }

  function returnToHome() {
    Sound.click();
    closeAllModals();
    hideEventBanner();
    hideTimingBadge();
    hideAuntyOverlay();
    state.mode = 'HOME';
    state.eventActive = false;
    state.eventTimer = 0;
    state.auntyHits = 0;
    state.auntyTookBall = false;
    state.shopWarnings = 0;
    state.shopMatchOver = false;
    state.willEnterShop = false;
    state.shopTriggeredThisBall = false;
    state.ball.active = false;
    state.stumpsBroken = false;
    state.stumpPieces = [];
    state.hitstop = 0;
    state.shake = 0;
    state.pitchRipple = 0;
    state.particles = [];
    state.popups = [];
    for (let i = 0; i < wireVibes.length; i++) wireVibes[i] = 0;
    state.batsman.running = false;
    state.batsman.x = BATSMAN_X;
    state.batsman.celebrateT = 0;
    state.batsman.outT = 0;
    state.batsman.swinging = false;
    state.batsman.swingCooldown = 0;
    state.bowler.x = BOWL_START_X;
    state.bowler.y = GROUND_Y;
    state.bowler.released = false;
    state.bowler.jumping = false;
    state.bowler.armAngle = -0.4;
    resetFielders();
    resetBirds();
    resetDog();
    state.lightningFlash = 0;
    if (save.settings.weather !== 'auto' && WEATHER_TYPES.includes(save.settings.weather)) {
      state.weather = save.settings.weather;
    } else {
      state.weather = 'sunny';
    }
    buildStaticBackground(getActiveMap().id);

    els.gameHud.classList.add('hidden');
    els.gameControls.classList.add('hidden');
    els.homeScreen.classList.remove('hidden');
    updateStatsUI();
  }

  function togglePause() {
    if (state.mode === 'HOME' || state.mode === 'INNINGS_END' || state.mode === 'RESULT' || state.mode === 'AUNTY_EVENT') return;
    if (state.mode === 'PAUSED') {
      closeModal(els.modalPause);
      state.mode = state.prevMode;
    } else {
      state.prevMode = state.mode;
      state.mode = 'PAUSED';
      openModal(els.modalPause);
    }
  }

  function resetFielders() {
    state.fielders.forEach((f) => {
      f.x = f.homeX;
      f.y = GROUND_Y;
      f.vy = 0;
      f.jumpT = 0;
      f.catchT = 0;
      f.runPhase = 0;
    });
  }

  function prepareNextBall() {
    const diff = DIFFICULTIES[save.settings.difficulty] || DIFFICULTIES.pro;
    const type = diff.deliveryPool[Math.floor(Math.random() * diff.deliveryPool.length)];
    state.deliveryType = type;

    const labels = {
      GOOD: 'GOOD LENGTH',
      FULL: 'FULL • YORKER',
      SHORT: 'BOUNCER',
      SLOWER: 'SLOWER BALL',
      FAST: 'FAST BALL!',
      CUTTER: 'OFF CUTTER'
    };
    state.deliveryLabel = labels[type] || 'GOOD LENGTH';

    // Select fair pitch bounce point
    if (type === 'FULL') state.bounceX = randRange(340, 405);
    else if (type === 'SHORT') state.bounceX = randRange(540, 625);
    else if (type === 'SLOWER') state.bounceX = randRange(445, 520);
    else if (type === 'FAST') state.bounceX = randRange(420, 505);
    else if (type === 'CUTTER') state.bounceX = randRange(455, 530);
    else state.bounceX = randRange(430, 515);

    state.bounceSeen = false;
    state.pitchRipple = 0;
    state.hitQuality = null;
    state.resultPending = null;
    state.earnedRunsLive = 0;
    state.auntyTriggeredThisBall = false;
    state.windowTriggeredThisBall = false;
    state.willEnterShop = false;
    state.shopTriggeredThisBall = false;
    state.bonusRunsThisBall = 0;
    state.bonusLogThisBall = [];
    state.eventActive = false;
    state.eventTimer = 0;
    state.eventCooldown = 0;
    state.stumpsBroken = false;
    state.stumpPieces = [];
    state.flightTimer = 0;

    // Reset actors
    state.batsman.x = BATSMAN_X;
    state.batsman.swinging = false;
    state.batsman.swingT = 0;
    state.batsman.swingCooldown = 0;
    state.batsman.swingChecked = false;
    state.batsman.running = false;
    state.batsman.runDir = 1;
    state.batsman.celebrateT = 0;
    state.batsman.outT = 0;

    state.bowler.x = BOWL_START_X;
    state.bowler.y = GROUND_Y;
    state.bowler.stride = 0;
    state.bowler.armAngle = -0.35;
    state.bowler.released = false;
    state.bowler.jumping = false;

    state.keeper.x = KEEPER_X;
    state.keeper.dive = 0;
    resetFielders();
    resetDog();

    state.ball.active = false;
    state.ball.hit = false;
    state.ball.hitBounces = 0;
    state.ball.caughtBy = -1;
    state.ball.collected = false;
    state.ball.trail = [];
    state.ball.maxX = 0;

    state.mode = 'READY';
    state.timer = 0.72;
    updateHUD();
  }

  function launchDelivery() {
    const diff = DIFFICULTIES[save.settings.difficulty] || DIFFICULTIES.pro;
    const x0 = BOWL_RELEASE_X;
    const y0 = GROUND_Y - 122;

    let speed = randRange(diff.speedMin, diff.speedMax);
    if (state.deliveryType === 'SLOWER') speed *= 0.78;
    else if (state.deliveryType === 'FAST') speed *= 1.13;
    else if (state.deliveryType === 'FULL') speed *= 1.05;

    const vx = -speed;
    // Solve exact vy0 to pitch at (bounceX, GROUND_Y)
    const tBounce = Math.max(0.28, (state.bounceX - x0) / vx);
    const vy0 = (GROUND_Y - state.ball.r - y0 - 0.5 * GRAVITY * tBounce * tBounce) / tBounce;

    state.ball.active = true;
    state.ball.x = x0;
    state.ball.y = y0;
    state.ball.vx = vx;
    state.ball.vy = vy0;
    state.ball.rot = 0;
    state.ball.hit = false;
    state.ball.hitBounces = 0;
    state.ball.trail = [];

    state.bowler.released = true;
    state.mode = 'BOWLED_FLIGHT';
    state.flightTimer = 0;
  }

  // ---------- BATTING INPUT & PHYSICS ----------
  let groundPressTimer = null;
  let loftPressTimer = null;
  function triggerSwing(shotType = 'loft') {
    if (state.mode === 'HOME' || state.mode === 'PAUSED' || state.mode === 'INNINGS_END' || state.mode === 'RESULT' || state.mode === 'AUNTY_EVENT') return;
    Sound.unlock();

    const kind = shotType === 'ground' ? 'ground' : 'loft';
    // Press animation on the matching shot button (clear previous timer so rapid taps don't cut it short)
    const activeBtn = kind === 'ground' ? els.btnShotGround : els.btnShotLoft;
    if (activeBtn) {
      activeBtn.classList.add('pressed');
      if (kind === 'ground') {
        clearTimeout(groundPressTimer);
        groundPressTimer = setTimeout(() => activeBtn.classList.remove('pressed'), 120);
      } else {
        clearTimeout(loftPressTimer);
        loftPressTimer = setTimeout(() => activeBtn.classList.remove('pressed'), 120);
      }
    }

    const b = state.batsman;
    if (b.swinging || b.swingCooldown > 0 || b.running || b.outT > 0) return;

    state.shotType = kind;
    b.swinging = true;
    b.swingT = 0;
    b.swingChecked = false;
    b.swingCooldown = 0.36;
    Sound.swing();
  }

  function evaluateBatContact() {
    const ball = state.ball;
    if (!ball.active || ball.hit || state.mode !== 'BOWLED_FLIGHT') return false;

    const reachXMin = IMPACT_X - 56;
    const reachXMax = IMPACT_X + 78;
    const reachYMin = GROUND_Y - 178;
    const reachYMax = GROUND_Y + 6;

    if (ball.x < reachXMin || ball.x > reachXMax || ball.y < reachYMin || ball.y > reachYMax) {
      return false;
    }

    // Timing error: + is early (ball still right of sweet spot), - is late
    const err = ball.x - IMPACT_X;
    const tNorm = err / 56;
    const absT = Math.abs(tNorm);

    // Quality classification driven strictly by player's chosen shot ('ground' vs 'loft')
    const isLoft = state.shotType === 'loft';
    let quality = 'edge';
    let speed = 420;
    let angleDeg = 35;

    if (absT <= 0.25) {
      quality = 'perfect';
      if (isLoft) {
        speed = randRange(1210, 1360);
        angleDeg = randRange(33, 44);
      } else {
        speed = randRange(1140, 1260);
        angleDeg = randRange(7, 15);
      }
      showTimingBadge(isLoft ? 'PERFECT LOFT! ★' : 'PERFECT DRIVE! ★', 't-perfect');
      spawnStarburst(ball.x, ball.y, '#4ade80', 18);
      addPopup(ball.x + 10, ball.y - 44, isLoft ? 'SMASH!' : 'CRACK!', '#4ade80', 30);
      state.hitstop = 0.055;
      state.shake = 12;
      vibrate(38);
    } else if (absT <= 0.62) {
      quality = 'good';
      if (isLoft) {
        speed = randRange(780, 1090);
        angleDeg = tNorm > 0 ? randRange(30, 44) : randRange(22, 36);
      } else {
        speed = randRange(760, 1060);
        angleDeg = tNorm > 0 ? randRange(10, 18) : randRange(6, 14);
      }
      showTimingBadge(tNorm > 0 ? 'GOOD • EARLY' : 'GOOD • LATE', 't-good');
      spawnStarburst(ball.x, ball.y, '#fde047', 12);
      state.hitstop = 0.03;
      state.shake = 6;
      vibrate(22);
    } else if (absT <= 0.96) {
      quality = 'edge';
      if (isLoft) {
        speed = randRange(420, 685);
        angleDeg = tNorm > 0 ? randRange(48, 66) : randRange(28, 46);
      } else {
        speed = randRange(410, 660);
        angleDeg = tNorm > 0 ? randRange(24, 42) : randRange(8, 24);
      }
      showTimingBadge(tNorm > 0 ? 'TOO EARLY!' : 'TOO LATE!', 't-edge');
      spawnDust(ball.x, ball.y, 7);
      state.shake = 3;
      vibrate(14);
    } else {
      // Whiff — swing too far off!
      return false;
    }

    const rad = (angleDeg * Math.PI) / 180;
    ball.vx = Math.cos(rad) * speed;
    ball.vy = -Math.sin(rad) * speed;
    ball.hit = true;
    ball.hitBounces = 0;
    ball.hitSpeed = speed;
    ball.maxX = ball.x;
    ball.trail = [];

    state.hitQuality = quality;
    // Market rule: 20% chance hit ball goes into open shop (drops to 5% on PERFECT timing!)
    state.willEnterShop = getActiveMap().id === 'market' && Math.random() < (quality === 'perfect' ? 0.05 : 0.20);
    state.mode = 'HIT_FLIGHT';
    state.flightTimer = 0;
    state.batsman.running = true;
    state.batsman.runDir = 1;
    state.batsman.runPhase = 0;

    Sound.batHit(quality);
    return true;
  }

  function triggerBowledOut() {
    state.stumpsBroken = true;
    state.stumpPieces = [];
    // 3 wooden stumps + 2 bails fly with real physics!
    for (let i = 0; i < 3; i++) {
      state.stumpPieces.push({
        type: 'stump',
        x: STUMPS_X - 8 + i * 8,
        y: GROUND_Y - STUMP_H / 2,
        vx: -140 - Math.random() * 210,
        vy: -260 - Math.random() * 230,
        rot: 0,
        vrot: -8 - Math.random() * 12,
        h: STUMP_H
      });
    }
    for (let i = 0; i < 2; i++) {
      state.stumpPieces.push({
        type: 'bail',
        x: STUMPS_X - 4 + i * 10,
        y: GROUND_Y - STUMP_H,
        vx: -90 - Math.random() * 240,
        vy: -360 - Math.random() * 240,
        rot: 0,
        vrot: -14 - Math.random() * 14,
        h: 16
      });
    }
    spawnDust(STUMPS_X, GROUND_Y - 24, 16);
    spawnStarburst(STUMPS_X, GROUND_Y - 40, '#fb7185', 14);
    state.hitstop = 0.08;
    state.shake = 16;
    state.batsman.outT = 1.6;
    state.batsman.running = false;
    Sound.stumps();
    Sound.gasp();
    vibrate([60, 40, 80]);
    triggerCrowdMood('sad');
    resolveBall({ runs: 0, wicket: true, reason: 'BOWLED!' });
  }

  function triggerCaughtOut(fielder) {
    state.ball.active = false;
    state.ball.caughtBy = fielder.id;
    fielder.catchT = 1.6;
    state.batsman.running = false;
    state.batsman.outT = 1.6;
    spawnStarburst(fielder.x, fielder.y - 68, '#fb7185', 14);
    state.hitstop = 0.065;
    state.shake = 11;
    Sound.gasp();
    vibrate([50, 35, 70]);
    triggerCrowdMood('sad');
    resolveBall({ runs: 0, wicket: true, reason: 'CAUGHT OUT!' });
  }

  function triggerCrowdMood(mood) {
    if (mood === 'cheer') {
      spectators.forEach((sp) => { sp.cheer = 2.1; });
      scatterBirds();
    } else if (mood === 'big') {
      spectators.forEach((sp) => { sp.cheer = 2.6; });
      scatterBirds();
      spawnConfetti(state.ball.x, Math.min(state.ball.y, GROUND_Y - 120), 42);
    } else {
      spectators.forEach((sp) => { sp.cheer = -1.3; });
    }
  }

  function scatterBirds() {
    birds.forEach((bird) => {
      if (!bird.flying) {
        bird.flying = true;
        bird.vx = randRange(-140, 220);
        bird.vy = randRange(-240, -140);
      }
    });
  }

  function hideAuntyOverlay() {
    if (els.auntyOverlay) els.auntyOverlay.classList.add('hidden');
  }

  function triggerAuntyInterruption(kind = 'window') {
    // Strict guard: never overlap two interruption pauses or trigger twice per ball!
    if (state.eventActive || state.mode === 'AUNTY_EVENT') return;
    if (state.windowTriggeredThisBall) return;

    const win = getActiveMap().window;
    state.windowTriggeredThisBall = true;
    state.auntyTriggeredThisBall = true;
    state.auntyHits = Math.min(3, state.auntyHits + 1);

    // Score rule: ONLY +3 runs per direct window hit (no separate +10 / +8)
    state.runs += 3;
    checkLiveEndlessHighScore();
    state.balls += 1;
    state.ballHistory.push('3★');
    state.bonusRunsThisBall = 0;
    state.bonusLogThisBall = [];
    state.resultPending = { runs: 3, wicket: false, reason: 'WINDOW HIT!' };
    state.ball.active = false;
    state.batsman.running = false;

    const isThirdHit = state.auntyHits >= 3;
    if (isThirdHit) {
      state.auntyTookBall = true;
    }

    spawnGlassShards(win.x + win.w / 2, win.y + win.h / 2, isThirdHit ? 38 : 26);
    addPopup(
      win.x + win.w / 2,
      win.y - 18,
      isThirdHit ? '+3 • BALL TAKEN!' : `+3 WINDOW (${state.auntyHits}/3)`,
      isThirdHit ? '#fb7185' : '#38bdf8',
      28
    );
    state.shake = isThirdHit ? 22 : 17;
    Sound.glassBreak();
    Sound.auntyShout();
    Sound.crowdLaugh();
    Sound.bonusChime();
    triggerCrowdMood(isThirdHit ? 'sad' : 'cheer');
    vibrate(isThirdHit ? [80, 40, 120] : [65, 35, 85]);

    const matchEnded = isEndless()
      ? isThirdHit
      : (isThirdHit || state.runs >= state.target || state.balls >= MAX_BALLS);
    if (matchEnded) {
      state.matchFinished = true;
      state.resumeModeAfterAunty = 'INNINGS_END';
      state.timer = 0.7;
    } else {
      state.resumeModeAfterAunty = 'BALL_RESULT';
      state.timer = 0.75;
    }

    // Freeze match immediately for 5 seconds!
    state.eventActive = true;
    state.eventTimer = AUNTY_EVENT_DURATION;
    state.auntyMoodT = AUNTY_EVENT_DURATION + 1.5;
    lastAuntySecsLeft = 5;
    if (state.auntyHits === 1) {
      state.eventDialogue = 'HEY! FIRST WARNING! STOP HITTING MY WINDOW!';
    } else if (state.auntyHits === 2) {
      state.eventDialogue = 'LAST WARNING! ONE MORE HIT AND I KEEP THE BALL!';
    } else {
      state.eventDialogue = 'ENOUGH! I AM NOT GIVING THE BALL BACK! MATCH OVER!';
    }
    state.mode = 'AUNTY_EVENT';
    updateHUD();

    // Update overlay visuals
    els.auntyBonusPill.textContent = isThirdHit ? '+3 • NO BALL BACK!' : `+3 RUNS (${state.auntyHits}/3)`;
    els.auntyBonusPill.classList.add('window-kind');
    els.auntyEventTitle.textContent = isThirdHit ? 'BALL CONFISCATED! 😠' : `WINDOW HIT! (${state.auntyHits}/3) 🪟`;
    els.auntyDialogue.textContent = `"${state.eventDialogue}"`;
    els.auntyCountdownNum.textContent = '5';
    els.auntyProgressBar.style.width = '100%';
    els.auntyResumeNote.textContent = isThirdHit ? 'Ending match in 5s...' : 'Resuming match in 5s...';
    els.auntyOverlay.classList.remove('hidden');
    drawAuntyPortrait();
  }

  function triggerShopBallEvent(shop) {
    if (state.shopTriggeredThisBall || state.eventActive) return;
    state.shopTriggeredThisBall = true;
    state.shopWarnings = Math.min(2, state.shopWarnings + 1);
    const isFinal = state.shopWarnings >= 2;

    // Ball disappears into the open shop — NO runs scored!
    state.ball.active = false;
    state.batsman.running = false;
    state.balls += 1;
    state.ballHistory.push('0');
    state.resultPending = { runs: 0, wicket: false, reason: 'BALL IN SHOP!' };

    const sx = shop ? shop.x + shop.w / 2 : state.ball.x;
    const sy = shop ? shop.y + shop.h / 2 : GROUND_Y - 50;
    const shopName = shop && shop.name ? shop.name : 'SHOP';

    spawnDust(sx, sy, 14);
    spawnStarburst(sx, sy, '#fbbf24', 12);
    addPopup(sx, sy - 42, isFinal ? 'SHOP 2/2 • OUT!' : `INTO ${shopName}!`, '#fbbf24', 24);
    state.shake = isFinal ? 16 : 10;
    Sound.gasp();
    triggerCrowdMood('sad');
    vibrate(isFinal ? [70, 35, 90] : [45, 25, 45]);

    if (isFinal) {
      state.shopMatchOver = true;
      state.matchFinished = true;
      showEventBanner('MATCH OVER!', `IN ${shopName}! WARNING 2/2`, 'w');
      showToast(`🏪 ${shopName}: Final warning (2/2)! Match over.`);
      state.mode = 'INNINGS_END';
      state.timer = 1.9;
    } else {
      showEventBanner('NO RUN', `IN ${shopName}! WARNING ${state.shopWarnings}/2`, 'dot');
      showToast(`⚠️ Ball entered ${shopName}! Warning ${state.shopWarnings}/2 — No score.`);
      if (!isEndless() && state.balls >= MAX_BALLS) {
        state.matchFinished = true;
        state.mode = 'INNINGS_END';
        state.timer = 1.85;
      } else {
        state.mode = 'BALL_RESULT';
        state.timer = 1.85;
      }
    }
    updateHUD();
  }

  function spawnGlassShards(x, y, count = 24) {
    const colors = ['#bae6fd', '#e0f2fe', '#ffffff', '#7dd3fc'];
    for (let i = 0; i < count; i++) {
      state.particles.push({
        kind: 'confetti',
        x: x + randRange(-26, 26),
        y: y + randRange(-26, 26),
        vx: randRange(-260, 260),
        vy: randRange(-280, -40),
        w: randRange(7, 15),
        h: randRange(6, 12),
        rot: randRange(0, Math.PI * 2),
        vrot: randRange(-14, 14),
        life: 0,
        maxLife: randRange(0.85, 1.55),
        color: colors[i % colors.length]
      });
    }
  }

  function resolveBall(outcome) {
    if (state.resultPending) return;
    state.resultPending = outcome;
    state.balls += 1;

    const bonus = state.bonusRunsThisBall;
    const totalForBall = outcome.runs + bonus;
    const bonusText = state.bonusLogThisBall.length > 0 ? ` (${outcome.runs} + ${state.bonusLogThisBall.join(' ')})` : '';

    if (outcome.wicket) {
      state.wickets += 1;
      state.ballHistory.push(bonus > 0 ? `W+${bonus}★` : 'W');
      showEventBanner('OUT!', outcome.reason + bonusText, 'w');
    } else {
      // Bonus runs were already added immediately to state.runs during the interruption;
      // now add ONLY the normal cricket runs so there is NEVER duplicate scoring!
      state.runs += outcome.runs;
      checkLiveEndlessHighScore();
      state.ballHistory.push(bonus > 0 ? `${totalForBall}★` : String(outcome.runs));
      if (outcome.runs === 6) {
        state.sixes += 1;
        state.batsman.celebrateT = 1.8;
        showEventBanner(bonus > 0 ? `${totalForBall} RUNS!` : 'SIX!', (bonus > 0 ? `SIX!${bonusText}` : 'MASSIVE HIT! 6 RUNS'), '6');
        Sound.cheer(2);
        triggerCrowdMood('big');
        vibrate([45, 25, 65]);
      } else if (outcome.runs === 4) {
        state.fours += 1;
        state.batsman.celebrateT = 1.5;
        showEventBanner(bonus > 0 ? `${totalForBall} RUNS!` : 'FOUR!', (bonus > 0 ? `FOUR!${bonusText}` : 'CRACKING BOUNDARY!'), '4');
        Sound.cheer(1.4);
        triggerCrowdMood('big');
        vibrate(40);
      } else if (bonus > 0) {
        showEventBanner(`${totalForBall} RUNS!`, `BONUS${bonusText}`, '6');
        Sound.cheer(1.2);
      } else if (outcome.runs > 0) {
        showEventBanner(`${outcome.runs} RUN${outcome.runs > 1 ? 'S' : ''}`, outcome.reason || 'GOOD RUNNING!', 'run');
        if (outcome.runs >= 2) Sound.cheer(0.8);
      } else {
        showEventBanner('DOT BALL', outcome.reason || 'NO RUN', 'dot');
      }
    }

    state.batsman.running = false;
    updateHUD();

    const won = !isEndless() && state.runs >= state.target;
    const lostByWickets = state.wickets >= getMaxWickets();
    const outOfBalls = !isEndless() && state.balls >= MAX_BALLS;

    if (won || lostByWickets || outOfBalls) {
      state.matchFinished = true;
      state.mode = 'INNINGS_END';
      state.timer = 1.85;
    } else {
      state.mode = outcome.wicket ? 'WICKET_ANIM' : 'BALL_RESULT';
      state.timer = outcome.runs >= 4 ? 1.9 : outcome.wicket ? 1.8 : 1.35;
    }
  }

  function finishMatch() {
    const endless = isEndless();
    const won = !endless && state.runs >= state.target;
    const tied = !endless && state.runs === state.target - 1;
    let isNewBest = false;

    if (endless) {
      checkLiveEndlessHighScore();
      isNewBest = state.endlessNewBest;
    } else {
      isNewBest = state.runs > save.stats.highScore;
      if (isNewBest) save.stats.highScore = state.runs;
    }

    save.stats.matches += 1;
    if (won) save.stats.wins += 1;
    save.stats.totalRuns += state.runs;
    save.stats.totalFours += state.fours;
    save.stats.totalSixes += state.sixes;
    persistSave();
    updateStatsUI();

    if (state.auntyTookBall) {
      els.resultBanner.className = 'result-banner lose';
      els.resultEmoji.textContent = '😠';
      els.resultTitle.textContent = 'MATCH OVER!';
      els.resultSubtitle.textContent = `Aunty kept the ball after 3 window hits! Final score: ${state.runs}/${state.wickets}`;
      Sound.defeat();
    } else if (state.shopMatchOver) {
      els.resultBanner.className = 'result-banner lose';
      els.resultEmoji.textContent = '🏪';
      els.resultTitle.textContent = 'MATCH OVER!';
      els.resultSubtitle.textContent = `Ball went into the open shops twice (2 warnings)! Final score: ${state.runs}/${state.wickets}`;
      Sound.defeat();
    } else if (endless) {
      if (isNewBest) {
        els.resultBanner.className = 'result-banner win';
        els.resultEmoji.textContent = '👑';
        els.resultTitle.textContent = 'NEW HIGH SCORE!';
        els.resultSubtitle.textContent = `Endless record smashed! ${state.runs}/${state.wickets} in ${formatOvers(state.balls)} overs!`;
        Sound.victory();
        const vScale = getBaseScale() * state.camZoom;
        spawnConfetti(state.camX + (state.viewW / vScale) * 0.5, GROUND_Y - 260, 60);
      } else {
        els.resultBanner.className = 'result-banner tie';
        els.resultEmoji.textContent = '♾️';
        els.resultTitle.textContent = 'INNINGS OVER!';
        els.resultSubtitle.textContent = `All out in Endless Mode! Final score: ${state.runs}/${state.wickets} (${formatOvers(state.balls)} overs)`;
        Sound.cheer(1.0);
      }
    } else if (won) {
      els.resultBanner.className = 'result-banner win';
      els.resultEmoji.textContent = '🏆';
      els.resultTitle.textContent = 'VICTORY!';
      const wicketsLeft = MAX_WICKETS - state.wickets;
      els.resultSubtitle.textContent = `You won with ${wicketsLeft} wicket${wicketsLeft === 1 ? '' : 's'} left! King of the Gully!`;
      Sound.victory();
      const vScale = getBaseScale() * state.camZoom;
      spawnConfetti(state.camX + (state.viewW / vScale) * 0.5, GROUND_Y - 260, 60);
    } else if (tied) {
      els.resultBanner.className = 'result-banner tie';
      els.resultEmoji.textContent = '🤝';
      els.resultTitle.textContent = 'MATCH TIED!';
      els.resultSubtitle.textContent = 'So close! One more run to rule the lane!';
      Sound.cheer(1.2);
    } else {
      els.resultBanner.className = 'result-banner lose';
      els.resultEmoji.textContent = '😅';
      els.resultTitle.textContent = 'DEFEAT!';
      const shortBy = state.target - state.runs;
      els.resultSubtitle.textContent = state.wickets >= MAX_WICKETS
        ? `All out! Fell short by ${shortBy} run${shortBy === 1 ? '' : 's'}.`
        : `Fell short by ${shortBy} run${shortBy === 1 ? '' : 's'}. Try again!`;
      Sound.defeat();
    }

    els.resultBestBadge.classList.toggle('hidden', !isNewBest);
    if (els.resultMapTag) els.resultMapTag.textContent = `${endless ? 'Endless (10W)' : 'Quick Match'} • ${getActiveMap().name}`;
    els.resScore.textContent = `${state.runs}/${state.wickets}`;
    els.resOvers.textContent = endless ? `${formatOvers(state.balls)} Overs` : `${formatOvers(state.balls)} / ${MAX_OVERS}.0 Overs`;
    els.resTarget.textContent = endless ? (Number(save.stats.endlessHighScore) || 0) : state.target;
    if (els.resTargetLabel) els.resTargetLabel.textContent = endless ? 'Best' : 'Target';
    const sr = state.balls > 0 ? Math.round((state.runs / state.balls) * 100) : 0;
    els.resSr.textContent = sr;
    els.resFours.textContent = state.fours;
    els.resSixes.textContent = state.sixes;

    els.resBallSummary.innerHTML = '';
    state.ballHistory.forEach((val) => {
      const p = document.createElement('div');
      p.className = `ball-pill ${ballPillClass(val)}`;
      p.textContent = val === '0' ? '•' : val;
      els.resBallSummary.appendChild(p);
    });

    hideEventBanner();
    hideTimingBadge();
    els.modalResult.classList.remove('hidden');
  }

  // ---------- PARTICLES & POPUPS ----------
  function spawnDust(x, y, count = 8) {
    for (let i = 0; i < count; i++) {
      state.particles.push({
        kind: 'dust',
        x,
        y,
        vx: randRange(-95, 95),
        vy: randRange(-105, -20),
        r: randRange(4, 10),
        life: 0,
        maxLife: randRange(0.28, 0.55),
        color: '#e6d5b8'
      });
    }
  }

  function spawnStarburst(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + randRange(-0.15, 0.15);
      const spd = randRange(120, 320);
      state.particles.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: randRange(3, 6),
        life: 0,
        maxLife: randRange(0.22, 0.42),
        color: i % 2 === 0 ? color : '#ffffff'
      });
    }
  }

  function spawnWireSparks(x, y) {
    for (let i = 0; i < 12; i++) {
      state.particles.push({
        kind: 'spark',
        x,
        y,
        vx: randRange(-150, 150),
        vy: randRange(-140, 90),
        r: randRange(2.5, 5),
        life: 0,
        maxLife: randRange(0.2, 0.36),
        color: i % 2 === 0 ? '#38bdf8' : '#fef08a'
      });
    }
  }

  function spawnConfetti(x, y, count = 30) {
    const palette = ['#ff7a18', '#facc15', '#22c55e', '#38bdf8', '#ec4899', '#a855f7', '#ffffff'];
    for (let i = 0; i < count; i++) {
      state.particles.push({
        kind: 'confetti',
        x: x + randRange(-140, 140),
        y: y + randRange(-40, 20),
        vx: randRange(-210, 210),
        vy: randRange(-320, -80),
        w: randRange(6, 11),
        h: randRange(4, 7),
        rot: randRange(0, Math.PI * 2),
        vrot: randRange(-9, 9),
        life: 0,
        maxLife: randRange(1.2, 2.2),
        color: palette[i % palette.length]
      });
    }
  }

  function addPopup(x, y, text, color = '#fff', size = 24) {
    state.popups.push({
      x,
      y,
      text,
      color,
      size,
      vy: -62,
      life: 0,
      maxLife: 0.95
    });
  }

  // ---------- UPDATE SIMULATION ----------
  function update(dt) {
    state.time += dt;

    // UI timers
    if (state.bannerTimer > 0) {
      state.bannerTimer -= dt;
      if (state.bannerTimer <= 0) hideEventBanner();
    }
    if (state.timingTimer > 0) {
      state.timingTimer -= dt;
      if (state.timingTimer <= 0) hideTimingBadge();
    }

    if (state.mode === 'PAUSED') return;

    // 5-second Angry Aunty / Broken Window interruption pause!
    if (state.mode === 'AUNTY_EVENT') {
      state.eventTimer = Math.max(0, state.eventTimer - dt);
      state.shake = Math.max(0, state.shake - dt * 24);
      const secsLeft = Math.max(1, Math.ceil(state.eventTimer));
      if (secsLeft !== lastAuntySecsLeft) {
        lastAuntySecsLeft = secsLeft;
        els.auntyCountdownNum.textContent = String(secsLeft);
        els.auntyResumeNote.textContent = state.auntyTookBall ? `Ending match in ${secsLeft}s...` : `Resuming match in ${secsLeft}s...`;
      }
      els.auntyProgressBar.style.width = `${(state.eventTimer / AUNTY_EVENT_DURATION) * 100}%`;
      drawAuntyPortrait();

      if (state.eventTimer <= 0) {
        state.eventActive = false;
        state.eventCooldown = 0.4;
        hideAuntyOverlay();
        const resumeTo = state.resumeModeAfterAunty || 'HIT_FLIGHT';
        state.resumeModeAfterAunty = 'HIT_FLIGHT';
        state.mode = resumeTo;
        if (resumeTo === 'HIT_FLIGHT') {
          state.batsman.running = true;
        }
      }
      return;
    }

    // Cosmetic rain animation & occasional subtle thunder flash (no physics changes!)
    if (state.weather === 'rain') {
      if (state.rainDrops.length === 0) initRainDrops();
      for (let i = 0; i < state.rainDrops.length; i++) {
        const rd = state.rainDrops[i];
        rd.x -= rd.spd * 0.24 * dt;
        rd.y += rd.spd * dt;
        if (rd.y > state.viewH + 30 || rd.x < -60) {
          rd.x = Math.random() * (state.viewW + 240);
          rd.y = -20 - Math.random() * 80;
        }
      }
      if (state.lightningFlash > 0) {
        state.lightningFlash = Math.max(0, state.lightningFlash - dt * 3.2);
      } else {
        state.nextThunder -= dt;
        if (state.nextThunder <= 0) {
          state.lightningFlash = 0.42;
          state.nextThunder = randRange(7.5, 14.0);
        }
      }
    } else if (state.lightningFlash > 0) {
      state.lightningFlash = 0;
    }

    // Cosmetic dog chasing stopped ball on the street
    updateDog(dt);

    if (state.eventCooldown > 0) state.eventCooldown = Math.max(0, state.eventCooldown - dt);
    if (state.auntyMoodT > 0) state.auntyMoodT = Math.max(0, state.auntyMoodT - dt);

    // Hitstop freeze-frame for punchy impacts!
    if (state.hitstop > 0) {
      state.hitstop = Math.max(0, state.hitstop - dt);
      state.shake = Math.max(0, state.shake - dt * 18);
      return;
    }

    // Decay screen shake & wire vibrations & prop shakes
    state.shake = Math.max(0, state.shake - dt * 28);
    state.pitchRipple = Math.max(0, state.pitchRipple - dt * 1.9);
    state.wireHitCooldown = Math.max(0, state.wireHitCooldown - dt);
    for (let i = 0; i < wireVibes.length; i++) {
      wireVibes[i] = Math.max(0, wireVibes[i] - dt * 2.2);
    }
    for (let i = 0; i < PROP_LIST.length; i++) {
      const p = PROP_LIST[i];
      p.shake = Math.max(0, p.shake - dt * 3.5);
      p.cooldown = Math.max(0, p.cooldown - dt);
    }

    // Ambient clouds
    clouds.forEach((c) => {
      c.x += c.spd * dt;
      if (c.x > WORLD_W + 180) c.x = -180;
    });

    // Ambient spectators cheer decay
    spectators.forEach((sp) => {
      if (sp.cheer > 0) sp.cheer = Math.max(0, sp.cheer - dt);
      else if (sp.cheer < 0) sp.cheer = Math.min(0, sp.cheer + dt);
    });

    // Ambient birds
    birds.forEach((bird) => {
      bird.flap += dt * 14;
      if (bird.flying) {
        bird.x += bird.vx * dt;
        bird.y += bird.vy * dt;
        bird.vy -= 18 * dt;
        if (bird.y < -120 || bird.x < -120 || bird.x > WORLD_W + 120) {
          bird.flying = false;
          bird.x = bird.homeX;
          bird.y = bird.homeY;
          bird.vx = 0;
          bird.vy = 0;
        }
      }
    });

    // Update batsmen cooldown / swing / celebrate
    const bat = state.batsman;
    if (bat.swingCooldown > 0) {
      bat.swingCooldown = Math.max(0, bat.swingCooldown - dt);
    }
    const isCd = bat.swingCooldown > 0.08;
    if (isCd !== lastCooldownActive) {
      lastCooldownActive = isCd;
      if (els.btnShotGround) els.btnShotGround.classList.toggle('cooldown', isCd);
      if (els.btnShotLoft) els.btnShotLoft.classList.toggle('cooldown', isCd);
    }

    if (bat.swinging) {
      bat.swingT += dt;
      const p = bat.swingT / bat.swingDur;
      // Check collision during active swing window!
      if (!bat.swingChecked && p >= 0.08 && p <= 0.68) {
        if (evaluateBatContact()) {
          bat.swingChecked = true;
        }
      }
      if (p >= 1) {
        bat.swinging = false;
        bat.swingT = 0;
      }
    }
    if (bat.celebrateT > 0) bat.celebrateT = Math.max(0, bat.celebrateT - dt);
    if (bat.outT > 0) bat.outT = Math.max(0, bat.outT - dt);

    // Batsman running animation while ball is in outfield
    if (bat.running && state.mode === 'HIT_FLIGHT') {
      bat.runPhase += dt * 14;
      const speed = 265;
      bat.x += bat.runDir * speed * dt;
      if (bat.runDir === 1 && bat.x >= BOWL_RELEASE_X - 38) {
        bat.runDir = -1;
        state.earnedRunsLive = Math.min(3, state.earnedRunsLive + 1);
        Sound.runPing();
        addPopup(bat.x, bat.y - 98, `+${state.earnedRunsLive}`, '#fde047', 22);
      } else if (bat.runDir === -1 && bat.x <= BATSMAN_X + 12) {
        bat.runDir = 1;
        state.earnedRunsLive = Math.min(3, state.earnedRunsLive + 1);
        Sound.runPing();
        addPopup(bat.x, bat.y - 98, `+${state.earnedRunsLive}`, '#fde047', 22);
      }
    }

    // Broken stump pieces physics
    if (state.stumpsBroken) {
      state.stumpPieces.forEach((p) => {
        p.vy += GRAVITY * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.y > GROUND_Y - 6) {
          p.y = GROUND_Y - 6;
          p.vy = -p.vy * 0.42;
          p.vx *= 0.72;
          p.vrot *= 0.65;
        }
      });
    }

    // State machine
    if (state.mode === 'READY') {
      state.timer -= dt;
      if (state.timer <= 0) {
        state.mode = 'RUNUP';
      }
    } else if (state.mode === 'RUNUP') {
      const bw = state.bowler;
      bw.stride += dt * 14;
      bw.x -= 210 * dt;
      if (bw.x <= BOWL_RELEASE_X + 42) {
        bw.jumping = true;
        bw.y = GROUND_Y - Math.sin(Math.min(1, (BOWL_RELEASE_X + 42 - bw.x) / 42) * Math.PI) * 28;
        bw.armAngle = -1.6 + (BOWL_RELEASE_X + 42 - bw.x) * 0.04;
      }
      if (bw.x <= BOWL_RELEASE_X) {
        bw.x = BOWL_RELEASE_X;
        bw.y = GROUND_Y;
        bw.jumping = false;
        launchDelivery();
      }
    } else if (state.mode === 'BOWLED_FLIGHT') {
      updateBowledBall(dt);
      // Slight bowler follow-through
      state.bowler.x = Math.max(BOWL_RELEASE_X - 36, state.bowler.x - 95 * dt);
      state.bowler.armAngle = Math.min(1.8, state.bowler.armAngle + dt * 9);
    } else if (state.mode === 'HIT_FLIGHT') {
      updateHitBall(dt);
    } else if (state.mode === 'BALL_RESULT' || state.mode === 'WICKET_ANIM') {
      state.timer -= dt;
      if (state.timer <= 0) {
        prepareNextBall();
      }
    } else if (state.mode === 'INNINGS_END') {
      state.timer -= dt;
      if (state.timer <= 0) {
        state.mode = 'RESULT';
        finishMatch();
      }
    }

    // Update particles & floating popups
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        state.particles.splice(i, 1);
        continue;
      }
      if (p.kind === 'confetti') {
        p.vy += 420 * dt;
        p.vx *= 0.992;
        p.rot += p.vrot * dt;
      } else if (p.kind === 'dust') {
        p.vy += 120 * dt;
        p.vx *= 0.95;
      } else {
        p.vx *= 0.93;
        p.vy *= 0.93;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.life += dt;
      pop.y += pop.vy * dt;
      pop.vy *= 0.95;
      if (pop.life >= pop.maxLife) state.popups.splice(i, 1);
    }

    // Update smooth camera
    updateCamera(dt);
  }

  function updateBowledBall(dt) {
    const ball = state.ball;
    state.flightTimer += dt;
    const prevBallX = ball.x;

    ball.vy += GRAVITY * dt;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.rot -= dt * 20;

    // Trail
    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 10) ball.trail.shift();

    // Pitch bounce!
    if (ball.y >= GROUND_Y - ball.r) {
      ball.y = GROUND_Y - ball.r;
      let restitution = 0.62;
      if (state.deliveryType === 'SHORT') restitution = 0.72;
      else if (state.deliveryType === 'FULL') restitution = 0.44;
      else if (state.deliveryType === 'SLOWER') restitution = 0.56;
      else if (state.deliveryType === 'CUTTER') {
        restitution = 0.58;
        ball.vx *= 0.92;
      }
      // Keep vertical rise fair and hittable around stump/waist height!
      ball.vy = -Math.max(290, Math.min(540, Math.abs(ball.vy) * restitution));
      if (!state.bounceSeen) {
        state.bounceSeen = true;
        state.pitchRipple = 1;
        spawnDust(ball.x, GROUND_Y - 2, 10);
        Sound.bounce(1);
      }
    }

    // Check bowled against stumps (segment crossing prevents tunneling on frame drops!)
    if (!ball.hit && prevBallX >= STUMPS_X - 18 && ball.x <= STUMPS_X + 6) {
      if (ball.y >= GROUND_Y - STUMP_H - ball.r + 3 && ball.y <= GROUND_Y) {
        ball.active = false;
        triggerBowledOut();
        return;
      }
    }

    // Missed ball reaches keeper
    if (ball.x <= KEEPER_X + 18 || state.flightTimer > 3.2) {
      ball.active = false;
      state.keeper.dive = 1;
      showTimingBadge('SWING & MISS', 't-miss');
      spawnDust(KEEPER_X + 12, GROUND_Y - 30, 6);
      Sound.bounce(0.75);
      resolveBall({ runs: 0, wicket: false, reason: 'BEATEN!' });
    }
  }

  function updateHitBall(dt) {
    const ball = state.ball;
    const diff = DIFFICULTIES[save.settings.difficulty] || DIFFICULTIES.pro;
    state.flightTimer += dt;

    // Physics integration with slight realistic air drag
    ball.vy += HIT_GRAVITY * dt;
    ball.vx *= ball.hitBounces === 0 ? 0.999 : 0.994;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.rot += Math.max(8, Math.abs(ball.vx) * 0.03) * dt;
    if (ball.x > ball.maxX) ball.maxX = ball.x;

    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 16) ball.trail.shift();

    // Check overhead electric wire hit (only on wired maps!)
    const activeMap = getActiveMap();
    if (activeMap.hasWires && state.wireHitCooldown <= 0 && ball.x > 460 && ball.x < 2120) {
      for (let i = 0; i < WIRE_ANCHORS_Y.length; i++) {
        const wy = getWireYAt(ball.x, i);
        if (Math.abs(ball.y - wy) < 12 && Math.abs(ball.vy) > 90) {
          wireVibes[i] = 1;
          state.wireHitCooldown = 0.25;
          ball.vy *= 0.86;
          spawnWireSparks(ball.x, wy);
          addPopup(ball.x, wy - 20, 'ZAP!', '#38bdf8', 22);
          Sound.wireZap();
          break;
        }
      }
    }

    // ---- MARKET OPEN-SHOP ENTRY RULE ----
    // 20% chance normally, 5% on PERFECT timing: NO score, only 2 warnings total!
    if (
      activeMap.id === 'market' &&
      state.willEnterShop &&
      !state.shopTriggeredThisBall &&
      !state.eventActive &&
      state.eventCooldown <= 0 &&
      ball.x >= 520 &&
      (ball.y >= GROUND_Y - 135 || ball.x >= BOUNDARY_X - 90) &&
      activeNightShops.length > 0
    ) {
      const hitShop = activeNightShops.find((sh) => ball.x >= sh.x && ball.x <= sh.x + sh.w) || activeNightShops.reduce((best, sh) => {
        const dBest = Math.abs(best.x + best.w / 2 - ball.x);
        const dCur = Math.abs(sh.x + sh.w / 2 - ball.x);
        return dCur < dBest ? sh : best;
      }, activeNightShops[0]);
      triggerShopBallEvent(hitShop);
      return;
    }

    // ---- AUNTY'S BUILDING/HUT WINDOW COLLISION ----
    // Direct aerial hit ONLY (ball.hitBounces === 0): if ball touches ground first, it won't count or break!
    if (!state.eventActive && state.eventCooldown <= 0 && ball.hitBounces === 0 && !state.windowTriggeredThisBall) {
      const win = activeMap.window;
      if (
        ball.x + ball.r > win.x &&
        ball.x - ball.r < win.x + win.w &&
        ball.y + ball.r > win.y &&
        ball.y - ball.r < win.y + win.h
      ) {
        triggerAuntyInterruption('window');
        return;
      }
    }

    // Check map-specific street vehicle collisions!
    activeMap.vehicles.forEach((vk) => {
      if (vk === 'scooter') checkPropBounce(PROPS.scooter, 'BEEP-BEEP!', '#38bdf8', () => Sound.scooterHorn());
      else if (vk === 'bike1') checkPropBounce(PROPS.bike1, 'TRING!', '#facc15', () => Sound.bikeBell());
      else if (vk === 'bike2') checkPropBounce(PROPS.bike2, 'TRING!', '#facc15', () => Sound.bikeBell());
      else if (vk === 'auto') checkPropBounce(PROPS.auto, 'POM-POM!', '#4ade80', () => Sound.scooterHorn());
      else if (vk === 'car1') checkPropBounce(PROPS.car1, 'HONK!', '#fb7185', () => Sound.scooterHorn());
      else if (vk === 'car2') checkPropBounce(PROPS.car2, 'HONK!', '#38bdf8', () => Sound.scooterHorn());
      else if (vk === 'tractor') checkPropBounce(PROPS.tractor, 'PUTT-PUTT!', '#facc15', () => Sound.bounce(1.2));
    });

    // Ground bounce & rolling friction
    if (ball.y >= GROUND_Y - ball.r) {
      ball.y = GROUND_Y - ball.r;
      if (Math.abs(ball.vy) > 95) {
        ball.vy = -ball.vy * (ball.hitBounces === 0 ? 0.6 : 0.48);
        ball.vx *= 0.89;
        ball.hitBounces += 1;
        spawnDust(ball.x, GROUND_Y - 2, 7);
        Sound.bounce(Math.min(1.1, Math.abs(ball.vy) / 360));
      } else {
        ball.vy = 0;
        ball.hitBounces = Math.max(1, ball.hitBounces);
        ball.vx *= Math.pow(0.36, dt);
      }
    }

    // Six over buildings near the boundary edge!
    if (ball.hitBounces === 0 && ball.vx > 180 && ball.x >= 1320) {
      for (let i = 0; i < activeBuildings.length; i++) {
        const bd = activeBuildings[i];
        if (bd.x + bd.w >= BOUNDARY_X - 40 && ball.x >= bd.x && ball.x <= bd.x + bd.w && ball.y < bd.topY) {
          resolveBall({ runs: 6, wicket: false, reason: 'SIX! OVER THE ROOF!' });
          return;
        }
      }
    }

    // Boundary checks!
    if (ball.x >= BOUNDARY_X) {
      if (ball.hitBounces === 0) {
        // Ball cleared boundary on the FULL -> SIX!
        resolveBall({ runs: 6, wicket: false, reason: 'MAXIMUM!' });
        return;
      } else {
        // Ball crossed boundary after bouncing -> FOUR!
        resolveBall({ runs: 4, wicket: false, reason: 'BOUNDARY!' });
        return;
      }
    }

    // Back-wall rare deflection check
    if (ball.x < 60) {
      ball.x = 60;
      ball.vx = Math.abs(ball.vx) * 0.5;
    }

    // Fielder AI: chase, jump for airborne catches, stop rolling ball!
    for (let i = 0; i < state.fielders.length; i++) {
      const f = state.fielders[i];
      const dx = ball.x - f.x;
      const absDx = Math.abs(dx);

      // Chase only if ball heading toward them or nearby
      const shouldChase = (absDx < 280) && (ball.x > f.homeX - 240 && ball.x < f.homeX + 260);
      if (shouldChase) {
        const moveSpd = diff.fieldSpeed * f.skill;
        if (absDx > 8) {
          f.x += Math.sign(dx) * moveSpd * dt;
          f.runPhase += dt * 13;
        }
      }

      // Jumping catch logic ONLY when airborne (0 bounces) and reachable!
      if (ball.hitBounces === 0 && ball.y < GROUND_Y - 12 && ball.y > GROUND_Y - 135) {
        const isScreamer = state.hitQuality === 'perfect' && Math.hypot(ball.vx, ball.vy) > 950;
        const catchWidth = f.reach * diff.catchSkill * (isScreamer ? 0.35 : 1.0);
        if (absDx < catchWidth && ball.vy > -180) {
          // Jump!
          if (f.y >= GROUND_Y - 1 && ball.y < GROUND_Y - 45) {
            f.vy = -380;
          }
          const handY = f.y - 68;
          if (Math.abs(ball.y - handY) < (isScreamer ? 16 : 36) && ball.x > 460) {
            triggerCaughtOut(f);
            return;
          }
        }
      }

      // Ground fielder jump gravity
      if (f.y < GROUND_Y || f.vy !== 0) {
        f.vy += GRAVITY * dt;
        f.y += f.vy * dt;
        if (f.y >= GROUND_Y) {
          f.y = GROUND_Y;
          f.vy = 0;
        }
      }

      // Fielding / stopping a bounced or rolling ball!
      if (ball.hitBounces >= 1 && ball.x > 400 && state.flightTimer > 0.35) {
        if (absDx < 26 && ball.y > GROUND_Y - 62) {
          ball.collected = true;
          ball.vx *= 0.1;
          spawnDust(f.x, GROUND_Y - 6, 8);
          const runs = computeFieldedRuns(ball.maxX, state.flightTimer);
          resolveBall({
            runs,
            wicket: false,
            reason: runs === 0 ? 'STRAIGHT TO FIELDER' : runs === 3 ? 'GREAT RUNNING!' : 'FIELDED!'
          });
          return;
        }
      }
    }

    // Ball stops naturally on street OR watchdog timeout (spawn cosmetic street dog!)
    if ((ball.hitBounces >= 1 && Math.abs(ball.vx) < 28 && state.flightTimer > 0.85) || state.flightTimer > 5.8) {
      spawnDog(ball.x);
      const runs = computeFieldedRuns(ball.maxX, state.flightTimer);
      resolveBall({
        runs,
        wicket: false,
        reason: runs === 0 ? 'DEAD BALL' : runs === 3 ? 'THREE RUNS!' : 'WELL PLAYED!'
      });
    }
  }

  function updateDog(dt) {
    const d = state.dog;
    if (!d.active) return;
    d.timer += dt;
    if (d.phase === 'chase') {
      d.runPhase += dt * 18;
      const dx = d.targetX - d.x;
      const spd = 250;
      if (Math.abs(dx) <= 28) {
        d.phase = 'bark';
        d.timer = 0;
      } else {
        d.dir = Math.sign(dx);
        d.x += d.dir * spd * dt;
      }
    } else if (d.phase === 'bark') {
      d.runPhase += dt * 10;
      if (d.timer >= 1.15) {
        d.phase = 'fade';
        d.timer = 0;
      }
    } else if (d.phase === 'fade') {
      d.alpha = Math.max(0, 1 - d.timer / 0.85);
      if (d.timer >= 0.85) {
        resetDog();
      }
    }
  }

  function checkPropBounce(prop, label, color, playSound) {
    const ball = state.ball;
    if (prop.cooldown > 0) return;
    if (ball.y > prop.y - prop.h && ball.y < prop.y - 6 && ball.x > prop.x - prop.w * 0.48 && ball.x < prop.x + prop.w * 0.48) {
      // Bounce off parked vehicles if descending or hitting mid-height side
      if (ball.vy > -180 && ball.hitBounces >= 0) {
        prop.shake = 1;
        prop.cooldown = 0.6;
        const sideHit = ball.y > prop.y - prop.h * 0.68 && Math.abs(ball.vx) > 60;
        if (sideHit) {
          // Realistic horizontal bounce off car/bike body
          ball.vx = -ball.vx * 0.5;
          ball.vy = -Math.max(180, Math.abs(ball.vy) * 0.48);
        } else {
          // Top bounce off roof/seat
          ball.vy = -Math.max(220, Math.abs(ball.vy) * 0.62);
          ball.vx *= 0.82;
        }
        ball.hitBounces += 1;
        playSound();
        spawnStarburst(ball.x, ball.y, color, 8);
        addPopup(prop.x, prop.y - prop.h - 22, label, color, 20);
      }
    }
  }

  function computeFieldedRuns(maxX, timeSec) {
    // Purely derived from actual distance ball traveled on the street + chase duration!
    const dist = maxX - IMPACT_X;
    if (dist < 220) return 0;
    if (dist < 560 && timeSec < 1.9) return 1;
    if (dist < 900) return timeSec > 1.7 ? 2 : 1;
    if (dist < 1180) return 2;
    return 3;
  }

  function getWireYAt(x, wireIdx) {
    for (let i = 0; i < POLES.length - 1; i++) {
      const x1 = POLES[i];
      const x2 = POLES[i + 1];
      if (x >= x1 && x <= x2) {
        const t = (x - x1) / (x2 - x1);
        const sag = 34 + wireIdx * 8;
        const baseY = WIRE_ANCHORS_Y[wireIdx];
        const vibe = Math.sin(state.time * 42) * wireVibes[wireIdx] * 10 * 4 * t * (1 - t);
        // Exact quadratic Bezier curve match with drawWires()!
        return baseY + 4 * t * (1 - t) * sag + vibe;
      }
    }
    return WIRE_ANCHORS_Y[wireIdx];
  }

  function updateCamera(dt) {
    const baseScale = getBaseScale();
    const visibleW = state.viewW / baseScale;
    let targetZoom = 1;
    let targetX = 0;

    if (state.mode === 'HOME') {
      // Gentle scenic pan across the lively street
      targetX = 240 + Math.sin(state.time * 0.22) * 200;
      targetZoom = 1;
    } else if (state.mode === 'HIT_FLIGHT' && state.ball.active) {
      targetX = state.ball.x - visibleW * 0.42;
      // Zoom out subtly for towering sixes so the whole arc feels EPIC!
      if (state.ball.y < 230) {
        targetZoom = 0.9;
      }
    } else if (state.mode === 'BALL_RESULT' && state.resultPending && state.resultPending.runs >= 4) {
      targetX = BOUNDARY_X - visibleW * 0.65;
      targetZoom = 0.95;
    } else {
      // Frame keeper, stumps, batsman, pitch & bowler cleanly on every viewport!
      if (isPortraitView()) {
        targetX = STUMPS_X - 135;
      } else {
        targetX = Math.max(40, 560 - visibleW * 0.52);
      }
      targetZoom = 1;
    }

    const effScale = baseScale * targetZoom;
    const maxCamX = Math.max(0, WORLD_W - state.viewW / effScale);
    targetX = Math.max(0, Math.min(maxCamX, targetX));
    // Never let the batter or stumps clip off-screen left during active setup/delivery
    if (state.mode === 'READY' || state.mode === 'RUNUP' || state.mode === 'BOWLED_FLIGHT') {
      targetX = Math.min(targetX, Math.max(0, STUMPS_X - 65));
    }

    state.camZoom += (targetZoom - state.camZoom) * Math.min(1, dt * 4.5);
    state.camX += (targetX - state.camX) * Math.min(1, dt * 5.2);
  }

  // ---------- RENDERING ----------
  function render() {
    if (!bgCanvas) return;
    ctx.save();
    ctx.scale(state.dpr, state.dpr);

    const scale = getBaseScale() * state.camZoom;
    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;

    // Anchor vertical view to ground/bottom; on portrait phones lift road above GROUND/LOFT buttons!
    const worldVisibleW = state.viewW / scale;
    const worldVisibleH = state.viewH / scale;
    const bottomLiftPx = getBottomLiftPx();
    const bottomLiftWorld = bottomLiftPx / scale;
    const camY = WORLD_H - worldVisibleH + bottomLiftWorld;
    const viewMinX = state.camX - 180;
    const viewMaxX = state.camX + worldVisibleW + 180;
    const sliceX = Math.max(0, Math.floor(state.camX - 48));
    const sliceW = Math.min(WORLD_W, Math.ceil(state.camX + worldVisibleW + 48)) - sliceX;

    const map = getActiveMap();

    // Fill sky above cached background on super tall portrait screens
    ctx.fillStyle = state.weather === 'night' ? '#070e26' : map.skyFill;
    ctx.fillRect(0, 0, state.viewW, state.viewH);

    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(-state.camX + shakeX, -camY + shakeY);

    // 1. Static cached street & houses (blit visible horizontal slice only)
    if (sliceW > 0) {
      ctx.drawImage(bgCanvas, sliceX, 0, sliceW, WORLD_H, sliceX, 0, sliceW, WORLD_H);
    }

    // Seamless road extension beneath bottom buttons on portrait phones
    if (bottomLiftWorld > 0) {
      ctx.fillStyle = map.roadBot;
      ctx.fillRect(viewMinX, WORLD_H - 1, worldVisibleW + 420, bottomLiftWorld + 80);
      if (state.weather === 'night') {
        ctx.fillStyle = 'rgba(6, 12, 34, 0.42)';
        ctx.fillRect(viewMinX, WORLD_H - 1, worldVisibleW + 420, bottomLiftWorld + 80);
      }
    }

    // 2. Live drifting clouds with subtle 2.5D parallax depth
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      const px = c.x + state.camX * 0.42;
      if (px >= viewMinX - 120 && px <= viewMaxX + 120) drawCloud(c, px);
    }

    // 3. Electric drooping wires
    if (map.hasWires) drawWires();

    // 4. Perched & scattering birds (culled outside viewport)
    for (let i = 0; i < birds.length; i++) {
      const bird = birds[i];
      if (bird.x >= viewMinX && bird.x <= viewMaxX) drawBird(bird);
    }

    // 5. Spectators on balconies/windows (non-village maps, culled outside viewport)
    if (map.id !== 'village') {
      for (let i = 0; i < spectators.length; i++) {
        const sp = spectators[i];
        if (sp.x >= viewMinX && sp.x <= viewMaxX) drawSpectator(sp);
      }
    }

    // 5b. Aunty's Building/Hut Window (Aunty is inside the window — never on the road!)
    if (map.window.x + map.window.w >= viewMinX && map.window.x <= viewMaxX) {
      drawBreakableWindow(map);
    }

    // 5c. Night background wash, lit windows/shops & streetlamp cones (drawn BEHIND characters so they stay crisp!)
    if (state.weather === 'night') {
      drawNightWorldOverlay(map, sliceX, sliceW, viewMinX, viewMaxX);
    }

    // 6. Map-specific parked vehicles (culled outside viewport)
    for (let i = 0; i < map.vehicles.length; i++) {
      const vk = map.vehicles[i];
      const prop = PROPS[vk];
      if (prop && (prop.x < viewMinX || prop.x > viewMaxX)) continue;
      if (vk === 'bike1') drawBicycle(PROPS.bike1, '#ef4444');
      else if (vk === 'scooter') drawScooter(PROPS.scooter);
      else if (vk === 'bike2') drawBicycle(PROPS.bike2, '#2563eb');
      else if (vk === 'auto') drawAutoRickshaw(PROPS.auto);
      else if (vk === 'car1') drawCar(PROPS.car1, '#ef4444');
      else if (vk === 'car2') drawCar(PROPS.car2, '#f8fafc');
      else if (vk === 'tractor') drawTractor(PROPS.tractor);
    }

    // 7. Chalk pitch bounce marker & golden sweet-spot guide
    if (save.settings.guide && (state.mode === 'READY' || state.mode === 'RUNUP' || state.mode === 'BOWLED_FLIGHT')) {
      drawGuides();
    }

    // 8. Pitch ripple when ball bounces
    if (state.pitchRipple > 0) {
      const rr = (1 - state.pitchRipple) * 44 + 8;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 255, 255, ${state.pitchRipple * 0.85})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(state.bounceX, GROUND_Y + 2, rr, rr * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 9. Wicketkeeper, Stumps, Batsman, Bowler, Fielders
    drawWicketkeeper();
    drawStumps();
    drawBatsman();
    drawBowler();
    state.fielders.forEach(drawFielder);

    // 10. Ball + shadow + blazing trail + cosmetic chasing dog
    drawDog();
    if (state.ball.active || state.mode === 'HOME') {
      if (state.ball.active) drawBall();
    }

    // 11. Particles & comic popups
    drawParticles(viewMinX, viewMaxX);
    drawPopups(viewMinX, viewMaxX);

    // 12. Subtle bright halo around active tennis ball at night so it stays crisp
    if (state.weather === 'night' && state.ball.active) {
      drawNightBallHalo();
    }

    ctx.restore();

    // 13. Screen-space Weather overlays (Cloudy overcast, Rain streaks, Thunder flash, Night tint)
    drawWeatherScreenOverlay();

    ctx.restore();
  }

  function drawDog() {
    const d = state.dog;
    if (!d.active) return;
    const isRunning = d.phase === 'chase';
    const hop = isRunning ? Math.abs(Math.sin(d.runPhase)) * -6 : Math.sin(d.runPhase) * -1.5;
    const stride = isRunning ? Math.sin(d.runPhase) * 9 : 0;
    const tailWag = Math.sin(state.time * 22) * 0.45;

    ctx.save();
    ctx.globalAlpha = d.alpha;
    ctx.translate(d.x, d.y + hop);
    ctx.scale(d.dir, 1);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 4 - hop, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wagging tail
    ctx.save();
    ctx.translate(-17, -18);
    ctx.rotate(-0.6 + tailWag);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-8, -8, -10, -14);
    ctx.stroke();
    ctx.restore();

    // Legs
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.lineTo(-10 - stride, 2);
    ctx.moveTo(10, -10);
    ctx.lineTo(10 + stride, 2);
    ctx.stroke();

    // Body (warm indie street dog)
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -16, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Red collar
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(10, -24);
    ctx.lineTo(16, -15);
    ctx.stroke();

    // Head
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(17, -26, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Floppy ear
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(12, -26, 4, 8, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Snout & nose
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.ellipse(25, -24, 5.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1e2433';
    ctx.beginPath();
    ctx.arc(29, -25, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Eye
    ctx.beginPath();
    ctx.arc(20, -28, 2, 0, Math.PI * 2);
    ctx.fill();

    // "WOOF!" bubble when reaching the ball
    if (d.phase === 'bark' || d.phase === 'fade') {
      ctx.scale(d.dir, 1);
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#1e2433';
      ctx.lineWidth = 2;
      roundRect(ctx, -26, -62, 52, 20, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1e2433';
      ctx.font = '900 10px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WOOF!', 0, -49);
    }

    ctx.restore();
  }

  function drawNightWorldOverlay(map, sliceX, sliceW, viewMinX, viewMaxX) {
    // 1. Single blit of pre-baked static night wash, lit windows, shops, streetlamps & Aunty window glow
    if (nightOverlayCanvas && sliceW > 0) {
      ctx.drawImage(nightOverlayCanvas, sliceX, 0, sliceW, WORLD_H, sliceX, 0, sliceW, WORLD_H);
    }

    // 2. Subtle twinkling stars over the visible night sky
    ctx.save();
    for (let i = 0; i < 36; i++) {
      const sx = (i * 211 + 55) % WORLD_W;
      if (sx < viewMinX || sx > viewMaxX) continue;
      const sy = 24 + ((i * 53) % 180);
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(state.time * 2.1 + i));
      ctx.globalAlpha = tw * 0.75;
      ctx.fillStyle = i % 4 === 0 ? '#fde68a' : '#ffffff';
      ctx.beginPath();
      ctx.arc(sx, sy, i % 3 === 0 ? 2.2 : 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Village: warm flickering oil lamps/lanterns using pre-rendered radial glow sprite!
    if (map.id === 'village') {
      const glowSprite = ensureHutLampGlowSprite();
      for (let i = 0; i < activeNightHutLamps.length; i++) {
        const lamp = activeNightHutLamps[i];
        if (lamp.x < viewMinX || lamp.x > viewMaxX) continue;
        const flicker = 0.9 + 0.1 * Math.sin(state.time * 9 + i * 2.3);
        const r = 130 * flicker;
        ctx.drawImage(glowSprite, lamp.x - r, lamp.y - r, r * 2, r * 2);

        // Hanging bracket/hook on hut wall
        ctx.strokeStyle = '#1e2433';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(lamp.x, lamp.y - 14);
        ctx.lineTo(lamp.x, lamp.y - 6);
        ctx.stroke();

        // Lantern cap, glowing glass globe & base
        ctx.fillStyle = '#78350f';
        ctx.fillRect(lamp.x - 6, lamp.y - 8, 12, 4);
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.ellipse(lamp.x, lamp.y + 1, 6, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff9c4';
        ctx.beginPath();
        ctx.arc(lamp.x, lamp.y + 1, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawNightBallHalo() {
    if (!cachedNightBallHaloGrad) {
      cachedNightBallHaloGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
      cachedNightBallHaloGrad.addColorStop(0, 'rgba(212, 255, 36, 0.52)');
      cachedNightBallHaloGrad.addColorStop(1, 'rgba(212, 255, 36, 0)');
    }
    ctx.save();
    ctx.translate(state.ball.x, state.ball.y);
    ctx.fillStyle = cachedNightBallHaloGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawNightLitWindows(targetCtx, alphaScale, spillRadius) {
    targetCtx.save();
    for (let i = 0; i < activeNightWindows.length; i++) {
      const wn = activeNightWindows[i];
      const cx = wn.x + wn.w / 2;
      const cy = wn.y + wn.h / 2;
      const strength = wn.strength * alphaScale;
      // Soft window pane glow
      targetCtx.fillStyle = `rgba(254, 240, 138, ${Math.min(0.68, strength * 0.72)})`;
      targetCtx.fillRect(wn.x + 2, wn.y + 2, wn.w - 4, wn.h - 4);
      // Warm ambient spill around the lit window
      const wg = targetCtx.createRadialGradient(cx, cy, 6, cx, cy, spillRadius);
      wg.addColorStop(0, `rgba(254, 240, 138, ${Math.min(0.45, strength * 0.45)})`);
      wg.addColorStop(1, 'rgba(254, 240, 138, 0)');
      targetCtx.fillStyle = wg;
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, spillRadius, 0, Math.PI * 2);
      targetCtx.fill();
    }
    targetCtx.restore();
  }

  function drawNightStreetLamps(targetCtx, poleXs) {
    if (!poleXs || poleXs.length === 0) return;
    for (let i = 0; i < poleXs.length; i++) {
      const px = poleXs[i];
      const baseY = GROUND_Y - 12;
      const topY = GROUND_Y - 228;
      const lampX = px + 26;
      const lampY = topY + 6;
      targetCtx.save();
      // Subtle downward warm light cone illuminating sidewalk & road (not flashy!)
      const cone = targetCtx.createLinearGradient(lampX, lampY, lampX, GROUND_Y + 75);
      cone.addColorStop(0, 'rgba(254, 240, 138, 0.16)');
      cone.addColorStop(0.55, 'rgba(254, 240, 138, 0.06)');
      cone.addColorStop(1, 'rgba(254, 240, 138, 0)');
      targetCtx.fillStyle = cone;
      targetCtx.beginPath();
      targetCtx.moveTo(lampX - 8, lampY + 4);
      targetCtx.lineTo(lampX + 8, lampY + 4);
      targetCtx.lineTo(lampX + 108, GROUND_Y + 75);
      targetCtx.lineTo(lampX - 108, GROUND_Y + 75);
      targetCtx.closePath();
      targetCtx.fill();

      // Grounded steel lamp pole anchored on curb
      targetCtx.fillStyle = '#334155';
      targetCtx.strokeStyle = '#0f172a';
      targetCtx.lineWidth = 2.5;
      targetCtx.fillRect(px - 4, topY, 8, baseY - topY);
      targetCtx.strokeRect(px - 4, topY, 8, baseY - topY);
      // Pole base pedestal
      targetCtx.fillStyle = '#475569';
      targetCtx.fillRect(px - 9, baseY - 12, 18, 12);
      targetCtx.strokeRect(px - 9, baseY - 12, 18, 12);
      // Curved lamp arm
      targetCtx.strokeStyle = '#334155';
      targetCtx.lineWidth = 6;
      targetCtx.lineCap = 'round';
      targetCtx.beginPath();
      targetCtx.moveTo(px, topY + 6);
      targetCtx.quadraticCurveTo(px + 8, topY - 14, lampX, lampY);
      targetCtx.stroke();
      // Lamp fixture hood & soft glowing bulb
      targetCtx.fillStyle = '#1e293b';
      targetCtx.fillRect(lampX - 11, lampY - 5, 22, 7);
      const bulbGlow = targetCtx.createRadialGradient(lampX, lampY + 2, 2, lampX, lampY + 2, 28);
      bulbGlow.addColorStop(0, 'rgba(255, 251, 210, 0.62)');
      bulbGlow.addColorStop(0.55, 'rgba(253, 224, 71, 0.18)');
      bulbGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
      targetCtx.fillStyle = bulbGlow;
      targetCtx.beginPath();
      targetCtx.arc(lampX, lampY + 2, 28, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.fillStyle = '#fef08a';
      targetCtx.beginPath();
      targetCtx.arc(lampX, lampY + 3, 4.5, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.restore();
    }
  }

  function drawWeatherScreenOverlay() {
    if (state.weather === 'cloudy') {
      if (!cachedCloudyGrad) {
        cachedCloudyGrad = ctx.createLinearGradient(0, 0, 0, state.viewH * 0.65);
        cachedCloudyGrad.addColorStop(0, 'rgba(71, 85, 105, 0.28)');
        cachedCloudyGrad.addColorStop(1, 'rgba(148, 163, 184, 0.08)');
      }
      ctx.fillStyle = cachedCloudyGrad;
      ctx.fillRect(0, 0, state.viewW, state.viewH);
    } else if (state.weather === 'night') {
      if (!cachedNightVigGrad) {
        cachedNightVigGrad = ctx.createRadialGradient(state.viewW * 0.5, state.viewH * 0.5, Math.min(state.viewW, state.viewH) * 0.32, state.viewW * 0.5, state.viewH * 0.5, Math.max(state.viewW, state.viewH) * 0.72);
        cachedNightVigGrad.addColorStop(0, 'rgba(8, 16, 48, 0)');
        cachedNightVigGrad.addColorStop(1, 'rgba(5, 10, 32, 0.28)');
      }
      ctx.fillStyle = cachedNightVigGrad;
      ctx.fillRect(0, 0, state.viewW, state.viewH);
    } else if (state.weather === 'rain') {
      if (!cachedRainSkyGrad) {
        cachedRainSkyGrad = ctx.createLinearGradient(0, 0, 0, state.viewH);
        cachedRainSkyGrad.addColorStop(0, 'rgba(30, 41, 59, 0.42)');
        cachedRainSkyGrad.addColorStop(1, 'rgba(51, 65, 85, 0.22)');
      }
      ctx.fillStyle = cachedRainSkyGrad;
      ctx.fillRect(0, 0, state.viewW, state.viewH);

      // Diagonal falling rain lines
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.62)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < state.rainDrops.length; i++) {
        const rd = state.rainDrops[i];
        ctx.moveTo(rd.x, rd.y);
        ctx.lineTo(rd.x - rd.len * 0.24, rd.y + rd.len);
      }
      ctx.stroke();

      // Occasional subtle thunder flash
      if (state.lightningFlash > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${state.lightningFlash * 0.45})`;
        ctx.fillRect(0, 0, state.viewW, state.viewH);
      }
    }
  }

    // ---------- ANGRY AUNTY INSIDE HER BUILDING/HUT WINDOW ----------
    function drawBreakableWindow(map) {
      const win = map.window;
      const hits = state.auntyHits;
      const angry = state.auntyMoodT > 0 || state.mode === 'AUNTY_EVENT' || hits >= 2;
      ctx.save();

      // Status badge above window showing +3 rule & hit counter (0/3 .. 3/3)
      const badgeColor = hits >= 3 ? 'rgba(220, 38, 38, 0.94)' : hits > 0 ? 'rgba(217, 119, 6, 0.92)' : 'rgba(15, 23, 42, 0.78)';
      const badgeText = hits >= 3 ? 'NO BALL! (3/3)' : `🪟 +3 (${hits}/3)`;
      ctx.fillStyle = badgeColor;
      roundRect(ctx, win.x + win.w / 2 - 44, win.y - 26, 88, 20, 999);
      ctx.fill();
      ctx.fillStyle = hits >= 3 ? '#fef08a' : '#7dd3fc';
      ctx.font = '900 10px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(badgeText, win.x + win.w / 2, win.y - 12);

      // Wooden frame
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#1e2433';
      ctx.lineWidth = 3.5;
      ctx.fillRect(win.x - 6, win.y - 6, win.w + 12, win.h + 12);
      ctx.strokeRect(win.x - 6, win.y - 6, win.w + 12, win.h + 12);

      // Dark room interior behind Aunty
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(win.x, win.y, win.w, win.h);

      // Clip Aunty cleanly INSIDE the building/hut window!
      ctx.save();
      ctx.beginPath();
      ctx.rect(win.x, win.y, win.w, win.h);
      ctx.clip();
      drawAuntyInWindow(map, win, angry, hits);

      if (hits === 0) {
        // Translucent intact glass sheen (cached per map)
        if (!cachedWindowGlassGrad) {
          cachedWindowGlassGrad = ctx.createLinearGradient(win.x, win.y, win.x + win.w, win.y + win.h);
          cachedWindowGlassGrad.addColorStop(0, 'rgba(186, 230, 253, 0.42)');
          cachedWindowGlassGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.28)');
          cachedWindowGlassGrad.addColorStop(1, 'rgba(2, 132, 199, 0.36)');
        }
        ctx.fillStyle = cachedWindowGlassGrad;
        ctx.fillRect(win.x, win.y, win.w, win.h);

        // White sheen streak
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.beginPath();
        ctx.moveTo(win.x + 8, win.y + 4);
        ctx.lineTo(win.x + 26, win.y + 4);
        ctx.lineTo(win.x + 12, win.y + win.h - 4);
        ctx.lineTo(win.x + 4, win.y + win.h - 4);
        ctx.closePath();
        ctx.fill();

        // Window cross mullions
        ctx.strokeStyle = 'rgba(69, 26, 3, 0.85)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(win.x + win.w / 2, win.y);
        ctx.lineTo(win.x + win.w / 2, win.y + win.h);
        ctx.moveTo(win.x, win.y + win.h / 2);
        ctx.lineTo(win.x + win.w, win.y + win.h / 2);
        ctx.stroke();
      } else if (hits === 1) {
        // Cracked glass (Hit 1/3)
        ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
        ctx.fillRect(win.x, win.y, win.w, win.h);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.lineWidth = 2;
        const cx = win.x + win.w * 0.5;
        const cy = win.y + win.h * 0.45;
        [[-28, -24], [30, -28], [34, 18], [-32, 26], [6, 36], [-6, -34]].forEach(([ox, oy]) => {
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + ox * 0.55, cy + oy * 0.45);
          ctx.lineTo(cx + ox, cy + oy);
          ctx.stroke();
        });
      } else {
        // Broken window with jagged shattered glass shards around edges (Hits 2/3 & 3/3)
        ctx.fillStyle = '#e0f2fe';
        ctx.strokeStyle = '#1e2433';
        ctx.lineWidth = 1.6;
        // Top-left shard
        ctx.beginPath();
        ctx.moveTo(win.x, win.y);
        ctx.lineTo(win.x + 24, win.y);
        ctx.lineTo(win.x + 12, win.y + 20);
        ctx.lineTo(win.x, win.y + 28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Top-right shard
        ctx.beginPath();
        ctx.moveTo(win.x + win.w, win.y);
        ctx.lineTo(win.x + win.w - 20, win.y);
        ctx.lineTo(win.x + win.w - 8, win.y + 24);
        ctx.lineTo(win.x + win.w, win.y + 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Bottom-left shard
        ctx.beginPath();
        ctx.moveTo(win.x, win.y + win.h);
        ctx.lineTo(win.x + 26, win.y + win.h);
        ctx.lineTo(win.x + 14, win.y + win.h - 16);
        ctx.lineTo(win.x, win.y + win.h - 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Bottom-right shard
        ctx.beginPath();
        ctx.moveTo(win.x + win.w, win.y + win.h);
        ctx.lineTo(win.x + win.w - 20, win.y + win.h);
        ctx.lineTo(win.x + win.w - 6, win.y + win.h - 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // Window sill
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#1e2433';
      ctx.lineWidth = 3;
      ctx.fillRect(win.x - 10, win.y + win.h + 4, win.w + 20, 10);
      ctx.strokeRect(win.x - 10, win.y + win.h + 4, win.w + 20, 10);
      ctx.restore();
    }

    function drawAuntyInWindow(map, win, angry, hits) {
      const cx = win.x + win.w / 2;
      const baseY = win.y + win.h + 8;
      const bob = angry ? Math.abs(Math.sin(state.time * 16)) * -4 : Math.sin(state.time * 3) * 1.2;

      ctx.save();
      ctx.translate(cx, baseY + bob);
      ctx.strokeStyle = '#1e2433';
      ctx.lineWidth = 2.4;

      // Saree shoulders & blouse inside window
      ctx.fillStyle = map.sareeBorder;
      roundRect(ctx, -18, -36, 36, 38, 10);
      ctx.fill();
      ctx.stroke();

      // Diagonal saree pallu
      ctx.fillStyle = map.saree;
      ctx.beginPath();
      ctx.moveTo(-16, -34);
      ctx.lineTo(-2, -34);
      ctx.lineTo(16, -2);
      ctx.lineTo(2, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Hair bun (jooda) + white jasmine gajra
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(11, -55, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(11, -49, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Head
      ctx.fillStyle = '#c68642';
      ctx.beginPath();
      ctx.arc(0, -49, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Hair cap
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(0, -53, 14, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();

      // Red bindi
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(-2, -53, 2, 0, Math.PI * 2);
      ctx.fill();

      // Eyebrows (furrowed when angry)
      ctx.strokeStyle = '#1e2433';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      if (angry) {
        ctx.moveTo(-9, -56);
        ctx.lineTo(-3, -51);
        ctx.moveTo(5, -56);
        ctx.lineTo(0, -51);
      } else {
        ctx.moveTo(-9, -54);
        ctx.lineTo(-3, -54);
        ctx.moveTo(1, -54);
        ctx.lineTo(7, -54);
      }
      ctx.stroke();

      // Eyes
      ctx.fillStyle = '#1e2433';
      ctx.beginPath();
      ctx.arc(-5.5, -48, 2, 0, Math.PI * 2);
      ctx.arc(2.5, -48, 2, 0, Math.PI * 2);
      ctx.fill();

      // Mouth
      if (angry) {
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.ellipse(-2, -41, 5.5, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#1e2433';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-2, -40, 4.5, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }

      // Waving angry finger when scolding, or holding confiscated ball on 3rd hit!
      if (hits >= 3) {
        ctx.strokeStyle = '#c68642';
        ctx.lineWidth = 5.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-16, -24);
        ctx.lineTo(-22, -32);
        ctx.stroke();
        // Confiscated neon tennis ball!
        ctx.fillStyle = '#d4ff24';
        ctx.strokeStyle = '#1e2433';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-22, -34, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (angry) {
        const wag = Math.sin(state.time * 26) * 7;
        ctx.strokeStyle = '#c68642';
        ctx.lineWidth = 5.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(15, -24);
        ctx.lineTo(26, -38 + wag * 0.4);
        ctx.lineTo(18, -52 + wag);
        ctx.stroke();
      }

      ctx.restore();
    }

    function drawAuntyPortrait() {
      const pc = els.auntyPortrait;
      if (!pc) return;
      const p = auntyPortraitCtx || (auntyPortraitCtx = pc.getContext('2d'));
      const map = getActiveMap();
      const w = pc.width;
      const h = pc.height;
      p.clearRect(0, 0, w, h);

      // Comic radiating anger lines
      p.save();
      p.translate(w / 2, h / 2);
      p.strokeStyle = 'rgba(255,255,255,0.45)';
      p.lineWidth = 4;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6 + state.time * 1.4;
        p.beginPath();
        p.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
        p.lineTo(Math.cos(a) * 86, Math.sin(a) * 86);
        p.stroke();
      }
      p.restore();

      const t = state.time;
      // Saree shoulders
      p.fillStyle = map.saree;
      p.strokeStyle = '#1e2433';
      p.lineWidth = 4;
      p.beginPath();
      p.arc(w / 2, h + 12, 54, Math.PI, 0);
      p.fill();
      p.stroke();
      p.fillStyle = map.sareeBorder;
      p.fillRect(w / 2 - 28, h - 42, 56, 12);

      // Hair bun + jasmine flowers
      p.fillStyle = '#1e293b';
      p.beginPath();
      p.arc(w / 2 + 34, 48, 18, 0, Math.PI * 2);
      p.fill();
      p.stroke();
      p.fillStyle = '#ffffff';
      [26, 34, 42].forEach((ox, i) => {
        p.beginPath();
        p.arc(w / 2 + ox, 60 + (i === 1 ? 4 : 0), 5, 0, Math.PI * 2);
        p.fill();
      });

      // Big expressive head
      p.fillStyle = '#c68642';
      p.beginPath();
      p.arc(w / 2, 68, 36, 0, Math.PI * 2);
      p.fill();
      p.stroke();

      // Hair
      p.fillStyle = '#1e293b';
      p.beginPath();
      p.arc(w / 2, 58, 37, Math.PI, 0);
      p.fill();

      // Gold jhumka earrings
      p.fillStyle = '#facc15';
      [-36, 36].forEach((ox) => {
        p.beginPath();
        p.arc(w / 2 + ox, 80, 6, 0, Math.PI * 2);
        p.fill();
        p.stroke();
      });

      // Red bindi
      p.fillStyle = '#ef4444';
      p.beginPath();
      p.arc(w / 2, 56, 5, 0, Math.PI * 2);
      p.fill();

      // Angry brows
      p.strokeStyle = '#1e2433';
      p.lineWidth = 5;
      p.lineCap = 'round';
      p.beginPath();
      p.moveTo(w / 2 - 22, 55);
      p.lineTo(w / 2 - 6, 65);
      p.moveTo(w / 2 + 22, 55);
      p.lineTo(w / 2 + 6, 65);
      p.stroke();

      // Wide furious eyes
      p.fillStyle = '#fff';
      p.lineWidth = 2.5;
      [-13, 13].forEach((ox) => {
        p.beginPath();
        p.arc(w / 2 + ox, 70, 7, 0, Math.PI * 2);
        p.fill();
        p.stroke();
        p.fillStyle = '#1e2433';
        p.beginPath();
        p.arc(w / 2 + ox, 71, 3.2, 0, Math.PI * 2);
        p.fill();
        p.fillStyle = '#fff';
      });

      // Shouting animated mouth!
      const mouthH = 10 + Math.abs(Math.sin(t * 22)) * 7;
      p.fillStyle = '#7f1d1d';
      p.beginPath();
      p.ellipse(w / 2, 88, 15, mouthH, 0, 0, Math.PI * 2);
      p.fill();
      p.stroke();
      p.fillStyle = '#f87171';
      p.beginPath();
      p.ellipse(w / 2, 92, 9, 4, 0, 0, Math.PI * 2);
      p.fill();

      // Shaking finger hand!
      const fx = w / 2 - 52 + Math.sin(t * 32) * 8;
      p.strokeStyle = '#c68642';
      p.lineWidth = 10;
      p.beginPath();
      p.moveTo(w / 2 - 42, 118);
      p.lineTo(fx, 80);
      p.lineTo(fx + Math.sin(t * 32) * 8, 56);
      p.stroke();
    }

    function drawCar(car, color) {
      const jiggle = car.shake > 0 ? Math.sin(state.time * 48) * car.shake * 5 : 0;
      ctx.save();
      ctx.translate(car.x + jiggle, car.y);
      ctx.fillStyle = 'rgba(0,0,0,0.24)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 68, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#1e2433';
      ctx.lineWidth = 3;
      // Car body with 2.5D glossy top sheen & shaded lower skirt
      ctx.fillStyle = color;
      roundRect(ctx, -64, -36, 128, 28, 10);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fillRect(-56, -33, 112, 6);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.fillRect(-60, -16, 120, 7);
      roundRect(ctx, -64, -36, 128, 28, 10);
      ctx.stroke();
      // Roof cabin
      ctx.beginPath();
      ctx.moveTo(-40, -36);
      ctx.lineTo(-22, -62);
      ctx.lineTo(28, -62);
      ctx.lineTo(44, -36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Windows
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(-32, -38);
      ctx.lineTo(-18, -56);
      ctx.lineTo(22, -56);
      ctx.lineTo(34, -38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Wheels
      [-38, 38].forEach((wx) => {
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(wx, -12, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(wx, -12, 5.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    function drawTractor(tr) {
      const jiggle = tr.shake > 0 ? Math.sin(state.time * 40) * tr.shake * 5 : 0;
      ctx.save();
      ctx.translate(tr.x + jiggle, tr.y);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 62, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#1e2433';
      ctx.lineWidth = 3;
      // Engine hood
      ctx.fillStyle = '#dc2626';
      roundRect(ctx, -56, -54, 78, 32, 8);
      ctx.fill();
      ctx.stroke();
      // Exhaust pipe
      ctx.fillStyle = '#334155';
      ctx.fillRect(-36, -80, 9, 28);
      ctx.strokeRect(-36, -80, 9, 28);
      // Canopy seat area
      ctx.fillStyle = '#facc15';
      ctx.fillRect(10, -78, 42, 42);
      ctx.strokeRect(10, -78, 42, 42);
      // Front small wheel
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-40, -14, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Big rear tractor wheel
      ctx.beginPath();
      ctx.arc(32, -24, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(32, -24, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

  function drawCloud(c, drawX = c.x) {
    ctx.save();
    ctx.translate(drawX, c.y);
    ctx.scale(c.s, c.s);
    // Soft underside shadow for 2.5D cloud volume
    ctx.fillStyle = 'rgba(148, 163, 184, 0.34)';
    ctx.beginPath();
    ctx.arc(2, 6, 25, 0, Math.PI * 2);
    ctx.arc(26, -1, 29, 0, Math.PI * 2);
    ctx.arc(55, 5, 23, 0, Math.PI * 2);
    ctx.arc(72, 14, 17, 0, Math.PI * 2);
    ctx.arc(-18, 14, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.arc(24, -8, 30, 0, Math.PI * 2);
    ctx.arc(54, -2, 24, 0, Math.PI * 2);
    ctx.arc(72, 10, 18, 0, Math.PI * 2);
    ctx.arc(-20, 10, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawWires() {
    ctx.save();
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 2.6;
    for (let wi = 0; wi < WIRE_ANCHORS_Y.length; wi++) {
      for (let i = 0; i < POLES.length - 1; i++) {
        const x1 = POLES[i];
        const x2 = POLES[i + 1];
        const midX = (x1 + x2) / 2;
        const baseY = WIRE_ANCHORS_Y[wi];
        const sag = 34 + wi * 8;
        const vibe = Math.sin(state.time * 42) * wireVibes[wi] * 10;
        // Control point offset is 2*sag so midpoint sits at baseY + sag (matches getWireYAt!)
        ctx.beginPath();
        ctx.moveTo(x1, baseY);
        ctx.quadraticCurveTo(midX, baseY + (sag + vibe) * 2, x2, baseY);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawBird(bird) {
    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 2.5;
    if (bird.flying) {
      const wing = Math.sin(bird.flap) * 8;
      ctx.beginPath();
      ctx.moveTo(-11, wing);
      ctx.quadraticCurveTo(-4, -8, 0, 0);
      ctx.quadraticCurveTo(4, -8, 11, wing);
      ctx.stroke();
    } else {
      // Cute perched crow silhouette
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.ellipse(0, -5, 7, 5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(6, -10, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(9, -11);
      ctx.lineTo(14, -9);
      ctx.lineTo(9, -8);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSpectator(sp) {
    const bounce = sp.cheer > 0 ? Math.abs(Math.sin(state.time * 12 + sp.phase)) * -14 : Math.sin(state.time * 2 + sp.phase) * 2;
    const handsUp = sp.cheer > 0;
    const headDrop = sp.cheer < 0 ? 4 : 0;

    ctx.save();
    ctx.translate(sp.x, sp.y + bounce);
    // Torso
    ctx.fillStyle = sp.shirt;
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 2.5;
    roundRect(ctx, -11, -18, 22, 26, 7);
    ctx.fill();
    ctx.stroke();
    // Arms
    ctx.strokeStyle = sp.skin;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (handsUp) {
      ctx.moveTo(-10, -12);
      ctx.lineTo(-18, -32);
      ctx.moveTo(10, -12);
      ctx.lineTo(18, -32);
    } else if (sp.cheer < 0) {
      ctx.moveTo(-10, -12);
      ctx.lineTo(-10, -34);
      ctx.moveTo(10, -12);
      ctx.lineTo(10, -34);
    } else {
      ctx.moveTo(-10, -12);
      ctx.lineTo(-14, 0);
      ctx.moveTo(10, -12);
      ctx.lineTo(14, 0);
    }
    ctx.stroke();
    // Head
    ctx.fillStyle = sp.skin;
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -28 + headDrop, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hair
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, -31 + headDrop, 10, Math.PI, 0);
    ctx.fill();
    ctx.restore();
  }

  function drawScooter(sc) {
    const jiggle = sc.shake > 0 ? Math.sin(state.time * 48) * sc.shake * 5 : 0;
    ctx.save();
    ctx.translate(sc.x + jiggle, sc.y);
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 46, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 3;
    // Wheels
    [-28, 28].forEach((wx) => {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(wx, -13, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(wx, -13, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Teal Indian scooter body with glossy 2.5D highlight
    ctx.fillStyle = '#14b8a6';
    ctx.beginPath();
    ctx.moveTo(-40, -18);
    ctx.quadraticCurveTo(-44, -42, -16, -42);
    ctx.lineTo(14, -42);
    ctx.lineTo(24, -18);
    ctx.lineTo(36, -18);
    ctx.quadraticCurveTo(32, -52, 16, -54);
    ctx.lineTo(14, -64);
    ctx.lineTo(24, -64);
    ctx.lineTo(32, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.fillRect(-26, -39, 34, 6);

    // Floorboard
    ctx.fillStyle = '#334155';
    ctx.fillRect(-10, -20, 34, 6);

    // Seat
    ctx.fillStyle = '#3f2e21';
    roundRect(ctx, -30, -48, 38, 10, 5);
    ctx.fill();
    ctx.stroke();

    // Helmet on seat!
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(-14, -56, 10, Math.PI, 0);
    ctx.lineTo(-4, -52);
    ctx.lineTo(-24, -52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Headlight
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(23, -58, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawBicycle(bk, color) {
    const jiggle = bk.shake > 0 ? Math.sin(state.time * 52) * bk.shake * 4 : 0;
    ctx.save();
    ctx.translate(bk.x + jiggle, bk.y);
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 3;

    // Wheels
    [-22, 22].forEach((wx) => {
      ctx.beginPath();
      ctx.arc(wx, -14, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(wx - 10, -14);
      ctx.lineTo(wx + 10, -14);
      ctx.moveTo(wx, -24);
      ctx.lineTo(wx, -4);
      ctx.stroke();
      ctx.lineWidth = 3;
    });

    // Frame
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-22, -14);
    ctx.lineTo(-4, -36);
    ctx.lineTo(16, -34);
    ctx.lineTo(22, -14);
    ctx.moveTo(-4, -36);
    ctx.lineTo(0, -14);
    ctx.lineTo(-22, -14);
    ctx.stroke();

    // Handlebar & seat
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-10, -38);
    ctx.lineTo(2, -38);
    ctx.moveTo(12, -39);
    ctx.lineTo(22, -41);
    ctx.stroke();
    ctx.restore();
  }

  function drawAutoRickshaw(au) {
    const jiggle = au.shake > 0 ? Math.sin(state.time * 40) * au.shake * 6 : 0;
    ctx.save();
    ctx.translate(au.x + jiggle, au.y);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 68, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 3.5;

    // Classic green body + yellow canopy with 2.5D glossy highlight
    ctx.fillStyle = '#16a34a';
    roundRect(ctx, -60, -56, 120, 42, 12);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(-52, -52, 104, 8);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
    ctx.fillRect(-56, -24, 112, 9);
    roundRect(ctx, -60, -56, 120, 42, 12);
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-58, -54);
    ctx.quadraticCurveTo(-56, -96, -24, -96);
    ctx.lineTo(36, -96);
    ctx.quadraticCurveTo(60, -94, 58, -54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Windshield / open side
    ctx.fillStyle = '#bae6fd';
    roundRect(ctx, -38, -84, 58, 30, 6);
    ctx.fill();
    ctx.stroke();

    // Wheels
    [-38, 36].forEach((wx) => {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(wx, -14, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(wx, -14, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Headlight
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(-58, -36, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawGuides() {
    // 1. Pitch bounce target ring
    const pulse = 0.72 + Math.sin(state.time * 10) * 0.28;
    ctx.save();
    ctx.strokeStyle = state.deliveryType === 'SHORT'
      ? `rgba(251, 146, 60, ${pulse})`
      : state.deliveryType === 'FULL'
        ? `rgba(248, 113, 113, ${pulse})`
        : `rgba(254, 240, 138, ${pulse})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(state.bounceX, GROUND_Y + 4, 22, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fill();

    // 2. Golden sweet-spot timing arc right in front of the batsman!
    const ballNear = state.mode === 'BOWLED_FLIGHT' && Math.abs(state.ball.x - IMPACT_X) < 58;
    ctx.strokeStyle = ballNear ? 'rgba(74, 222, 128, 0.95)' : 'rgba(250, 204, 21, 0.48)';
    ctx.lineWidth = ballNear ? 5 : 3;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(IMPACT_X, GROUND_Y - 62, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawStumps() {
    if (state.stumpsBroken) {
      state.stumpPieces.forEach((p) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.type === 'stump' ? '#e6c28b' : '#facc15';
        ctx.strokeStyle = '#1e2433';
        ctx.lineWidth = 2.2;
        if (p.type === 'stump') {
          ctx.fillRect(-3.5, -p.h / 2, 7, p.h);
          ctx.strokeRect(-3.5, -p.h / 2, 7, p.h);
        } else {
          ctx.fillRect(-p.h / 2, -3, p.h, 6);
          ctx.strokeRect(-p.h / 2, -3, p.h, 6);
        }
        ctx.restore();
      });
      return;
    }

    ctx.save();
    // Grounded 2.5D contact shadow under stumps
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.beginPath();
    ctx.ellipse(STUMPS_X, GROUND_Y + 3, 20, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 2.5;
    [-8, 0, 8].forEach((ox) => {
      ctx.fillStyle = '#e8c382';
      ctx.fillRect(STUMPS_X + ox - 3.5, GROUND_Y - STUMP_H, 7, STUMP_H);
      // Cylindrical highlight & shade on each stump
      ctx.fillStyle = 'rgba(255, 248, 220, 0.55)';
      ctx.fillRect(STUMPS_X + ox - 2.5, GROUND_Y - STUMP_H + 1, 2.2, STUMP_H - 2);
      ctx.fillStyle = 'rgba(120, 53, 15, 0.28)';
      ctx.fillRect(STUMPS_X + ox + 1.2, GROUND_Y - STUMP_H + 1, 2, STUMP_H - 2);
      ctx.strokeRect(STUMPS_X + ox - 3.5, GROUND_Y - STUMP_H, 7, STUMP_H);
      // Tape stripe
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(STUMPS_X + ox - 3, GROUND_Y - STUMP_H + 14, 6, 8);
    });
    // Bails with top highlight
    ctx.fillStyle = '#facc15';
    ctx.fillRect(STUMPS_X - 11, GROUND_Y - STUMP_H - 5, 22, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(STUMPS_X - 10, GROUND_Y - STUMP_H - 4, 20, 2);
    ctx.strokeRect(STUMPS_X - 11, GROUND_Y - STUMP_H - 5, 22, 6);
    ctx.restore();
  }

  function drawWicketkeeper() {
    const k = state.keeper;
    const bounce = k.dive > 0 ? Math.sin(k.dive * Math.PI) * 16 : Math.sin(state.time * 4) * 2;
    k.dive = Math.max(0, k.dive - 0.04);
    ctx.save();
    ctx.translate(k.x - bounce * 0.4, k.y + 4);
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crouched legs
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -26);
    ctx.lineTo(-14, -4);
    ctx.moveTo(8, -26);
    ctx.lineTo(14, -4);
    ctx.stroke();

    // Green jersey with 2.5D shading
    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 3;
    roundRect(ctx, -14, -56, 28, 32, 9);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    roundRect(ctx, -12, -54, 8, 28, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
    roundRect(ctx, 5, -54, 8, 28, 5);
    ctx.fill();
    roundRect(ctx, -14, -56, 28, 32, 9);
    ctx.stroke();

    // Gloves outstretched
    ctx.strokeStyle = '#b5763c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(10, -44);
    ctx.lineTo(28, -46);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(31, -46, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head + cap
    ctx.fillStyle = '#b5763c';
    ctx.beginPath();
    ctx.arc(2, -68, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(2, -71, 12.5, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(0, -72, 18, 4);
    ctx.restore();
  }

  function drawBatsman() {
    const b = state.batsman;
    const isIdleTap = !b.swinging && !b.running && b.celebrateT <= 0 && b.outT <= 0;
    const bob = b.running ? Math.abs(Math.sin(b.runPhase)) * -10 : isIdleTap ? Math.sin(state.time * 6) * 2.5 : 0;
    const celebrateJump = b.celebrateT > 0 ? Math.abs(Math.sin(state.time * 13)) * -18 : 0;

    ctx.save();
    ctx.translate(b.x, b.y + bob + celebrateJump + 4);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 2 - bob - celebrateJump, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs (animated when running!)
    const stride = b.running ? Math.sin(b.runPhase) * 18 : 0;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -34);
    ctx.lineTo(-10 + stride, -4);
    ctx.moveTo(8, -34);
    ctx.lineTo(12 - stride, -4);
    ctx.stroke();

    // Sneakers
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 2.5;
    roundRect(ctx, -18 + stride, -8, 16, 8, 4);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 4 - stride, -8, 16, 8, 4);
    ctx.fill();
    ctx.stroke();

    // Torso (Bright Royal Blue & Saffron Indian Gully Jersey with 2.5D cylindrical shading!)
    ctx.fillStyle = '#2563eb';
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 3;
    roundRect(ctx, -15, -72, 30, 42, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    roundRect(ctx, -13, -70, 9, 38, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    roundRect(ctx, 6, -70, 8, 38, 6);
    ctx.fill();
    roundRect(ctx, -15, -72, 30, 42, 10);
    ctx.stroke();
    // Saffron chest stripe
    ctx.fillStyle = '#ff7a18';
    ctx.fillRect(-13, -58, 26, 8);

    // Head
    const slump = b.outT > 0 ? 6 : 0;
    ctx.fillStyle = '#c68642';
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(2, -88 + slump, 13.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Expressive cartoon eye
    ctx.fillStyle = '#1e2433';
    ctx.beginPath();
    ctx.arc(8, -89 + slump, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Backwards sporty cap!
    ctx.fillStyle = '#ff7a18';
    ctx.beginPath();
    ctx.arc(2, -91 + slump, 14, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-19, -92 + slump, 16, 5);
    ctx.strokeRect(-19, -92 + slump, 16, 5);

    // Compute Cricket Bat rotation angle!
    let batAngle = 0.25 + Math.sin(state.time * 6.5) * 0.08;
    let shoulderY = -62 + slump;
    if (b.swinging) {
      const p = b.swingT / b.swingDur;
      if (p < 0.18) {
        // Quick backlift
        batAngle = 0.25 - (p / 0.18) * 1.1;
      } else if (p < 0.65) {
        // Whipping swing through the ball!
        const sp = (p - 0.18) / 0.47;
        batAngle = -0.85 + sp * 3.05;
      } else {
        // Smooth follow-through
        batAngle = 2.2 - ((p - 0.65) / 0.35) * 0.35;
      }

      // Draw dynamic swoosh arc behind bat!
      if (p >= 0.18 && p <= 0.78) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(10, shoulderY, 54, 0.3, 2.2);
        ctx.stroke();
        ctx.restore();
      }
    } else if (b.celebrateT > 0) {
      batAngle = -2.25 + Math.sin(state.time * 16) * 0.18;
    } else if (b.running) {
      batAngle = 0.95;
    } else if (b.outT > 0) {
      batAngle = 1.45;
    }

    // Bat arm + wooden cricket bat
    ctx.save();
    ctx.translate(10, shoulderY);
    ctx.rotate(batAngle);
    // Forearm
    ctx.strokeStyle = '#c68642';
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 22);
    ctx.stroke();
    // Bat handle with tricolor grip
    ctx.fillStyle = '#0ea5e9';
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 2.2;
    ctx.fillRect(-3.5, 16, 7, 16);
    ctx.strokeRect(-3.5, 16, 7, 16);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-3.5, 24, 7, 5);
    // Willow bat blade (2.5D bevel edge shading!)
    ctx.fillStyle = '#f5c77e';
    roundRect(ctx, -8.5, 31, 17, 46, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 251, 235, 0.55)';
    ctx.fillRect(-6.5, 34, 4.5, 39);
    ctx.fillStyle = '#d99b4a';
    ctx.fillRect(0.5, 34, 6, 39);
    roundRect(ctx, -8.5, 31, 17, 46, 5);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawBowler() {
    const bw = state.bowler;
    const isRun = state.mode === 'RUNUP';
    const stride = isRun ? Math.sin(bw.stride) * 18 : 0;
    const bob = isRun ? Math.abs(Math.sin(bw.stride)) * -8 : Math.sin(state.time * 3.5) * 1.5;

    ctx.save();
    ctx.translate(bw.x, bw.y + bob + 4);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, GROUND_Y - bw.y - bob + 2, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 9.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -32);
    ctx.lineTo(-10 - stride, -4);
    ctx.moveTo(6, -32);
    ctx.lineTo(10 + stride, -4);
    ctx.stroke();

    // Red gully jersey with 2.5D shading
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 3;
    roundRect(ctx, -14, -70, 28, 40, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    roundRect(ctx, -12, -68, 8, 36, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    roundRect(ctx, 5, -68, 8, 36, 5);
    ctx.fill();
    roundRect(ctx, -14, -70, 28, 40, 10);
    ctx.stroke();

    // Head & headband
    ctx.fillStyle = '#a96b32';
    ctx.beginPath();
    ctx.arc(-2, -85, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(-2, -88, 13.5, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-14, -90, 24, 4);

    // Bowling arm windmill!
    ctx.save();
    ctx.translate(-6, -60);
    ctx.rotate(isRun ? Math.sin(bw.stride) * 0.65 - 0.5 : -bw.armAngle);
    ctx.strokeStyle = '#a96b32';
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-22, -20);
    ctx.stroke();

    // Hold neon tennis ball before release!
    if ((state.mode === 'READY' || state.mode === 'RUNUP') && !bw.released) {
      ctx.fillStyle = '#d4ff24';
      ctx.strokeStyle = '#1e2433';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-24, -22, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }

  function drawFielder(f) {
    const isMoving = state.mode === 'HIT_FLIGHT' && Math.abs(state.ball.x - f.x) < 280;
    const stride = isMoving ? Math.sin(f.runPhase) * 14 : 0;
    const bounce = f.catchT > 0 ? Math.abs(Math.sin(state.time * 14)) * -16 : Math.sin(state.time * 4 + f.id) * 2;
    if (f.catchT > 0) f.catchT = Math.max(0, f.catchT - 0.03);

    ctx.save();
    ctx.translate(f.x, f.y + bounce + 4);

    // Ground shadow stays on road
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, GROUND_Y - f.y - bounce + 2, 21, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -30);
    ctx.lineTo(-10 - stride, -4);
    ctx.moveTo(6, -30);
    ctx.lineTo(10 + stride, -4);
    ctx.stroke();

    // Shirt
    ctx.fillStyle = f.color;
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 2.8;
    roundRect(ctx, -13, -64, 26, 36, 9);
    ctx.fill();
    ctx.stroke();

    // Arms (reach up if jumping or catching!)
    ctx.strokeStyle = f.skin;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    if (f.y < GROUND_Y - 5 || f.catchT > 0) {
      ctx.moveTo(-10, -56);
      ctx.lineTo(-18, -82);
      ctx.moveTo(10, -56);
      ctx.lineTo(18, -82);
    } else {
      ctx.moveTo(-10, -54);
      ctx.lineTo(-18, -36);
      ctx.moveTo(10, -54);
      ctx.lineTo(18, -36);
    }
    ctx.stroke();

    // Head + cap
    ctx.fillStyle = f.skin;
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, -78, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = f.cap;
    ctx.beginPath();
    ctx.arc(0, -81, 12, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Held ball after catch!
    if (state.ball.caughtBy === f.id && state.mode !== 'READY') {
      ctx.fillStyle = '#d4ff24';
      ctx.beginPath();
      ctx.arc(18, -86, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawBall() {
    const ball = state.ball;
    // Dynamic road shadow scales with height!
    const height = Math.max(0, GROUND_Y - ball.y);
    const shScale = Math.max(0.28, 1 - height / 520);
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${0.3 * shScale})`;
    ctx.beginPath();
    ctx.ellipse(ball.x, GROUND_Y + 2, ball.r * 1.45 * shScale, ball.r * 0.48 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Motion trail (golden/green fire trail on perfect hit!)
    if (ball.trail.length > 1) {
      ctx.save();
      for (let i = 1; i < ball.trail.length; i++) {
        const a = i / ball.trail.length;
        const p = ball.trail[i];
        ctx.fillStyle = (ball.hit && state.hitQuality === 'perfect')
          ? `rgba(250, 204, 21, ${a * 0.55})`
          : `rgba(212, 255, 36, ${a * 0.42})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, ball.r * a * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Bright Indian fluorescent tennis ball! (cached gradient)
    if (!cachedBallGrad) {
      cachedBallGrad = ctx.createRadialGradient(-3, -3, 2, 0, 0, ball.r);
      cachedBallGrad.addColorStop(0, '#f4ff81');
      cachedBallGrad.addColorStop(0.7, '#c6ff00');
      cachedBallGrad.addColorStop(1, '#76b900');
    }
    ctx.save();
    ctx.translate(ball.x, ball.y);
    ctx.rotate(ball.rot);
    ctx.fillStyle = cachedBallGrad;
    ctx.strokeStyle = '#1e2433';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, ball.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // White curved tennis seam + crisp 3D specular glint
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-6, 0, ball.r * 0.72, -0.9, 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(6, 0, ball.r * 0.72, Math.PI - 0.9, Math.PI + 0.9);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.arc(-3.5, -3.5, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawParticles(viewMinX, viewMaxX) {
    const list = state.particles;
    if (list.length === 0) return;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (p.x < viewMinX || p.x > viewMaxX) continue;
      const a = 1 - p.life / p.maxLife;
      ctx.globalAlpha = a > 0 ? a : 0;
      if (p.kind === 'confetti') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (p.kind === 'dust' ? 1 + (1 - a) * 0.8 : a), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawPopups(viewMinX, viewMaxX) {
    const list = state.popups;
    if (list.length === 0) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#1e2433';
    for (let i = 0; i < list.length; i++) {
      const pop = list[i];
      if (pop.x < viewMinX || pop.x > viewMaxX) continue;
      const a = 1 - pop.life / pop.maxLife;
      ctx.globalAlpha = a > 0 ? a : 0;
      ctx.font = `900 ${pop.size}px "Trebuchet MS", sans-serif`;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.restore();
  }

  // ---------- UTILITY ----------
  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }
  function randInt(min, max) {
    return Math.floor(min + Math.random() * (max - min + 1));
  }

  // ---------- EVENT BINDINGS ----------
  function bindEvents() {
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => setTimeout(resize, 120));

    if (els.btnRotateLandscape) {
      els.btnRotateLandscape.addEventListener('click', async () => {
        Sound.click();
        const root = document.documentElement;
        try {
          if (!document.fullscreenElement && root.requestFullscreen) {
            await root.requestFullscreen();
          }
          if (screen.orientation && screen.orientation.lock) {
            await screen.orientation.lock('landscape');
            setTimeout(resize, 120);
            return;
          }
        } catch {}
        showToast('📱 Turn your phone sideways for wide view!');
      });
    }

    // Home screen buttons
    els.btnPlay.addEventListener('click', openMapSelect);
    if (els.btnMapsHome) els.btnMapsHome.addEventListener('click', openMapSelect);
    els.btnModes.addEventListener('click', () => openModal(els.modalModes));
    els.btnHowto.addEventListener('click', () => openModal(els.modalHowto));
    els.btnSettings.addEventListener('click', () => {
      updateSettingsUI();
      openModal(els.modalSettings);
    });
    els.btnAbout.addEventListener('click', () => {
      updateStatsUI();
      openModal(els.modalAbout);
    });

    // Mode selection buttons (all functional!)
    els.modeQuick.addEventListener('click', () => {
      state.gameMode = 'quick';
      syncModeSwitchUI();
      closeModal(els.modalModes);
      openMapSelect();
    });
    if (els.modeEndless) {
      els.modeEndless.addEventListener('click', () => {
        state.gameMode = 'endless';
        syncModeSwitchUI();
        closeModal(els.modalModes);
        openMapSelect();
      });
    }
    if (els.mapsModeQuick) {
      els.mapsModeQuick.addEventListener('click', () => {
        Sound.click();
        state.gameMode = 'quick';
        syncModeSwitchUI();
      });
    }
    if (els.mapsModeEndless) {
      els.mapsModeEndless.addEventListener('click', () => {
        Sound.click();
        state.gameMode = 'endless';
        syncModeSwitchUI();
      });
    }
    els.modePractice.addEventListener('click', () => {
      Sound.click();
      showToast('🎯 Practice Mode is coming soon! Try Quick Match now.');
    });
    els.modeChallenge.addEventListener('click', () => {
      Sound.click();
      showToast('🔥 Challenge Mode is coming soon! Try Quick Match now.');
    });

    // Generic modal close buttons
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.close);
        if (target) closeModal(target);
      });
    });

    // Click outside modal card closes non-result / non-pause overlays cleanly
    [els.modalMaps, els.modalModes, els.modalHowto, els.modalSettings, els.modalAbout].forEach((m) => {
      if (!m) return;
      m.addEventListener('click', (e) => {
        if (e.target === m) closeModal(m);
      });
    });

    // Settings controls
    els.optSfx.addEventListener('change', () => {
      save.settings.sfx = els.optSfx.checked;
      persistSave();
      updateSettingsUI();
      if (save.settings.sfx) Sound.click();
    });
    els.optCrowd.addEventListener('change', () => {
      save.settings.crowd = els.optCrowd.checked;
      persistSave();
      updateSettingsUI();
    });
    els.optGuide.addEventListener('change', () => {
      save.settings.guide = els.optGuide.checked;
      persistSave();
      Sound.click();
    });
    els.optVibrate.addEventListener('change', () => {
      save.settings.vibrate = els.optVibrate.checked;
      persistSave();
      Sound.click();
    });
    document.querySelectorAll('.seg-btn[data-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        save.settings.difficulty = btn.dataset.diff;
        persistSave();
        updateSettingsUI();
        Sound.click();
        showToast(`Difficulty set to ${DIFFICULTIES[btn.dataset.diff].label}`);
      });
    });
    document.querySelectorAll('.weather-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        save.settings.weather = btn.dataset.weather;
        if (btn.dataset.weather !== 'auto') {
          state.weather = btn.dataset.weather;
          if (state.weather === 'rain') initRainDrops();
        } else {
          state.weather = 'sunny';
        }
        buildStaticBackground(getActiveMap().id);
        persistSave();
        updateSettingsUI();
        updateHUD();
        Sound.click();
        const label = btn.dataset.weather === 'auto' ? 'Random per match' : (WEATHER_META[btn.dataset.weather]?.label || btn.dataset.weather);
        showToast(`Weather set to ${label}`);
      });
    });
    els.btnResetStats.addEventListener('click', () => {
      save.stats = structuredCloneSafe(defaultSave.stats);
      persistSave();
      updateStatsUI();
      Sound.click();
      showToast('Local stats cleared!');
    });

    // HUD buttons
    els.btnPause.addEventListener('click', togglePause);
    els.btnSoundQuick.addEventListener('click', () => {
      const anyOn = save.settings.sfx || save.settings.crowd;
      save.settings.sfx = !anyOn;
      save.settings.crowd = !anyOn;
      persistSave();
      updateSettingsUI();
      showToast(anyOn ? '🔇 Sound muted' : '🔊 Sound enabled');
    });

    // Pause modal actions
    els.btnResume.addEventListener('click', togglePause);
    els.btnRestartPause.addEventListener('click', () => startNewMatch(getActiveMap().id));
    els.btnHomePause.addEventListener('click', returnToHome);

    // Result modal actions
    els.btnPlayAgain.addEventListener('click', () => startNewMatch(getActiveMap().id));
    els.btnHomeResult.addEventListener('click', returnToHome);

    // Gameplay Shot Controls: Ground Shot & Lofted Shot ONLY (Touch/Mouse/Keyboard)
    if (els.btnShotGround) {
      els.btnShotGround.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        triggerSwing('ground');
      });
    }
    if (els.btnShotLoft) {
      els.btnShotLoft.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        triggerSwing('loft');
      });
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (state.mode !== 'HOME' && state.mode !== 'PAUSED' && state.mode !== 'RESULT' && state.mode !== 'AUNTY_EVENT') {
        e.preventDefault();
        const relX = e.clientX - canvasLeft;
        triggerSwing(relX < canvasWidth * 0.5 ? 'ground' : 'loft');
      }
    });

    window.addEventListener('keydown', (e) => {
      const canPlay = state.mode !== 'HOME' && state.mode !== 'PAUSED' && state.mode !== 'INNINGS_END' && state.mode !== 'RESULT' && state.mode !== 'AUNTY_EVENT';
      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'KeyG') {
        if (canPlay) {
          e.preventDefault();
          if (!e.repeat) triggerSwing('ground');
        }
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'KeyL' || e.code === 'Space') {
        if (canPlay) {
          e.preventDefault();
          if (!e.repeat) triggerSwing('loft');
        }
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        if (state.mode !== 'HOME' && state.mode !== 'INNINGS_END' && state.mode !== 'RESULT' && state.mode !== 'AUNTY_EVENT') {
          e.preventDefault();
          togglePause();
        }
      }
    });

    // Prevent pinch/double-tap zoom glitches during intense batting on mobile
    document.addEventListener('dblclick', (e) => {
      if (state.mode !== 'HOME') e.preventDefault();
    }, { passive: false });
  }

  // ---------- MAIN LOOP ----------
  let lastTs = 0;
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // ---------- BOOT ----------
  function init() {
    cachedDiffBtns = Array.from(document.querySelectorAll('.seg-btn[data-diff]'));
    cachedWeatherBtns = Array.from(document.querySelectorAll('.weather-btn'));
    auntyPortraitCtx = els.auntyPortrait ? els.auntyPortrait.getContext('2d') : null;
    if (!MAPS[save.settings.selectedMap]) save.settings.selectedMap = 'classic';
    if (save.settings.weather !== 'auto' && WEATHER_TYPES.includes(save.settings.weather)) {
      state.weather = save.settings.weather;
    } else {
      state.weather = 'sunny';
    }
    buildStaticBackground(save.settings.selectedMap);
    resize();
    updateStatsUI();
    updateSettingsUI();
    bindEvents();
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(() => buildMapCards(), { timeout: 1200 });
    } else {
      setTimeout(() => buildMapCards(), 300);
    }
    requestAnimationFrame(loop);
  }

  init();
})();
