'use strict';
/* Sky Tower Builder — original 3D tower stacking game (Three.js, vendored locally) */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- Data ---------- */
  var SKINS = [
    { id:'classic', name:'Classic Tower', cost:0,    colors:['#4da3ff','#ff5d5d','#ffb020','#37c978','#9b59d0','#ff7ab6'], win:'#dff3ff', roof:'#ffffff', glow:0 },
    { id:'neon',    name:'Neon Tower',    cost:300,  colors:['#12122e','#1a0b38','#0b2a3a'], win:'#00f5ff', roof:'#ff2fd6', glow:0.85 },
    { id:'golden',  name:'Golden Tower',  cost:800,  colors:['#f6c453','#e8a81c','#ffd98a'], win:'#fff6d8', roof:'#fff2b0', glow:0.25 },
    { id:'ice',     name:'Ice Tower',     cost:500,  colors:['#aee7ff','#7fd0f5','#d8f6ff'], win:'#ffffff', roof:'#ffffff', glow:0.15 },
    { id:'fire',    name:'Fire Tower',    cost:600,  colors:['#e63b2e','#f07800','#ffb020'], win:'#ffe9a8', roof:'#7a1408', glow:0.45 },
    { id:'candy',   name:'Candy Tower',   cost:450,  colors:['#ff9fd0','#a8e6ff','#fff3a6','#b8f2c8'], win:'#ffffff', roof:'#ff5da2', glow:0 },
    { id:'space',   name:'Space Tower',   cost:900,  colors:['#2b3a67','#43548c','#1d2748'], win:'#9be7ff', roof:'#c0c8e8', glow:0.5 },
    { id:'diamond', name:'Diamond Tower', cost:1500, colors:['#bdf3ff','#8fe3ff','#e6fbff'], win:'#ffffff', roof:'#ffffff', glow:0.6 },
    { id:'rainbow', name:'Rainbow Tower', cost:1000, colors:['#ff5d5d','#ffb020','#ffe93d','#37c978','#4da3ff','#9b59d0'], win:'#ffffff', roof:'#ffffff', glow:0.1 },
    { id:'royal',   name:'Royal Castle',  cost:1200, colors:['#8d7fb8','#6f5fa8','#a894cc'], win:'#ffe9a8', roof:'#d4af37', glow:0.15 },
    { id:'cyber',   name:'Cyber Tower',   cost:1100, colors:['#0d1b2e','#12283f','#0a1420'], win:'#39ff88', roof:'#00c2ff', glow:0.9 },
    { id:'jungle',  name:'Jungle Tower',  cost:550,  colors:['#3f9e4d','#2e7d3b','#7ac74f'], win:'#fff8d8', roof:'#5b3a1e', glow:0 },
    { id:'crystal', name:'Crystal Tower', cost:1400, colors:['#c9a7ff','#a678ff','#e3d1ff'], win:'#ffffff', roof:'#f2e8ff', glow:0.55 },
    { id:'lava',    name:'Lava Tower',    cost:1300, colors:['#2e2e38','#3d2b2b','#241f26'], win:'#ff7a1a', roof:'#ff3d00', glow:0.8 },
    { id:'galaxy',  name:'Galaxy Tower',  cost:2000, colors:['#241452','#3a1a72','#170d3d'], win:'#ffd1ff', roof:'#8be9ff', glow:0.85 }
  ];
  var WORLDS = [
    { id:'sky',    name:'Sky World',    icon:'☀️', unlockLevel:1,  fog:0x9fdcff, hemiSky:0xcfefff, hemiGround:0x7ab648, sun:0xfff3d6, sunI:1.15, grass:0x58c94e, rock:0x9a6a4a, cloud:0xffffff, cloudO:0.92 },
    { id:'sunset', name:'Sunset World', icon:'🌇', unlockLevel:10, fog:0xffb27a, hemiSky:0xffd2a8, hemiGround:0x8a5a6a, sun:0xffb36b, sunI:1.05, grass:0x6fae4e, rock:0x8a5a52, cloud:0xffd9c2, cloudO:0.9 },
    { id:'snow',   name:'Snow World',   icon:'❄️', unlockLevel:20, fog:0xdff2ff, hemiSky:0xffffff, hemiGround:0xa8c8e0, sun:0xffffff, sunI:1.0,  grass:0xf4fbff, rock:0x8fa8bc, cloud:0xffffff, cloudO:0.95 },
    { id:'neon',   name:'Neon City',    icon:'🌃', unlockLevel:30, fog:0x1b0b4a, hemiSky:0x6a5acd, hemiGround:0x14082e, sun:0x9be7ff, sunI:0.75, grass:0x1d3a5f, rock:0x241452, cloud:0x8a7aff, cloudO:0.35 },
    { id:'galaxy', name:'Galaxy World', icon:'🌌', unlockLevel:40, fog:0x141044, hemiSky:0x8a7aff, hemiGround:0x0a0620, sun:0xd8c8ff, sunI:0.85, grass:0x3a2a72, rock:0x2a1a52, cloud:0xc9a7ff, cloudO:0.3 }
  ];
  var DAILY = [100, 150, 200, 300, 400, 500, 0]; // day 7 = special skin
  var MISSIONS = [
    { id:'place',   name:'Place blocks',        stat:'placed',      goal:20,  reward:100, icon:'🏢' },
    { id:'perfect', name:'Perfect placements',  stat:'perfects',    goal:10,  reward:150, icon:'✨' },
    { id:'height',  name:'Reach tower height',  stat:'bestHeight',  goal:15,  reward:150, icon:'📏' },
    { id:'score',   name:'Score points',        stat:'totalScore',  goal:1000,reward:200, icon:'⭐' },
    { id:'combo',   name:'Best perfect combo',  stat:'bestCombo',   goal:3,   reward:200, icon:'🔥' },
    { id:'levels',  name:'Complete levels',     stat:'levelsDone',  goal:3,   reward:250, icon:'🗺️' },
    { id:'coins',   name:'Earn coins',          stat:'coinsEarned', goal:300, reward:150, icon:'🪙' },
    { id:'daily',   name:'Claim daily rewards', stat:'dailyClaims', goal:2,   reward:200, icon:'🎁' }
  ];
  function levelTarget(n) { return Math.round(9 + n * 1.15); }          // L1=10 … L50=67
  function levelSpeed(n) { return 2.1 + n * 0.055; }                    // blocks/sec base
  function bandOf(n) { return n <= 5 ? 'Easy' : n <= 10 ? 'Normal' : n <= 20 ? 'Medium' : n <= 30 ? 'Hard' : n <= 40 ? 'Very Hard' : 'Extreme'; }

  /* ---------- Save ---------- */
  var SAVE_KEY = 'sky-tower-builder-v1';
  var save = {
    coins: 0, best: 0, highest: 0, profile: 'Player',
    skin: 'classic', skinsOwned: ['classic'], world: 'sky',
    level: 1, stars: {}, dailyIndex: 0, dailyLast: '', missionTier: {},
    stats: { placed:0, perfects:0, bestHeight:0, totalScore:0, bestCombo:0, levelsDone:0, coinsEarned:0, dailyClaims:0 },
    leaderboard: [], settings: { music:true, sfx:true, vibration:true, quality:'auto' },
    version: 2, avatar: '😀', tickets: 0,
    powerups: { slow:1, perfect:1, life:0, double:1, saver:0 },
    modeBest: {}, records: [], achievements: {}, tutorialDone: false,
    checkpoint: null, lastReplay: [], easterEggs: {}, seasonalSeen: '',
    settings2: { leftHand:false, sensitivity:1, reducedMotion:false, highContrast:false, largeText:false }
  };
  try {
    var raw = localStorage.getItem(SAVE_KEY);
    if (raw) { var p = JSON.parse(raw); for (var k in p) save[k] = p[k]; }
  } catch (e) {
    try { var bak = localStorage.getItem(SAVE_KEY + '-backup'); if (bak) { var pb = JSON.parse(bak); for (var kb in pb) save[kb] = pb[kb]; } } catch (e2) {}
  }
  // merge nested defaults so old saves gain new fields
  save.stats = Object.assign({ placed:0, perfects:0, bestHeight:0, totalScore:0, bestCombo:0, levelsDone:0, coinsEarned:0, dailyClaims:0 }, save.stats || {});
  save.settings = Object.assign({ music:true, sfx:true, vibration:true, quality:'auto' }, save.settings || {});
  save.settings2 = Object.assign({ leftHand:false, sensitivity:1, reducedMotion:false, highContrast:false, largeText:false }, save.settings2 || {});
  save.powerups = Object.assign({ slow:1, perfect:1, life:0, double:1, saver:0 }, save.powerups || {});
  save.modeBest = save.modeBest || {}; save.records = save.records || []; save.achievements = save.achievements || {};
  save.easterEggs = save.easterEggs || {}; save.lastReplay = save.lastReplay || [];
  function persist() {
    try {
      var prev = localStorage.getItem(SAVE_KEY);
      if (prev) localStorage.setItem(SAVE_KEY + '-backup', prev);
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (e) {}
  }
  function skinById(id) { for (var i = 0; i < SKINS.length; i++) if (SKINS[i].id === id) return SKINS[i]; return SKINS[0]; }
  function worldById(id) { for (var i = 0; i < WORLDS.length; i++) if (WORLDS[i].id === id) return WORLDS[i]; return WORLDS[0]; }

  /* ---------- Audio (synthesized) ---------- */
  var AC = null, musicTimer = null, musicStep = 0;
  function audio() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
    if (AC && AC.state === 'suspended') AC.resume();
    return AC;
  }
  function tone(freq, dur, type, vol, when, slideTo) {
    if (!save.settings.sfx && type !== 'music') return;
    var ac = audio(); if (!ac) return;
    var t = ac.currentTime + (when || 0);
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = (type === 'music') ? 'triangle' : (type || 'sine');
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.15, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  var sfx = {
    click: function () { tone(660, 0.07, 'sine', 0.12); },
    thud: function () { tone(120, 0.16, 'sine', 0.35, 0, 55); tone(240, 0.08, 'triangle', 0.12); },
    perfect: function (combo) { var base = 523 * Math.pow(1.059, Math.min(combo, 12)); [0,4,7,12].forEach(function (s, i) { tone(base * Math.pow(2, s / 12), 0.22, 'sine', 0.16, i * 0.055); }); },
    coin: function () { tone(988, 0.09, 'square', 0.06); tone(1319, 0.16, 'square', 0.06, 0.07); },
    cut: function () { tone(300, 0.2, 'sawtooth', 0.05, 0, 90); },
    win: function () { [523,659,784,1047,1319].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.18, i * 0.11); }); },
    over: function () { [392,330,262,196].forEach(function (f, i) { tone(f, 0.32, 'triangle', 0.18, i * 0.16); }); },
    unlock: function () { [659,880,1175].forEach(function (f, i) { tone(f, 0.25, 'sine', 0.16, i * 0.09); }); }
  };
  var CHORDS = [[262,330,392],[349,440,523],[392,494,587],[330,415,494]];
  function startMusic() {
    if (musicTimer || !save.settings.music) return;
    audio();
    musicTimer = setInterval(function () {
      if (!save.settings.music) return;
      var chord = CHORDS[Math.floor(musicStep / 8) % 4];
      var note = chord[musicStep % 3] * (musicStep % 8 >= 6 ? 2 : 1);
      tone(note, 0.24, 'music', 0.055);
      if (musicStep % 4 === 0) tone(chord[0] / 2, 0.5, 'music', 0.07);
      musicStep++;
    }, 235);
  }
  function vibrate(ms) { if (save.settings.vibration && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} } }

  /* ---------- Three.js scene ---------- */
  var canvas = $('game-canvas');
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if (THREE.SRGBColorSpace !== undefined) renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(46, 1, 0.1, 220);
  var hemi = new THREE.HemisphereLight(0xcfefff, 0x7ab648, 0.52); // low ambient so sun shadows read clearly
  scene.add(hemi);
  var sun = new THREE.DirectionalLight(0xfff3d6, 2.15); // strong key light vs low hemi = visible cast shadows
  sun.position.set(9, 16, 7); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); // 2048 on High (applyQuality), off on Low
  // tight symmetric frustum around the tower top (sun follows it in lightingTick):
  // the old wide/asymmetric box spread 1024px over ~20 units and blurred shadows away
  sun.shadow.camera.left = -8.5; sun.shadow.camera.right = 8.5;
  sun.shadow.camera.top = 8.5; sun.shadow.camera.bottom = -8.5;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 60;
  sun.shadow.camera.updateProjectionMatrix(); // required after changing ortho bounds
  sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.015; sun.shadow.radius = 2;
  scene.add(sun); scene.add(sun.target);
  // pooled warm glow light that follows the tower top (single light, cheap)
  var glowLight = new THREE.PointLight(0xffc46b, 4, 18, 1.6);
  glowLight.position.set(0, 4, 0); scene.add(glowLight);
  var glowBurst = 0, windowDarkness = 0.15, glowEnabled = true;

  var BLOCK_H = 0.85, BASE_SIZE = 3.1, RANGE = 4.6;
  var worldGroup = new THREE.Group(); scene.add(worldGroup);
  var islandMats = {}, clouds = [], stars = null, planets = [];

  function mat(color, opts) { var m = new THREE.MeshStandardMaterial({ color: color, roughness: 0.55, metalness: 0.06 }); if (opts) for (var k in opts) m[k] = opts[k]; return m; }
  function buildIsland() {
    while (worldGroup.children.length) worldGroup.remove(worldGroup.children[0]);
    clouds = []; planets = [];
    islandMats.grass = mat(0x58c94e); islandMats.rock = mat(0x9a6a4a); islandMats.cloud = mat(0xffffff, { transparent: true, opacity: 0.92 });
    var top = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.1, 0.9, 28), islandMats.grass);
    top.position.y = -0.45; top.receiveShadow = true; top.castShadow = true; worldGroup.add(top);
    var rock = new THREE.Mesh(new THREE.ConeGeometry(4.05, 5.2, 28), islandMats.rock);
    rock.rotation.x = Math.PI; rock.position.y = -3.5; rock.receiveShadow = true; worldGroup.add(rock);
    var trunkM = mat(0x7a4a26), leafM = mat(0x2e9e4f), leaf2M = mat(0x37c978);
    islandMats.trunk = trunkM; islandMats.leaf = leafM; islandMats.leaf2 = leaf2M; islandMats.trees = [];
    [[-3.4,-2.6],[3.5,-2.4],[-3.7,1.8],[3.8,2.0],[0.4,-4.0]].forEach(function (pos, i) {
      var tree = new THREE.Group();
      var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 0.7, 8), trunkM); trunk.position.y = 0.35; trunk.castShadow = true; tree.add(trunk);
      var leaf = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), i % 2 ? leafM : leaf2M);
      leaf.position.y = 1.15; leaf.castShadow = true; leaf.receiveShadow = true; tree.add(leaf);
      tree.position.set(pos[0], 0, pos[1]); worldGroup.add(tree); islandMats.trees.push(tree);
    });
    // distant floating islands
    for (var i = 0; i < 6; i++) {
      var isl = new THREE.Group();
      var g = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.3, 0.5, 18), islandMats.grass); isl.add(g);
      var r = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.4, 18), islandMats.rock);
      r.rotation.x = Math.PI; r.position.y = -1.4; isl.add(r);
      var t = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), leafM); t.position.y = 0.8; isl.add(t);
      var ang = i / 6 * Math.PI * 2 + 0.5, dist = 19 + (i % 3) * 6;
      isl.position.set(Math.cos(ang) * dist, -3 + (i % 4) * 3.2, Math.sin(ang) * dist);
      isl.userData.bobPhase = i * 1.3; isl.userData.baseY = isl.position.y;
      worldGroup.add(isl); planets.push(isl);
    }
    // clouds
    var cloudGeo = new THREE.SphereGeometry(1, 12, 10);
    for (var c = 0; c < 14; c++) {
      var cloud = new THREE.Group();
      for (var s = 0; s < 3; s++) {
        var puff = new THREE.Mesh(cloudGeo, islandMats.cloud);
        puff.position.set(s * 0.95 - 0.95, (s % 2) * 0.22, 0);
        puff.scale.set(1.15, 0.55, 0.85); cloud.add(puff);
      }
      var a = Math.random() * Math.PI * 2, d = 13 + Math.random() * 22;
      cloud.position.set(Math.cos(a) * d, -4 + Math.random() * 26, Math.sin(a) * d);
      cloud.userData.speed = 0.14 + Math.random() * 0.25;
      worldGroup.add(cloud); clouds.push(cloud);
    }
    // stars (galaxy/neon)
    var starGeo = new THREE.BufferGeometry(), pts = [];
    for (var st = 0; st < 500; st++) {
      var th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), rr = 80;
      pts.push(rr * Math.sin(ph) * Math.cos(th), Math.abs(rr * Math.cos(ph)) * 0.7 - 6, rr * Math.sin(ph) * Math.sin(th));
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.55, transparent: true, opacity: 0 }));
    worldGroup.add(stars);
    // planets for galaxy
    [[-26, 20, -34, 3.2, 0xff9fd0],[30, 26, -28, 2.3, 0x8be9ff],[6, 34, -44, 4.2, 0xc9a7ff]].forEach(function (p) {
      var pl = new THREE.Mesh(new THREE.SphereGeometry(p[3], 20, 16), mat(p[4], { emissive: p[4], emissiveIntensity: 0.25 }));
      pl.position.set(p[0], p[1], p[2]); pl.visible = false; worldGroup.add(pl); planets.push(pl);
    });
  }
  function applyWorld(id) {
    var w = worldById(id); save.world = id;
    document.body.classList.remove('world-sky','world-sunset','world-snow','world-neon','world-galaxy');
    document.body.classList.add('world-' + id);
    scene.fog = new THREE.Fog(w.fog, 34, 95);
    hemi.color.setHex(w.hemiSky); hemi.groundColor.setHex(w.hemiGround);
    sun.color.setHex(w.sun); sun.intensity = w.sunI * 1.9; hemi.intensity = 0.52;
    windowDarkness = clamp(1.22 - w.sunI, 0.08, 0.9); refreshWindowGlow();
    if (islandMats.grass) {
      islandMats.grass.color.setHex(w.grass); islandMats.rock.color.setHex(w.rock);
      islandMats.cloud.color.setHex(w.cloud); islandMats.cloud.opacity = w.cloudO;
    }
    if (stars) stars.material.opacity = (id === 'galaxy') ? 0.95 : (id === 'neon' ? 0.5 : 0);
    planets.forEach(function (p) { if (p.geometry && p.geometry.type === 'SphereGeometry') p.visible = (id === 'galaxy'); });
  }

  /* Block textures per skin (cached): colour map + emissive window map */
  var textureCache = {}, sideMatCache = {}, roofMatCache = {}, edgeMatCache = {};
  function seededRand(seed) { var x = seed % 2147483647; if (x <= 0) x += 2147483646; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }
  function blockTexture(skin, colorIdx, palette) {
    var key = skin.id + ':' + colorIdx + ':' + (palette ? palette.join(',') : '');
    if (textureCache[key]) return textureCache[key];
    var cols = palette || skin.colors;
    var base = cols[colorIdx % cols.length];
    var cv = document.createElement('canvas'); cv.width = cv.height = 256;
    var ev = document.createElement('canvas'); ev.width = ev.height = 256;
    var g = cv.getContext('2d'), e = ev.getContext('2d');
    var grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, shade(base, 26)); grad.addColorStop(0.45, base); grad.addColorStop(1, shade(base, -34));
    g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
    // glossy diagonal light streak
    var streak = g.createLinearGradient(0, 0, 256, 256);
    streak.addColorStop(0, 'rgba(255,255,255,0.20)'); streak.addColorStop(0.35, 'rgba(255,255,255,0.03)');
    streak.addColorStop(0.6, 'rgba(255,255,255,0.12)'); streak.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = streak; g.fillRect(0, 0, 256, 256);
    g.fillStyle = skin.roof; g.fillRect(0, 0, 256, 20);                 // roof trim
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, 0, 256, 4);   // top edge shine
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, 20, 256, 6);
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(0, 0, 10, 256); // edge highlight
    g.fillStyle = 'rgba(0,0,0,0.20)'; g.fillRect(246, 0, 10, 256);
    e.fillStyle = '#000000'; e.fillRect(0, 0, 256, 256);
    // windows: mixed warm yellow / white / coloured lit + a few dark
    var rnd = seededRand(1234 + colorIdx * 977 + skin.id.length * 131);
    var litCols = ['#ff9d1a', '#ffb020', '#ff8a00', '#ffd166', '#1fc8e8', skin.win]; // saturated amber/cyan, no near-white (blew out to ovals)
    for (var r = 0; r < 2; r++) for (var c = 0; c < 3; c++) {
      var x = 34 + c * 72, y = 52 + r * 92, roll = rnd();
      var lit = roll > 0.12;
      var wc = litCols[Math.floor(rnd() * litCols.length)];
      if (lit) { // warm halo baked around the window (colour + emissive maps)
        var halo = g.createRadialGradient(x + 22, y + 29, 6, x + 22, y + 29, 34); // tight halo: old r=52 halos merged into white ovals
        halo.addColorStop(0, 'rgba(255,170,50,0.28)'); halo.addColorStop(1, 'rgba(255,170,50,0)');
        g.fillStyle = halo; g.fillRect(x - 14, y - 8, 72, 74);
      }
      g.fillStyle = 'rgba(0,0,0,0.30)'; roundRect(g, x - 4, y - 4, 52, 66, 8); g.fill();
      g.fillStyle = lit ? wc : '#22344d'; roundRect(g, x, y, 44, 58, 6); g.fill();
      if (lit) { var core = g.createLinearGradient(x, y, x, y + 58);
        core.addColorStop(0, 'rgba(255,214,120,0.55)'); core.addColorStop(0.5, 'rgba(255,180,60,0.18)'); core.addColorStop(1, 'rgba(255,140,20,0.08)');
        g.fillStyle = core; roundRect(g, x + 3, y + 3, 38, 52, 5); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,0.20)'; g.fillRect(x + 5, y + 5, 8, 48);
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x + 20, y, 4, 58); g.fillRect(x, y + 27, 44, 4);
      if (lit) {
        e.shadowColor = wc; e.shadowBlur = 7; // small crisp bloom only, single fill
        e.fillStyle = wc; roundRect(e, x, y, 44, 58, 6); e.fill();
        e.shadowBlur = 0;
        e.fillStyle = shade(wc, 38); roundRect(e, x + 7, y + 7, 30, 44, 5); e.fill(); // saturated lighter core, never white
        e.fillStyle = 'rgba(0,0,0,0.30)'; e.fillRect(x + 20, y, 4, 58); e.fillRect(x, y + 27, 44, 4);
      }
    }
    e.fillStyle = skin.roof; e.fillRect(0, 0, 256, 14); // glowing roof trim line
    e.fillStyle = 'rgba(255,255,255,0.9)'; e.fillRect(0, 0, 256, 4);
    // baked ambient occlusion at block bottom
    var ao = g.createLinearGradient(0, 196, 0, 256);
    ao.addColorStop(0, 'rgba(0,0,0,0)'); ao.addColorStop(1, 'rgba(0,0,0,0.38)');
    g.fillStyle = ao; g.fillRect(0, 196, 256, 60);
    var tex = new THREE.CanvasTexture(cv), etex = new THREE.CanvasTexture(ev);
    if (THREE.SRGBColorSpace !== undefined) { tex.colorSpace = THREE.SRGBColorSpace; etex.colorSpace = THREE.SRGBColorSpace; }
    tex.anisotropy = 4; etex.anisotropy = 4;
    var out = { map: tex, emissiveMap: etex };
    textureCache[key] = out; return out;
  }
  function roofTexture(skin) {
    var key = 'roof:' + skin.id;
    if (textureCache[key]) return textureCache[key];
    var cv = document.createElement('canvas'); cv.width = cv.height = 128;
    var g = cv.getContext('2d');
    g.fillStyle = skin.roof; g.fillRect(0, 0, 128, 128);
    var streak = g.createLinearGradient(0, 0, 128, 128);
    streak.addColorStop(0, 'rgba(255,255,255,0.85)'); streak.addColorStop(0.32, 'rgba(255,255,255,0.10)');
    streak.addColorStop(0.52, 'rgba(255,255,255,0.65)'); streak.addColorStop(0.72, 'rgba(255,255,255,0.08)');
    streak.addColorStop(1, 'rgba(0,0,0,0.16)');
    g.fillStyle = streak; g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(255,255,255,0.75)'; // hard specular band across the roof
    g.beginPath(); g.moveTo(0, 92); g.lineTo(128, 18); g.lineTo(128, 44); g.lineTo(0, 118); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 7; g.strokeRect(3, 3, 122, 122);
    var tex = new THREE.CanvasTexture(cv);
    if (THREE.SRGBColorSpace !== undefined) tex.colorSpace = THREE.SRGBColorSpace;
    textureCache[key] = tex; return tex;
  }
  function windowGlowIntensity(skin) { return 0.58 + skin.glow * 0.4 + windowDarkness * 1.75; } // ~0.85 day (crisp warm), ~2.2 night
  function refreshWindowGlow() {
    for (var k in sideMatCache) {
      var entry = sideMatCache[k];
      entry.mat.emissiveIntensity = windowGlowIntensity(entry.skin);
    }
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = clamp((n >> 16) + amt, 0, 255), gg = clamp(((n >> 8) & 255) + amt, 0, 255), b = clamp((n & 255) + amt, 0, 255);
    return 'rgb(' + r + ',' + gg + ',' + b + ')';
  }
  var blockGeo = new THREE.BoxGeometry(1, 1, 1);
  // Neon rim as merged thin-box strips (LineBasicMaterial is always 1px and invisible
  // on phones). One merged geometry per block size = 1 draw call, cached by size.
  var edgeGeoCache = {};
  function neonEdgeGeo(w, d) {
    var key = Math.round(w * 20) + 'x' + Math.round(d * 20);
    if (edgeGeoCache[key]) return edgeGeoCache[key];
    var t = 0.09, tx = t / Math.max(w, 0.2), tz = t / Math.max(d, 0.2), ty = t / BLOCK_H;
    var specs = [];
    [0.5, -0.5].forEach(function (zz) { specs.push([1.02, ty, tz, 0, 0.5, zz]); specs.push([1.02, ty, tz, 0, -0.5, zz]); });
    [0.5, -0.5].forEach(function (xx) { specs.push([tx, ty, 1.02, xx, 0.5, 0]); specs.push([tx, ty, 1.02, xx, -0.5, 0]); });
    [0.5, -0.5].forEach(function (xx) { [0.5, -0.5].forEach(function (zz) { specs.push([tx, 1.02, tz, xx, 0, zz]); }); });
    var pos = [], nor = [], idx = [], off = 0, m4 = new THREE.Matrix4();
    specs.forEach(function (sp) {
      var bg = new THREE.BoxGeometry(sp[0], sp[1], sp[2]);
      m4.makeTranslation(sp[3], sp[4], sp[5]); bg.applyMatrix4(m4);
      var pa = bg.attributes.position.array, na = bg.attributes.normal.array, ia = bg.index.array;
      for (var i = 0; i < pa.length; i++) { pos.push(pa[i]); nor.push(na[i]); }
      for (var j = 0; j < ia.length; j++) idx.push(ia[j] + off);
      off += pa.length / 3; bg.dispose();
    });
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setIndex(idx);
    edgeGeoCache[key] = geo; return geo;
  }
  function makeBlock(w, d, colorIdx, opts) {
    opts = opts || {};
    var skin = skinById(save.skin);
    var palette = opts.palette || (typeof levelPalette === 'function' ? levelPalette() : null);
    if (opts.treasure) palette = ['#ffd700'];
    if (opts.glass) palette = ['#bdf3ff'];
    var texs = blockTexture(skin, colorIdx, palette);
    var sideKey = skin.id + ':' + colorIdx + ':' + (palette ? palette.join(',') : '') + ':' + (opts.ghost ? 'ghost' : opts.glass ? 'glass' : 'solid');
    if (!sideMatCache[sideKey]) {
      sideMatCache[sideKey] = { skin: skin, mat: new THREE.MeshStandardMaterial({
        map: texs.map, emissive: 0xffffff, emissiveMap: texs.emissiveMap,
        emissiveIntensity: windowGlowIntensity(skin),
        roughness: opts.glass ? 0.05 : 0.17, metalness: 0.24, envMapIntensity: 1.5,
        transparent: !!(opts.ghost || opts.glass), opacity: opts.ghost ? 0.35 : opts.glass ? 0.72 : 1 }) };
    }
    var side = sideMatCache[sideKey].mat;
    if (!roofMatCache[skin.id]) {
      roofMatCache[skin.id] = new THREE.MeshStandardMaterial({
        map: roofTexture(skin), color: 0xffffff,
        emissive: new THREE.Color(skin.roof), emissiveIntensity: 0.3 + skin.glow * 0.5,
        roughness: 0.07, metalness: 0.45, envMapIntensity: 1.6 });
    }
    var top = roofMatCache[skin.id];
    var mesh = new THREE.Mesh(blockGeo, [side, side, top, top, side, side]);
    mesh.scale.set(w, BLOCK_H, d);
    mesh.castShadow = true; mesh.receiveShadow = true;
    // neon edge glow strips (material cloned per block for age fade)
    var cols = palette || skin.colors;
    var edgeCol = new THREE.Color(cols[colorIdx % cols.length]);
    var hsl = edgeCol.getHSL({});
    if (hsl.s < 0.25) edgeCol.set(0x00c2ff); // white/grey palettes get cyan neon
    else edgeCol.setHSL(hsl.h, Math.max(hsl.s, 0.9), clamp(hsl.l, 0.42, 0.58)); // saturated palette hue, never lerped to white
    var edge = new THREE.Mesh(neonEdgeGeo(w, d), new THREE.MeshBasicMaterial({
      color: edgeCol, transparent: true, opacity: 1, depthWrite: false })); // normal blending: additive turned rims white against sky
    edge.renderOrder = 4;
    mesh.add(edge); mesh.userData.edge = edge;
    return mesh;
  }
  // only top ~15 tower blocks + moving block show edges (perf), older fade out
  function refreshEdges() {
    var n = layers.length;
    for (var i = 0; i < n; i++) {
      var ed = layers[i].mesh.userData.edge; if (!ed) continue;
      var age = n - 1 - i;
      ed.visible = glowEnabled && age < 12;
      if (ed.visible) ed.material.opacity = Math.min(1, (1 - age / 14) * (0.95 + windowDarkness * 0.35));
    }
    if (moving && moving.mesh.userData.edge) {
      moving.mesh.userData.edge.visible = glowEnabled;
      moving.mesh.userData.edge.material.opacity = 1;
    }
    idleBlocks.forEach(function (m) { if (m.userData.edge) m.userData.edge.visible = glowEnabled; });
  }

  /* Magical aura sprites + contact shadow + sparkles (pooled, quality-scaled) */
  function radialTex(inner, outer) {
    var cv = document.createElement('canvas'); cv.width = cv.height = 128;
    var g = cv.getContext('2d');
    var grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, inner); grad.addColorStop(1, outer);
    g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(cv);
  }
  var auraTex = (function () { // ring profile: transparent centre (block stays crisp), warm band around it
    var cv = document.createElement('canvas'); cv.width = cv.height = 128;
    var g = cv.getContext('2d');
    var grad = g.createRadialGradient(64, 64, 8, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,160,30,0)');
    grad.addColorStop(0.42, 'rgba(255,150,25,0.55)');
    grad.addColorStop(0.68, 'rgba(255,120,10,0.28)');
    grad.addColorStop(1, 'rgba(255,110,0,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(cv);
  })();
  function makeAura() {
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: auraTex, color: 0xffffff, transparent: true, opacity: 0.85,
      depthWrite: false, depthTest: false })); // normal blending + no depth test: additive pale gold was invisible vs bright sky and centre was occluded by the block
    sp.renderOrder = 8;
    sp.visible = false; scene.add(sp); return sp;
  }
  var auraMoving = makeAura(), auraTop = makeAura();
  var contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: radialTex('rgba(10,6,20,0.88)', 'rgba(10,6,20,0)'),
      transparent: true, depthWrite: false }));
  contactShadow.rotation.x = -Math.PI / 2; contactShadow.visible = false; contactShadow.renderOrder = 2; scene.add(contactShadow);
  var SPMAX = 60, spPos = new Float32Array(SPMAX * 3);
  for (var spi = 0; spi < SPMAX; spi++) {
    var sa = Math.random() * Math.PI * 2, sr = 2 + Math.random() * 2.4;
    spPos[spi * 3] = Math.cos(sa) * sr; spPos[spi * 3 + 1] = Math.random() * 7 - 2; spPos[spi * 3 + 2] = Math.sin(sa) * sr;
  }
  var spGeo = new THREE.BufferGeometry();
  spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  var sparkles = new THREE.Points(spGeo, new THREE.PointsMaterial({ color: 0xffe9a8, size: 0.21,
    transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
  sparkles.frustumCulled = false; scene.add(sparkles);
  function setGlowQuality() {
    glowEnabled = qualityLevel > 0;
    glowLight.visible = glowEnabled;
    sparkles.visible = glowEnabled;
    if (!glowEnabled) { auraMoving.visible = false; auraTop.visible = false; }
    if (typeof refreshEdges === 'function') refreshEdges();
  }
  function lightingTick(dt) {
    var topY = layers.length * BLOCK_H;
    var pulse = save.settings2.reducedMotion ? 0 : Math.sin(idleT * 2.4) * 0.5 + 0.5;
    glowBurst = Math.max(0, glowBurst - dt * 2.4);
    // dynamic warm light follows tower top, breathes gently, bursts on perfect
    glowLight.position.set(0, topY + 2.2, 0);
    glowLight.intensity = glowEnabled ? (3 + windowDarkness * 26 + pulse * 1.2 + glowBurst * 40) : 0; // low by day: a strong shadowless point light was washing out sun shadows
    // sun + shadow frustum track the tower top so cast shadows never clip as it grows
    var focusY = state === 'menu' ? 3.2 : Math.max(topY - 1.2, 1.2);
    sun.position.set(8, focusY + 14, 6);
    sun.target.position.set(0, focusY - 2.5, 0);
    sun.target.updateMatrixWorld();
    if (sun.intensity < 3.4) sun.intensity = (activeTheme ? activeTheme.sunI : 1.15) * 1.9 + pulse * 0.06; // keep lightning flash (3.6)
    var showAura = glowEnabled && (state === 'playing' || state === 'dropping' || state === 'menu');
    auraTop.visible = showAura && layers.length > 0;
    if (auraTop.visible) {
      var tw = layers[layers.length - 1];
      auraTop.position.set(tw.x, topY + 0.3, tw.z);
      var as = Math.max(tw.w, tw.d) * (3.2 + pulse * 0.35 + glowBurst * 1.8);
      auraTop.scale.set(as, as * 0.72, 1);
      auraTop.material.opacity = Math.min(1, 0.75 + windowDarkness * 0.2 + pulse * 0.1 + glowBurst * 0.4);
    }
    auraMoving.visible = showAura && !!moving && state !== 'menu';
    if (auraMoving.visible) {
      auraMoving.position.copy(moving.mesh.position);
      var ms = Math.max(moving.w, moving.d) * (3.1 + pulse * 0.4);
      auraMoving.scale.set(ms, ms * 0.72, 1);
      auraMoving.material.opacity = 0.9 + windowDarkness * 0.1 + pulse * 0.1;
    }
    contactShadow.visible = !!moving && (state === 'playing' || state === 'dropping') && layers.length > 0;
    if (contactShadow.visible) {
      var topL = layers[layers.length - 1];
      // project onto the tower-top surface, clamped inside it (unclamped blob floated in mid-air past the edge)
      contactShadow.position.set(
        clamp(moving.mesh.position.x, topL.x - topL.w / 2 + 0.3, topL.x + topL.w / 2 - 0.3), topY + 0.03,
        clamp(moving.mesh.position.z, topL.z - topL.d / 2 + 0.3, topL.z + topL.d / 2 - 0.3));
      contactShadow.scale.set(Math.min(moving.w, topL.w) * 1.05, Math.min(moving.d, topL.d) * 1.05, 1);
      contactShadow.material.opacity = state === 'dropping' ? 1 : 0.92;
    }
    sparkles.visible = glowEnabled;
    if (sparkles.visible) {
      sparkles.position.y = topY - 1;
      sparkles.rotation.y += dt * 0.12;
      sparkles.material.opacity = Math.min(1, 0.55 + windowDarkness * 0.4 + pulse * 0.3);
    }
  }

  /* Particles (pooled) */
  var PMAX = 420, pPos = new Float32Array(PMAX * 3), pVel = new Float32Array(PMAX * 3), pLife = new Float32Array(PMAX), pHead = 0;
  var pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  var particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xffd166, size: 0.17, transparent: true, opacity: 0.95, depthWrite: false }));
  particles.frustumCulled = false; scene.add(particles);
  for (var pi = 0; pi < PMAX; pi++) pPos[pi * 3 + 1] = -999;
  function burst(x, y, z, n, color, spread) {
    if (qualityLevel === 0) n = Math.ceil(n / 2);
    particles.material.color.setHex(color);
    for (var i = 0; i < n; i++) {
      var j = pHead; pHead = (pHead + 1) % PMAX;
      pPos[j * 3] = x; pPos[j * 3 + 1] = y; pPos[j * 3 + 2] = z;
      var a = Math.random() * Math.PI * 2, sp = (0.8 + Math.random() * 1.8) * (spread || 1);
      pVel[j * 3] = Math.cos(a) * sp; pVel[j * 3 + 1] = 1.6 + Math.random() * 2.4; pVel[j * 3 + 2] = Math.sin(a) * sp;
      pLife[j] = 0.7 + Math.random() * 0.5;
    }
  }
  var rings = [];
  function glowRing(x, y, z, size) {
    var ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40),
      new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, y + 0.04, z);
    ring.userData = { t: 0, size: size };
    scene.add(ring); rings.push(ring);
  }

  /* ---------- Game state ---------- */
  var state = 'loading'; // menu | playing | dropping | paused | over | complete | ad
  var mode = 'level', currentLevel = 1;
  var layers = [], moving = null, falling = [], camY = 2, camTargetY = 2;
  var score = 0, combo = 0, perfects = 0, runCoins = 0, height = 0, revived = false, hintShown = true;
  var moveDir = 1, moveAxis = 'x', dropAnim = null, idleT = 0, movingTreasure = false;
  var qualityLevel = 1; // 0 low 1 auto-ok 2 high

  function clearTower() {
    layers.forEach(function (l) { scene.remove(l.mesh); });
    falling.forEach(function (f) { scene.remove(f.mesh); });
    if (moving) scene.remove(moving.mesh);
    layers = []; falling = []; moving = null; dropAnim = null;
    if (typeof decorPool !== 'undefined') { decorPool.forEach(function (g) { scene.remove(g); }); decorPool = []; }
  }
  function addBase() {
    var bs = (typeof baseSizeForRun === 'function') ? baseSizeForRun() : BASE_SIZE;
    var mesh = makeBlock(bs, bs, 0);
    mesh.position.set(0, BLOCK_H / 2, 0); scene.add(mesh);
    layers.push({ mesh: mesh, w: bs, d: bs, x: 0, z: 0 });
  }
  function spawnMoving() {
    var top = layers[layers.length - 1];
    moveAxis = (layers.length % 2 === 1) ? 'x' : 'z';
    var spawnOpts = (typeof spawnOptions === 'function') ? spawnOptions() : {};
    var mesh = makeBlock(top.w, top.d, layers.length, spawnOpts);
    movingTreasure = !!spawnOpts.treasure;
    var y = layers.length * BLOCK_H + BLOCK_H / 2 + 0.55;
    mesh.position.set(moveAxis === 'x' ? -RANGE : top.x, y, moveAxis === 'z' ? -RANGE : top.z);
    scene.add(mesh);
    moving = { mesh: mesh, w: top.w, d: top.d };
    moveDir = 1;
    refreshEdges();
  }
  function currentSpeed() {
    var base = (mode === 'level' || mode === 'hard' || mode === 'perfect' || mode === 'time') ? levelSpeed(currentLevel) : 2.4;
    if (mode === 'hard') base *= 1.45;
    if (mode === 'practice') base *= 0.55;
    var sp = Math.min(base + height * 0.045, 7.2);
    sp *= (save.settings2 ? save.settings2.sensitivity : 1);
    if (typeof powerState !== 'undefined' && powerState.slowUntil > performance.now()) sp *= 0.45;
    return sp;
  }
  function startRun(level, endless) {
    clearTower();
    mode = (typeof endless === 'string') ? endless : (endless ? 'endless' : 'level');
    currentLevel = level || 1;
    if (typeof onRunStart === 'function') onRunStart();
    addBase();
    score = 0; combo = 0; perfects = 0; runCoins = 0; height = 0; revived = false;
    camY = camTargetY = 1.6;
    spawnMoving();
    state = 'playing';
    showScreen(null); $('hud').classList.remove('hidden');
    if (typeof afterRunStart === 'function') afterRunStart();
    $('hud-hint').classList.toggle('hidden', !hintShown);
    updateHUD();
    poki('gameplayStart');
  }
  function drop() {
    if (state !== 'playing' || !moving) return;
    if (typeof beforeDrop === 'function') beforeDrop();
    state = 'dropping';
    $('hud-hint').classList.add('hidden'); hintShown = false;
    dropAnim = { t: 0, fromY: moving.mesh.position.y, toY: layers.length * BLOCK_H + BLOCK_H / 2 };
    sfx.cut();
  }
  function resolveDrop() {
    var top = layers[layers.length - 1];
    var axis = moveAxis;
    var pos = moving.mesh.position[axis], prev = top[axis];
    var size = axis === 'x' ? moving.w : moving.d;
    var delta = pos - prev, overlap = size - Math.abs(delta);
    var y = layers.length * BLOCK_H + BLOCK_H / 2;

    if (overlap <= 0.02) { // complete miss
      if (typeof onMiss === 'function' && onMiss()) return;
      falling.push({ mesh: moving.mesh, vx: axis === 'x' ? moveDir * 1.2 : 0, vz: axis === 'z' ? moveDir * 1.2 : 0, vy: 0, rx: 2.4, rz: 1.8, life: 2.2 });
      moving = null; combo = 0;
      vibrate(200); sfx.over();
      setTimeout(gameOver, 850);
      state = 'falling';
      return;
    }
    var perfectWindow = (typeof perfectWindowFor === 'function') ? perfectWindowFor() : 0.2;
    var perfect = Math.abs(delta) <= perfectWindow;
    var newW = moving.w, newD = moving.d, nx = top.x, nz = top.z;
    if (perfect) {
      combo++; perfects++; save.stats.perfects++;
      save.stats.bestCombo = Math.max(save.stats.bestCombo, combo);
      // regrow slightly on perfect streak
      var grow = Math.min(0.14, BASE_SIZE - size);
      if (grow > 0) { if (axis === 'x') newW += grow; else newD += grow; }
      moving.mesh.position[axis] = prev;
      glowRing(nx, y + BLOCK_H / 2, nz, Math.max(newW, newD) * 0.85);
      glowBurst = 1; // perfect-placement light burst (decays in lightingTick)
      burst(nx, y + BLOCK_H / 2, nz, 26 + combo * 4, 0xffd166, 1.1);
      sfx.perfect(combo); vibrate(35);
      showCombo();
      if (typeof onPerfect === 'function') onPerfect();
    } else {
      combo = 0; hideCombo();
      if (typeof onImperfect === 'function' && onImperfect()) { /* strikes handled */ }
      var cutSize = Math.abs(delta), sign = delta > 0 ? 1 : -1;
      var keptCenter = prev + delta / 2;
      if (axis === 'x') { newW = overlap; nx = keptCenter; } else { newD = overlap; nz = keptCenter; }
      // falling cut piece
      var cutMesh = makeBlock(axis === 'x' ? cutSize : moving.w, axis === 'z' ? cutSize : moving.d, layers.length);
      cutMesh.position.set(
        axis === 'x' ? keptCenter + sign * (overlap / 2 + cutSize / 2) : top.x,
        y, axis === 'z' ? keptCenter + sign * (overlap / 2 + cutSize / 2) : top.z);
      scene.add(cutMesh);
      falling.push({ mesh: cutMesh, vx: axis === 'x' ? sign * 1.5 : 0, vz: axis === 'z' ? sign * 1.5 : 0, vy: 0.4, rx: sign * 2.6, rz: sign * 1.6, life: 2.0 });
      burst(nx, y + BLOCK_H / 2, nz, 10, 0xffffff, 0.7);
      if (cutSize > 0.75) { // damage flash / crack effect
        burst(nx, y, nz, 18, 0x8a6a52, 0.9); // damage debris (materials are shared, no emissive mutation)
      }
      sfx.thud(); vibrate(18);
    }
    moving.mesh.scale.set(newW, BLOCK_H, newD);
    moving.mesh.position.set(nx, y, nz);
    layers.push({ mesh: moving.mesh, w: newW, d: newD, x: nx, z: nz });
    moving = null;
    height++; save.stats.placed++;
    var gained = 10 + (perfect ? 10 + combo * 5 : 0);
    score += gained; save.stats.totalScore += gained;
    var coins = 1 + (perfect ? 2 + Math.min(combo, 8) : 0);
    if (movingTreasure) { coins += 25; toast('💎 Treasure block! +25 coins'); movingTreasure = false; }
    if (typeof powerState !== 'undefined' && powerState.doubleUntil > performance.now()) coins *= 2;
    earnCoins(coins, true);
    save.stats.bestHeight = Math.max(save.stats.bestHeight, height);
    camTargetY = layers.length * BLOCK_H;
    updateHUD(); persist();
    if (typeof recordPlacement === 'function') recordPlacement(nx, nz, newW, newD, perfect);
    if (typeof checkRunEnd === 'function' && checkRunEnd()) return;
    if ((mode === 'level' || mode === 'hard') && height >= levelTarget(currentLevel)) { levelComplete(); return; }
    spawnMoving();
    refreshEdges();
    state = 'playing';
  }
  function earnCoins(n, fly) {
    save.coins += n; runCoins += n; save.stats.coinsEarned += n;
    if (fly) coinFly();
    $('hud-coins').textContent = save.coins;
    $('menu-coins').textContent = save.coins;
  }
  function coinFly() {
    var layer = $('coin-fly-layer');
    for (var i = 0; i < 3; i++) {
      var c = document.createElement('div');
      c.className = 'coin-fly'; c.textContent = '🪙';
      c.style.left = (44 + Math.random() * 12) + '%'; c.style.top = '46%';
      layer.appendChild(c);
      (function (el, delay) {
        setTimeout(function () {
          el.style.left = '58%'; el.style.top = '12px'; el.style.opacity = '0'; el.style.transform = 'scale(.6)';
          setTimeout(function () { el.remove(); }, 750);
        }, delay);
      })(c, i * 90);
    }
    sfx.coin();
  }
  function finishRunStats() {
    save.best = Math.max(save.best, score);
    save.highest = Math.max(save.highest, height);
    save.leaderboard.push({ name: save.profile, score: score, height: height, mode: mode === 'level' ? 'Level ' + currentLevel : mode, date: new Date().toISOString().slice(0, 10) });
    save.leaderboard.sort(function (a, b) { return b.score - a.score; });
    save.leaderboard = save.leaderboard.slice(0, 10);
    if (typeof onFinishStats === 'function') onFinishStats();
    persist();
  }
  function gameOver() {
    state = 'over'; poki('gameplayStop');
    finishRunStats();
    $('over-score').textContent = score;
    $('over-best').textContent = save.best;
    $('over-height').textContent = height;
    $('over-coins').textContent = runCoins;
    $('btn-revive').classList.toggle('hidden', revived);
    $('hud').classList.add('hidden');
    showScreen('screen-gameover');
  }
  function levelComplete() {
    state = 'complete'; poki('gameplayStop');
    var target = levelTarget(currentLevel);
    var stars = perfects >= target * 0.35 ? 3 : perfects >= target * 0.15 ? 2 : 1;
    save.stars[currentLevel] = Math.max(save.stars[currentLevel] || 0, stars);
    if (currentLevel >= save.level && currentLevel < 50) save.level = currentLevel + 1;
    save.stats.levelsDone++;
    var bonus = 40 + currentLevel * 4 + (currentLevel % 10 === 0 ? 150 : 0);
    if (typeof onLevelComplete === 'function') onLevelComplete();
    earnCoins(bonus, false);
    finishRunStats();
    // world unlock toast
    WORLDS.forEach(function (w) {
      if (w.unlockLevel === currentLevel + 1) toast('🌍 New world unlocked: ' + w.name + '!');
    });
    burst(0, camTargetY + 1, 0, 90, 0xffd166, 1.8);
    burst(0, camTargetY + 2, 0, 60, 0x37c978, 1.5);
    sfx.win(); vibrate([60, 60, 120]);
    $('complete-stars').textContent = '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars);
    $('complete-score').textContent = score;
    $('complete-height').textContent = height;
    $('complete-perfects').textContent = perfects;
    $('complete-coins').textContent = runCoins;
    $('btn-next-level').textContent = currentLevel >= 50 ? '♾️ Endless Mode' : 'Next Level ▶';
    $('hud').classList.add('hidden');
    setTimeout(function () { if (state === 'complete') showScreen('screen-complete'); }, 650);
  }
  function revive() {
    revived = true;
    var top = layers[layers.length - 1];
    // restore a healthy block size
    top.w = Math.max(top.w, 1.9); top.d = Math.max(top.d, 1.9);
    top.mesh.scale.set(top.w, BLOCK_H, top.d);
    spawnMoving();
    state = 'playing';
    showScreen(null); $('hud').classList.remove('hidden');
    toast('💪 Tower saved! Keep building!');
    poki('gameplayStart');
  }

  /* ---------- HUD / screens ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $('toast'); t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.add('hidden'); }, 2600);
  }
  function showCombo() {
    if (combo < 2) { hideCombo(); return; }
    $('hud-combo').innerHTML = '🔥 COMBO ×' + combo;
    var el = $('hud-combo'); el.classList.remove('hidden');
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  }
  function hideCombo() { $('hud-combo').classList.add('hidden'); }
  function updateHUD() {
    $('hud-score').textContent = score;
    $('hud-height').textContent = height;
    $('hud-coins').textContent = save.coins;
    if (mode === 'level') {
      var target = levelTarget(currentLevel);
      $('hud-level-label').textContent = 'Level ' + currentLevel + ' · ' + bandOf(currentLevel);
      $('hud-target-label').textContent = height + ' / ' + target;
      $('hud-progress-fill').style.width = clamp(height / target * 100, 0, 100) + '%';
    } else if (mode !== 'endless') {
      var modeNames = { time:'⏱️ Time Challenge', perfect:'✨ Perfect Stack', hard:'🔥 Hard', practice:'🏋️ Practice' };
      $('hud-level-label').textContent = (modeNames[mode] || mode) + ' · L' + currentLevel;
      $('hud-target-label').textContent = mode === 'time' ? height + ' / ' + levelTarget(currentLevel) : 'Height ' + height;
      $('hud-progress-fill').style.width = clamp(height / levelTarget(currentLevel) * 100, 0, 100) + '%';
    } else {
      $('hud-level-label').textContent = '♾️ Endless';
      $('hud-target-label').textContent = 'Best ' + save.highest;
      $('hud-progress-fill').style.width = clamp(height / Math.max(save.highest, 20) * 100, 0, 100) + '%';
    }
  }
  var SCREENS = ['screen-loading','screen-menu','screen-levels','screen-skins','screen-worlds','screen-daily','screen-missions','screen-leaderboard','screen-settings','screen-help','screen-pause','screen-complete','screen-gameover','screen-ad','screen-modes','screen-powerups','screen-stats','screen-achievements','screen-profile','screen-preview'];
  function showScreen(id) {
    SCREENS.forEach(function (s) { $(s).classList.toggle('hidden', s !== id); });
    if (id === 'screen-menu') refreshMenu();
  }
  function refreshMenu() {
    $('menu-coins').textContent = save.coins;
    $('menu-best').textContent = save.best;
    $('profile-name').value = save.profile;
    $('profile-level').textContent = 'Level ' + save.level;
    $('daily-dot').classList.toggle('hidden', !canClaimDaily());
    $('mission-dot').classList.toggle('hidden', !MISSIONS.some(missionClaimable));
  }

  /* ---------- Daily / missions ---------- */
  function todayStr(offset) {
    var d = new Date(); d.setDate(d.getDate() + (offset || 0));
    return d.toISOString().slice(0, 10);
  }
  function canClaimDaily() { return save.dailyLast !== todayStr(); }
  function renderDaily() {
    var grid = $('daily-grid'); grid.innerHTML = '';
    var claimable = canClaimDaily();
    var nextIdx = claimable ? (save.dailyLast === todayStr(-1) ? save.dailyIndex % 7 : 0) : (save.dailyIndex + 6) % 7;
    for (var i = 0; i < 7; i++) {
      var card = document.createElement('div');
      card.className = 'daily-card' + (i === nextIdx && claimable ? ' today' : '') + (!claimable && i === nextIdx ? ' claimed' : '');
      card.innerHTML = '<small>Day ' + (i + 1) + '</small><span class="d-icon">' + (i === 6 ? '🎨' : '🪙') + '</span>' +
        (i === 6 ? 'Golden Skin' : DAILY[i] + ' coins');
      grid.appendChild(card);
    }
    var btn = $('btn-claim-daily');
    btn.disabled = !claimable;
    btn.textContent = claimable ? 'Claim Day ' + (nextIdx + 1) + ' Reward' : 'Come back tomorrow!';
    btn.style.opacity = claimable ? '1' : '0.6';
  }
  function claimDaily() {
    if (!canClaimDaily()) return;
    var idx = save.dailyLast === todayStr(-1) ? save.dailyIndex % 7 : 0;
    save.dailyLast = todayStr();
    save.dailyIndex = idx + 1;
    save.stats.dailyClaims++;
    if (idx === 6) {
      if (save.skinsOwned.indexOf('golden') < 0) { save.skinsOwned.push('golden'); toast('🎨 Golden Tower skin unlocked!'); }
      else { earnCoins(1000, false); toast('🪙 +1000 coins!'); }
    } else {
      earnCoins(DAILY[idx], false);
      toast('🎁 +' + DAILY[idx] + ' coins!');
    }
    var puIds = ['slow','perfect','life','double','saver']; var pu = puIds[idx % puIds.length];
    save.powerups[pu] = (save.powerups[pu] || 0) + 1;
    setTimeout(function () { toast('⚡ Bonus power-up earned!'); }, 900);
    sfx.unlock(); persist(); renderDaily(); refreshMenu();
  }
  function missionGoal(m) { var tier = save.missionTier[m.id] || 0; return Math.round(m.goal * Math.pow(2, tier)); }
  function missionReward(m) { var tier = save.missionTier[m.id] || 0; return Math.round(m.reward * Math.pow(1.6, tier)); }
  function missionClaimable(m) { return (save.stats[m.stat] || 0) >= missionGoal(m); }
  function renderMissions() {
    var list = $('mission-list'); list.innerHTML = '';
    MISSIONS.forEach(function (m) {
      var goal = missionGoal(m), val = Math.min(save.stats[m.stat] || 0, goal);
      var row = document.createElement('div'); row.className = 'mission-row';
      row.innerHTML = '<div style="font-size:1.7rem">' + m.icon + '</div><div class="m-main"><b>' + m.name + ' — ' + goal + '</b>' +
        '<small>' + val + ' / ' + goal + ' · Reward 🪙 ' + missionReward(m) + '</small>' +
        '<div class="m-bar"><i style="width:' + (val / goal * 100) + '%"></i></div></div>';
      var btn = document.createElement('button');
      btn.className = 'claim-btn'; btn.textContent = 'Claim';
      btn.disabled = !missionClaimable(m);
      btn.addEventListener('click', function () {
        if (!missionClaimable(m)) return;
        var reward = missionReward(m);
        earnCoins(reward, false);
        var puIds2 = ['slow','perfect','double','saver','life']; var pu2 = puIds2[(save.missionTier[m.id] || 0) % puIds2.length];
        save.powerups[pu2] = (save.powerups[pu2] || 0) + 1;
        if ((save.missionTier[m.id] || 0) % 3 === 2) save.tickets = (save.tickets || 0) + 1;
        save.missionTier[m.id] = (save.missionTier[m.id] || 0) + 1;
        sfx.unlock(); toast('🎯 Mission complete! +' + reward + ' coins');
        persist(); renderMissions(); refreshMenu();
      });
      row.appendChild(btn); list.appendChild(row);
    });
  }

  /* ---------- Panels render ---------- */
  function renderLevels() {
    var grid = $('level-grid'); grid.innerHTML = '';
    var totalStars = 0; for (var k in save.stars) totalStars += save.stars[k];
    $('levels-summary').textContent = '⭐ ' + totalStars + ' / 150 stars · Unlocked up to Level ' + save.level;
    for (var n = 1; n <= 50; n++) {
      (function (n) {
        var locked = n > save.level;
        var btn = document.createElement('button');
        btn.className = 'level-btn' + (locked ? ' locked' : '') + (n > 40 ? ' band-extreme' : n > 30 ? ' band-hard' : '');
        var st = save.stars[n] || 0;
        btn.innerHTML = (locked ? '🔒' : n) + '<small>' + (locked ? bandOf(n) : '★★★'.slice(0, st) + '☆☆☆'.slice(0, 3 - st)) + '</small>';
        btn.title = 'Level ' + n + ' · ' + bandOf(n) + ' · Target ' + levelTarget(n);
        if (!locked) btn.addEventListener('click', function () { sfx.click(); showPreview(n, 'level'); });
        grid.appendChild(btn);
      })(n);
    }
  }
  function renderSkins() {
    $('skins-coins').textContent = save.coins;
    var grid = $('skin-grid'); grid.innerHTML = '';
    SKINS.forEach(function (skin) {
      var owned = save.skinsOwned.indexOf(skin.id) >= 0;
      var card = document.createElement('button');
      card.className = 'skin-card' + (save.skin === skin.id ? ' selected' : '');
      var bars = '';
      for (var i = 2; i >= 0; i--) bars += '<i style="background:' + skin.colors[i % skin.colors.length] + '"></i>';
      card.innerHTML = '<div class="skin-preview" style="background:linear-gradient(180deg,#57c6ff,#bdefff)">' + bars + '</div>' +
        '<b>' + skin.name + '</b><small>' + (save.skin === skin.id ? '✅ Equipped' : owned ? 'Tap to equip' : '🪙 ' + skin.cost) + '</small>';
      card.addEventListener('click', function () {
        if (owned) {
          save.skin = skin.id; sfx.click(); toast('🎨 ' + skin.name + ' equipped!');
          rebuildTowerSkin();
        } else if (save.coins >= skin.cost) {
          save.coins -= skin.cost; save.skinsOwned.push(skin.id); save.skin = skin.id;
          sfx.unlock(); toast('🎉 ' + skin.name + ' unlocked!');
          rebuildTowerSkin();
        } else {
          toast('🪙 Need ' + (skin.cost - save.coins) + ' more coins!');
          sfx.cut(); return;
        }
        persist(); renderSkins(); refreshMenu();
      });
      grid.appendChild(card);
    });
  }
  function rebuildTowerSkin() {
    layers.forEach(function (l, i) {
      var fresh = makeBlock(l.w, l.d, i);
      fresh.position.copy(l.mesh.position);
      scene.remove(l.mesh); scene.add(fresh); l.mesh = fresh;
    });
    if (moving) {
      var fm = makeBlock(moving.w, moving.d, layers.length);
      fm.position.copy(moving.mesh.position);
      scene.remove(moving.mesh); scene.add(fm); moving.mesh = fm;
    }
  }
  function renderWorlds() {
    var grid = $('world-grid'); grid.innerHTML = '';
    WORLDS.forEach(function (w) {
      var unlocked = save.level >= w.unlockLevel;
      var card = document.createElement('button');
      card.className = 'world-card world-' + w.id + '-card' + (save.world === w.id ? ' selected' : '') + (unlocked ? '' : ' locked');
      card.innerHTML = '<span style="font-size:1.8rem">' + w.icon + '</span><span>' + w.name +
        '<small>' + (save.world === w.id ? '✅ Current world' : unlocked ? 'Tap to travel' : '🔒 Reach Level ' + w.unlockLevel) + '</small></span>';
      card.addEventListener('click', function () {
        if (!unlocked) { toast('🔒 Reach Level ' + w.unlockLevel + ' to unlock ' + w.name); return; }
        applyWorld(w.id); sfx.click(); persist(); renderWorlds();
        toast(w.icon + ' Welcome to ' + w.name + '!');
      });
      grid.appendChild(card);
    });
  }
  function renderLeaderboard() {
    var list = $('leaderboard-list'); list.innerHTML = '';
    if (!save.leaderboard.length) {
      list.innerHTML = '<p class="muted">No scores yet — play your first game!</p>'; return;
    }
    var medals = ['🥇','🥈','🥉'];
    save.leaderboard.forEach(function (e, i) {
      var row = document.createElement('div'); row.className = 'lb-row';
      row.innerHTML = '<span class="rank">' + (medals[i] || (i + 1) + '.') + '</span><span>' + escapeHtml(e.name) +
        '<br><small class="muted">🏢 ' + e.height + ' · ' + e.mode + ' · ' + e.date + '</small></span>' +
        '<span class="lb-score">⭐ ' + e.score + '</span>';
      list.appendChild(row);
    });
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]; }); }

  /* ---------- Settings ---------- */
  function refreshSettings() {
    [['set-music', save.settings.music], ['pause-music', save.settings.music],
     ['set-sfx', save.settings.sfx], ['pause-sfx', save.settings.sfx],
     ['set-vibration', save.settings.vibration]].forEach(function (pair) {
      var el = $(pair[0]); el.textContent = pair[1] ? 'ON' : 'OFF';
      el.classList.toggle('off', !pair[1]);
    });
    document.querySelectorAll('.quality-btn').forEach(function (b) {
      b.classList.toggle('active', b.dataset.quality === save.settings.quality);
    });
  }
  function applyQuality() {
    var q = save.settings.quality;
    qualityLevel = q === 'low' ? 0 : q === 'high' ? 2 : 1;
    var dpr = window.devicePixelRatio || 1;
    renderer.setPixelRatio(q === 'low' ? 1 : q === 'high' ? Math.min(dpr, 2) : Math.min(dpr, 1.75));
    renderer.shadowMap.enabled = q !== 'low';
    sun.castShadow = q !== 'low';
    var sm = q === 'high' ? 2048 : 1024;
    if (sun.shadow.mapSize.x !== sm) { sun.shadow.mapSize.set(sm, sm);
      if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    setGlowQuality();
    scene.traverse(function (o) { if (o.material) o.material.needsUpdate = true; });
    resize();
  }

  /* ---------- Poki hooks (guarded) ---------- */
  function poki(event) {
    try { if (window.PokiSDK && window.PokiSDK[event]) window.PokiSDK[event](); } catch (e) {}
  }
  function rewardedRevive() {
    if (window.PokiSDK && window.PokiSDK.rewardedBreak) {
      window.PokiSDK.rewardedBreak().then(function (ok) { if (ok) revive(); }).catch(function () {});
      return;
    }
    // simulated ad countdown
    state = 'ad'; showScreen('screen-ad');
    var n = 3; $('ad-countdown').textContent = n;
    var iv = setInterval(function () {
      n--;
      if (n <= 0) { clearInterval(iv); revive(); }
      else $('ad-countdown').textContent = n;
    }, 1000);
  }

  /* ---------- Input ---------- */
  function onTap(e) {
    audio(); startMusic();
    if (state === 'playing') { e.preventDefault(); drop(); }
  }
  canvas.addEventListener('pointerdown', onTap);
  document.addEventListener('keydown', function (e) {
    if (e.code === 'Space' || e.code === 'ArrowDown') {
      if (state === 'playing') { e.preventDefault(); audio(); startMusic(); drop(); }
    } else if (e.code === 'KeyR' && (state === 'over' || state === 'complete' || state === 'playing')) { clearIdle(); startRun(currentLevel, mode); }
    else if (e.code === 'Escape' || e.code === 'KeyP') {
      if (state === 'playing' || state === 'dropping') pauseGame();
      else if (state === 'paused') resumeGame();
    }
  });
  document.addEventListener('touchmove', function (e) {
    if (state === 'playing' || state === 'dropping') e.preventDefault();
  }, { passive: false });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && (state === 'playing' || state === 'dropping')) pauseGame();
  });
  function pauseGame() {
    if (state !== 'playing' && state !== 'dropping') return;
    state = 'paused'; refreshSettings(); showScreen('screen-pause'); poki('gameplayStop');
  }
  function resumeGame() {
    state = dropAnim ? 'dropping' : 'playing';
    showScreen(null); poki('gameplayStart');
  }
  function toMenu() {
    state = 'menu'; poki('gameplayStop');
    if (typeof obstacle !== 'undefined' && obstacle) obstacle.visible = false;
    if (typeof ghostMarker !== 'undefined' && ghostMarker) ghostMarker.visible = false;
    if (typeof topper !== 'undefined' && topper) topper.visible = false;
    if (typeof applyLevelTheme === 'function') applyLevelTheme(save.level, false);
    $('hud').classList.add('hidden'); hideCombo();
    clearTower(); addBase(); spawnIdleTower(); refreshEdges();
    camTargetY = 3.2;
    showScreen('screen-menu');
  }
  var idleBlocks = [];
  function spawnIdleTower() {
    // decorative stacked tower behind menu
    idleBlocks.forEach(function (m) { scene.remove(m); }); idleBlocks = [];
    var w = BASE_SIZE, d = BASE_SIZE, x = 0, z = 0;
    for (var i = 1; i <= 7; i++) {
      var mesh = makeBlock(w, d, i);
      x += (i % 2 ? 0.14 : -0.1); z += (i % 2 ? -0.08 : 0.12);
      mesh.position.set(x, i * BLOCK_H + BLOCK_H / 2, z);
      scene.add(mesh); idleBlocks.push(mesh);
      w *= 0.94; d *= 0.94;
    }
  }
  function clearIdle() { idleBlocks.forEach(function (m) { scene.remove(m); }); idleBlocks = []; }

  /* ---------- Buttons ---------- */
  function wire(id, fn) { $(id).addEventListener('click', function () { audio(); startMusic(); fn(); }); }
  wire('btn-play', function () { sfx.click(); showPreview(save.level, 'level'); });
  wire('btn-endless', function () { sfx.click(); clearIdle(); startRun(1, true); });
  wire('btn-levels', function () { sfx.click(); renderLevels(); showScreen('screen-levels'); });
  wire('btn-levels-endless', function () { sfx.click(); clearIdle(); startRun(1, true); });
  wire('btn-skins', function () { sfx.click(); renderSkins(); showScreen('screen-skins'); });
  wire('btn-worlds', function () { sfx.click(); renderWorlds(); showScreen('screen-worlds'); });
  wire('btn-daily', function () { sfx.click(); renderDaily(); showScreen('screen-daily'); });
  wire('btn-claim-daily', function () { claimDaily(); });
  wire('btn-missions', function () { sfx.click(); renderMissions(); showScreen('screen-missions'); });
  wire('btn-leaderboard', function () { sfx.click(); renderLeaderboard(); showScreen('screen-leaderboard'); });
  wire('btn-settings', function () { sfx.click(); refreshSettings(); showScreen('screen-settings'); });
  wire('btn-help', function () { sfx.click(); showScreen('screen-help'); });
  wire('btn-coin-plus', function () { sfx.click(); renderDaily(); showScreen('screen-daily'); toast('🎁 Earn coins from daily rewards & missions!'); });
  wire('btn-pause', function () { sfx.click(); pauseGame(); });
  wire('btn-resume', function () { sfx.click(); resumeGame(); });
  wire('btn-restart', function () { sfx.click(); clearIdle(); startRun(currentLevel, mode === 'endless'); });
  wire('btn-pause-menu', function () { sfx.click(); toMenu(); });
  wire('btn-retry', function () { sfx.click(); clearIdle(); startRun(currentLevel, mode === 'endless'); });
  wire('btn-over-menu', function () { sfx.click(); toMenu(); });
  wire('btn-revive', function () { sfx.click(); rewardedRevive(); });
  wire('btn-next-level', function () {
    sfx.click(); clearIdle();
    if (currentLevel >= 50) startRun(1, true); else showPreview(currentLevel + 1, 'level');
  });
  wire('btn-complete-replay', function () { sfx.click(); clearIdle(); startRun(currentLevel, false); });
  wire('btn-complete-menu', function () { sfx.click(); toMenu(); });
  document.querySelectorAll('[data-back]').forEach(function (b) {
    b.addEventListener('click', function () { audio(); sfx.click(); showScreen('screen-menu'); });
  });
  function toggleSetting(key) {
    save.settings[key] = !save.settings[key];
    persist(); refreshSettings(); sfx.click();
    if (key === 'music' && save.settings.music) startMusic();
  }
  wire('set-music', function () { toggleSetting('music'); });
  wire('pause-music', function () { toggleSetting('music'); });
  wire('set-sfx', function () { toggleSetting('sfx'); });
  wire('pause-sfx', function () { toggleSetting('sfx'); });
  wire('set-vibration', function () { toggleSetting('vibration'); vibrate(60); });
  document.querySelectorAll('.quality-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      save.settings.quality = b.dataset.quality;
      persist(); refreshSettings(); applyQuality(); sfx.click();
    });
  });
  var resetArmed = false;
  wire('btn-reset', function () {
    if (!resetArmed) { resetArmed = true; $('btn-reset').textContent = 'Tap again to confirm reset!'; return; }
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    location.reload();
  });
  $('profile-name').addEventListener('change', function () {
    save.profile = this.value.trim() || 'Player'; this.value = save.profile; persist();
    toast('👤 Name saved: ' + save.profile);
  });

  /* ---------- Resize / loop ---------- */
  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', function () { setTimeout(resize, 120); });

  var lastT = performance.now(), fpsAcc = 0, fpsN = 0, fpsTimer = 0;
  function animate(now) {
    requestAnimationFrame(animate);
    var dt = Math.min((now - lastT) / 1000, 0.05); lastT = now;
    // Auto quality FPS scaler
    if (save.settings.quality === 'auto') {
      fpsAcc += dt; fpsN++; fpsTimer += dt;
      if (fpsTimer > 2.5) {
        var fps = fpsN / fpsAcc;
        if (fps < 34 && qualityLevel > 0) {
          qualityLevel = 0;
          renderer.setPixelRatio(1); sun.castShadow = false; setGlowQuality();
        } else if (fps > 55 && qualityLevel === 0) {
          qualityLevel = 1;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); sun.castShadow = true; setGlowQuality();
        }
        fpsAcc = 0; fpsN = 0; fpsTimer = 0;
      }
    }
    idleT += dt;
    if (typeof upgradeTick === 'function') upgradeTick(dt);
    // clouds drift + islands bob
    clouds.forEach(function (c) {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 42) c.position.x = -42;
    });
    planets.forEach(function (p) {
      if (p.userData.bobPhase !== undefined) p.position.y = p.userData.baseY + Math.sin(idleT * 0.6 + p.userData.bobPhase) * 0.35;
    });
    // moving block
    if (state === 'playing' && moving) {
      var p = moving.mesh.position[moveAxis] + moveDir * currentSpeed() * dt;
      if (p > RANGE) { p = RANGE; moveDir = -1; }
      if (p < -RANGE) { p = -RANGE; moveDir = 1; }
      if (typeof windDrift === 'function') p += windDrift(dt);
      moving.mesh.position[moveAxis] = clamp(p, -RANGE - 0.6, RANGE + 0.6);
      moving.mesh.position.y = layers.length * BLOCK_H + BLOCK_H / 2 + 0.55 + Math.sin(idleT * 3) * 0.05;
    }
    // drop animation
    if (state === 'dropping' && dropAnim && moving) {
      dropAnim.t += dt / 0.16;
      var k = Math.min(dropAnim.t, 1);
      moving.mesh.position.y = dropAnim.fromY + (dropAnim.toY - dropAnim.fromY) * k * k;
      if (k >= 1) { dropAnim = null; resolveDrop(); }
    }
    // falling pieces
    for (var i = falling.length - 1; i >= 0; i--) {
      var f = falling[i];
      f.vy -= 16 * dt;
      f.mesh.position.x += f.vx * dt; f.mesh.position.z += f.vz * dt; f.mesh.position.y += f.vy * dt;
      f.mesh.rotation.x += f.rx * dt; f.mesh.rotation.z += f.rz * dt;
      f.life -= dt;
      if (f.life <= 0 || f.mesh.position.y < camY - 26) { scene.remove(f.mesh); falling.splice(i, 1); }
    }
    // particles
    var anyP = false;
    for (var j = 0; j < PMAX; j++) {
      if (pLife[j] <= 0) continue;
      anyP = true; pLife[j] -= dt;
      pVel[j * 3 + 1] -= 5.5 * dt;
      pPos[j * 3] += pVel[j * 3] * dt; pPos[j * 3 + 1] += pVel[j * 3 + 1] * dt; pPos[j * 3 + 2] += pVel[j * 3 + 2] * dt;
      if (pLife[j] <= 0) pPos[j * 3 + 1] = -999;
    }
    if (anyP) pGeo.attributes.position.needsUpdate = true;
    // rings
    for (var r = rings.length - 1; r >= 0; r--) {
      var ring = rings[r]; ring.userData.t += dt * 2.2;
      var s = ring.userData.size * (0.7 + ring.userData.t * 0.9);
      ring.scale.set(s, s, 1);
      ring.material.opacity = Math.max(0, 0.95 - ring.userData.t);
      if (ring.userData.t >= 1) { scene.remove(ring); rings.splice(r, 1); }
    }
    // camera follow
    var menuMode = (state === 'menu' || state === 'loading');
    var targetY = menuMode ? 3.4 : camTargetY;
    camY += (targetY - camY) * Math.min(1, dt * 3.2);
    var dist = camera.aspect < 0.8 ? 13.5 : camera.aspect < 1.2 ? 11.5 : 10;
    var sway = menuMode ? Math.sin(idleT * 0.25) * 1.6 : 0;
    camera.position.set(dist * 0.72 + sway, camY + dist * 0.52, dist * 0.72);
    camera.lookAt(0, camY - 0.4, 0);
    sun.position.set(9, camY + 15, 7);
    sun.target.position.set(0, camY - 2, 0);
    lightingTick(dt);
    renderer.render(scene, camera);
  }


  /* ================= UPGRADE: themes, power-ups, modes, advanced ================= */
  var THEMES = [
    { name:'Bright Blue Sky', sky:['#1e9bff','#57c6ff','#bdefff'], fog:0x9fdcff, hemiSky:0xcfefff, hemiGround:0x7ab648, sun:0xfff3d6, sunI:1.15, grass:0x58c94e, rock:0x9a6a4a, leaf:0x2e9e4f, cloud:0xffffff, cloudO:0.92, palette:['#4da3ff','#ff5d8f','#37c978','#ffd93d'], deco:{} },
    { name:'Sunset Glow', sky:['#3b2a6d','#c94b7c','#ff9a3d'], fog:0xffb27a, hemiSky:0xffd2a8, hemiGround:0x8a5a6a, sun:0xffb36b, sunI:1.05, grass:0x6fae4e, rock:0x8a5a52, leaf:0x4e8a3d, cloud:0xffd9c2, cloudO:0.9, palette:['#ff8c42','#9b59d0','#e63b2e','#ffffff'], deco:{sunBall:true} },
    { name:'Purple Fantasy', sky:['#2a0a5e','#7c3aed','#e879f9'], fog:0xb794f6, hemiSky:0xe9d5ff, hemiGround:0x5b3a8a, sun:0xf5d0fe, sunI:1.0, grass:0x7ac74f, rock:0x6d4a9e, leaf:0x3f9e6d, cloud:0xf3e8ff, cloudO:0.85, palette:['#00e5ff','#1d4e89','#f6c453','#ff7ab6'], deco:{fireflies:true, aurora:true} },
    { name:'Starry Night', sky:['#020617','#0f2044','#1e3a5f'], fog:0x16283f, hemiSky:0x8fb8e8, hemiGround:0x1a2a1a, sun:0xcfe4ff, sunI:0.7, grass:0x2e6b3e, rock:0x4a3a52, leaf:0x1f5c33, cloud:0xa8c4e8, cloudO:0.45, palette:['#1a1a2e','#7c3aed','#00c2ff','#ff2fd6'], deco:{stars:true, moon:true, fireflies:true} },
    { name:'Snowy Mountain', sky:['#7fb8e8','#bfe3ff','#ffffff'], fog:0xdff2ff, hemiSky:0xffffff, hemiGround:0xa8c8e0, sun:0xffffff, sunI:1.0, grass:0xf4fbff, rock:0x8fa8bc, leaf:0x2e7d6b, cloud:0xffffff, cloudO:0.95, palette:['#ffffff','#aee7ff','#c0c8d8'], deco:{snow:true, snowCaps:true} },
    { name:'Ocean Tropical', sky:['#0096c7','#48cae4','#caf0f8'], fog:0x90e0ef, hemiSky:0xcffafe, hemiGround:0x2a9d8f, sun:0xfff3d6, sunI:1.15, grass:0x52b788, rock:0xb08968, leaf:0x1b9e57, cloud:0xffffff, cloudO:0.9, palette:['#2ec4b6','#37c978','#ff7f6b','#ffd93d'], deco:{water:true, waterfall:true, birds:true} },
    { name:'Golden Desert', sky:['#f59e0b','#fbbf24','#fef3c7'], fog:0xfcd9a0, hemiSky:0xfff3d6, hemiGround:0xb08968, sun:0xffe0a3, sunI:1.2, grass:0xe8c47a, rock:0xb07a45, leaf:0x8a9a3d, cloud:0xfff7e0, cloudO:0.8, palette:['#e8c47a','#8b5a2b','#f07800'], deco:{sunBall:true, birds:true} },
    { name:'Neon Cyberpunk', sky:['#07031f','#1b0b4a','#3d0a63'], fog:0x1b0b4a, hemiSky:0x6a5acd, hemiGround:0x14082e, sun:0x9be7ff, sunI:0.75, grass:0x1d3a5f, rock:0x241452, leaf:0x0e7a6d, cloud:0x8a7aff, cloudO:0.35, palette:['#7c1d9e','#00c2ff','#12122e'], deco:{stars:true, rain:true} },
    { name:'Magical Galaxy', sky:['#02020f','#141044','#3a1a72'], fog:0x141044, hemiSky:0x8a7aff, hemiGround:0x0a0620, sun:0xd8c8ff, sunI:0.85, grass:0x3a2a72, rock:0x2a1a52, leaf:0x5b4a9e, cloud:0xc9a7ff, cloudO:0.3, palette:['#5b2a9e','#2b6cb0','#ff7ae0'], deco:{stars:true, planets:true, aurora:true, fireflies:true} },
    { name:'Sunrise Clouds', sky:['#ff9a8b','#ffb7a5','#ffe8d6'], fog:0xffd9c2, hemiSky:0xffe8d6, hemiGround:0x8a7a5a, sun:0xffd9a3, sunI:1.1, grass:0x6fbf5e, rock:0xa87a5e, leaf:0x3f9e4d, cloud:0xffffff, cloudO:0.95, palette:['#f6c453','#ffffff','#57c6ff'], deco:{sunBall:true, birds:true, plane:true} }
  ];
  function hslHex(h, s, l) {
    var c = new THREE.Color(); c.setHSL(((h % 360) + 360) % 360 / 360, s, l);
    return '#' + c.getHexString();
  }
  function themeFor(level) {
    if (level <= 10) return THEMES[level - 1];
    var base = THEMES[(level * 7) % 10];
    var shift = (level * 37) % 360;
    var names = ['Crystal Dawn','Emerald Sky','Ruby Dusk','Sapphire Mist','Amber Peaks','Violet Storm','Coral Reef Sky','Mint Aurora','Rose Nebula','Golden Hour'];
    var t = JSON.parse(JSON.stringify(base));
    t.name = names[level % names.length] + ' ' + level;
    t.sky = base.sky.map(function (c) { var col = new THREE.Color(c); var hsl = {}; col.getHSL(hsl); return hslHex(hsl.h * 360 + shift, Math.min(1, hsl.s + 0.05), hsl.l); });
    t.palette = base.palette.map(function (c) { var col = new THREE.Color(c); var hsl = {}; col.getHSL(hsl); return hslHex(hsl.h * 360 + shift, Math.max(0.35, hsl.s), clamp(hsl.l, 0.3, 0.75)); });
    ['fog','hemiSky','hemiGround','sun','grass','rock','leaf','cloud'].forEach(function (k) {
      var col = new THREE.Color(base[k]); var hsl = {}; col.getHSL(hsl);
      col.setHSL(((hsl.h * 360 + shift) % 360) / 360, hsl.s, hsl.l); t[k] = col.getHex();
    });
    // rotate decorations so consecutive levels differ
    var decoSets = [{stars:true,moon:true},{water:true,birds:true},{snow:true},{aurora:true,fireflies:true},{rain:true},{sunBall:true,plane:true},{planets:true,stars:true},{waterfall:true,water:true}];
    t.deco = decoSets[level % decoSets.length];
    if (level % 10 === 0) { t.name = '👑 Boss: ' + t.name; }
    return t;
  }
  var activeTheme = null, themeFrom = null, themeTo = null, themeBlend = 1;
  function levelPalette() {
    if (mode === 'practice') return null;
    var t = themeFor(Math.max(1, currentLevel));
    // premium skins keep identity via window/glow; level palette drives block colours
    return t.palette;
  }
  function applyThemeColors(t, k) {
    // k=1 fully t; blend handled by caller lerping into a temp theme
    document.body.style.background = 'linear-gradient(180deg,' + t.sky[0] + ' 0%,' + t.sky[1] + ' 55%,' + t.sky[2] + ' 100%)';
    if (!scene.fog) scene.fog = new THREE.Fog(t.fog, 34, 95);
    scene.fog.color.setHex(t.fog);
    hemi.color.setHex(t.hemiSky); hemi.groundColor.setHex(t.hemiGround);
    sun.color.setHex(t.sun); sun.intensity = t.sunI * 1.9; hemi.intensity = 0.5 + (t.deco.stars || t.deco.moon ? 0.14 : 0);
    if (islandMats.grass) {
      islandMats.grass.color.setHex(t.grass); islandMats.rock.color.setHex(t.rock);
      islandMats.cloud.color.setHex(t.cloud); islandMats.cloud.opacity = t.cloudO;
      if (islandMats.leaf) { islandMats.leaf.color.setHex(t.leaf); islandMats.leaf2.color.setHex(t.leaf); }
    }
    windowDarkness = clamp(1.22 - t.sunI, 0.08, 0.85) + (t.deco.stars || t.deco.moon ? 0.15 : 0);
    windowDarkness = clamp(windowDarkness, 0, 1);
    refreshWindowGlow(); refreshEdges();
    if (t.palette && t.palette[0]) glowLight.color.set(t.palette[0]).lerp(new THREE.Color(0xffd98a), 0.55);
    if (stars) stars.material.opacity = t.deco.stars ? 0.95 : 0;
    planets.forEach(function (p) { if (p.geometry && p.geometry.type === 'SphereGeometry') p.visible = !!t.deco.planets; });
    if (extras.moon) extras.moon.visible = !!t.deco.moon;
    if (extras.sunBall) extras.sunBall.visible = !!t.deco.sunBall;
    if (extras.water) extras.water.visible = !!t.deco.water;
    if (extras.waterfall) extras.waterfall.visible = !!t.deco.waterfall;
    if (extras.aurora) extras.aurora.visible = !!t.deco.aurora;
    if (extras.fireflies) extras.fireflies.visible = !!t.deco.fireflies;
    if (extras.birds) extras.birds.visible = !!t.deco.birds;
    weatherMode = t.deco.rain ? 'rain' : t.deco.snow ? 'snow' : null;
    if (extras.weather) extras.weather.visible = !!weatherMode;
  }
  function lerpTheme(a, b, k) {
    var t = JSON.parse(JSON.stringify(b));
    ['fog','hemiSky','hemiGround','sun','grass','rock','leaf','cloud'].forEach(function (key) {
      var ca = new THREE.Color(a[key]), cb = new THREE.Color(b[key]);
      ca.lerp(cb, k); t[key] = ca.getHex();
    });
    t.sky = b.sky.map(function (c, i) { var ca = new THREE.Color(a.sky[i]), cb = new THREE.Color(c); ca.lerp(cb, k); return '#' + ca.getHexString(); });
    t.sunI = a.sunI + (b.sunI - a.sunI) * k;
    t.cloudO = a.cloudO + (b.cloudO - a.cloudO) * k;
    return t;
  }
  function applyLevelTheme(level, instant) {
    var t = themeFor(Math.max(1, level));
    if (instant || !activeTheme || save.settings2.reducedMotion) {
      activeTheme = t; themeBlend = 1; applyThemeColors(t, 1);
    } else {
      themeFrom = activeTheme; themeTo = t; themeBlend = 0; activeTheme = t;
    }
    return t;
  }
  function levelBanner(level) {
    var t = themeFor(level);
    var b = $('level-banner');
    b.innerHTML = 'Level ' + level + '<small>' + t.name + (level % 10 === 0 ? ' — Boss Challenge!' : '') + '</small>';
    b.classList.remove('hidden');
    setTimeout(function () { b.classList.add('hidden'); }, 2200);
  }

  /* ----- extras: moon/sun/water/aurora/fireflies/birds/plane/weather/obstacle/ghost ----- */
  var extras = {}, weatherMode = null, obstacle = null, ghostMarker = null, topper = null;
  function buildExtras() {
    var moon = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 16), mat(0xf5f3ce, { emissive: 0xf5f3ce, emissiveIntensity: 0.7 }));
    moon.position.set(-24, 22, -38); moon.visible = false; worldGroup.add(moon); extras.moon = moon;
    var sunBall = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 16), mat(0xffd93d, { emissive: 0xffb020, emissiveIntensity: 0.9 }));
    sunBall.position.set(26, 18, -40); sunBall.visible = false; worldGroup.add(sunBall); extras.sunBall = sunBall;
    var water = new THREE.Mesh(new THREE.CircleGeometry(30, 36),
      new THREE.MeshStandardMaterial({ color: 0x1a9ec4, transparent: true, opacity: 0.55, roughness: 0.12, metalness: 0.2 }));
    water.rotation.x = -Math.PI / 2; water.position.y = -5.4; water.visible = false; worldGroup.add(water); extras.water = water;
    var wfTexCv = document.createElement('canvas'); wfTexCv.width = 64; wfTexCv.height = 256;
    var wg = wfTexCv.getContext('2d'); wg.fillStyle = 'rgba(180,230,255,0.85)';
    for (var i = 0; i < 14; i++) wg.fillRect(Math.random() * 60, 0, 3, 256);
    var wfTex = new THREE.CanvasTexture(wfTexCv); wfTex.wrapS = wfTex.wrapT = THREE.RepeatWrapping;
    var waterfall = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 6),
      new THREE.MeshBasicMaterial({ map: wfTex, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false }));
    waterfall.position.set(4.2, -3, 1.5); waterfall.visible = false; worldGroup.add(waterfall);
    extras.waterfall = waterfall; extras.wfTex = wfTex;
    var aurora = new THREE.Group();
    [0x2ecc71, 0x00c2ff, 0xb45cff].forEach(function (c, i) {
      var band = new THREE.Mesh(new THREE.PlaneGeometry(70, 5 + i * 2, 24, 1),
        new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
      band.position.set(0, 30 + i * 4, -52); band.rotation.z = 0.18 - i * 0.1; aurora.add(band);
    });
    aurora.visible = false; worldGroup.add(aurora); extras.aurora = aurora;
    // fireflies
    var ffN = 90, ffPos = new Float32Array(ffN * 3);
    for (var f = 0; f < ffN; f++) { ffPos[f*3] = (Math.random()-0.5)*26; ffPos[f*3+1] = Math.random()*16; ffPos[f*3+2] = (Math.random()-0.5)*26; }
    var ffGeo = new THREE.BufferGeometry(); ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    var ff = new THREE.Points(ffGeo, new THREE.PointsMaterial({ color: 0xffe93d, size: 0.22, transparent: true, opacity: 0.9, depthWrite: false }));
    ff.visible = false; worldGroup.add(ff); extras.fireflies = ff;
    // birds: simple V shapes
    var birds = new THREE.Group();
    for (var b = 0; b < 5; b++) {
      var bird = new THREE.Group();
      [-1, 1].forEach(function (side) {
        var wing = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.18), mat(0x223344));
        wing.position.x = side * 0.34; wing.rotation.z = side * 0.5; bird.add(wing);
      });
      bird.position.set(-30 + b * 4, 14 + b, -26 - b * 2); bird.userData.off = b * 7;
      birds.add(bird);
    }
    birds.visible = false; worldGroup.add(birds); extras.birds = birds;
    // airplane
    var plane = new THREE.Group();
    var body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 3.4, 10), mat(0xffffff));
    body.rotation.z = Math.PI / 2; plane.add(body);
    var wing = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 3), mat(0xff5d5d)); plane.add(wing);
    var tail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.08), mat(0xff5d5d)); tail.position.x = -1.6; tail.position.y = 0.35; plane.add(tail);
    plane.position.set(-55, 24, -34); plane.visible = false; worldGroup.add(plane); extras.plane = plane;
    // weather particles
    var wN = 500, wPos = new Float32Array(wN * 3);
    for (var w = 0; w < wN; w++) { wPos[w*3] = (Math.random()-0.5)*34; wPos[w*3+1] = Math.random()*26; wPos[w*3+2] = (Math.random()-0.5)*34; }
    var wGeo = new THREE.BufferGeometry(); wGeo.setAttribute('position', new THREE.BufferAttribute(wPos, 3));
    var weather = new THREE.Points(wGeo, new THREE.PointsMaterial({ color: 0xcfe8ff, size: 0.16, transparent: true, opacity: 0.8, depthWrite: false }));
    weather.visible = false; weather.frustumCulled = false; worldGroup.add(weather); extras.weather = weather;
    // moving obstacle rock
    obstacle = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55), mat(0x8a6a52));
    obstacle.castShadow = true; obstacle.visible = false; scene.add(obstacle);
    // personal-best ghost marker
    ghostMarker = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.12, 3.3),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false }));
    ghostMarker.visible = false; scene.add(ghostMarker);
    // landmark topper (crown)
    topper = new THREE.Group();
    var crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.4, 12), mat(0xffd700, { emissive: 0xffb020, emissiveIntensity: 0.5 }));
    topper.add(crownBase);
    for (var s2 = 0; s2 < 5; s2++) {
      var spike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 6), mat(0xffd700, { emissive: 0xffb020, emissiveIntensity: 0.5 }));
      var ang = s2 / 5 * Math.PI * 2;
      spike.position.set(Math.cos(ang) * 0.5, 0.45, Math.sin(ang) * 0.5); topper.add(spike);
    }
    topper.visible = false; scene.add(topper);
  }

  /* ----- modifiers per level ----- */
  function modifiersFor(level) {
    var m = { list: [] };
    if (level % 10 === 0) { m.boss = true; m.list.push('👑 Boss level — faster + bigger reward'); }
    if (level >= 6 && level % 5 === 1) { m.movingPlatform = true; m.list.push('🎢 Moving platform'); }
    if (level >= 8 && level % 6 === 2) { m.rotating = true; m.list.push('🌀 Rotating blocks'); }
    if (level >= 7 && level % 4 === 3) { m.wind = (level % 8 === 3 ? 1 : -1); m.list.push('💨 Wind ' + (m.wind > 0 ? '→' : '←')); }
    if (level >= 12 && level % 7 === 4) { m.narrow = true; m.list.push('📐 Narrow platform'); }
    if (level >= 15 && level % 8 === 5) { m.ghost = true; m.list.push('👻 Ghost blocks'); }
    if (level >= 18 && level % 9 === 6) { m.obstacle = true; m.list.push('🪨 Moving obstacle — avoid dropping into it'); }
    if (level >= 20 && level % 9 === 7) { m.falling = true; m.list.push('☄️ Falling rocks'); }
    if (level >= 22 && level % 10 === 8) { m.unstable = true; m.list.push('🌋 Unstable platform'); }
    if (level >= 25 && level % 6 === 0 && !m.boss) { m.precision = true; m.list.push('🎯 Precision — tighter perfect window, +rewards'); }
    return m;
  }
  var runMods = { list: [] }, windPhase = 0;
  function baseSizeForRun() { return runMods.narrow ? 2.3 : BASE_SIZE; }
  function perfectWindowFor() { return runMods.precision ? 0.1 : mode === 'perfect' ? 0.22 : 0.2; }
  function windDrift(dt) { return runMods.wind ? runMods.wind * 0.55 * dt * (0.7 + 0.3 * Math.sin(windPhase)) : 0; }
  var treasureCounter = 0;
  function spawnOptions() {
    treasureCounter++;
    return {
      treasure: treasureCounter % 12 === 0,
      ghost: !!runMods.ghost,
      glass: currentLevel % 13 === 6,
      palette: currentLevel % 17 === 9 ? ['#f6c453','#e8a81c'] : (currentLevel % 19 === 11 ? ['#4a3728','#5d4630'] : null)
    };
  }

  /* ----- power-ups ----- */
  var POWERUPS = [
    { id:'slow', icon:'🐌', name:'Slow Motion', desc:'Block moves slowly for 8 seconds', cost:80 },
    { id:'perfect', icon:'🎯', name:'Perfect Drop', desc:'Next block auto-aligns perfectly', cost:120 },
    { id:'life', icon:'❤️', name:'Extra Life', desc:'Survive one complete miss', cost:200 },
    { id:'double', icon:'🪙', name:'Double Coins', desc:'Double coins for 30 seconds', cost:100 },
    { id:'saver', icon:'🛟', name:'Block Saver', desc:'Saves your block size once after a bad cut', cost:150 }
  ];
  var powerState = { slowUntil:0, doubleUntil:0, perfectArmed:false, lifeArmed:false, saverArmed:false };
  function renderPowerBar() {
    var bar = $('power-bar'); bar.innerHTML = '';
    POWERUPS.forEach(function (pu) {
      var btn = document.createElement('button');
      btn.className = 'power-btn'; btn.title = pu.name + ' — ' + pu.desc;
      btn.innerHTML = pu.icon + '<small>' + (save.powerups[pu.id] || 0) + '</small>';
      btn.disabled = !(save.powerups[pu.id] > 0);
      if ((pu.id === 'perfect' && powerState.perfectArmed) || (pu.id === 'life' && powerState.lifeArmed) || (pu.id === 'saver' && powerState.saverArmed)) btn.classList.add('active');
      btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      btn.addEventListener('click', function (e) { e.stopPropagation(); usePowerup(pu.id); });
      bar.appendChild(btn);
    });
  }
  function usePowerup(id) {
    if (state !== 'playing' || !(save.powerups[id] > 0)) return;
    save.powerups[id]--;
    if (id === 'slow') { powerState.slowUntil = performance.now() + 8000; toast('🐌 Slow Motion!'); }
    if (id === 'perfect') { powerState.perfectArmed = true; toast('🎯 Next drop will be perfect!'); }
    if (id === 'life') { powerState.lifeArmed = true; toast('❤️ Extra Life armed!'); }
    if (id === 'double') { powerState.doubleUntil = performance.now() + 30000; toast('🪙 Double Coins for 30s!'); }
    if (id === 'saver') { powerState.saverArmed = true; toast('🛟 Block Saver armed!'); }
    sfx.unlock(); persist(); renderPowerBar();
  }
  function beforeDrop() {
    if (powerState.perfectArmed && moving) {
      var top = layers[layers.length - 1];
      moving.mesh.position[moveAxis] = top[moveAxis];
      powerState.perfectArmed = false; renderPowerBar();
    }
    // obstacle rule: dropping while obstacle overlaps block centre = wobble, lose combo + 15 score
    if (runMods.obstacle && obstacle && obstacle.visible && moving) {
      var dx = obstacle.position.x - moving.mesh.position.x, dz = obstacle.position.z - moving.mesh.position.z;
      if (Math.sqrt(dx*dx + dz*dz) < 1.1) {
        combo = 0; hideCombo(); score = Math.max(0, score - 15);
        toast('🪨 Obstacle hit! Combo lost, −15'); shakeCam(0.25); vibrate(120); updateHUD();
      }
    }
  }
  function onMiss() {
    if (mode === 'practice') {
      toast('🏋️ Practice — try again!');
      if (moving) scene.remove(moving.mesh); moving = null;
      spawnMoving(); state = 'playing'; return true;
    }
    if (powerState.lifeArmed) {
      powerState.lifeArmed = false;
      if (moving) scene.remove(moving.mesh); moving = null;
      toast('❤️ Extra Life saved your tower!'); sfx.unlock(); vibrate(80);
      spawnMoving(); state = 'playing'; renderPowerBar(); return true;
    }
    shakeCam(0.4);
    return false;
  }
  var perfectStrikes = 0;
  function onImperfect() {
    if (powerState.saverArmed) {
      powerState.saverArmed = false;
      toast('🛟 Block Saver will restore size!');
      setTimeout(function () {
        var top = layers[layers.length - 1];
        if (top) { top.w = Math.min(BASE_SIZE, top.w + 0.5); top.d = Math.min(BASE_SIZE, top.d + 0.5); top.mesh.scale.set(top.w, BLOCK_H, top.d); }
      }, 30);
      renderPowerBar();
    }
    if (mode === 'perfect') {
      perfectStrikes++;
      toast('✨ Strike ' + perfectStrikes + ' / 3 — only perfects count!');
      if (perfectStrikes >= 3) { setTimeout(gameOver, 600); }
    }
    return false;
  }
  var COMBO_WORDS = ['', 'PERFECT!', 'AMAZING!', 'EXCELLENT!', 'UNSTOPPABLE!'];
  function onPerfect() {
    var word = COMBO_WORDS[Math.min(combo, 4)];
    if (combo >= 1) {
      var el = $('hud-combo');
      el.innerHTML = '✨ ' + word + (combo >= 2 ? ' ×' + combo : '');
      el.classList.remove('hidden');
      el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
      clearTimeout(onPerfect._t);
      onPerfect._t = setTimeout(function () { if (combo < 2) hideCombo(); }, 1400);
    }
    if (combo >= 3) shakeCam(0.12);
    checkAchievements();
  }

  /* ----- run lifecycle hooks ----- */
  var runTimer = 0, replayData = [], replaying = false, replayIdx = 0, replayTimer = 0;
  var camShake = 0;
  function shakeCam(n) { if (!save.settings2.reducedMotion) camShake = Math.max(camShake, n); }
  function onRunStart() {
    runMods = (mode === 'level' || mode === 'hard' || mode === 'time' || mode === 'perfect') ? modifiersFor(currentLevel) : { list: [] };
    powerState = { slowUntil:0, doubleUntil:0, perfectArmed:false, lifeArmed:false, saverArmed:false };
    perfectStrikes = 0; replayData = []; treasureCounter = 0;
    runTimer = mode === 'time' ? 90 : 0;
    applyLevelTheme(currentLevel, false);
    if (obstacle) obstacle.visible = !!runMods.obstacle;
    if (ghostMarker) {
      ghostMarker.visible = save.highest > 3 && mode !== 'practice';
      ghostMarker.position.y = save.highest * BLOCK_H + 0.06;
    }
    if (topper) topper.visible = false;
  }
  function afterRunStart() {
    renderPowerBar();
    levelBanner(currentLevel);
    $('hud-wind').classList.toggle('hidden', !runMods.wind);
    if (runMods.wind) $('hud-wind').textContent = '💨 Wind ' + (runMods.wind > 0 ? '→' : '←');
    $('hud-mode-info').classList.toggle('hidden', !(mode === 'time' || mode === 'perfect' || mode === 'practice'));
    if (!save.tutorialDone && mode === 'level') startTutorial();
    seasonalCheck();
  }
  function recordPlacement(x, z, w, d, perfect) {
    replayData.push({ x: +x.toFixed(2), z: +z.toFixed(2), w: +w.toFixed(2), d: +d.toFixed(2), p: perfect ? 1 : 0 });
    // checkpoint every 10 blocks in endless
    if (mode === 'endless' && height % 10 === 0) {
      save.checkpoint = { height: height, score: score, coins: save.coins, date: todayStr() };
      toast('🚩 Checkpoint saved at height ' + height + '!');
      persist();
    }
    // rooftop decoration on some blocks + floor milestone topper
    var top = layers[layers.length - 1];
    if (top && height % 5 === 0) addRooftopDecor(top);
    if (topper && height > 0 && height % 10 === 0) {
      topper.position.set(top.x, layers.length * BLOCK_H + 0.25, top.z);
      topper.visible = true;
      burst(top.x, layers.length * BLOCK_H + 0.6, top.z, 40, 0xffd700, 1.4);
      toast('👑 Floor ' + height + ' landmark!');
      if (islandMats.trees) islandMats.trees.forEach(function (t) { t.userData.bounce = 1; });
    }
    checkAchievements();
  }
  var decorPool = [];
  function addRooftopDecor(layer) {
    var g = new THREE.Group();
    var ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6), mat(0xdddddd));
    ant.position.y = 0.35; g.add(ant);
    var light = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), mat(0xff4757, { emissive: 0xff4757, emissiveIntensity: 0.9 }));
    light.position.y = 0.74; g.add(light);
    var box = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.4), mat(0xffffff));
    box.position.set(0.3, 0.12, 0.2); g.add(box);
    g.position.set(layer.x, layers.length * BLOCK_H, layer.z);
    scene.add(g); decorPool.push(g);
    if (decorPool.length > 14) { var old = decorPool.shift(); scene.remove(old); }
  }
  function checkRunEnd() {
    if (mode === 'time' && height >= levelTarget(currentLevel)) { levelComplete(); return true; }
    return false;
  }
  function onFinishStats() {
    var key = mode;
    if (!save.modeBest[key] || score > save.modeBest[key].score) save.modeBest[key] = { score: score, height: height };
    save.records.unshift({ date: todayStr(), mode: mode, level: currentLevel, score: score, height: height, perfects: perfects });
    save.records = save.records.slice(0, 20);
    if (replayData.length) save.lastReplay = replayData.slice(0, 80);
    checkAchievements();
  }
  function onLevelComplete() {
    // celebration fireworks + milestone messages
    fireworks();
    if (currentLevel % 10 === 0) {
      toast('🏆 ' + currentLevel + ' levels done! Boss reward +150 coins!');
      save.tickets = (save.tickets || 0) + 1;
    } else if (currentLevel % 5 === 0) {
      toast('🎉 ' + currentLevel + ' levels complete — keep climbing!');
    }
    var msgs = ['Great building! 🏗️','Sky is the limit! ☁️','Tower master! 👑','Unstoppable! 🔥'];
    setTimeout(function () { toast(msgs[currentLevel % msgs.length]); }, 1600);
    checkAchievements();
  }
  function fireworks() {
    var cols = [0xffd166, 0xff5d8f, 0x37c978, 0x4da3ff, 0xb45cff];
    for (var i = 0; i < 5; i++) {
      (function (i) {
        setTimeout(function () {
          burst((Math.random()-0.5)*7, camTargetY + 2 + Math.random()*3, (Math.random()-0.5)*7, 55, cols[i % cols.length], 2);
          tone(300 + i * 90, 0.3, 'triangle', 0.12, 0, 900);
        }, i * 260);
      })(i);
    }
  }

  /* ----- achievements ----- */
  var ACHIEVEMENTS = [
    { id:'first', icon:'🌱', name:'First Steps', desc:'Place 10 blocks', test:function(){return save.stats.placed>=10;}, reward:50 },
    { id:'perfect10', icon:'✨', name:'Perfectionist', desc:'25 perfect placements', test:function(){return save.stats.perfects>=25;}, reward:150 },
    { id:'combo5', icon:'🔥', name:'On Fire', desc:'Combo ×5', test:function(){return save.stats.bestCombo>=5;}, reward:200 },
    { id:'height25', icon:'🏙️', name:'Sky High', desc:'Tower height 25', test:function(){return save.highest>=25;}, reward:250 },
    { id:'level10', icon:'👑', name:'Boss Slayer', desc:'Complete Level 10', test:function(){return save.level>10;}, reward:300 },
    { id:'level25', icon:'🌌', name:'Halfway Hero', desc:'Reach Level 25', test:function(){return save.level>=25;}, reward:500 },
    { id:'coins1k', icon:'🪙', name:'Coin Collector', desc:'Earn 1000 coins total', test:function(){return save.stats.coinsEarned>=1000;}, reward:200 },
    { id:'daily3', icon:'🎁', name:'Daily Devotee', desc:'Claim 3 daily rewards', test:function(){return save.stats.dailyClaims>=3;}, reward:150 },
    { id:'score5k', icon:'⭐', name:'Score Star', desc:'Best score 1000', test:function(){return save.best>=1000;}, reward:300 },
    { id:'skin5', icon:'🎨', name:'Fashion Builder', desc:'Own 5 skins', test:function(){return save.skinsOwned.length>=5;}, reward:250 }
  ];
  function checkAchievements() {
    ACHIEVEMENTS.forEach(function (a) {
      if (!save.achievements[a.id] && a.test()) {
        save.achievements[a.id] = todayStr();
        earnCoins(a.reward, false);
        toast('🏅 Achievement: ' + a.name + ' +' + a.reward + ' coins!');
        sfx.unlock(); persist();
      }
    });
  }

  /* ----- tutorial / seasonal / easter eggs ----- */
  var tutorialStep = 0;
  var TUTORIAL = ['👆 A block slides above your tower. Tap anywhere to drop it!',
    '✂️ The overhanging part is cut off — aim for the centre!',
    '✨ Perfect drops build combo and grow the block back. Good luck!'];
  function startTutorial() {
    tutorialStep = 0;
    $('tutorial-text').textContent = TUTORIAL[0];
    $('tutorial').classList.remove('hidden');
  }
  function seasonalCheck() {
    var d = new Date(), m = d.getMonth() + 1, day = d.getDate(), msg = '';
    if (m === 12 && day >= 24) msg = '🎄 Merry Christmas! Festive building!';
    else if (m === 1 && day <= 2) msg = '🎆 Happy New Year!';
    else if (m === 10 || m === 11) msg = '🪔 Festive season — happy building!';
    else if (m === 8 && day === 15) msg = '🇮🇳 Happy Independence Day!';
    var b = $('season-banner');
    if (msg) { b.textContent = msg; b.classList.remove('hidden'); setTimeout(function(){ b.classList.add('hidden'); }, 4000); }
  }
  var skyTaps = 0;
  canvas.addEventListener('pointerdown', function () {
    if (state === 'menu') {
      skyTaps++;
      if (skyTaps >= 5 && !save.easterEggs.sky) {
        save.easterEggs.sky = true; earnCoins(77, false);
        toast('🥚 Secret found! +77 coins'); fireworks(); persist(); refreshMenu();
      }
    }
  });

  /* ----- screens: modes/powerups/stats/badges/profile/preview ----- */
  var MODES = [
    { id:'level', icon:'🏗️', name:'Classic', desc:'50 levels with targets and themes' },
    { id:'endless', icon:'♾️', name:'Endless', desc:'Stack as high as you can' },
    { id:'time', icon:'⏱️', name:'Time Challenge', desc:'Reach the target in 90 seconds' },
    { id:'perfect', icon:'✨', name:'Perfect Stack', desc:'Only perfects count — 3 strikes ends it' },
    { id:'hard', icon:'🔥', name:'Hard Mode', desc:'Faster blocks, same targets' },
    { id:'practice', icon:'🏋️', name:'Practice', desc:'Slow and safe — no game over' }
  ];
  function renderModes() {
    var list = $('mode-list'); list.innerHTML = '';
    MODES.forEach(function (md) {
      var best = save.modeBest[md.id];
      var row = document.createElement('div'); row.className = 'mode-row';
      row.innerHTML = '<div style="font-size:1.8rem">' + md.icon + '</div><div class="m-main"><b>' + md.name + '</b><small>' + md.desc +
        (best ? ' · Best ⭐ ' + best.score + ' 🏢 ' + best.height : '') + '</small></div>';
      var btn = document.createElement('button'); btn.className = 'claim-btn'; btn.textContent = 'Play';
      btn.addEventListener('click', function () {
        sfx.click(); clearIdle();
        if (md.id === 'level') showPreview(save.level, 'level');
        else startRun(save.level, md.id);
      });
      row.appendChild(btn); list.appendChild(row);
    });
    if (save.checkpoint) {
      var crow = document.createElement('div'); crow.className = 'mode-row';
      crow.innerHTML = '<div style="font-size:1.8rem">🚩</div><div class="m-main"><b>Endless Checkpoint</b><small>Height ' + save.checkpoint.height + ' · Score ' + save.checkpoint.score + ' · ' + save.checkpoint.date + '</small></div>';
      var cbtn = document.createElement('button'); cbtn.className = 'claim-btn'; cbtn.textContent = 'Resume';
      cbtn.addEventListener('click', function () {
        sfx.click(); clearIdle(); startRun(1, 'endless');
        score = save.checkpoint.score; height = 0;
        toast('🚩 Resumed from checkpoint score ' + score + ' — rebuild to height ' + save.checkpoint.height + '!');
        updateHUD();
      });
      crow.appendChild(cbtn); list.appendChild(crow);
    }
    var trow = document.createElement('div'); trow.className = 'mode-row';
    trow.innerHTML = '<div style="font-size:1.8rem">🎟️</div><div class="m-main"><b>Boss Challenge Ticket</b><small>Tickets: ' + (save.tickets || 0) + ' · Jump straight to the next boss level</small></div>';
    var tbtn = document.createElement('button'); tbtn.className = 'claim-btn'; tbtn.textContent = 'Use Ticket';
    tbtn.disabled = !(save.tickets > 0);
    tbtn.addEventListener('click', function () {
      if (!(save.tickets > 0)) return;
      save.tickets--; persist();
      var boss = Math.min(50, Math.ceil(save.level / 10) * 10 || 10);
      clearIdle(); showPreview(boss, 'level');
    });
    trow.appendChild(tbtn); list.appendChild(trow);
  }
  function renderPowerups() {
    $('power-coins').textContent = save.coins;
    $('power-tickets').textContent = save.tickets || 0;
    var list = $('power-list'); list.innerHTML = '';
    POWERUPS.forEach(function (pu) {
      var row = document.createElement('div'); row.className = 'power-row';
      row.innerHTML = '<div style="font-size:1.8rem">' + pu.icon + '</div><div class="m-main"><b>' + pu.name + ' ×' + (save.powerups[pu.id] || 0) + '</b><small>' + pu.desc + '</small></div>';
      var btn = document.createElement('button'); btn.className = 'claim-btn'; btn.textContent = '🪙 ' + pu.cost;
      btn.disabled = save.coins < pu.cost;
      btn.addEventListener('click', function () {
        if (save.coins < pu.cost) return;
        save.coins -= pu.cost; save.powerups[pu.id] = (save.powerups[pu.id] || 0) + 1;
        sfx.unlock(); persist(); renderPowerups(); refreshMenu();
        toast(pu.icon + ' ' + pu.name + ' added!');
      });
      row.appendChild(btn); list.appendChild(row);
    });
  }
  function renderStats() {
    var items = [
      ['Levels Completed', save.stats.levelsDone], ['Current Level', save.level],
      ['Blocks Stacked', save.stats.placed], ['Perfect Placements', save.stats.perfects],
      ['Total Coins Earned', save.stats.coinsEarned], ['Highest Building', save.highest],
      ['Best Score', save.best], ['Best Combo', '×' + save.stats.bestCombo]
    ];
    $('stats-grid').innerHTML = items.map(function (i) { return '<div>' + i[0] + '<b>' + i[1] + '</b></div>'; }).join('');
    var rl = $('records-list');
    rl.innerHTML = save.records.length ? save.records.slice(0, 8).map(function (r) {
      return '<div class="lb-row"><span>' + r.date + '<br><small class="muted">' + r.mode + ' · L' + r.level + ' · 🏢 ' + r.height + '</small></span><span class="lb-score">⭐ ' + r.score + '</span></div>';
    }).join('') : '<p class="muted">No records yet — play a game!</p>';
  }
  function renderAchievements() {
    var list = $('ach-list'); list.innerHTML = '';
    ACHIEVEMENTS.forEach(function (a) {
      var done = !!save.achievements[a.id];
      var row = document.createElement('div'); row.className = 'ach-row';
      row.innerHTML = '<div style="font-size:1.8rem;filter:' + (done ? 'none' : 'grayscale(1)') + '">' + a.icon + '</div>' +
        '<div class="m-main"><b>' + a.name + (done ? ' ✅' : '') + '</b><small>' + a.desc + ' · Reward 🪙 ' + a.reward + (done ? ' · ' + save.achievements[a.id] : '') + '</small></div>';
      list.appendChild(row);
    });
  }
  function renderProfile() {
    var picker = $('avatar-picker'); picker.innerHTML = '';
    ['😀','😎','🦸','👷','🧑‍🚀','🐯','🦁','🤖'].forEach(function (av) {
      var b = document.createElement('button');
      b.className = 'avatar-btn' + (save.avatar === av ? ' selected' : '');
      b.textContent = av;
      b.addEventListener('click', function () { save.avatar = av; persist(); renderProfile(); sfx.click(); });
      picker.appendChild(b);
    });
    $('profile-stats').innerHTML = '<div class="stat-grid">' +
      '<div>Player<b>' + save.avatar + ' ' + escapeHtml(save.profile) + '</b></div>' +
      '<div>Level<b>' + save.level + ' / 50</b></div>' +
      '<div>Best Score<b>' + save.best + '</b></div>' +
      '<div>Highest Tower<b>' + save.highest + '</b></div>' +
      '<div>Badges<b>' + Object.keys(save.achievements).length + ' / ' + ACHIEVEMENTS.length + '</b></div>' +
      '<div>Tickets<b>🎟️ ' + (save.tickets || 0) + '</b></div></div>';
  }
  var previewLevel = 1, previewMode = 'level';
  function showPreview(level, md) {
    previewLevel = level; previewMode = md || 'level';
    var t = themeFor(level), mods = modifiersFor(level);
    $('preview-title').textContent = 'Level ' + level + ' — ' + t.name;
    $('preview-body').innerHTML =
      '🎯 Target height: <b>' + levelTarget(level) + ' blocks</b> (' + bandOf(level) + ')<br>' +
      '🎨 Building colours: ' + t.palette.map(function (c) { return '<span style="display:inline-block;width:18px;height:18px;border-radius:5px;background:' + c + ';vertical-align:middle;border:2px solid #fff"></span>'; }).join(' ') + '<br>' +
      '🪙 Completion reward: <b>' + (40 + level * 4 + (level % 10 === 0 ? 150 : 0)) + ' coins</b><br>' +
      (mods.list.length ? '⚠️ Challenges:<br>' + mods.list.join('<br>') : '✅ No special challenges — just build!');
    applyLevelTheme(level, false);
    showScreen('screen-preview');
  }

  /* ----- replay & photo ----- */
  function startReplay() {
    if (!save.lastReplay || !save.lastReplay.length) { toast('🎬 No replay yet — play a game first!'); return; }
    clearIdle(); clearTower(); addBase();
    state = 'replaying'; replaying = true; replayIdx = 0; replayTimer = 0;
    showScreen(null); $('hud').classList.add('hidden');
    camTargetY = 2;
    toast('🎬 Replaying your last tower…');
  }
  function photoMode() {
    document.body.classList.add('hud-hidden');
    showScreen(null); $('hud').classList.add('hidden');
    toast('📸 Photo mode — screenshot downloading…');
    setTimeout(function () {
      try {
        renderer.render(scene, camera);
        var a = document.createElement('a');
        a.download = 'sky-tower-builder.png';
        a.href = renderer.domElement.toDataURL('image/png');
        a.click();
      } catch (e) { toast('📸 Screenshot not supported here'); }
      document.body.classList.remove('hud-hidden');
      state = 'menu'; showScreen('screen-menu');
    }, 350);
  }

  /* ----- per-frame upgrade tick ----- */
  var meteorTimer = 6, planeTimer = 14, lightningTimer = 5;
  function upgradeTick(dt) {
    // theme crossfade
    if (themeBlend < 1 && themeFrom && themeTo) {
      themeBlend = Math.min(1, themeBlend + dt / 1.2);
      applyThemeColors(lerpTheme(themeFrom, themeTo, themeBlend), 1);
    }
    windPhase += dt;
    // camera shake (applied after main camera set? offset here pre-render next frame via position add)
    if (camShake > 0.001) {
      camera.position.x += (Math.random() - 0.5) * camShake;
      camera.position.y += (Math.random() - 0.5) * camShake;
      camShake *= Math.pow(0.02, dt);
    }
    // rotating block visual
    if (moving && runMods.rotating && state === 'playing') moving.mesh.rotation.y = Math.sin(idleT * 2.2) * 0.35;
    else if (moving) moving.mesh.rotation.y = 0;
    // moving / unstable platform: shift tower top layers slightly
    if ((runMods.movingPlatform || runMods.unstable) && state === 'playing' && layers.length > 1) {
      var amp = runMods.unstable ? 0.05 : 0.22, fr = runMods.unstable ? 14 : 0.9;
      var off = Math.sin(idleT * fr) * amp;
      worldGroup.position.x = off * 0.4;
    } else worldGroup.position.x = 0;
    // obstacle orbit
    if (obstacle && obstacle.visible && (state === 'playing' || state === 'dropping')) {
      var oy = layers.length * BLOCK_H + 0.9;
      obstacle.position.set(Math.cos(idleT * 1.4) * 2.6, oy + Math.sin(idleT * 2.3) * 0.3, Math.sin(idleT * 1.4) * 2.6);
      obstacle.rotation.y += dt * 2; obstacle.rotation.x += dt;
    }
    // falling rocks challenge
    if (runMods.falling && state === 'playing') {
      meteorTimer -= dt;
      if (meteorTimer <= 0) {
        meteorTimer = 7 + Math.random() * 6;
        var rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4), mat(0x6b4a3a));
        rock.position.set((Math.random()-0.5)*5, camTargetY + 12, (Math.random()-0.5)*5);
        scene.add(rock);
        falling.push({ mesh: rock, vx: 0, vz: 0, vy: -2, rx: 3, rz: 2, life: 2.4 });
        toast('☄️ Falling rock!');
      }
    }
    // weather fall
    if (extras.weather && extras.weather.visible) {
      var pos = extras.weather.geometry.attributes.position;
      var speed = weatherMode === 'rain' ? 17 : 3.2;
      extras.weather.material.color.setHex(weatherMode === 'rain' ? 0x9fd4ff : 0xffffff);
      extras.weather.material.size = weatherMode === 'rain' ? 0.13 : 0.22;
      for (var i = 0; i < pos.count; i++) {
        var y = pos.getY(i) - speed * dt;
        if (y < camY - 8) y = camY + 16;
        pos.setY(i, y);
        if (weatherMode === 'snow') pos.setX(i, pos.getX(i) + Math.sin(idleT * 2 + i) * dt * 0.7);
      }
      pos.needsUpdate = true;
      extras.weather.position.y = 0;
      if (weatherMode === 'rain') {
        lightningTimer -= dt;
        if (lightningTimer <= 0) {
          lightningTimer = 6 + Math.random() * 7;
          sun.intensity = 3.6;
          setTimeout(function () { if (activeTheme) sun.intensity = activeTheme.sunI * 1.9; }, 110);
          tone(70, 0.5, 'sawtooth', 0.08, 0.15, 40);
        }
      }
    }
    // water waves + waterfall scroll + aurora sway + fireflies drift
    if (extras.water && extras.water.visible) {
      extras.water.position.y = -5.4 + Math.sin(idleT * 1.3) * 0.14;
      extras.water.material.opacity = 0.5 + Math.sin(idleT * 2) * 0.08;
    }
    if (extras.waterfall && extras.waterfall.visible && extras.wfTex) extras.wfTex.offset.y -= dt * 0.9;
    if (extras.aurora && extras.aurora.visible) extras.aurora.rotation.z = Math.sin(idleT * 0.24) * 0.05;
    if (extras.fireflies && extras.fireflies.visible) extras.fireflies.rotation.y += dt * 0.05;
    if (extras.birds && extras.birds.visible) {
      extras.birds.children.forEach(function (bird) {
        bird.position.x += dt * 2.2;
        bird.position.y += Math.sin(idleT * 6 + bird.userData.off) * dt * 0.8;
        if (bird.position.x > 38) bird.position.x = -38;
      });
    }
    if (extras.plane) {
      planeTimer -= dt;
      if (planeTimer <= 0 && activeTheme && (activeTheme.deco.plane || Math.random() < 0.4)) {
        extras.plane.visible = true; extras.plane.position.x = -55; planeTimer = 26 + Math.random() * 20;
      }
      if (extras.plane.visible) {
        extras.plane.position.x += dt * 9;
        if (extras.plane.position.x > 58) extras.plane.visible = false;
      }
    }
    if (islandMats.trees) islandMats.trees.forEach(function (t) {
      if (t.userData.bounce > 0) {
        t.userData.bounce = Math.max(0, t.userData.bounce - dt * 1.6);
        var sc = 1 + Math.sin(t.userData.bounce * Math.PI) * 0.22;
        t.scale.set(sc, sc, sc);
      }
    });
    // time challenge countdown
    if (mode === 'time' && state === 'playing') {
      runTimer -= dt;
      $('hud-mode-info').textContent = '⏱️ ' + Math.max(0, Math.ceil(runTimer)) + 's · ' + height + '/' + levelTarget(currentLevel);
      if (runTimer <= 0) { toast('⏱️ Time up!'); gameOver(); }
    } else if (mode === 'perfect' && state === 'playing') {
      $('hud-mode-info').textContent = '✨ Strikes ' + perfectStrikes + '/3 · Perfects ' + perfects;
    } else if (mode === 'practice' && state === 'playing') {
      $('hud-mode-info').textContent = '🏋️ Practice — no game over';
    }
    // replay playback
    if (replaying) {
      replayTimer -= dt;
      if (replayTimer <= 0) {
        replayTimer = 0.42;
        var rec = save.lastReplay[replayIdx];
        if (!rec) {
          replaying = false; toast('🎬 Replay finished!');
          setTimeout(toMenu, 900);
        } else {
          var mesh = makeBlock(rec.w, rec.d, replayIdx + 1);
          mesh.position.set(rec.x, layers.length * BLOCK_H + BLOCK_H / 2, rec.z);
          scene.add(mesh);
          layers.push({ mesh: mesh, w: rec.w, d: rec.d, x: rec.x, z: rec.z });
          camTargetY = layers.length * BLOCK_H;
          if (rec.p) burst(rec.x, layers.length * BLOCK_H, rec.z, 16, 0xffd166, 1);
          sfx.thud();
          replayIdx++;
        }
      }
    }
  }

  /* ----- settings2 apply + wiring ----- */
  function applySettings2() {
    document.body.classList.toggle('left-handed', !!save.settings2.leftHand);
    document.body.classList.toggle('reduced-motion', !!save.settings2.reducedMotion);
    document.body.classList.toggle('high-contrast', !!save.settings2.highContrast);
    document.body.classList.toggle('large-text', !!save.settings2.largeText);
    [['set-lefthand', save.settings2.leftHand], ['set-reduced', save.settings2.reducedMotion],
     ['set-contrast', save.settings2.highContrast], ['set-largetext', save.settings2.largeText]].forEach(function (pair) {
      var el = $(pair[0]); if (!el) return;
      el.textContent = pair[1] ? 'ON' : 'OFF'; el.classList.toggle('off', !pair[1]);
    });
    document.querySelectorAll('.sens-btn').forEach(function (b) {
      b.classList.toggle('active', parseFloat(b.dataset.sens) === save.settings2.sensitivity);
    });
  }
  function upgradeInit() {
    buildExtras();
    applySettings2();
    seasonalCheck();
    // menu buttons
    wire('btn-modes', function () { sfx.click(); renderModes(); showScreen('screen-modes'); });
    wire('btn-powerups', function () { sfx.click(); renderPowerups(); showScreen('screen-powerups'); });
    wire('btn-stats', function () { sfx.click(); renderStats(); showScreen('screen-stats'); });
    wire('btn-achievements', function () { sfx.click(); renderAchievements(); showScreen('screen-achievements'); });
    wire('btn-profile', function () { sfx.click(); renderProfile(); showScreen('screen-profile'); });
    wire('btn-practice', function () { sfx.click(); clearIdle(); startRun(1, 'practice'); });
    wire('btn-photo', function () { sfx.click(); photoMode(); });
    wire('btn-replay', function () { sfx.click(); startReplay(); });
    wire('btn-preview-start', function () { sfx.click(); clearIdle(); startRun(previewLevel, previewMode); });
    wire('btn-preview-back', function () { sfx.click(); showScreen('screen-menu'); });
    wire('btn-hide-hud', function () { document.body.classList.toggle('hud-hidden'); });
    $('btn-hide-hud').addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    wire('btn-tutorial-next', function () {
      tutorialStep++;
      if (tutorialStep >= TUTORIAL.length) {
        $('tutorial').classList.add('hidden');
        save.tutorialDone = true; persist();
      } else $('tutorial-text').textContent = TUTORIAL[tutorialStep];
    });
    function toggle2(key) {
      save.settings2[key] = !save.settings2[key];
      persist(); applySettings2(); sfx.click();
    }
    wire('set-lefthand', function () { toggle2('leftHand'); });
    wire('set-reduced', function () { toggle2('reducedMotion'); });
    wire('set-contrast', function () { toggle2('highContrast'); });
    wire('set-largetext', function () { toggle2('largeText'); });
    document.querySelectorAll('.sens-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        save.settings2.sensitivity = parseFloat(b.dataset.sens);
        persist(); applySettings2(); sfx.click();
      });
    });
    // play button now shows level preview; levels grid too (via capture on grid)
    $('btn-play').addEventListener('click', function () {}, true);
    checkAchievements();
  }


  /* ---------- Boot ---------- */
  buildIsland();
  if (typeof upgradeInit === 'function') upgradeInit();
  applyWorld(save.world);
  if (typeof applyLevelTheme === 'function') applyLevelTheme(save.level, true);
  applyQuality();
  resize();
  addBase(); spawnIdleTower();
  camY = 3.4;
  var loadPct = 0;
  var loadIv = setInterval(function () {
    loadPct += 34;
    $('loading-fill').style.width = Math.min(loadPct, 100) + '%';
    if (loadPct >= 100) {
      clearInterval(loadIv);
      state = 'menu';
      showScreen('screen-menu');
      poki('gameLoadingFinished');
    }
  }, 140);
  requestAnimationFrame(animate);
})();
