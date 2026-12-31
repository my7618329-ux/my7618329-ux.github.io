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
    leaderboard: [], settings: { music:true, sfx:true, vibration:true, quality:'auto' }
  };
  try {
    var raw = localStorage.getItem(SAVE_KEY);
    if (raw) { var p = JSON.parse(raw); for (var k in p) save[k] = p[k]; }
  } catch (e) { /* incognito-safe */ }
  function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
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
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(46, 1, 0.1, 220);
  var hemi = new THREE.HemisphereLight(0xcfefff, 0x7ab648, 0.95); scene.add(hemi);
  var sun = new THREE.DirectionalLight(0xfff3d6, 1.15);
  sun.position.set(9, 16, 7); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -9; sun.shadow.camera.right = 9;
  sun.shadow.camera.top = 14; sun.shadow.camera.bottom = -6;
  sun.shadow.camera.far = 60; sun.shadow.bias = -0.0006;
  scene.add(sun); scene.add(sun.target);

  var BLOCK_H = 0.85, BASE_SIZE = 3.1, RANGE = 4.6;
  var worldGroup = new THREE.Group(); scene.add(worldGroup);
  var islandMats = {}, clouds = [], stars = null, planets = [];

  function mat(color, opts) { var m = new THREE.MeshLambertMaterial({ color: color }); if (opts) for (var k in opts) m[k] = opts[k]; return m; }
  function buildIsland() {
    while (worldGroup.children.length) worldGroup.remove(worldGroup.children[0]);
    clouds = []; planets = [];
    islandMats.grass = mat(0x58c94e); islandMats.rock = mat(0x9a6a4a); islandMats.cloud = mat(0xffffff, { transparent: true, opacity: 0.92 });
    var top = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.1, 0.9, 28), islandMats.grass);
    top.position.y = -0.45; top.receiveShadow = true; worldGroup.add(top);
    var rock = new THREE.Mesh(new THREE.ConeGeometry(4.05, 5.2, 28), islandMats.rock);
    rock.rotation.x = Math.PI; rock.position.y = -3.5; worldGroup.add(rock);
    var trunkM = mat(0x7a4a26), leafM = mat(0x2e9e4f), leaf2M = mat(0x37c978);
    [[-3.4,-2.6],[3.5,-2.4],[-3.7,1.8],[3.8,2.0],[0.4,-4.0]].forEach(function (pos, i) {
      var tree = new THREE.Group();
      var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 0.7, 8), trunkM); trunk.position.y = 0.35; tree.add(trunk);
      var leaf = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), i % 2 ? leafM : leaf2M);
      leaf.position.y = 1.15; leaf.castShadow = true; tree.add(leaf);
      tree.position.set(pos[0], 0, pos[1]); worldGroup.add(tree);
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
    document.body.className = 'world-' + id;
    scene.fog = new THREE.Fog(w.fog, 34, 95);
    hemi.color.setHex(w.hemiSky); hemi.groundColor.setHex(w.hemiGround);
    sun.color.setHex(w.sun); sun.intensity = w.sunI;
    if (islandMats.grass) {
      islandMats.grass.color.setHex(w.grass); islandMats.rock.color.setHex(w.rock);
      islandMats.cloud.color.setHex(w.cloud); islandMats.cloud.opacity = w.cloudO;
    }
    if (stars) stars.material.opacity = (id === 'galaxy') ? 0.95 : (id === 'neon' ? 0.5 : 0);
    planets.forEach(function (p) { if (p.geometry && p.geometry.type === 'SphereGeometry') p.visible = (id === 'galaxy'); });
  }

  /* Block textures per skin (cached) */
  var textureCache = {};
  function blockTexture(skin, colorIdx) {
    var key = skin.id + ':' + colorIdx;
    if (textureCache[key]) return textureCache[key];
    var base = skin.colors[colorIdx % skin.colors.length];
    var cv = document.createElement('canvas'); cv.width = cv.height = 256;
    var g = cv.getContext('2d');
    var grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, base); grad.addColorStop(1, shade(base, -28));
    g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
    g.fillStyle = skin.roof; g.fillRect(0, 0, 256, 20);                 // roof trim
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, 20, 256, 6);
    g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(0, 0, 10, 256); // edge highlight
    g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(246, 0, 10, 256);
    // windows
    for (var r = 0; r < 2; r++) for (var c = 0; c < 3; c++) {
      var x = 34 + c * 72, y = 52 + r * 92;
      g.fillStyle = 'rgba(0,0,0,0.28)'; roundRect(g, x - 4, y - 4, 52, 66, 8); g.fill();
      g.fillStyle = skin.win; roundRect(g, x, y, 44, 58, 6); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(x + 5, y + 5, 15, 48);
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x + 20, y, 4, 58); g.fillRect(x, y + 27, 44, 4);
    }
    var tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = 4; textureCache[key] = tex; return tex;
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
  function makeBlock(w, d, colorIdx) {
    var skin = skinById(save.skin);
    var tex = blockTexture(skin, colorIdx);
    var side = new THREE.MeshLambertMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: skin.glow * 0.55 });
    var top = new THREE.MeshLambertMaterial({ color: new THREE.Color(skin.roof), emissive: new THREE.Color(skin.roof), emissiveIntensity: skin.glow * 0.3 });
    var mesh = new THREE.Mesh(blockGeo, [side, side, top, top, side, side]);
    mesh.scale.set(w, BLOCK_H, d);
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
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
  var moveDir = 1, moveAxis = 'x', dropAnim = null, idleT = 0;
  var qualityLevel = 1; // 0 low 1 auto-ok 2 high

  function clearTower() {
    layers.forEach(function (l) { scene.remove(l.mesh); });
    falling.forEach(function (f) { scene.remove(f.mesh); });
    if (moving) scene.remove(moving.mesh);
    layers = []; falling = []; moving = null; dropAnim = null;
  }
  function addBase() {
    var mesh = makeBlock(BASE_SIZE, BASE_SIZE, 0);
    mesh.position.set(0, BLOCK_H / 2, 0); scene.add(mesh);
    layers.push({ mesh: mesh, w: BASE_SIZE, d: BASE_SIZE, x: 0, z: 0 });
  }
  function spawnMoving() {
    var top = layers[layers.length - 1];
    moveAxis = (layers.length % 2 === 1) ? 'x' : 'z';
    var mesh = makeBlock(top.w, top.d, layers.length);
    var y = layers.length * BLOCK_H + BLOCK_H / 2 + 0.55;
    mesh.position.set(moveAxis === 'x' ? -RANGE : top.x, y, moveAxis === 'z' ? -RANGE : top.z);
    scene.add(mesh);
    moving = { mesh: mesh, w: top.w, d: top.d };
    moveDir = 1;
  }
  function currentSpeed() {
    var base = mode === 'level' ? levelSpeed(currentLevel) : 2.4;
    return Math.min(base + height * 0.045, 7.2);
  }
  function startRun(level, endless) {
    clearTower(); addBase();
    mode = endless ? 'endless' : 'level';
    currentLevel = level || 1;
    score = 0; combo = 0; perfects = 0; runCoins = 0; height = 0; revived = false;
    camY = camTargetY = 1.6;
    spawnMoving();
    state = 'playing';
    showScreen(null); $('hud').classList.remove('hidden');
    $('hud-hint').classList.toggle('hidden', !hintShown);
    updateHUD();
    poki('gameplayStart');
  }
  function drop() {
    if (state !== 'playing' || !moving) return;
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
      falling.push({ mesh: moving.mesh, vx: axis === 'x' ? moveDir * 1.2 : 0, vz: axis === 'z' ? moveDir * 1.2 : 0, vy: 0, rx: 2.4, rz: 1.8, life: 2.2 });
      moving = null; combo = 0;
      vibrate(200); sfx.over();
      setTimeout(gameOver, 850);
      state = 'falling';
      return;
    }
    var perfect = Math.abs(delta) <= 0.2;
    var newW = moving.w, newD = moving.d, nx = top.x, nz = top.z;
    if (perfect) {
      combo++; perfects++; save.stats.perfects++;
      save.stats.bestCombo = Math.max(save.stats.bestCombo, combo);
      // regrow slightly on perfect streak
      var grow = Math.min(0.14, BASE_SIZE - size);
      if (grow > 0) { if (axis === 'x') newW += grow; else newD += grow; }
      moving.mesh.position[axis] = prev;
      glowRing(nx, y + BLOCK_H / 2, nz, Math.max(newW, newD) * 0.85);
      burst(nx, y + BLOCK_H / 2, nz, 26 + combo * 4, 0xffd166, 1.1);
      sfx.perfect(combo); vibrate(35);
      showCombo();
    } else {
      combo = 0; hideCombo();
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
    earnCoins(coins, true);
    save.stats.bestHeight = Math.max(save.stats.bestHeight, height);
    camTargetY = layers.length * BLOCK_H;
    updateHUD(); persist();
    if (mode === 'level' && height >= levelTarget(currentLevel)) { levelComplete(); return; }
    spawnMoving();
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
    save.leaderboard.push({ name: save.profile, score: score, height: height, mode: mode === 'level' ? 'Level ' + currentLevel : 'Endless', date: new Date().toISOString().slice(0, 10) });
    save.leaderboard.sort(function (a, b) { return b.score - a.score; });
    save.leaderboard = save.leaderboard.slice(0, 10);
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
    var bonus = 40 + currentLevel * 4;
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
    $('hud-combo-n').textContent = combo;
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
    } else {
      $('hud-level-label').textContent = '♾️ Endless';
      $('hud-target-label').textContent = 'Best ' + save.highest;
      $('hud-progress-fill').style.width = clamp(height / Math.max(save.highest, 20) * 100, 0, 100) + '%';
    }
  }
  var SCREENS = ['screen-loading','screen-menu','screen-levels','screen-skins','screen-worlds','screen-daily','screen-missions','screen-leaderboard','screen-settings','screen-help','screen-pause','screen-complete','screen-gameover','screen-ad'];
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
        if (!locked) btn.addEventListener('click', function () { sfx.click(); clearIdle(); startRun(n, false); });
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
    } else if (e.code === 'Escape' || e.code === 'KeyP') {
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
    $('hud').classList.add('hidden'); hideCombo();
    clearTower(); addBase(); spawnIdleTower();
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
  wire('btn-play', function () { sfx.click(); clearIdle(); startRun(save.level, false); });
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
    if (currentLevel >= 50) startRun(1, true); else startRun(currentLevel + 1, false);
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
          renderer.setPixelRatio(1); sun.castShadow = false;
        } else if (fps > 55 && qualityLevel === 0) {
          qualityLevel = 1;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); sun.castShadow = true;
        }
        fpsAcc = 0; fpsN = 0; fpsTimer = 0;
      }
    }
    idleT += dt;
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
      moving.mesh.position[moveAxis] = p;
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
    renderer.render(scene, camera);
  }

  /* ---------- Boot ---------- */
  buildIsland();
  applyWorld(save.world);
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
