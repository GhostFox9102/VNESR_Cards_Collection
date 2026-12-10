(function () {
  var W = CardSDK.gfx.width;
  var H = CardSDK.gfx.height;

  // ---------------------------------------------------------------------------
  // 1. 常量与调色板
  // ---------------------------------------------------------------------------
  var PALETTE = [
    '#f43f5e', // 0: 霓虹红
    '#fb923c', // 1: 烈焰橙
    '#facc15', // 2: 警示黄
    '#c084fc', // 3: 幻影紫
    '#38bdf8', // 4: 脉冲蓝
    '#22d3ee', // 5: DLC 反弹青
    '#ec4899', // 6: DLC 分裂品红
    '#f9a8d4'  // 7: DLC 散射粉
  ];

  var TYPE_NORMAL = 0;
  var TYPE_AIMED  = 1;
  var TYPE_PULSE  = 2;
  var TYPE_BOUNCE = 3;
  var TYPE_SPLIT  = 4;
  var TYPE_SHARD  = 5;
  var TYPE_BOMB   = 6;
  var TYPE_LASER  = 7;

  var MAX_BULLETS = 360;
  var MAX_PARTICLES = 120;
  var MAX_POPUPS = 16;
  var MAX_ITEMS = 12;
  var MAX_LASERS = 16;
  var MAX_EXPLOSIONS = 16;

  // 道具类型 ID：0~5 为本体基础道具，6+ 预留给 DLC 扩展道具
  var ITEM_SHIELD = 0; // 回复1次盾
  var ITEM_CLEAR  = 1; // 清空全屏弹幕
  var ITEM_INVULN = 2; // 短暂无敌 (5秒)
  var ITEM_SHRINK = 3; // 小小体型 (8秒)
  var ITEM_GROW   = 4; // 大大体型 (8秒)
  var ITEM_FRENZY   = 5; // 狂欢时刻·分数 (8秒 2x得分)
  var ITEM_COVER    = 6; // DLC: 掩体 (原地生成蓝墙，超60点则+100基础分)
  var ITEM_CARNIVAL = 7; // DLC: 狂欢时刻·弹幕 (冻结主表，1.5x速发射候选表10秒)

  var ITEM_DEFS = [
    { id: 0, tag: '+盾', name: '护盾回复', color: '#4ade80', dlc: false, weight: 20, desc: '立即恢复 1 点护盾（满盾时 +80 分）' },
    { id: 1, tag: '清',  name: '全屏清弹', color: '#38bdf8', dlc: false, weight: 16, desc: '瞬间清除场上所有活跃弹幕并加分' },
    { id: 2, tag: '敌',  name: '5秒无敌',  color: '#facc15', dlc: false, weight: 16, desc: '获得 5 秒金边无敌护体免疫伤害' },
    { id: 3, tag: '小',  name: '小小体型', color: '#22d3ee', dlc: false, weight: 18, desc: '8 秒内核心缩小至 0.6 倍易穿缝' },
    { id: 4, tag: '大',  name: '大大体型', color: '#fb923c', dlc: false, weight: 12, desc: '8 秒内体积放大至 1.6 倍高风险' },
    { id: 5, tag: '×2',  name: '狂欢时刻', color: '#c084fc', dlc: false, weight: 18, desc: '8 秒内时间与极限闪避得分翻倍' },
    { id: 6, tag: '墙',  name: '战术掩体', color: '#0ea5e9', dlc: true,  weight: 16, desc: 'DLC：原地生成蓝墙(超60格+100分)' },
    { id: 7, tag: '弹',  name: '狂欢·弹幕', color: '#e879f9', dlc: true,  weight: 14, desc: 'DLC：冻结主表，1.5x速射候选表10s' }
  ];

  // 无尽模式肉鸽强化池
  var ROGUE_UPGRADES = [
    { id: 0, name: '引擎超频', color: '#38bdf8', desc: '移动速度永久 +15%' },
    { id: 1, name: '微缩核心', color: '#22d3ee', desc: '受击判定半径 -12%（最低0.55x）' },
    { id: 2, name: '磁能擦弹', color: '#facc15', desc: '擦弹光环+22%（上限200%）' },
    { id: 3, name: '贪婪协议', color: '#c084fc', desc: '全局得分+25%   弹速+10%(双刃剑)' },
    { id: 4, name: '护盾扩容', color: '#4ade80', desc: '上限+1(满5后溢盾+10分)' },
    { id: 5, name: '纳米修复', color: '#34d399', desc: '立即恢复最多 2 点护盾' },
    { id: 6, name: '补给空投', color: '#fb923c', desc: '每波额外多投放 +1 个道具' },
    { id: 7, name: '时滞护膜', color: '#f472b6', desc: '无敌与增益持续时间 +25%' },
    { id: 8, name: '时空阻尼', color: '#60a5fa', desc: '弹幕速度-20%（可叠加，上限200%）' }
  ];

  // 无尽模式开局难度词条
  var ENDLESS_MOD_DEFS = [
    { id: 0, name: '超频弹速', color: '#f43f5e', bonus: 0.25, unique: false, desc: '弹幕速度+25% | 得分+25%' },
    { id: 1, name: '密集弹幕', color: '#fb923c', bonus: 0.30, unique: false, desc: '弹药总量+30% | 得分+30%' },
    { id: 2, name: '脆弱护盾', color: '#facc15', bonus: 0.40, unique: false, desc: '初始仅1点盾  | 得分+40%' },
    { id: 3, name: '禁绝补给', color: '#a855f7', bonus: 0.35, unique: false, desc: '禁用场内道具 | 得分+35%' },
    { id: 4, name: '急速射频', color: '#38bdf8', bonus: 0.25, unique: false, desc: '射频加快20%  | 得分+25%' },
    { id: 5, name: '无掩体战', color: '#ec4899', bonus: 0.20, unique: false, desc: '移除场内掩体 | 得分+20%' },
    { id: 6, name: '移动补给', color: '#2dd4bf', bonus: 0.20, unique: false, desc: '道具反弹3次  | 得分+20%' },
    { id: 7, name: '双人舞',   color: '#f43f5e', bonus: 2.00, unique: true,  desc: '5盾/上限10  | 得分+200%' }
  ];

  var BULLET_DEFS = [
    { id: 0, name: '直线常规弹', color: '#f43f5e', r: 5, dlc: false, desc: '沿固定方向直线飞行的基础弹幕' },
    { id: 1, name: '预判狙击弹', color: '#facc15', r: 5, dlc: false, desc: '高速射向场地中心扇区的高威胁弹' },
    { id: 2, name: '加速脉冲弹', color: '#38bdf8', r: 5, dlc: false, desc: '飞行途中速度持续递增的蓝色脉冲' },
    { id: 3, name: '异变反弹弹', color: '#22d3ee', r: 6, dlc: true,  desc: 'DLC：撞击屏幕四壁可连续反弹 2 次' },
    { id: 4, name: '异变分裂弹', color: '#ec4899', r: 7, dlc: true,  desc: 'DLC：触壁后炸裂为 4 枚高速碎片' },
    { id: 5, name: '裂变散射弹', color: '#f9a8d4', r: 3, dlc: true,  desc: 'DLC：由分裂弹炸裂产生的高速子弹' },
    { id: 6, name: '异变爆炸弹', color: '#f97316', r: 7, dlc: true,  desc: 'DLC：撞任意墙或同类即爆产生AOE' },
    { id: 7, name: '终极射线弹', color: '#ef4444', r: 5, dlc: true,  desc: 'DLC：灭绝死光帧伤激光，无视受击无敌' }
  ];
  var CELL_SIZE = 16;
  var GRID_COLS = 40; // 640 / 16
  var GRID_ROWS = 22; // 352 / 16
  var MAX_OBSTACLE_AREA = W * H * 0.10; // 至多占整个场地的 10%

  // L(4格), I(4格), T(4格), T(5格) 形状模板
  var SHAPE_TEMPLATES = [
    [[0,0],[0,1],[0,2],[1,2]],         // L (4格)
    [[0,0],[1,0],[2,0],[3,0]],         // I (4格)
    [[0,0],[1,0],[2,0],[1,1]],         // T (4格)
    [[0,0],[1,0],[2,0],[1,1],[1,2]]    // T (5格)
  ];
  var MAX_SHIELD = 3;
  var BASE_STAGES = 5;
  var TOTAL_CAMPAIGN_STAGES = 10;

  var STAGE_DEFS = [
    { name: '01 · 霓虹初现', short: '初现', ammo: 36,  interval: 0.44, speedMin: 95,  speedMax: 130, dlc: false, weights: [100, 0, 0, 0, 0, 0, 0, 0] },
    { name: '02 · 交叉火力', short: '交叉', ammo: 52,  interval: 0.36, speedMin: 105, speedMax: 148, dlc: false, weights: [65, 35, 0, 0, 0, 0, 0, 0] },
    { name: '03 · 脉冲加速', short: '脉冲', ammo: 68,  interval: 0.31, speedMin: 110, speedMax: 162, dlc: false, weights: [50, 25, 25, 0, 0, 0, 0, 0] },
    { name: '04 · 矩阵风暴', short: '矩阵', ammo: 84,  interval: 0.26, speedMin: 120, speedMax: 178, dlc: false, weights: [40, 30, 30, 0, 0, 0, 0, 0] },
    { name: '05 · 本体终局', short: '终局', ammo: 105, interval: 0.22, speedMin: 132, speedMax: 195, dlc: false, weights: [34, 33, 33, 0, 0, 0, 0, 0] },
    { name: '06 · 异变跳弹', short: '跳弹', ammo: 90,  interval: 0.27, speedMin: 118, speedMax: 168, dlc: true,  weights: [30, 15, 10, 45, 0, 0, 0, 0] },
    { name: '07 · 蓝墙裂变', short: '蓝墙', ammo: 100, interval: 0.25, speedMin: 122, speedMax: 175, dlc: true,  weights: [25, 15, 15, 10, 35, 0, 0, 0] },
    { name: '08 · 爆裂矩阵', short: '爆裂', ammo: 120, interval: 0.22, speedMin: 128, speedMax: 185, dlc: true,  weights: [16, 12, 12, 20, 18, 0, 22, 0] },
    { name: '09 · 激光过载', short: '激光', ammo: 140, interval: 0.20, speedMin: 135, speedMax: 198, dlc: true,  weights: [12, 12, 12, 18, 16, 0, 16, 14] },
    { name: '10 · 霓虹终焉', short: '终焉', ammo: 170, interval: 0.17, speedMin: 145, speedMax: 215, dlc: true,  weights: [10, 12, 12, 16, 16, 0, 18, 16] }
  ];

  // ---------------------------------------------------------------------------
  // 2. 游戏状态与对象池
  // ---------------------------------------------------------------------------
  var state = 'TITLE'; // 'TITLE' | 'STAGE_SELECT' | 'PLAYING' | 'STAGE_CLEAR' | 'BASE_CLEAR' | 'VICTORY' | 'GAMEOVER'
  var seedPhrase = 'ND-2026';
  var masterHex = '0x0000000000000000';
  var stageHex = '0x00000000';

  var dlcConfig = null;
  var endlessUnlocked = false;
  var unlockedStage = 1; // 1..10 持久化最高解锁关数
  var titleCursor = 0;   // 0: 开始闯关, 1: 选择关卡, 2: 无尽模式, 3: 档案图鉴
  var codexTab = 0;      // 0: 弹幕图鉴, 1: 道具图鉴
  var codexBullets = {};
  var codexItems = {};
  var cursorStage = 1;   // 选关界面光标 1..10
  var isEndless = false;
  var endlessModFlags = [false, false, false, false, false, false, false, false];
  var endlessModCursor = 0;
  var endlessModScoreMult = 1.0;
  var rogueSpeedMult = 1.0;
  var rogueSizeMult = 1.0;
  var rogueGrazeMult = 1.0;
  var rogueScoreMult = 1.0;
  var rogueBulletSpeedMult = 1.0;
  var rogueBulletSlowBonus = 0;
  var cheatInputMode = false;
  var cheatSeqIndex = 0;
  var CHEAT_SEQ = ['UP', 'UP', 'DOWN', 'DOWN', 'LEFT', 'RIGHT', 'LEFT', 'RIGHT', 'B', 'A', 'B', 'A'];
  var goldenAgeActive = false;
  var volumeLevel = 5; // 0..10, default 5 (current baseline ~8)
  var volumeSliderOpen = false;
  var volumeDragging = false;
  function applyMasterVolume() {
    var norm = Math.max(0, Math.min(1, volumeLevel / 10));
    if (CardSDK.audio && typeof CardSDK.audio.setMasterVolume === 'function') {
      CardSDK.audio.setMasterVolume(norm);
    }
  }
  function setVolumeLevel(lvl, playTick) {
    var next = Math.max(0, Math.min(10, Math.round(lvl)));
    if (next !== volumeLevel) {
      volumeLevel = next;
      applyMasterVolume();
      CardSDK.storage.save('volume_level', volumeLevel);
      if (playTick && CardSDK.audio && typeof CardSDK.audio.playSynth === 'function') {
        CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 420 + volumeLevel * 45, durationSec: 0.04, volume: 0.22 });
      }
    }
  }
  var bgmTracks = { idle: null, build_up: null, loop: null, end_time: null };
  var bgmMode = 'none';
  var bgmLoopTimer = 0;
  var bgmEndTimePlayed = false;
  var BGM_LOOP_DURATION = (1792 / 24) / 120 * 60;
  var shieldDurability = 1;
  var rogueMaxShieldBonus = 0;
  var rogueShieldOverflowBonus = 0;
  var rogueExtraItems = 0;
  var rogueBuffMult = 1.0;
  var roguePickedCount = 0;
  var rogueChoices = [];
  var rogueCursor = 0;
  var nextAmmoTable = [];
  var nextObstacles = [];
  var nextItemTable = [];
  var nextStageInterval = 0.25;
  var nextStageHex = '0x00000000';

  var currentStage = 1;
  var score = 0;
  var bestScore = 0;
  var bestEndlessScore = 0;
  var bestEndlessWave = 0;
  var grazeCount = 0;

  var px = W / 2;
  var py = H / 2;
  var shockVx = 0;
  var shockVy = 0;
  var p2Active = false;
  var p2x = W / 2 + 48;
  var p2y = H / 2;
  var p2ShockVx = 0;
  var p2ShockVy = 0;

  // VNESR 局域网 P2 联机同步状态
  var netPeerCount = 1;
  var remoteP2Joined = false;
  var remoteP2Input = { ax: 0, ay: 0, focus: false, ttl: 0 };
  var netSnapTimer = 0;
  var netSnapSeq = 0;
  var netJoinPingTimer = 0;
  var shields = MAX_SHIELD;
  var invulnTimer = 0;
  var itemInvulnTimer = 0;
  var sizeTimer = 0;
  var sizeMode = 0; // 0:正常, -1:小小(0.6x), 1:大大(1.6x)
  var frenzyTimer = 0;
  var stageHits = 0;
  var shakeTimer = 0;
  var chromaticTimer = 0;
  var stateTimer = 0;
  var bgScroll = 0;

  var obstacles = []; // { x, y, w, h, active }
  var itemTable = []; // [x, y, itemId, triggerAmmoIdx, isDlc]
  var itemTableIdx = 0;
  var ammoTable = [];
  var ammoIndex = 0;
  var candidateAmmoTables = [];
  var nextCandidateAmmoTables = [];
  var carnivalTimer = 0;
  var carnivalTable = null;
  var carnivalIndex = 0;
  var carnivalSpawnTimer = 0;
  var tableGenSerial = 1;
  var spawnTimer = 0;
  var stageInterval = 0.3;

  var bulletPool = [];
  var activeBulletCount = 0;
  for (var bi = 0; bi < MAX_BULLETS; bi++) {
    bulletPool.push({
      active: false, x: 0, y: 0, vx: 0, vy: 0, speed: 0,
      r: 4, color: '#f43f5e', type: TYPE_NORMAL, bouncesLeft: 0, age: 0, grazed: false
    });
  }

  var particlePool = [];
  for (var pi = 0; pi < MAX_PARTICLES; pi++) {
    particlePool.push({
      active: false, x: 0, y: 0, vx: 0, vy: 0,
      life: 0, maxLife: 1, size: 2, color: '#38bdf8'
    });
  }

  var laserPool = [];
  var activeLaserCount = 0;
  for (var li = 0; li < MAX_LASERS; li++) {
    laserPool.push({
      active: false, x1: 0, y1: 0, x2: 0, y2: 0,
      dirX: 1, dirY: 0, startX: 0, startY: 0, targetX: 0, targetY: 0,
      curX: 0, curY: 0, recoil: 0, jawOpen: 0, widthScale: 0,
      timer: 0, warnSec: 0.90, beamSec: 0.42, halfW: 10,
      fired: false, grazed: false, color: '#ef4444'
    });
  }

  var explosionPool = [];
  for (var ei = 0; ei < MAX_EXPLOSIONS; ei++) {
    explosionPool.push({ active: false, x: 0, y: 0, maxR: 44, life: 0, maxLife: 0.32, color: '#f97316' });
  }

  var itemPool = [];
  for (var ii = 0; ii < MAX_ITEMS; ii++) {
    itemPool.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, bouncesLeft: 0, moving: false, id: 0, life: 0, maxLife: 10, pulse: 0 });
  }

  var popupPool = [];
  for (var qi = 0; qi < MAX_POPUPS; qi++) {
    popupPool.push({ active: false, x: 0, y: 0, text: '', color: '#facc15', life: 0, maxLife: 0.6 });
  }

  // ---------------------------------------------------------------------------
  // 3. Hex 种子派生与八维弹药数表生成器
  // ---------------------------------------------------------------------------
  function normalizeNdSeed(raw) {
    if (raw === null || raw === undefined) return null;
    var s = String(raw).trim().toUpperCase().replace(/^ND-+/, '');
    s = s.replace(/[^A-Z0-9]/g, '');
    if (!s) return null;
    return 'ND-' + s;
  }

  function updateMasterHex(phrase) {
    seedPhrase = normalizeNdSeed(phrase) || 'ND-2026';
    masterHex = CardSDK.world.hashStringToHex64(seedPhrase);
  }

  function deriveStageSeed(stageNum, endlessFlag, tableVariant) {
    var nibbleOffset = ((stageNum - 1) * 2) % 13;
    var slice = CardSDK.world.extractHexSlice(masterHex, nibbleOffset, 4);
    var modeSalt = endlessFlag ? 0x51a7f00d : 0x13572468;
    var v = tableVariant || 0;
    var variantSalt = v > 0 ? Math.imul(v, 0x9e3779b1) : 0;
    var mixed = CardSDK.world.splitMix32((slice.seed ^ (stageNum * 2654435761) ^ modeSalt ^ variantSalt) >>> 0);
    if (v === 0) {
      stageHex = '0x' + mixed.toString(16).toUpperCase().padStart(8, '0');
    }
    CardSDK.rng.setSeed(mixed);
    return mixed;
  }

  function pickWeightedType(weights) {
    var total = 0;
    for (var i = 0; i < weights.length; i++) total += weights[i];
    if (total <= 0) return TYPE_NORMAL;
    var roll = CardSDK.rng.float() * total;
    var acc = 0;
    for (var j = 0; j < weights.length; j++) {
      acc += weights[j];
      if (roll < acc) return j;
    }
    return TYPE_NORMAL;
  }

  function getStageConfig(stageNum, endlessFlag, rollAmmo) {
    if (!endlessFlag) {
      return STAGE_DEFS[Math.max(0, Math.min(STAGE_DEFS.length - 1, stageNum - 1))];
    }
    var w = stageNum;
    var useDlc = !!dlcConfig;
    var weights = useDlc ? [14, 14, 12, 16, 16, 0, 14, 14] : [35, 35, 30, 0, 0, 0, 0, 0];
    var baseAmmo = rollAmmo ? CardSDK.rng.int(64, 256) : (ammoTable.length || 128);
    if (endlessModFlags[1]) baseAmmo = Math.round(baseAmmo * 1.30);
    var baseInterval = Math.max(0.11, 0.23 - w * 0.01);
    if (endlessModFlags[4]) baseInterval = Math.max(0.075, baseInterval * 0.80);
    return {
      name: '无尽波次 W-' + w,
      short: 'W-' + w,
      ammo: baseAmmo,
      interval: baseInterval,
      speedMin: Math.min(210, 130 + w * 5),
      speedMax: Math.min(290, 190 + w * 7),
      dlc: useDlc,
      weights: weights
    };
  }

  function generateStageAmmoTable(stageNum, endlessFlag, tableVariant) {
    deriveStageSeed(stageNum, endlessFlag, tableVariant || 0);
    var cfg = getStageConfig(stageNum, endlessFlag, true);
    stageInterval = cfg.interval;

    var table = [];
    var count = cfg.ammo;

    for (var i = 0; i < count; i++) {
      var typeId = pickWeightedType(cfg.weights);
      var allowFourSides = stageNum >= 2 || endlessFlag;
      var edge = allowFourSides ? CardSDK.rng.int(0, 3) : CardSDK.rng.int(0, 1) * 2;

      var bx = 0;
      var by = 0;
      var baseAngle = 0;

      if (edge === 0) {
        bx = 6;
        by = CardSDK.rng.int(24, H - 24);
        baseAngle = (CardSDK.rng.float() - 0.5) * 0.9;
      } else if (edge === 2) {
        bx = W - 6;
        by = CardSDK.rng.int(24, H - 24);
        baseAngle = Math.PI + (CardSDK.rng.float() - 0.5) * 0.9;
      } else if (edge === 1) {
        bx = CardSDK.rng.int(24, W - 24);
        by = 6;
        baseAngle = Math.PI / 2 + (CardSDK.rng.float() - 0.5) * 0.9;
      } else {
        bx = CardSDK.rng.int(24, W - 24);
        by = H - 6;
        baseAngle = -Math.PI / 2 + (CardSDK.rng.float() - 0.5) * 0.9;
      }

      if (typeId === TYPE_AIMED) {
        var targetX = W / 2 + (CardSDK.rng.float() - 0.5) * 160;
        var targetY = H / 2 + (CardSDK.rng.float() - 0.5) * 100;
        baseAngle = Math.atan2(targetY - by, targetX - bx);
      }

      var dirX = Math.cos(baseAngle);
      var dirY = Math.sin(baseAngle);
      var speed = CardSDK.rng.int(cfg.speedMin, cfg.speedMax);
      var size = CardSDK.rng.int(4, 6);
      var colorIdx = CardSDK.rng.int(0, 3);

      if (typeId === TYPE_AIMED) {
        speed = Math.round(speed * 1.15);
        size = 5;
        colorIdx = 2;
      } else if (typeId === TYPE_PULSE) {
        speed = Math.round(speed * 0.78);
        size = 5;
        colorIdx = 4;
      } else if (typeId === TYPE_BOUNCE) {
        size = 6;
        colorIdx = 5;
      } else if (typeId === TYPE_SPLIT) {
        size = 7;
        colorIdx = 6;
      } else if (typeId === TYPE_BOMB) {
        speed = Math.round(speed * 0.88);
        size = 7;
        colorIdx = 1;
      } else if (typeId === TYPE_LASER) {
        size = 5;
        colorIdx = 0;
      }

      table.push([bx, by, dirX, dirY, speed, size, colorIdx, typeId]);
    }
    return table;
  }

  function generateCandidateAmmoTables(stageNum, endlessFlag, count) {
    var list = [];
    for (var i = 0; i < count; i++) {
      list.push(generateStageAmmoTable(stageNum, endlessFlag, tableGenSerial++));
    }
    return list;
  }


  function rotateShapeCells(cells, rot) {
    var out = [];
    for (var i = 0; i < cells.length; i++) {
      var cx = cells[i][0];
      var cy = cells[i][1];
      if (rot === 1) out.push([-cy, cx]);
      else if (rot === 2) out.push([-cx, -cy]);
      else if (rot === 3) out.push([cy, -cx]);
      else out.push([cx, cy]);
    }
    return out;
  }

  function generateStageObstacles(stageNum, endlessFlag) {
    obstacles = [];
    // 掩体仅从第 2 关开始出现（无尽模式全波次可用）
    if (!endlessFlag && stageNum < 2) return;
    if (endlessFlag && endlessModFlags[5]) return;

    // 使用当前关卡派生后的 RNG 确定性生成障碍块
    var targetPieces = Math.min(8, 3 + Math.floor(stageNum / 2));
    if (endlessFlag) targetPieces = Math.min(9, 4 + Math.floor(stageNum / 2));

    var occupied = [];
    for (var r = 0; r < GRID_ROWS; r++) {
      occupied.push(new Uint8Array(GRID_COLS));
    }

    var totalCellsPlaced = 0;
    var maxCellsBudget = 60; // 总预算削减至 60 格
    var attempts = 0;
    var placedPieces = 0;

    while (placedPieces < targetPieces && attempts < 140) {
      attempts++;
      var tpl = SHAPE_TEMPLATES[CardSDK.rng.int(0, SHAPE_TEMPLATES.length - 1)];
      if (totalCellsPlaced + tpl.length > maxCellsBudget) continue;

      var rot = CardSDK.rng.int(0, 3);
      var cells = rotateShapeCells(tpl, rot);
      var ox = CardSDK.rng.int(3, GRID_COLS - 4);
      var oy = CardSDK.rng.int(4, GRID_ROWS - 3);

      var valid = true;
      var absCells = [];

      for (var i = 0; i < cells.length; i++) {
        var gx = ox + cells[i][0];
        var gy = oy + cells[i][1];

        // 留出四周刷弹安全边距与顶部 HUD 区域
        if (gx < 3 || gx >= GRID_COLS - 3 || gy < 4 || gy >= GRID_ROWS - 2) {
          valid = false;
          break;
        }

        // 留出中心玩家出生安全区 (半径 52px)
        var wx = gx * CELL_SIZE + CELL_SIZE * 0.5;
        var wy = gy * CELL_SIZE + CELL_SIZE * 0.5;
        var cdx = wx - W / 2;
        var cdy = wy - H / 2;
        if (cdx * cdx + cdy * cdy < 52 * 52) {
          valid = false;
          break;
        }

        // 确保不与已有障碍块首尾相接，保持至少 2 格 (32px) 间距
        for (var dy = -2; dy <= 2; dy++) {
          for (var dx = -2; dx <= 2; dx++) {
            var nx = gx + dx;
            var ny = gy + dy;
            if (nx >= 0 && nx < GRID_COLS && ny >= 0 && ny < GRID_ROWS && occupied[ny][nx] === 1) {
              valid = false;
              break;
            }
          }
          if (!valid) break;
        }
        if (!valid) break;
        absCells.push([gx, gy]);
      }

      if (!valid) continue;

      for (var j = 0; j < absCells.length; j++) {
        var agx = absCells[j][0];
        var agy = absCells[j][1];
        occupied[agy][agx] = 1;
        var startReflectStage = (dlcConfig && dlcConfig.reflectiveWallsStartStage) ? dlcConfig.reflectiveWallsStartStage : 7;
        var useReflective = !!dlcConfig && (endlessFlag || stageNum >= startReflectStage);
        obstacles.push({
          x: agx * CELL_SIZE,
          y: agy * CELL_SIZE,
          w: CELL_SIZE,
          h: CELL_SIZE,
          kind: useReflective ? 'reflective' : 'normal',
          active: true
        });
        totalCellsPlaced++;
      }
      placedPieces++;
    }
  }


  function pickItemDef(allowDlc) {
    var pool = [];
    var total = 0;
    for (var i = 0; i < ITEM_DEFS.length; i++) {
      var d = ITEM_DEFS[i];
      if (d.dlc && !allowDlc) continue;
      pool.push(d);
      total += d.weight;
    }
    if (dlcConfig && Array.isArray(dlcConfig.dlcItems) && allowDlc) {
      for (var j = 0; j < dlcConfig.dlcItems.length; j++) {
        var dd = dlcConfig.dlcItems[j];
        pool.push(dd);
        total += (dd.weight || 15);
      }
    }
    var roll = CardSDK.rng.float() * total;
    var acc = 0;
    for (var k = 0; k < pool.length; k++) {
      acc += (pool[k].weight || 15);
      if (roll < acc) return pool[k];
    }
    return ITEM_DEFS[0];
  }

  function generateStageItemTable(stageNum, endlessFlag) {
    itemTable = [];
    itemTableIdx = 0;
    if (endlessFlag && endlessModFlags[3]) return;
    var totalAmmo = ammoTable.length;
    var itemCount = Math.min(5, 2 + Math.floor(stageNum / 3));
    if (endlessFlag) itemCount = Math.min(7, 4 + rogueExtraItems);
    var allowDlc = !!dlcConfig && (endlessFlag || stageNum > BASE_STAGES);

    for (var i = 0; i < itemCount; i++) {
      var def = pickItemDef(allowDlc);
      var ix = CardSDK.rng.int(64, W - 64);
      var iy = CardSDK.rng.int(72, H - 48);
      // 均分刷新节点，带少量种子扰动
      var baseTrigger = Math.floor(((i + 0.5) / itemCount) * totalAmmo);
      var jitter = CardSDK.rng.int(-3, 3);
      var triggerIdx = Math.max(4, Math.min(totalAmmo - 4, baseTrigger + jitter));
      itemTable.push([ix, iy, def.id, triggerIdx, def.dlc ? 1 : 0]);
    }
    itemTable.sort(function (a, b) { return a[3] - b[3]; });
  }

  function drawItemIcon(x, y, pr, itemId, colorHex) {
    // 外层统一发光底环
    CardSDK.gfx.fillCircle(x, y, pr + 3, colorHex, 0.22);
    CardSDK.gfx.strokeCircle(x, y, pr, colorHex, 1.5, 0.95);

    if (itemId === ITEM_SHIELD) {
      // 绿盾十字图标
      CardSDK.gfx.fillRect(x - 5, y - 1.5, 10, 3, '#ecfdf5', 0.95);
      CardSDK.gfx.fillRect(x - 1.5, y - 5, 3, 10, '#ecfdf5', 0.95);
    } else if (itemId === ITEM_CLEAR) {
      // 冰蓝八向清弹冲击波
      for (var k = 0; k < 4; k++) {
        var ang = k * Math.PI * 0.25;
        var dx = Math.cos(ang) * 6;
        var dy = Math.sin(ang) * 6;
        CardSDK.gfx.drawLine(x - dx, y - dy, x + dx, y + dy, '#e0f2fe', 1.6, 0.95);
      }
      CardSDK.gfx.fillCircle(x, y, 2.5, '#ffffff', 1);
    } else if (itemId === ITEM_INVULN) {
      // 金色无敌菱形星核
      CardSDK.gfx.drawLine(x, y - 7, x + 6, y, '#fef08a', 1.8, 1);
      CardSDK.gfx.drawLine(x + 6, y, x, y + 7, '#fef08a', 1.8, 1);
      CardSDK.gfx.drawLine(x, y + 7, x - 6, y, '#fef08a', 1.8, 1);
      CardSDK.gfx.drawLine(x - 6, y, x, y - 7, '#fef08a', 1.8, 1);
      CardSDK.gfx.fillCircle(x, y, 2.5, '#ffffff', 1);
    } else if (itemId === ITEM_SHRINK) {
      // 青色向内收缩箭头
      CardSDK.gfx.drawLine(x - 6, y - 6, x - 2, y - 2, '#cffafe', 1.6, 1);
      CardSDK.gfx.drawLine(x + 6, y - 6, x + 2, y - 2, '#cffafe', 1.6, 1);
      CardSDK.gfx.drawLine(x - 6, y + 6, x - 2, y + 2, '#cffafe', 1.6, 1);
      CardSDK.gfx.drawLine(x + 6, y + 6, x + 2, y + 2, '#cffafe', 1.6, 1);
      CardSDK.gfx.fillCircle(x, y, 2, '#ffffff', 1);
    } else if (itemId === ITEM_GROW) {
      // 橙色向外扩张方框与斜线
      CardSDK.gfx.strokeRect(x - 4.5, y - 4.5, 9, 9, '#ffedd5', 1.5, 0.95);
      CardSDK.gfx.drawLine(x - 7, y - 7, x - 4, y - 4, '#fed7aa', 1.5, 1);
      CardSDK.gfx.drawLine(x + 7, y - 7, x + 4, y - 4, '#fed7aa', 1.5, 1);
      CardSDK.gfx.drawLine(x - 7, y + 7, x - 4, y + 4, '#fed7aa', 1.5, 1);
      CardSDK.gfx.drawLine(x + 7, y + 7, x + 4, y + 4, '#fed7aa', 1.5, 1);
    } else if (itemId === ITEM_FRENZY) {
      // 紫罗兰狂欢双环
      CardSDK.gfx.strokeCircle(x - 2.5, y, 3.8, '#f3e8ff', 1.5, 0.95);
      CardSDK.gfx.strokeCircle(x + 2.5, y, 3.8, '#f3e8ff', 1.5, 0.95);
    } else if (itemId === ITEM_COVER) {
      // 蓝墙掩体 2x2 砖块图标
      CardSDK.gfx.fillRect(x - 5.5, y - 5.5, 5, 5, '#bae6fd', 0.95);
      CardSDK.gfx.fillRect(x + 0.5, y - 5.5, 5, 5, '#7dd3fc', 0.95);
      CardSDK.gfx.fillRect(x - 5.5, y + 0.5, 5, 5, '#7dd3fc', 0.95);
      CardSDK.gfx.fillRect(x + 0.5, y + 0.5, 5, 5, '#bae6fd', 0.95);
    } else if (itemId === ITEM_CARNIVAL) {
      // 霓虹洋红三联弹幕箭头图标
      CardSDK.gfx.drawLine(x - 5, y + 4, x - 5, y - 4, '#fae8ff', 1.6, 1);
      CardSDK.gfx.drawLine(x, y + 5, x, y - 6, '#ffffff', 1.8, 1);
      CardSDK.gfx.drawLine(x + 5, y + 4, x + 5, y - 4, '#fae8ff', 1.6, 1);
      CardSDK.gfx.fillCircle(x, y - 6, 2, '#f0abfc', 1);
    }
  }

  function spawnItemPickup(x, y, itemId) {
    for (var i = 0; i < MAX_ITEMS; i++) {
      var it = itemPool[i];
      if (!it.active) {
        it.active = true;
        it.id = itemId;
        it.pulse = 0;
        if (isEndless && endlessModFlags[6]) {
          // 移动补给：以和弹幕同样的方式从四边发射入场，碰墙反弹，场地边缘反弹3次后消失
          var edge = CardSDK.rng.int(0, 3);
          var ang = 0;
          if (edge === 0) {
            it.x = 12; it.y = CardSDK.rng.int(36, H - 36);
            ang = (CardSDK.rng.float() - 0.5) * 0.9;
          } else if (edge === 2) {
            it.x = W - 12; it.y = CardSDK.rng.int(36, H - 36);
            ang = Math.PI + (CardSDK.rng.float() - 0.5) * 0.9;
          } else if (edge === 1) {
            it.x = CardSDK.rng.int(36, W - 36); it.y = 12;
            ang = Math.PI / 2 + (CardSDK.rng.float() - 0.5) * 0.9;
          } else {
            it.x = CardSDK.rng.int(36, W - 36); it.y = H - 12;
            ang = -Math.PI / 2 + (CardSDK.rng.float() - 0.5) * 0.9;
          }
          var spd = CardSDK.rng.int(95, 140);
          it.vx = Math.cos(ang) * spd;
          it.vy = Math.sin(ang) * spd;
          it.bouncesLeft = 3;
          it.moving = true;
          it.maxLife = 35.0;
          it.life = it.maxLife;
        } else {
          it.x = x;
          it.y = y;
          it.vx = 0;
          it.vy = 0;
          it.bouncesLeft = 0;
          it.moving = false;
          it.maxLife = 10.0;
          it.life = it.maxLife;
        }
        return it;
      }
    }
    return null;
  }

  function unlockBulletCodex(typeId) {
    var key = String(typeId);
    if (!codexBullets[key]) {
      codexBullets[key] = true;
      CardSDK.storage.save('codex_bullets', codexBullets);
    }
  }

  function unlockItemCodex(itemId) {
    var key = String(itemId);
    if (!codexItems[key]) {
      codexItems[key] = true;
      CardSDK.storage.save('codex_items', codexItems);
    }
  }

  function countUnlocked(mapObj, maxCount) {
    var c = 0;
    for (var i = 0; i < maxCount; i++) {
      if (mapObj[String(i)]) c++;
    }
    return c;
  }

  function setBgmMode(mode, loopFlag, vol) {
    if (!CardSDK.audio || typeof CardSDK.audio.playChipBgm !== 'function') return;
    var trk = bgmTracks[mode];
    if (!trk) {
      if (typeof CardSDK.audio.stopChipBgm === 'function') CardSDK.audio.stopChipBgm(0.15);
      bgmMode = mode;
      return;
    }
    CardSDK.audio.playChipBgm(trk, { volume: vol || 0.48, loop: !!loopFlag, fadeInSec: 0.02 });
    bgmMode = mode;
  }

  function updateBgmState(dt) {
    if (state !== 'GAMEOVER') {
      bgmEndTimePlayed = false;
    }
    if (state === 'TITLE' || state === 'STAGE_SELECT' || state === 'ENDLESS_MODS' ||
        state === 'WAITING_P2' || state === 'CODEX' || state === 'CHANGELOG') {
      if (bgmMode !== 'idle') setBgmMode('idle', true, 0.50);
      return;
    }
    if (state === 'GAMEOVER') {
      if (!bgmEndTimePlayed) {
        bgmEndTimePlayed = true;
        setBgmMode('end_time', false, 0.54);
      }
      return;
    }
    // PLAYING / STAGE_CLEAR / ROGUELIKE_PICK / BASE_CLEAR / VICTORY
    if (carnivalTimer > 0) {
      if (bgmMode !== 'loop') {
        bgmLoopTimer = 0;
        setBgmMode('loop', false, 0.52);
        return;
      }
    }
    if (bgmMode === 'loop') {
      bgmLoopTimer += dt;
      if (bgmLoopTimer >= BGM_LOOP_DURATION) {
        if (carnivalTimer > 0) {
          bgmLoopTimer = 0;
          setBgmMode('loop', false, 0.52);
        } else {
          bgmLoopTimer = 0;
          setBgmMode('build_up', true, 0.48);
        }
      }
      return;
    }
    if (bgmMode !== 'build_up') {
      setBgmMode('build_up', true, 0.48);
    }
  }

  function getScoreMult() {
    var base = (frenzyTimer > 0 ? 2 : 1) * (carnivalTimer > 0 ? 4 : 1);
    return base * (isEndless ? rogueScoreMult * endlessModScoreMult : 1.0);
  }

  function consumeShieldHit() {
    shieldDurability -= 1;
    if (shieldDurability <= 0) {
      shields -= 1;
      shieldDurability = shields > 0 ? (goldenAgeActive ? 3 : 1) : 0;
    }
  }

  function applyItemEffect(itemId) {
    unlockItemCodex(itemId);
    var def = ITEM_DEFS[itemId] || ITEM_DEFS[0];
    if (itemId === ITEM_SHIELD) {
      var maxShNow = getMaxShields();
      if (shields < maxShNow) {
        shields += 1;
        spawnPopup(px, py - 16, '+1 护盾', def.color);
      } else {
        var multNow = getScoreMult();
        var overflowExtra = isEndless ? rogueShieldOverflowBonus : 0;
        var overflowScore = Math.round((80 + overflowExtra) * multNow);
        score += overflowScore;
        spawnPopup(px, py - 16, '+' + overflowScore + ' 溢出分', def.color);
      }
      CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 440, freqEnd: 880, durationSec: 0.14, volume: 0.38 });
    } else if (itemId === ITEM_CLEAR) {
      var cleared = 0;
      for (var i = 0; i < MAX_BULLETS; i++) {
        if (bulletPool[i].active) {
          bulletPool[i].active = false;
          cleared++;
        }
      }
      activeBulletCount = 0;
      var clearMult = getScoreMult();
      score += Math.round(cleared * 5 * clearMult);
      shakeTimer = 0.16;
      spawnPopup(px, py - 16, '全屏清弹!', def.color);
      spawnParticles(px, py, def.color, 20, 180);
      CardSDK.audio.playSynth({ wave: 'sawtooth', freqStart: 780, freqEnd: 180, durationSec: 0.22, volume: 0.42 });
    } else if (itemId === ITEM_INVULN) {
      var invDur = 5.0 * (isEndless ? rogueBuffMult : 1);
      invulnTimer = Math.max(invulnTimer, invDur);
      itemInvulnTimer = Math.max(itemInvulnTimer, invDur);
      spawnPopup(px, py - 16, '无敌 5s!', def.color);
      CardSDK.audio.playSynth({ wave: 'square', freqStart: 520, freqEnd: 1040, durationSec: 0.16, volume: 0.35 });
    } else if (itemId === ITEM_SHRINK) {
      sizeMode = -1;
      sizeTimer = 8.0 * (isEndless ? rogueBuffMult : 1);
      spawnPopup(px, py - 16, '小小体型!', def.color);
      CardSDK.audio.playSynth({ wave: 'sine', freqStart: 600, freqEnd: 980, durationSec: 0.12, volume: 0.35 });
    } else if (itemId === ITEM_GROW) {
      sizeMode = 1;
      sizeTimer = 8.0 * (isEndless ? rogueBuffMult : 1);
      spawnPopup(px, py - 16, '大大体型!', def.color);
      CardSDK.audio.playSynth({ wave: 'sine', freqStart: 360, freqEnd: 180, durationSec: 0.14, volume: 0.35 });
    } else if (itemId === ITEM_FRENZY) {
      frenzyTimer = 8.0 * (isEndless ? rogueBuffMult : 1);
      spawnPopup(px, py - 16, '狂欢 ×2分!', def.color);
      CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 660, freqEnd: 1320, durationSec: 0.18, volume: 0.4 });
    } else if (itemId === ITEM_COVER) {
      var activeCells = 0;
      for (var oi = 0; oi < obstacles.length; oi++) {
        if (obstacles[oi].active) activeCells++;
      }
      var maxCoverCells = (dlcConfig && dlcConfig.coverMaxCells) ? dlcConfig.coverMaxCells : 60;
      if (activeCells >= maxCoverCells) {
        var coverBase = (dlcConfig && dlcConfig.coverOverflowScore) ? dlcConfig.coverOverflowScore : 100;
        var coverMult = getScoreMult();
        var coverScore = Math.round(coverBase * coverMult);
        score += coverScore;
        spawnPopup(px, py - 16, '掩体满额 +' + coverScore + '分', def.color);
      } else {
        // 在拾取位置生成一个 2x2 (4格) DLC 蓝色反弹墙体，并把玩家安全推离
        var gx = Math.max(1, Math.min(GRID_COLS - 3, Math.floor(px / CELL_SIZE) - 1));
        var gy = Math.max(2, Math.min(GRID_ROWS - 3, Math.floor(py / CELL_SIZE) - 1));
        var bx0 = gx * CELL_SIZE;
        var by0 = gy * CELL_SIZE;
        for (var cyi = 0; cyi < 2; cyi++) {
          for (var cxi = 0; cxi < 2; cxi++) {
            obstacles.push({
              x: (gx + cxi) * CELL_SIZE,
              y: (gy + cyi) * CELL_SIZE,
              w: CELL_SIZE,
              h: CELL_SIZE,
              kind: 'reflective',
              active: true
            });
          }
        }
        var blockW = CELL_SIZE * 2;
        var blockH = CELL_SIZE * 2;
        var pRadNow = 6 * (sizeMode === -1 ? 0.6 : (sizeMode === 1 ? 1.6 : 1.0)) * (isEndless ? rogueSizeMult : 1.0);
        var cxMid = bx0 + blockW * 0.5;
        var cyMid = by0 + blockH * 0.5;
        if (Math.abs(px - cxMid) >= Math.abs(py - cyMid)) {
          px = px < cxMid ? bx0 - pRadNow - 4 : bx0 + blockW + pRadNow + 4;
        } else {
          py = py < cyMid ? by0 - pRadNow - 4 : by0 + blockH + pRadNow + 4;
        }
        px = Math.max(12, Math.min(W - 12, px));
        py = Math.max(12, Math.min(H - 12, py));
        spawnPopup(px, py - 16, '生成蓝墙掩体!', def.color);
      }
      CardSDK.audio.playSynth({ wave: 'square', freqStart: 360, freqEnd: 720, durationSec: 0.14, volume: 0.38 });
    } else if (itemId === ITEM_CARNIVAL) {
      var durSec = (dlcConfig && dlcConfig.carnivalDurationSec) ? dlcConfig.carnivalDurationSec : 10.0;
      carnivalTimer = durSec;
      if (!carnivalTable) {
        if (candidateAmmoTables.length === 0) {
          candidateAmmoTables = generateCandidateAmmoTables(currentStage, isEndless, 4);
        }
        carnivalTable = candidateAmmoTables.shift();
        carnivalIndex = 0;
        carnivalSpawnTimer = 0;
      }
      spawnPopup(px, py - 16, '狂欢·弹幕 10s!', def.color);
      CardSDK.audio.playSynth({ wave: 'sawtooth', freqStart: 420, freqEnd: 1180, durationSec: 0.2, volume: 0.42 });
    }
    spawnParticles(px, py, def.color, 10, 110);
  }

  // ---------------------------------------------------------------------------
  // 4. 对象池与特效
  // ---------------------------------------------------------------------------
  function clearAllPools() {
    for (var i = 0; i < MAX_BULLETS; i++) bulletPool[i].active = false;
    activeBulletCount = 0;
    for (var j = 0; j < MAX_PARTICLES; j++) particlePool[j].active = false;
    for (var k = 0; k < MAX_POPUPS; k++) popupPool[k].active = false;
    for (var m = 0; m < MAX_ITEMS; m++) itemPool[m].active = false;
    for (var l = 0; l < MAX_LASERS; l++) laserPool[l].active = false;
    activeLaserCount = 0;
    for (var e = 0; e < MAX_EXPLOSIONS; e++) explosionPool[e].active = false;
    shockVx = 0;
    shockVy = 0;
    p2ShockVx = 0;
    p2ShockVy = 0;
  }

  function spawnBulletFromParams(x, y, dirX, dirY, speed, r, colorHex, typeId, bouncesLeft) {
    for (var i = 0; i < MAX_BULLETS; i++) {
      var b = bulletPool[i];
      if (!b.active) {
        b.active = true;
        b.x = x;
        b.y = y;
        var effSpeed = speed * (isEndless ? (rogueBulletSpeedMult / (1 + rogueBulletSlowBonus)) * (endlessModFlags[0] ? 1.25 : 1.0) : 1.0);
        b.vx = dirX * effSpeed;
        b.vy = dirY * effSpeed;
        b.speed = effSpeed;
        b.r = r;
        b.color = colorHex;
        b.type = typeId;
        b.bouncesLeft = bouncesLeft || 0;
        b.age = 0;
        b.grazed = false;
        activeBulletCount++;
        return b;
      }
    }
    return null;
  }

  function spawnParticles(x, y, colorHex, count, speedMax) {
    var spawned = 0;
    for (var i = 0; i < MAX_PARTICLES && spawned < count; i++) {
      var p = particlePool[i];
      if (!p.active) {
        var ang = (spawned / count) * Math.PI * 2 + (i % 3) * 0.2;
        var spd = speedMax * (0.4 + ((i * 37) % 10) * 0.06);
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = Math.cos(ang) * spd;
        p.vy = Math.sin(ang) * spd;
        p.maxLife = 0.35 + ((i * 19) % 5) * 0.06;
        p.life = p.maxLife;
        p.size = 2 + (i % 2);
        p.color = colorHex;
        spawned++;
      }
    }
  }

  function spawnPopup(x, y, text, colorHex) {
    for (var i = 0; i < MAX_POPUPS; i++) {
      var pop = popupPool[i];
      if (!pop.active) {
        pop.active = true;
        pop.x = x;
        pop.y = y;
        pop.text = text;
        pop.color = colorHex || '#facc15';
        pop.maxLife = 0.55;
        pop.life = pop.maxLife;
        return;
      }
    }
  }


  function pointToSegDistSq(px0, py0, x1, y1, x2, y2) {
    var vx = x2 - x1;
    var vy = y2 - y1;
    var wx = px0 - x1;
    var wy = py0 - y1;
    var lenSq = vx * vx + vy * vy;
    var t = lenSq > 0 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / lenSq)) : 0;
    var projX = x1 + t * vx;
    var projY = y1 + t * vy;
    var dx = px0 - projX;
    var dy = py0 - projY;
    return dx * dx + dy * dy;
  }

  function spawnLaserHazard(bx, by, dirX, dirY) {
    // 10% 概率直接锁定玩家当前位置；双人舞模式下 P1 / P2 均等概率且单发仅锁定一人
    if (Math.random() < 0.10) {
      var lockTx = px;
      var lockTy = py;
      if (p2Active && Math.random() < 0.5) {
        lockTx = p2x;
        lockTy = p2y;
      }
      var lockDx = lockTx - bx;
      var lockDy = lockTy - by;
      var lockLen = Math.hypot(lockDx, lockDy);
      if (lockLen > 1e-3) {
        dirX = lockDx / lockLen;
        dirY = lockDy / lockLen;
      }
    }
    for (var i = 0; i < MAX_LASERS; i++) {
      var lz = laserPool[i];
      if (!lz.active) {
        lz.active = true;
        lz.dirX = dirX;
        lz.dirY = dirY;
        lz.startX = bx - dirX * 48;
        lz.startY = by - dirY * 48;
        lz.targetX = bx + dirX * 18;
        lz.targetY = by + dirY * 18;
        lz.curX = lz.startX;
        lz.curY = lz.startY;
        lz.x1 = lz.targetX;
        lz.y1 = lz.targetY;
        lz.x2 = lz.targetX + dirX * 820;
        lz.y2 = lz.targetY + dirY * 820;
        lz.recoil = 0;
        lz.jawOpen = 0;
        lz.widthScale = 0;
        lz.timer = 0;
        lz.warnSec = (dlcConfig && dlcConfig.laserWarnSec) ? dlcConfig.laserWarnSec : 0.90;
        lz.beamSec = (dlcConfig && dlcConfig.laserBeamSec) ? dlcConfig.laserBeamSec : 0.42;
        lz.halfW = (dlcConfig && dlcConfig.laserHalfWidth) ? dlcConfig.laserHalfWidth : 10;
        lz.fired = false;
        lz.grazed = false;
        lz.color = (dlcConfig && dlcConfig.laserColor) ? dlcConfig.laserColor : '#ef4444';
        activeLaserCount++;
        CardSDK.audio.playSynth({ wave: 'sine', freqStart: 280, freqEnd: 920, durationSec: 0.14, volume: 0.22 });
        return lz;
      }
    }
    return null;
  }

  function drawGasterBlaster(lz) {
    var dx = lz.dirX;
    var dy = lz.dirY;
    var px0 = -dy;
    var py0 = dx;
    var cx = lz.curX;
    var cy = lz.curY;
    var alpha = lz.timer < lz.warnSec
      ? Math.min(1, lz.timer / 0.18)
      : Math.max(0.15, 1 - Math.max(0, (lz.timer - lz.warnSec) / lz.beamSec - 0.65) / 0.35);

    var jawSpread = 4 + lz.jawOpen * 8;
    // 后颅骨与双角轮廓
    var backX = cx - dx * 15;
    var backY = cy - dy * 15;
    var hornLX = backX + px0 * 12 - dx * 5;
    var hornLY = backY + py0 * 12 - dy * 5;
    var hornRX = backX - px0 * 12 - dx * 5;
    var hornRY = backY - py0 * 12 - dy * 5;
    var cheekLX = cx + px0 * 11;
    var cheekLY = cy + py0 * 11;
    var cheekRX = cx - px0 * 11;
    var cheekRY = cy - py0 * 11;
    var jawLX = cx + dx * 11 + px0 * jawSpread;
    var jawLY = cy + dy * 11 + py0 * jawSpread;
    var jawRX = cx + dx * 11 - px0 * jawSpread;
    var jawRY = cy + dy * 11 - py0 * jawSpread;

    // 外层骨架发光线条
    CardSDK.gfx.fillCircle(cx, cy, 12, '#f8fafc', alpha * 0.14);
    CardSDK.gfx.drawLine(hornLX, hornLY, hornRX, hornRY, '#cbd5e1', 2.2, alpha);
    CardSDK.gfx.drawLine(hornLX, hornLY, cheekLX, cheekLY, '#f8fafc', 2.2, alpha);
    CardSDK.gfx.drawLine(hornRX, hornRY, cheekRX, cheekRY, '#f8fafc', 2.2, alpha);
    CardSDK.gfx.drawLine(cheekLX, cheekLY, jawLX, jawLY, '#ffffff', 2.4, alpha);
    CardSDK.gfx.drawLine(cheekRX, cheekRY, jawRX, jawRY, '#ffffff', 2.4, alpha);
    CardSDK.gfx.drawLine(jawLX, jawLY, cx + dx * 7 + px0 * (jawSpread * 0.45), cy + dy * 7 + py0 * (jawSpread * 0.45), '#94a3b8', 1.8, alpha);
    CardSDK.gfx.drawLine(jawRX, jawRY, cx + dx * 7 - px0 * (jawSpread * 0.45), cy + dy * 7 - py0 * (jawSpread * 0.45), '#94a3b8', 1.8, alpha);

    // 红色发光眼窝
    var eyeLX = cx - dx * 2 + px0 * 5.2;
    var eyeLY = cy - dy * 2 + py0 * 5.2;
    var eyeRX = cx - dx * 2 - px0 * 5.2;
    var eyeRY = cy - dy * 2 - py0 * 5.2;
    CardSDK.gfx.fillCircle(eyeLX, eyeLY, 2.6, lz.color, alpha);
    CardSDK.gfx.fillCircle(eyeRX, eyeRY, 2.6, lz.color, alpha);
    CardSDK.gfx.fillCircle(eyeLX, eyeLY, 1.1, '#fef08a', alpha);
    CardSDK.gfx.fillCircle(eyeRX, eyeRY, 1.1, '#fef08a', alpha);

    // 炮口蓄能/喷射核心
    var mouthX = cx + dx * 6;
    var mouthY = cy + dy * 6;
    var coreR = lz.timer < lz.warnSec
      ? 2 + (lz.timer / lz.warnSec) * 4.5
      : 3 + lz.widthScale * 6;
    CardSDK.gfx.fillCircle(mouthX, mouthY, coreR + 2, lz.color, alpha * 0.45);
    CardSDK.gfx.fillCircle(mouthX, mouthY, coreR * 0.6, '#ffffff', alpha);
  }

  function triggerBombExplosion(ex, ey) {
    var blastR = (dlcConfig && dlcConfig.bombBlastRadius) ? dlcConfig.bombBlastRadius : 44;
    var bombCol = (dlcConfig && dlcConfig.bombColor) ? dlcConfig.bombColor : '#f97316';

    for (var ei = 0; ei < MAX_EXPLOSIONS; ei++) {
      var exp = explosionPool[ei];
      if (!exp.active) {
        exp.active = true;
        exp.x = ex;
        exp.y = ey;
        exp.maxR = blastR;
        exp.maxLife = 0.35;
        exp.life = exp.maxLife;
        exp.color = bombCol;
        break;
      }
    }

    spawnParticles(ex, ey, bombCol, 14, 145);
    shakeTimer = Math.max(shakeTimer, 0.15);
    CardSDK.audio.playSynth({ wave: 'noise', freqStart: 170, durationSec: 0.2, volume: 0.42 });

    // 物理冲击波推力（靠近爆炸范围即便未被炸到也会受到向外推力）
    var pdx = px - ex;
    var pdy = py - ey;
    var pDist = Math.sqrt(pdx * pdx + pdy * pdy);
    var pushR = blastR * 2.2;
    if (pDist < pushR) {
      var nx = pDist > 0.001 ? (pdx / pDist) : 1;
      var ny = pDist > 0.001 ? (pdy / pDist) : 0;
      var pushStrength = (1 - pDist / pushR) * 260;
      shockVx += nx * pushStrength;
      shockVy += ny * pushStrength;
    }
    var p2HitBomb = false;
    if (p2Active) {
      var p2dx = p2x - ex;
      var p2dy = p2y - ey;
      var p2Dist = Math.sqrt(p2dx * p2dx + p2dy * p2dy);
      if (p2Dist < pushR) {
        var nx2 = p2Dist > 0.001 ? (p2dx / p2Dist) : 1;
        var ny2 = p2Dist > 0.001 ? (p2dy / p2Dist) : 0;
        var pushStrength2 = (1 - p2Dist / pushR) * 260;
        p2ShockVx += nx2 * pushStrength2;
        p2ShockVy += ny2 * pushStrength2;
      }
      var sizeScaleTmp = sizeMode === -1 ? 0.6 : (sizeMode === 1 ? 1.6 : 1.0);
      var hitRTmp = blastR + 5 * sizeScaleTmp;
      if (p2dx * p2dx + p2dy * p2dy <= hitRTmp * hitRTmp) p2HitBomb = true;
    }

    // AOE 伤害判定（覆盖中心核心）
    var sizeScaleNow = sizeMode === -1 ? 0.6 : (sizeMode === 1 ? 1.6 : 1.0);
    var hitR = blastR + 5 * sizeScaleNow;
    if ((pdx * pdx + pdy * pdy <= hitR * hitR || p2HitBomb) && invulnTimer <= 0) {
      unlockBulletCodex(TYPE_BOMB);
      consumeShieldHit();
      stageHits += 1;
      invulnTimer = 1.25;
      shakeTimer = 0.24;
      chromaticTimer = 0.18;
      CardSDK.shader.setPostProcess([
        { effect: 'crt' },
        { effect: 'chromatic' },
        { effect: 'vignette' }
      ]);
      CardSDK.input.rumble(0.8, 170);
      spawnParticles(px, py, '#f43f5e', 14, 150);
      if (shields <= 0) {
        settleRun('GAMEOVER');
      }
    }
  }

  function spawnSplitChildren(x, y) {
    var cfg = dlcConfig || {};
    var count = cfg.splitCount || 4;
    var spd = cfg.childSpeed || 145;
    var childColor = cfg.childColor || PALETTE[7];
    var baseAngle = Math.atan2(H / 2 - y, W / 2 - x);

    for (var k = 0; k < count; k++) {
      var offset = (k - (count - 1) / 2) * 0.42;
      var ang = baseAngle + offset;
      spawnBulletFromParams(
        Math.max(8, Math.min(W - 8, x)),
        Math.max(8, Math.min(H - 8, y)),
        Math.cos(ang),
        Math.sin(ang),
        spd,
        3,
        childColor,
        TYPE_SHARD,
        0
      );
    }
    spawnParticles(x, y, childColor, 8, 90);
    CardSDK.audio.playSynth({ wave: 'sawtooth', freqStart: 440, freqEnd: 150, durationSec: 0.08, volume: 0.3 });
  }

  // ---------------------------------------------------------------------------
  // 5. 关卡与界面辅助
  // ---------------------------------------------------------------------------
  function startStage(stageNum, endlessFlag) {
    clearAllPools();
    currentStage = stageNum;
    isEndless = endlessFlag;
    stageHits = 0;
    invulnTimer = 1.0;
    itemInvulnTimer = 1.0;
    ammoTable = generateStageAmmoTable(stageNum, endlessFlag, 0);
    generateStageObstacles(stageNum, endlessFlag);
    generateStageItemTable(stageNum, endlessFlag);
    candidateAmmoTables = generateCandidateAmmoTables(stageNum, endlessFlag, 4);
    carnivalTimer = 0;
    carnivalTable = null;
    carnivalIndex = 0;
    carnivalSpawnTimer = 0;
    sizeTimer = 0;
    sizeMode = 0;
    frenzyTimer = 0;
    ammoIndex = 0;
    spawnTimer = 0.35;
    state = 'PLAYING';
    CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 320, freqEnd: 640, durationSec: 0.14, volume: 0.4 });
  }

  function getMaxShields() {
    if (isEndless && endlessModFlags[7]) return 10;
    return MAX_SHIELD + (isEndless ? rogueMaxShieldBonus : 0);
  }

  function computeEndlessModMult() {
    var m = 1.0;
    for (var i = 0; i < ENDLESS_MOD_DEFS.length; i++) {
      if (endlessModFlags[i]) m += ENDLESS_MOD_DEFS[i].bonus;
    }
    return Math.round(m * 100) / 100;
  }

  function startNewRun(startAtStage, endlessFlag) {
    p2Active = !!(endlessFlag && endlessModFlags[7]);
    px = p2Active ? (W / 2 - 48) : (W / 2);
    py = H / 2;
    p2x = W / 2 + 48;
    p2y = H / 2;
    score = 0;
    grazeCount = 0;
    rogueSpeedMult = 1.0;
    rogueSizeMult = 1.0;
    rogueGrazeMult = 1.0;
    rogueScoreMult = 1.0;
    rogueBulletSpeedMult = 1.0;
    rogueBulletSlowBonus = 0;
    rogueMaxShieldBonus = 0;
    rogueShieldOverflowBonus = 0;
    rogueExtraItems = 0;
    rogueBuffMult = 1.0;
    roguePickedCount = 0;
    endlessModScoreMult = endlessFlag ? computeEndlessModMult() : 1.0;
    if (p2Active) {
      shields = endlessModFlags[2] ? 1 : 5;
    } else {
      shields = (endlessFlag && endlessModFlags[2]) ? 1 : MAX_SHIELD;
    }
    shieldDurability = goldenAgeActive ? 3 : 1;
    startStage(startAtStage || 1, endlessFlag);
  }

  function formatDisplayScore(val) {
    return Math.floor((val || 0) / 5) * 5;
  }

  function saveProgress() {
    var rounded = formatDisplayScore(score);
    if (isEndless) {
      if (rounded > bestEndlessScore) {
        bestEndlessScore = rounded;
        CardSDK.storage.save('best_endless_score', bestEndlessScore);
      }
      if (currentStage > bestEndlessWave) {
        bestEndlessWave = currentStage;
        CardSDK.storage.save('best_endless_wave', bestEndlessWave);
      }
    } else {
      if (rounded > bestScore) {
        bestScore = rounded;
        CardSDK.storage.save('best_score', bestScore);
      }
    }
  }


  function rollRogueChoices() {
    var indices = [];
    for (var k = 0; k < ROGUE_UPGRADES.length; k++) {
      if (k === 1 && rogueSizeMult <= 0.55) continue;
      if (k === 2 && rogueGrazeMult >= 2.0) continue;
      if (k === 3 && rogueScoreMult >= 20.0 && rogueBulletSpeedMult >= 10.0) continue;
      if (k === 8 && rogueBulletSlowBonus >= 2.0) continue;
      indices.push(k);
    }
    // Fisher-Yates shuffle using CardSDK.rng (already seeded for next wave)
    for (var i = indices.length - 1; i > 0; i--) {
      var j = CardSDK.rng.int(0, i);
      var tmp = indices[i];
      indices[i] = indices[j];
      indices[j] = tmp;
    }
    rogueChoices = [
      ROGUE_UPGRADES[indices[0]],
      ROGUE_UPGRADES[indices[1]],
      ROGUE_UPGRADES[indices[2]]
    ];
    rogueCursor = 1;
  }

  function prepareNextEndlessWave(nextWaveNum) {
    // 在玩家休息/挑强化期间，提前生成下一波的八维弹药数表、障碍块与道具表
    nextAmmoTable = generateStageAmmoTable(nextWaveNum, true, 0);
    nextStageInterval = stageInterval;
    nextStageHex = stageHex;
    generateStageObstacles(nextWaveNum, true);
    nextObstacles = obstacles;
    var savedAmmoRef = ammoTable;
    ammoTable = nextAmmoTable;
    generateStageItemTable(nextWaveNum, true);
    nextItemTable = itemTable;
    ammoTable = savedAmmoRef;
    nextCandidateAmmoTables = generateCandidateAmmoTables(nextWaveNum, true, 4);
    rollRogueChoices();
  }

  function applyRogueUpgrade(upId) {
    roguePickedCount += 1;
    var maxSh = getMaxShields();
    if (upId === 0) rogueSpeedMult += 0.15;
    else if (upId === 1) rogueSizeMult = Math.max(0.55, rogueSizeMult * 0.88);
    else if (upId === 2) rogueGrazeMult = Math.min(2.0, rogueGrazeMult + 0.22);
    else if (upId === 3) {
      rogueScoreMult = Math.min(20.0, rogueScoreMult + 0.25);
      rogueBulletSpeedMult = Math.min(10.0, rogueBulletSpeedMult + 0.10);
    }
    else if (upId === 4) {
      if (rogueMaxShieldBonus < 2) {
        rogueMaxShieldBonus += 1;
        maxSh = getMaxShields();
        shields = Math.min(maxSh, shields + 1);
      } else {
        rogueShieldOverflowBonus += 10;
        shields = Math.min(maxSh, shields + 1);
      }
    } else if (upId === 5) {
      shields = Math.min(maxSh, shields + 2);
    } else if (upId === 6) {
      rogueExtraItems += 1;
    } else if (upId === 7) {
      rogueBuffMult += 0.25;
    } else if (upId === 8) {
      rogueBulletSlowBonus = Math.min(2.0, Number((rogueBulletSlowBonus + 0.20).toFixed(2)));
    }
    CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 540, freqEnd: 960, durationSec: 0.12, volume: 0.35 });
  }

  function startPrebuiltEndlessWave(nextWaveNum) {
    clearAllPools();
    currentStage = nextWaveNum;
    isEndless = true;
    stageHits = 0;
    invulnTimer = 1.0;
    itemInvulnTimer = 1.0;
    ammoTable = nextAmmoTable;
    stageInterval = nextStageInterval;
    stageHex = nextStageHex;
    obstacles = nextObstacles;
    itemTable = nextItemTable;
    candidateAmmoTables = nextCandidateAmmoTables;
    carnivalTimer = 0;
    carnivalTable = null;
    carnivalIndex = 0;
    carnivalSpawnTimer = 0;
    itemTableIdx = 0;
    ammoIndex = 0;
    spawnTimer = 0.35;
    sizeTimer = 0;
    sizeMode = 0;
    frenzyTimer = 0;
    state = 'PLAYING';
    CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 320, freqEnd: 640, durationSec: 0.14, volume: 0.4 });
  }

  function handleStageCleared() {
    var clearBonus = (isEndless ? 150 : 100) + (stageHits === 0 ? 120 : 0);
    score += Math.round(clearBonus * getScoreMult());
    var maxSh = getMaxShields();
    if (shields < maxSh) shields += 1;
    saveProgress();

    CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 523, freqEnd: 1046, durationSec: 0.22, volume: 0.45 });
    spawnParticles(px, py, '#4ade80', 16, 140);

    if (isEndless) {
      prepareNextEndlessWave(currentStage + 1);
      state = 'ROGUELIKE_PICK';
      stateTimer = 0;
      return;
    }

    if (currentStage + 1 > unlockedStage && currentStage < TOTAL_CAMPAIGN_STAGES) {
      unlockedStage = currentStage + 1;
      CardSDK.storage.save('unlocked_stage', unlockedStage);
    }

    if (currentStage === BASE_STAGES && !dlcConfig) {
      settleRun('BASE_CLEAR');
      return;
    }

    if (currentStage >= TOTAL_CAMPAIGN_STAGES) {
      unlockedStage = TOTAL_CAMPAIGN_STAGES;
      endlessUnlocked = true;
      CardSDK.storage.save('unlocked_stage', unlockedStage);
      CardSDK.storage.save('endless_unlocked', true);
      settleRun('VICTORY');
      return;
    }

    state = 'STAGE_CLEAR';
    stateTimer = 2.0;
  }

  // 5x7 像素字体点阵（0-9），确保无需外部字体文件也能渲染锐利像素数字
  var PIXEL_DIGITS = {
    '0': [0x0E,0x11,0x13,0x15,0x19,0x11,0x0E],
    '1': [0x04,0x0C,0x04,0x04,0x04,0x04,0x0E],
    '2': [0x0E,0x11,0x01,0x06,0x08,0x10,0x1F],
    '3': [0x1F,0x02,0x04,0x06,0x01,0x11,0x0E],
    '4': [0x02,0x06,0x0A,0x12,0x1F,0x02,0x02],
    '5': [0x1F,0x10,0x1E,0x01,0x01,0x11,0x0E],
    '6': [0x06,0x08,0x10,0x1E,0x11,0x11,0x0E],
    '7': [0x1F,0x01,0x02,0x04,0x08,0x08,0x08],
    '8': [0x0E,0x11,0x11,0x0E,0x11,0x11,0x0E],
    '9': [0x0E,0x11,0x11,0x0F,0x01,0x02,0x0C]
  };

  function drawPixelNumber(num, cx, cy, pxSize, colorHex) {
    var str = String(num);
    var charW = 5 * pxSize;
    var gap = pxSize;
    var totalW = str.length * charW + (str.length - 1) * gap;
    var startX = cx - totalW * 0.5;
    var startY = cy - (7 * pxSize) * 0.5;
    for (var c = 0; c < str.length; c++) {
      var rows = PIXEL_DIGITS[str.charAt(c)];
      if (!rows) continue;
      var ox = startX + c * (charW + gap);
      for (var r = 0; r < 7; r++) {
        var mask = rows[r];
        for (var col = 0; col < 5; col++) {
          if (mask & (1 << (4 - col))) {
            CardSDK.gfx.fillRect(ox + col * pxSize, startY + r * pxSize, pxSize, pxSize, colorHex, 1);
          }
        }
      }
    }
  }

  function pointInRect(x, y, rx, ry, rw, rh) {
    return x >= rx && x <= rx + rw && y >= ry && y <= ry + rh;
  }

  function getStageCardRect(n) {
    var idx = n - 1;
    var col = idx % 5;
    var row = Math.floor(idx / 5);
    return {
      x: 36 + col * 116,
      y: 94 + row * 94,
      w: 104,
      h: 76
    };
  }

  function isStagePlayable(n) {
    if (n > BASE_STAGES && !dlcConfig) return false;
    return n <= unlockedStage;
  }

  function tryEnterStage(n) {
    if (isStagePlayable(n)) {
      startNewRun(n, false);
    } else {
      CardSDK.audio.playSynth({ wave: 'square', freqStart: 150, durationSec: 0.08, volume: 0.25 });
    }
  }

  async function promptCustomSeed() {
    var curSuffix = seedPhrase.replace(/^ND-/, '');
    var input = await CardSDK.input.promptText('录入种子口令（固定前缀 ND- 不可更改，仅输入大写字母和数字）', curSuffix);
    if (input !== null) {
      var normalized = normalizeNdSeed(input);
      if (normalized) {
        goldenAgeActive = false;
        shieldDurability = 1;
        updateMasterHex(normalized);
        CardSDK.storage.save('last_seed', seedPhrase);
        CardSDK.audio.playSynth({ wave: 'sine', freqStart: 660, freqEnd: 880, durationSec: 0.1, volume: 0.3 });
      } else if (String(input).trim() !== '') {
        CardSDK.audio.playSynth({ wave: 'square', freqStart: 160, durationSec: 0.08, volume: 0.25 });
      }
    }
  }

  function rollRandomSeed(silent) {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var next = 'ND-';
    var entropy = (Math.floor(CardSDK.env.elapsedSec * 1000) ^ Math.floor(Math.random() * 0xffffffff) ^ 0x9e3779b9) >>> 0;
    CardSDK.rng.setSeed(entropy || 1);
    for (var i = 0; i < 6; i++) {
      next += chars.charAt(CardSDK.rng.int(0, chars.length - 1));
    }
    goldenAgeActive = false;
    shieldDurability = 1;
    updateMasterHex(next);
    CardSDK.storage.save('last_seed', seedPhrase);
    if (!silent) {
      CardSDK.audio.playSynth({ wave: 'square', freqStart: 420, freqEnd: 720, durationSec: 0.08, volume: 0.25 });
    }
  }

  function settleRun(nextState) {
    saveProgress();
    rollRandomSeed(true);
    state = nextState;
    stateTimer = 0;
  }

  function executeTitleChoice(idx) {
    if (idx === 0) {
      var maxVis = dlcConfig ? TOTAL_CAMPAIGN_STAGES : BASE_STAGES;
      cursorStage = Math.min(unlockedStage, maxVis);
      state = 'STAGE_SELECT';
      CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 520, durationSec: 0.06, volume: 0.28 });
    } else if (idx === 1) {
      if (endlessUnlocked) {
        endlessModCursor = 0;
        state = 'ENDLESS_MODS';
        CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 540, durationSec: 0.06, volume: 0.28 });
      } else {
        CardSDK.audio.playSynth({ wave: 'square', freqStart: 150, durationSec: 0.08, volume: 0.25 });
      }
    } else if (idx === 2) {
      state = 'CODEX';
      CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 580, durationSec: 0.06, volume: 0.28 });
    } else if (idx === 3) {
      state = 'CHANGELOG';
      CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 640, durationSec: 0.06, volume: 0.28 });
    }
  }

  // ---------------------------------------------------------------------------
  // 5b. VNESR 局域网 P2 联机同步辅助
  // ---------------------------------------------------------------------------
  function isNetConnected() {
    return !!(CardSDK.net && CardSDK.net.isConnected);
  }
  function isNetHost() {
    return !!(CardSDK.net && CardSDK.net.isConnected && CardSDK.net.isHost);
  }
  function isNetClient() {
    return !!(CardSDK.net && CardSDK.net.isConnected && !CardSDK.net.isHost);
  }

  function buildHostSnapshot(includeObs) {
    var bArr = [];
    for (var i = 0; i < MAX_BULLETS; i++) {
      var b = bulletPool[i];
      if (b.active) bArr.push([Math.round(b.x), Math.round(b.y), b.r, b.color, b.type]);
    }
    var itArr = [];
    for (var ii = 0; ii < MAX_ITEMS; ii++) {
      var it = itemPool[ii];
      if (it.active) itArr.push([Math.round(it.x), Math.round(it.y), it.id, Number(it.life.toFixed(1))]);
    }
    var lzArr = [];
    for (var li = 0; li < MAX_LASERS; li++) {
      var lz = laserPool[li];
      if (lz.active) {
        lzArr.push([
          Math.round(lz.curX), Math.round(lz.curY), Math.round(lz.x2), Math.round(lz.y2),
          Number(lz.dirX.toFixed(3)), Number(lz.dirY.toFixed(3)),
          Number(lz.timer.toFixed(2)), lz.warnSec, lz.beamSec, lz.halfW,
          Number(lz.widthScale.toFixed(2)), Number(lz.jawOpen.toFixed(2)), lz.color
        ]);
      }
    }
    var exArr = [];
    for (var ei = 0; ei < MAX_EXPLOSIONS; ei++) {
      var ex = explosionPool[ei];
      if (ex.active) exArr.push([Math.round(ex.x), Math.round(ex.y), ex.maxR, Number(ex.life.toFixed(2)), ex.maxLife, ex.color]);
    }
    var snap = {
      t: 'snap',
      st: state,
      cs: currentStage,
      ie: isEndless ? 1 : 0,
      p2a: p2Active ? 1 : 0,
      px: Math.round(px), py: Math.round(py),
      p2x: Math.round(p2x), p2y: Math.round(p2y),
      sh: shields, shd: shieldDurability, ga: goldenAgeActive ? 1 : 0, sc: Math.floor(score), gr: grazeCount, bs: bestScore, bes: bestEndlessScore,
      iv: Number(invulnTimer.toFixed(2)),
      szt: Number(sizeTimer.toFixed(2)), szm: sizeMode,
      frz: Number(frenzyTimer.toFixed(2)),
      crn: Number(carnivalTimer.toFixed(2)),
      ai: ammoIndex, atLen: ammoTable.length, shx: stageHex,
      rmsb: rogueMaxShieldBonus, rgm: rogueGrazeMult, rsm: rogueSizeMult,
      emf: endlessModFlags,
      b: bArr, it: itArr, lz: lzArr, ex: exArr
    };
    if (includeObs) {
      var obArr = [];
      for (var oi = 0; oi < obstacles.length; oi++) {
        var ob = obstacles[oi];
        if (ob.active) obArr.push([ob.x, ob.y, ob.kind === 'reflective' ? 1 : 0]);
      }
      snap.obs = obArr;
    }
    if (state === 'ROGUELIKE_PICK') {
      snap.rc = rogueCursor;
      snap.rp = roguePickedCount;
      snap.rch = [];
      for (var ri = 0; ri < rogueChoices.length; ri++) snap.rch.push(rogueChoices[ri].id);
    }
    return snap;
  }

  function applyHostSnapshot(msg) {
    state = msg.st || state;
    currentStage = msg.cs || currentStage;
    isEndless = !!msg.ie;
    p2Active = !!msg.p2a;
    px = msg.px; py = msg.py;
    p2x = msg.p2x; p2y = msg.p2y;
    shields = msg.sh;
    if (typeof msg.shd === 'number') shieldDurability = msg.shd;
    goldenAgeActive = !!msg.ga;
    if (typeof msg.bs === 'number') bestScore = msg.bs;
    if (typeof msg.bes === 'number') bestEndlessScore = msg.bes;
    score = msg.sc; grazeCount = msg.gr;
    invulnTimer = msg.iv || 0;
    sizeTimer = msg.szt || 0; sizeMode = msg.szm || 0;
    frenzyTimer = msg.frz || 0; carnivalTimer = msg.crn || 0;
    ammoIndex = msg.ai || 0;
    if (msg.atLen && ammoTable.length !== msg.atLen) {
      ammoTable = new Array(msg.atLen);
    }
    if (msg.shx) stageHex = msg.shx;
    rogueMaxShieldBonus = msg.rmsb || 0;
    rogueGrazeMult = msg.rgm || 1.0;
    rogueSizeMult = msg.rsm || 1.0;
    if (Array.isArray(msg.emf)) endlessModFlags = msg.emf;

    if (Array.isArray(msg.b)) {
      for (var i = 0; i < MAX_BULLETS; i++) {
        if (i < msg.b.length) {
          var rb = msg.b[i];
          bulletPool[i].active = true;
          bulletPool[i].x = rb[0]; bulletPool[i].y = rb[1];
          bulletPool[i].r = rb[2]; bulletPool[i].color = rb[3]; bulletPool[i].type = rb[4];
        } else {
          bulletPool[i].active = false;
        }
      }
      activeBulletCount = msg.b.length;
    }
    if (Array.isArray(msg.it)) {
      for (var ii = 0; ii < MAX_ITEMS; ii++) {
        if (ii < msg.it.length) {
          var rit = msg.it[ii];
          itemPool[ii].active = true;
          itemPool[ii].x = rit[0]; itemPool[ii].y = rit[1];
          itemPool[ii].id = rit[2]; itemPool[ii].life = rit[3];
          itemPool[ii].pulse = CardSDK.env.elapsedSec * 4;
        } else {
          itemPool[ii].active = false;
        }
      }
    }
    if (Array.isArray(msg.lz)) {
      for (var li = 0; li < MAX_LASERS; li++) {
        if (li < msg.lz.length) {
          var rl = msg.lz[li];
          var lz = laserPool[li];
          lz.active = true;
          lz.curX = rl[0]; lz.curY = rl[1]; lz.x2 = rl[2]; lz.y2 = rl[3];
          lz.dirX = rl[4]; lz.dirY = rl[5]; lz.timer = rl[6];
          lz.warnSec = rl[7]; lz.beamSec = rl[8]; lz.halfW = rl[9];
          lz.widthScale = rl[10]; lz.jawOpen = rl[11]; lz.color = rl[12];
        } else {
          laserPool[li].active = false;
        }
      }
      activeLaserCount = msg.lz.length;
    }
    if (Array.isArray(msg.ex)) {
      for (var ei = 0; ei < MAX_EXPLOSIONS; ei++) {
        if (ei < msg.ex.length) {
          var re = msg.ex[ei];
          explosionPool[ei].active = true;
          explosionPool[ei].x = re[0]; explosionPool[ei].y = re[1];
          explosionPool[ei].maxR = re[2]; explosionPool[ei].life = re[3];
          explosionPool[ei].maxLife = re[4]; explosionPool[ei].color = re[5];
        } else {
          explosionPool[ei].active = false;
        }
      }
    }
    if (Array.isArray(msg.obs)) {
      obstacles = [];
      for (var oi = 0; oi < msg.obs.length; oi++) {
        var ro = msg.obs[oi];
        obstacles.push({
          x: ro[0], y: ro[1], w: CELL_SIZE, h: CELL_SIZE,
          kind: ro[2] === 1 ? 'reflective' : 'normal', active: true
        });
      }
    }
    if (state === 'ROGUELIKE_PICK' && Array.isArray(msg.rch)) {
      rogueCursor = msg.rc || 0;
      roguePickedCount = msg.rp || 0;
      rogueChoices = [];
      for (var ri = 0; ri < msg.rch.length; ri++) {
        rogueChoices.push(ROGUE_UPGRADES[msg.rch[ri]] || ROGUE_UPGRADES[0]);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 6. 生命周期：onInit / onUpdate / onRender
  // ---------------------------------------------------------------------------
  CardSDK.registerGame({
    onInit: async function () {
      var savedScore = await CardSDK.storage.load('best_score');
      if (typeof savedScore === 'number') bestScore = savedScore;

      var savedEndlessScore = await CardSDK.storage.load('best_endless_score');
      if (typeof savedEndlessScore === 'number') bestEndlessScore = savedEndlessScore;

      var savedWave = await CardSDK.storage.load('best_endless_wave');
      if (typeof savedWave === 'number') bestEndlessWave = savedWave;

      var savedUnlock = await CardSDK.storage.load('endless_unlocked');
      if (savedUnlock === true) endlessUnlocked = true;

      var savedStage = await CardSDK.storage.load('unlocked_stage');
      if (typeof savedStage === 'number' && savedStage >= 1) {
        unlockedStage = Math.min(TOTAL_CAMPAIGN_STAGES, savedStage);
      }

      var savedSeed = await CardSDK.storage.load('last_seed');
      if (typeof savedSeed === 'string' && savedSeed.trim()) {
        updateMasterHex(savedSeed);
      } else {
        updateMasterHex('ND-2026');
      }

      var savedBullets = await CardSDK.storage.load('codex_bullets');
      if (savedBullets && typeof savedBullets === 'object') codexBullets = savedBullets;

      var savedItems = await CardSDK.storage.load('codex_items');
      if (savedItems && typeof savedItems === 'object') codexItems = savedItems;
      var savedVol = await CardSDK.storage.load('volume_level');
      if (typeof savedVol === 'number' && !isNaN(savedVol)) {
        volumeLevel = Math.max(0, Math.min(10, Math.round(savedVol)));
      }
      applyMasterVolume();

      if (CardSDK.audio && typeof CardSDK.audio.loadChipTrack === 'function') {
        var bgmPaths = {
          idle: 'assets/bgm/idle.json',
          build_up: 'assets/bgm/build_up.json',
          loop: 'assets/bgm/loop.json',
          end_time: 'assets/bgm/end_time.json'
        };
        for (var bk in bgmPaths) {
          if (CardSDK.fs && CardSDK.fs.exists(bgmPaths[bk])) {
            try {
              bgmTracks[bk] = await CardSDK.audio.loadChipTrack(bgmPaths[bk]);
            } catch (eBgm) {}
          }
        }
      }

      if (CardSDK.fs.exists('assets/dlc_missiles.json')) {
        dlcConfig = await CardSDK.fs.readJson('assets/dlc_missiles.json');
      }

      CardSDK.shader.setPostProcess([
        { effect: 'crt' },
        { effect: 'vignette' }
      ]);

      if (CardSDK.net) {
        if (typeof CardSDK.net.onPeerChange === 'function') {
          CardSDK.net.onPeerChange(function (count) {
            netPeerCount = count || 1;
            if (count < 2) remoteP2Joined = false;
          });
        }
        if (typeof CardSDK.net.onMessage === 'function') {
          CardSDK.net.onMessage(function (fromIdx, msg) {
            if (!msg || typeof msg !== 'object') return;
            if (isNetHost()) {
              if (msg.t === 'p2_join') {
                remoteP2Joined = true;
              } else if (msg.t === 'p2_in') {
                remoteP2Input.ax = Number(msg.ax) || 0;
                remoteP2Input.ay = Number(msg.ay) || 0;
                remoteP2Input.focus = !!msg.focus;
                remoteP2Input.ttl = 0.5;
                remoteP2Joined = true;
              }
            } else if (isNetClient()) {
              if (msg.t === 'snap') {
                applyHostSnapshot(msg);
              }
            }
          });
        }
      }
    },

    onUpdate: function (dt) {
      (function (dt) {
      bgScroll = (bgScroll + dt * 24) % 32;

      if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
      if (chromaticTimer > 0) {
        chromaticTimer = Math.max(0, chromaticTimer - dt);
        if (chromaticTimer === 0) {
          CardSDK.shader.setPostProcess([
            { effect: 'crt' },
            { effect: 'vignette' }
          ]);
        }
      }

      for (var pi = 0; pi < MAX_PARTICLES; pi++) {
        var p = particlePool[pi];
        if (!p.active) continue;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) p.active = false;
      }
      for (var ei = 0; ei < MAX_EXPLOSIONS; ei++) {
        var exp = explosionPool[ei];
        if (!exp.active) continue;
        exp.life -= dt;
        if (exp.life <= 0) exp.active = false;
      }
      for (var qi = 0; qi < MAX_POPUPS; qi++) {
        var pop = popupPool[qi];
        if (!pop.active) continue;
        pop.y -= 26 * dt;
        pop.life -= dt;
        if (pop.life <= 0) pop.active = false;
      }

      if (remoteP2Input.ttl > 0) remoteP2Input.ttl = Math.max(0, remoteP2Input.ttl - dt);

      updateBgmState(dt);

      // 局域网客机模式 (2P)：采集本机操作发往房主，画面由房主快照驱动
      if (isNetClient()) {
        netJoinPingTimer += dt;
        if (state === 'TITLE' || state === 'WAITING_P2' || netJoinPingTimer >= 0.5) {
          netJoinPingTimer = 0;
          CardSDK.net.send({ t: 'p2_join' }, 0);
        }
        var cAxis = CardSDK.input.getAxis(0);
        var cFocus = CardSDK.input.isDown('B', 0);
        CardSDK.net.send({ t: 'p2_in', ax: cAxis.x, ay: cAxis.y, focus: cFocus }, 0);
        return;
      }

      var ptr = CardSDK.input.getPointer();

      // ---------------- TITLE ----------------
      if (state === 'TITLE') {
        if (!cheatInputMode && !isNetClient() && CardSDK.input.isDown('A') && CardSDK.input.isDown('B')) {
          cheatInputMode = true;
          cheatSeqIndex = 0;
          CardSDK.audio.playSynth({ wave: 'sine', freqStart: 660, durationSec: 0.06, volume: 0.22 });
          return;
        }
        if (cheatInputMode) {
          var expectedKey = CHEAT_SEQ[cheatSeqIndex];
          var seqKeys = ['UP', 'DOWN', 'LEFT', 'RIGHT', 'A', 'B'];
          for (var ski = 0; ski < seqKeys.length; ski++) {
            var sk = seqKeys[ski];
            if (CardSDK.input.isJustPressed(sk)) {
              if (sk === 'B' && expectedKey !== 'B') {
                cheatInputMode = false;
                cheatSeqIndex = 0;
                CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 280, durationSec: 0.06, volume: 0.22 });
                return;
              }
              if (sk === expectedKey) {
                cheatSeqIndex += 1;
                CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 520 + cheatSeqIndex * 35, durationSec: 0.04, volume: 0.18 });
                if (cheatSeqIndex >= CHEAT_SEQ.length) {
                  goldenAgeActive = true;
                  shieldDurability = 3;
                  cheatInputMode = false;
                  cheatSeqIndex = 0;
                  CardSDK.audio.playSynth({ wave: 'sine', freqStart: 587, freqEnd: 1175, durationSec: 0.25, volume: 0.35 });
                }
              } else {
                cheatSeqIndex = 0;
              }
              break;
            }
          }
          if (CardSDK.input.isJustPressed('START')) {
            cheatInputMode = false;
            cheatSeqIndex = 0;
          }
          return;
        }

        if (CardSDK.input.isJustPressed('UP')) {
          titleCursor = (titleCursor + 3) % 4;
          CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 480, durationSec: 0.05, volume: 0.25 });
        } else if (CardSDK.input.isJustPressed('DOWN')) {
          titleCursor = (titleCursor + 1) % 4;
          CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 480, durationSec: 0.05, volume: 0.25 });
        }
        if (CardSDK.input.isJustPressed('X')) {
          promptCustomSeed();
          return;
        }
        if (CardSDK.input.isJustPressed('Y')) {
          rollRandomSeed();
          return;
        }
        if (CardSDK.input.isJustPressed('A') || CardSDK.input.isJustPressed('START')) {
          volumeSliderOpen = false; volumeDragging = false;
          executeTitleChoice(titleCursor);
          return;
        }
        if (volumeSliderOpen && volumeDragging) {
          if (ptr.isDown) {
            var dragLvl = Math.round(((ptr.x - 56) / 100) * 10);
            setVolumeLevel(dragLvl, true);
            return;
          } else {
            volumeDragging = false;
          }
        }
        if (ptr.isJustPressed) {
          if (pointInRect(ptr.x, ptr.y, 14, 314, 28, 28)) {
            volumeSliderOpen = !volumeSliderOpen;
            volumeDragging = false;
            CardSDK.audio.playSynth({ wave: 'triangle', freqStart: volumeSliderOpen ? 560 : 400, durationSec: 0.04, volume: 0.2 });
            return;
          }
          if (volumeSliderOpen && pointInRect(ptr.x, ptr.y, 46, 315, 148, 26)) {
            volumeDragging = true;
            var clickLvl = Math.round(((ptr.x - 56) / 100) * 10);
            setVolumeLevel(clickLvl, true);
            return;
          }
          if (volumeSliderOpen) {
            volumeSliderOpen = false;
            volumeDragging = false;
          }
          if (pointInRect(ptr.x, ptr.y, W - 122, 12, 110, 24)) {
            titleCursor = 3;
            executeTitleChoice(3);
          } else if (pointInRect(ptr.x, ptr.y, 120, 272, 180, 28)) {
            promptCustomSeed();
          } else if (pointInRect(ptr.x, ptr.y, 340, 272, 180, 28)) {
            rollRandomSeed();
          } else if (pointInRect(ptr.x, ptr.y, 190, 134, 260, 34)) {
            titleCursor = 0;
            executeTitleChoice(0);
          } else if (pointInRect(ptr.x, ptr.y, 190, 178, 260, 34)) {
            titleCursor = 1;
            executeTitleChoice(1);
          } else if (pointInRect(ptr.x, ptr.y, 190, 222, 260, 34)) {
            titleCursor = 2;
            executeTitleChoice(2);
          }
        }
        return;
      }

      // ---------------- CHANGELOG ----------------
      if (state === 'CHANGELOG') {
        if (CardSDK.input.isJustPressed('B') || CardSDK.input.isJustPressed('A') || CardSDK.input.isJustPressed('START')) {
          titleCursor = 0;
          state = 'TITLE';
          CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 320, durationSec: 0.05, volume: 0.2 });
          return;
        }
        if (ptr.isJustPressed && pointInRect(ptr.x, ptr.y, 24, 18, 90, 28)) {
          titleCursor = 0;
          state = 'TITLE';
          return;
        }
        return;
      }

      // ---------------- CODEX ----------------
      if (state === 'CODEX') {
        if (CardSDK.input.isJustPressed('LEFT') || CardSDK.input.isJustPressed('RIGHT') ||
            CardSDK.input.isJustPressed('X') || CardSDK.input.isJustPressed('Y')) {
          codexTab = codexTab === 0 ? 1 : 0;
          CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 500, durationSec: 0.05, volume: 0.25 });
        }
        if (CardSDK.input.isJustPressed('B')) {
          state = 'TITLE';
          CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 320, durationSec: 0.05, volume: 0.2 });
          return;
        }
        if (ptr.isJustPressed) {
          if (pointInRect(ptr.x, ptr.y, 24, 18, 90, 28)) {
            state = 'TITLE';
            return;
          }
          if (pointInRect(ptr.x, ptr.y, 160, 56, 150, 28)) {
            codexTab = 0;
            return;
          }
          if (pointInRect(ptr.x, ptr.y, 330, 56, 150, 28)) {
            codexTab = 1;
            return;
          }
        }
        return;
      }

      // ---------------- ENDLESS_MODS (无尽开局难度词条选择) ----------------
      if (state === 'ENDLESS_MODS') {
        if (CardSDK.input.isJustPressed('LEFT')) {
          endlessModCursor = (endlessModCursor % 4 === 0) ? (endlessModCursor + 3) : (endlessModCursor - 1);
          CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 460, durationSec: 0.04, volume: 0.2 });
        } else if (CardSDK.input.isJustPressed('RIGHT')) {
          endlessModCursor = (endlessModCursor % 4 === 3) ? (endlessModCursor - 3) : (endlessModCursor + 1);
          CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 460, durationSec: 0.04, volume: 0.2 });
        } else if (CardSDK.input.isJustPressed('UP') || CardSDK.input.isJustPressed('DOWN')) {
          endlessModCursor = endlessModCursor < 4 ? endlessModCursor + 4 : endlessModCursor - 4;
          CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 460, durationSec: 0.04, volume: 0.2 });
        }
        if (CardSDK.input.isJustPressed('A')) {
          endlessModFlags[endlessModCursor] = !endlessModFlags[endlessModCursor];
          CardSDK.audio.playSynth({ wave: 'square', freqStart: endlessModFlags[endlessModCursor] ? 700 : 380, durationSec: 0.06, volume: 0.26 });
          return;
        }
        if (CardSDK.input.isJustPressed('Y')) {
          for (var mi = 0; mi < ENDLESS_MOD_DEFS.length; mi++) endlessModFlags[mi] = false;
          CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 320, durationSec: 0.05, volume: 0.22 });
          return;
        }
        if (CardSDK.input.isJustPressed('START') || CardSDK.input.isJustPressed('X')) {
          if (endlessModFlags[7]) {
            state = 'WAITING_P2';
            CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 580, durationSec: 0.08, volume: 0.28 });
          } else {
            startNewRun(1, true);
          }
          return;
        }
        if (CardSDK.input.isJustPressed('B')) {
          state = 'TITLE';
          CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 320, durationSec: 0.05, volume: 0.2 });
          return;
        }
        if (ptr.isJustPressed) {
          if (pointInRect(ptr.x, ptr.y, 24, 18, 90, 28)) {
            state = 'TITLE';
            return;
          }
          if (pointInRect(ptr.x, ptr.y, W - 126, 18, 102, 28)) {
            for (var mi2 = 0; mi2 < ENDLESS_MOD_DEFS.length; mi2++) endlessModFlags[mi2] = false;
            CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 320, durationSec: 0.05, volume: 0.22 });
            return;
          }
          if (pointInRect(ptr.x, ptr.y, 210, 290, 220, 36)) {
            if (endlessModFlags[7]) {
              state = 'WAITING_P2';
              CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 580, durationSec: 0.08, volume: 0.28 });
            } else {
              startNewRun(1, true);
            }
            return;
          }
          for (var k = 0; k < ENDLESS_MOD_DEFS.length; k++) {
            var col = k % 4;
            var row = Math.floor(k / 4);
            var mx = 24 + col * 150;
            var my = 84 + row * 94;
            if (pointInRect(ptr.x, ptr.y, mx, my, 142, 84)) {
              endlessModCursor = k;
              endlessModFlags[k] = !endlessModFlags[k];
              CardSDK.audio.playSynth({ wave: 'square', freqStart: endlessModFlags[k] ? 700 : 380, durationSec: 0.06, volume: 0.26 });
              return;
            }
          }
        }
        return;
      }

      // ---------------- WAITING_P2 (双人舞等待 P2 加入提示) ----------------
      if (state === 'WAITING_P2') {
        var p2Axis = CardSDK.input.getAxis(1);
        var p2Pressed = (p2Axis && (p2Axis.x !== 0 || p2Axis.y !== 0)) ||
          CardSDK.input.isJustPressed('A', 1) || CardSDK.input.isJustPressed('START', 1) ||
          (isNetHost() && (netPeerCount >= 2 || remoteP2Joined));
        if (p2Pressed || CardSDK.input.isJustPressed('A') || CardSDK.input.isJustPressed('START') || ptr.isJustPressed) {
          if (ptr.isJustPressed && pointInRect(ptr.x, ptr.y, 24, 18, 90, 28)) {
            state = 'ENDLESS_MODS';
            return;
          }
          startNewRun(1, true);
          return;
        }
        if (CardSDK.input.isJustPressed('B')) {
          state = 'ENDLESS_MODS';
          return;
        }
        return;
      }

      // ---------------- STAGE_SELECT ----------------
      if (state === 'STAGE_SELECT') {
        var maxVis = dlcConfig ? TOTAL_CAMPAIGN_STAGES : BASE_STAGES;
        if (CardSDK.input.isJustPressed('LEFT')) {
          cursorStage = cursorStage > 1 ? cursorStage - 1 : maxVis;
          CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 460, durationSec: 0.04, volume: 0.2 });
        } else if (CardSDK.input.isJustPressed('RIGHT')) {
          cursorStage = cursorStage < maxVis ? cursorStage + 1 : 1;
          CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 460, durationSec: 0.04, volume: 0.2 });
        } else if ((CardSDK.input.isJustPressed('UP') || CardSDK.input.isJustPressed('DOWN')) && maxVis > 5) {
          cursorStage = cursorStage <= 5 ? cursorStage + 5 : cursorStage - 5;
          CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 460, durationSec: 0.04, volume: 0.2 });
        }
        if (CardSDK.input.isJustPressed('B')) {
          state = 'TITLE';
          CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 320, durationSec: 0.05, volume: 0.2 });
          return;
        }
        if (CardSDK.input.isJustPressed('A') || CardSDK.input.isJustPressed('START')) {
          tryEnterStage(cursorStage);
          return;
        }
        if (ptr.isJustPressed) {
          if (pointInRect(ptr.x, ptr.y, 24, 18, 90, 28)) {
            state = 'TITLE';
            return;
          }
          for (var n = 1; n <= maxVis; n++) {
            var r = getStageCardRect(n);
            if (pointInRect(ptr.x, ptr.y, r.x, r.y, r.w, r.h)) {
              cursorStage = n;
              tryEnterStage(n);
              return;
            }
          }
        }
        return;
      }

      // ---------------- ROGUELIKE_PICK (无尽波次间歇强化) ----------------
      if (state === 'ROGUELIKE_PICK') {
        if (CardSDK.input.isJustPressed('LEFT')) {
          rogueCursor = (rogueCursor + 2) % 3;
          CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 480, durationSec: 0.04, volume: 0.22 });
        } else if (CardSDK.input.isJustPressed('RIGHT')) {
          rogueCursor = (rogueCursor + 1) % 3;
          CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 480, durationSec: 0.04, volume: 0.22 });
        }
        if (CardSDK.input.isJustPressed('A') || CardSDK.input.isJustPressed('START')) {
          applyRogueUpgrade(rogueChoices[rogueCursor].id);
          startPrebuiltEndlessWave(currentStage + 1);
          return;
        }
        if (ptr.isJustPressed) {
          for (var ri = 0; ri < 3; ri++) {
            var rx = 44 + ri * 192;
            if (pointInRect(ptr.x, ptr.y, rx, 108, 176, 176)) {
              rogueCursor = ri;
              applyRogueUpgrade(rogueChoices[ri].id);
              startPrebuiltEndlessWave(currentStage + 1);
              return;
            }
          }
        }
        return;
      }

      // ---------------- STAGE_CLEAR ----------------
      if (state === 'STAGE_CLEAR') {
        stateTimer -= dt;
        if (stateTimer <= 0 || CardSDK.input.isJustPressed('A') || ptr.isJustPressed) {
          startStage(currentStage + 1, isEndless);
        }
        return;
      }

      // ---------------- BASE_CLEAR / VICTORY / GAMEOVER ----------------
      if (state === 'BASE_CLEAR' || state === 'VICTORY' || state === 'GAMEOVER') {
        if (CardSDK.input.isJustPressed('A') || CardSDK.input.isJustPressed('START') || ptr.isJustPressed) {
          if (state === 'VICTORY') {
            endlessModCursor = 0;
            state = 'ENDLESS_MODS';
          } else {
            startNewRun(isEndless ? 1 : currentStage, isEndless);
          }
        } else if (CardSDK.input.isJustPressed('B')) {
          state = 'TITLE';
        }
        return;
      }

      // ---------------- PLAYING ----------------
      if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
      if (itemInvulnTimer > 0) itemInvulnTimer = Math.max(0, itemInvulnTimer - dt);
      if (sizeTimer > 0) {
        sizeTimer = Math.max(0, sizeTimer - dt);
        if (sizeTimer === 0) sizeMode = 0;
      }
      if (frenzyTimer > 0) frenzyTimer = Math.max(0, frenzyTimer - dt);

      var sizeScale = (sizeMode === -1 ? 0.6 : (sizeMode === 1 ? 1.6 : 1.0)) * (isEndless ? rogueSizeMult : 1.0);
      var coreRadius = 5 * sizeScale;
      var scoreMult = getScoreMult();

      var prevPx = px;
      var prevPy = py;
      var axis = CardSDK.input.getAxis();
      var focus = CardSDK.input.isDown('B');
      var moveSpeed = (focus ? 95 : 195) * (isEndless ? rogueSpeedMult : 1.0);

      if (axis.x !== 0 || axis.y !== 0) {
        px += axis.x * moveSpeed * dt;
        py += axis.y * moveSpeed * dt;
      } else if (ptr.isDown) {
        px += (ptr.x - px) * Math.min(1, dt * 11);
        py += (ptr.y - py) * Math.min(1, dt * 11);
      }
      if (Math.abs(shockVx) > 0.5 || Math.abs(shockVy) > 0.5) {
        px += shockVx * dt;
        py += shockVy * dt;
        var damp = Math.max(0, 1 - dt * 10);
        shockVx *= damp;
        shockVy *= damp;
      } else {
        shockVx = 0;
        shockVy = 0;
      }
      px = Math.max(12, Math.min(W - 12, px));
      py = Math.max(12, Math.min(H - 12, py));

      // P2 移动与物理推力（双人舞模式）
      var prevP2x = p2x;
      var prevP2y = p2y;
      if (p2Active) {
        var localAxis2 = CardSDK.input.getAxis(1) || { x: 0, y: 0 };
        var useRemoteP2 = isNetHost() && remoteP2Input.ttl > 0;
        var axis2 = useRemoteP2 ? { x: remoteP2Input.ax, y: remoteP2Input.ay } : localAxis2;
        var focus2 = useRemoteP2 ? remoteP2Input.focus : CardSDK.input.isDown('B', 1);
        var moveSpeed2 = (focus2 ? 95 : 195) * (isEndless ? rogueSpeedMult : 1.0);
        if (axis2.x !== 0 || axis2.y !== 0) {
          p2x += axis2.x * moveSpeed2 * dt;
          p2y += axis2.y * moveSpeed2 * dt;
        }
        if (Math.abs(p2ShockVx) > 0.5 || Math.abs(p2ShockVy) > 0.5) {
          p2x += p2ShockVx * dt;
          p2y += p2ShockVy * dt;
          var damp2 = Math.max(0, 1 - dt * 10);
          p2ShockVx *= damp2;
          p2ShockVy *= damp2;
        } else {
          p2ShockVx = 0;
          p2ShockVy = 0;
        }
        p2x = Math.max(12, Math.min(W - 12, p2x));
        p2y = Math.max(12, Math.min(H - 12, p2y));
      }

      // 玩家与障碍块碰撞推离
      var pRad = 6 * sizeScale;
      for (var oi = 0; oi < obstacles.length; oi++) {
        var ob = obstacles[oi];
        if (!ob.active) continue;
        var nearX = Math.max(ob.x, Math.min(px, ob.x + ob.w));
        var nearY = Math.max(ob.y, Math.min(py, ob.y + ob.h));
        var odx = px - nearX;
        var ody = py - nearY;
        var odSq = odx * odx + ody * ody;
        if (odSq < pRad * pRad) {
          var od = Math.sqrt(odSq);
          if (od > 0.0001) {
            var push = pRad - od;
            px += (odx / od) * push;
            py += (ody / od) * push;
          } else {
            px = prevPx;
            py = prevPy;
          }
        }
        if (p2Active) {
          var nearX2 = Math.max(ob.x, Math.min(p2x, ob.x + ob.w));
          var nearY2 = Math.max(ob.y, Math.min(p2y, ob.y + ob.h));
          var odx2 = p2x - nearX2;
          var ody2 = p2y - nearY2;
          var odSq2 = odx2 * odx2 + ody2 * ody2;
          if (odSq2 < pRad * pRad) {
            var od2 = Math.sqrt(odSq2);
            if (od2 > 0.0001) {
              var push2 = pRad - od2;
              p2x += (odx2 / od2) * push2;
              p2y += (ody2 / od2) * push2;
            } else {
              p2x = prevP2x;
              p2y = prevP2y;
            }
          }
        }
      }

      var isMoving = Math.abs(px - prevPx) > 0.05 || Math.abs(py - prevPy) > 0.05;
      score += dt * (isMoving ? 20 : 10) * scoreMult;
      var grazeRadius = (focus ? 15 : 12.5) * sizeScale * (isEndless ? rogueGrazeMult : 1.0);

      // 按弹药进度从 itemTable 投放本关道具
      while (itemTableIdx < itemTable.length && ammoIndex >= itemTable[itemTableIdx][3]) {
        var ir = itemTable[itemTableIdx++];
        spawnItemPickup(ir[0], ir[1], ir[2]);
      }

      // 更新场上道具（含移动补给反弹）与 P1/P2 拾取
      for (var ii = 0; ii < MAX_ITEMS; ii++) {
        var it = itemPool[ii];
        if (!it.active) continue;
        it.life -= dt;
        it.pulse += dt * 4;
        if (it.life <= 0) {
          it.active = false;
          continue;
        }
        if (it.moving) {
          it.x += it.vx * dt;
          it.y += it.vy * dt;
          // 碰到任意墙体都会反弹
          for (var oi = 0; oi < obstacles.length; oi++) {
            var ob = obstacles[oi];
            if (!ob.active) continue;
            var nearX = Math.max(ob.x, Math.min(it.x, ob.x + ob.w));
            var nearY = Math.max(ob.y, Math.min(it.y, ob.y + ob.h));
            var idx0 = it.x - nearX;
            var idy0 = it.y - nearY;
            if (idx0 * idx0 + idy0 * idy0 <= 12 * 12) {
              var ocx = ob.x + ob.w * 0.5;
              var ocy = ob.y + ob.h * 0.5;
              if (Math.abs(it.x - ocx) > Math.abs(it.y - ocy)) {
                it.vx = -it.vx;
                it.x = it.x >= ocx ? (ob.x + ob.w + 13) : (ob.x - 13);
              } else {
                it.vy = -it.vy;
                it.y = it.y >= ocy ? (ob.y + ob.h + 13) : (ob.y - 13);
              }
              break;
            }
          }
          // 在场地边缘反弹 3 次后消失
          var hitEX = it.x <= 12 || it.x >= W - 12;
          var hitEY = it.y <= 12 || it.y >= H - 12;
          if (hitEX || hitEY) {
            if (it.bouncesLeft > 0) {
              if (hitEX) { it.vx = -it.vx; it.x = Math.max(13, Math.min(W - 13, it.x)); }
              if (hitEY) { it.vy = -it.vy; it.y = Math.max(13, Math.min(H - 13, it.y)); }
              it.bouncesLeft -= 1;
            } else if (it.x < -18 || it.x > W + 18 || it.y < -18 || it.y > H + 18) {
              it.active = false;
              continue;
            }
          }
        }
        var idx = px - it.x;
        var idy = py - it.y;
        var pickR = coreRadius + 14;
        var p2Picked = false;
        if (p2Active) {
          var idx2 = p2x - it.x;
          var idy2 = p2y - it.y;
          p2Picked = (idx2 * idx2 + idy2 * idy2 <= pickR * pickR);
        }
        if (idx * idx + idy * idy <= pickR * pickR || p2Picked) {
          it.active = false;
          applyItemEffect(it.id);
        }
      }

      if (carnivalTimer > 0) {
        carnivalTimer -= dt;
        var rateMult = (dlcConfig && dlcConfig.carnivalRateMult) ? dlcConfig.carnivalRateMult : 1.5;
        var cInterval = stageInterval / rateMult;
        carnivalSpawnTimer -= dt;
        while (carnivalSpawnTimer <= 0 && carnivalTimer > 0) {
          if (!carnivalTable || carnivalIndex >= carnivalTable.length) {
            if (candidateAmmoTables.length === 0) {
              candidateAmmoTables = generateCandidateAmmoTables(currentStage, isEndless, 4);
            }
            carnivalTable = candidateAmmoTables.shift();
            carnivalIndex = 0;
          }
          var crow = carnivalTable[carnivalIndex++];
          var cbType = crow[7];
          var cbounces = 0;
          var ccolorHex = PALETTE[crow[6]] || PALETTE[0];
          if (cbType === TYPE_LASER) {
            spawnLaserHazard(crow[0], crow[1], crow[2], crow[3]);
            carnivalSpawnTimer += cInterval;
            continue;
          }
          if (cbType === TYPE_BOUNCE) {
            cbounces = (dlcConfig && dlcConfig.maxBounces) ? dlcConfig.maxBounces : 2;
            ccolorHex = (dlcConfig && dlcConfig.bounceColor) ? dlcConfig.bounceColor : PALETTE[5];
          } else if (cbType === TYPE_SPLIT) {
            ccolorHex = (dlcConfig && dlcConfig.splitColor) ? dlcConfig.splitColor : PALETTE[6];
          } else if (cbType === TYPE_BOMB) {
            ccolorHex = (dlcConfig && dlcConfig.bombColor) ? dlcConfig.bombColor : '#f97316';
          }
          spawnBulletFromParams(crow[0], crow[1], crow[2], crow[3], crow[4], crow[5], ccolorHex, cbType, cbounces);
          carnivalSpawnTimer += cInterval;
        }
        if (carnivalTimer <= 0) {
          carnivalTimer = 0;
          carnivalTable = null;
          carnivalIndex = 0;
          carnivalSpawnTimer = 0;
          var needTables = Math.max(0, 4 - candidateAmmoTables.length);
          if (needTables > 0) {
            var refilled = generateCandidateAmmoTables(currentStage, isEndless, needTables);
            for (var rti = 0; rti < refilled.length; rti++) {
              candidateAmmoTables.push(refilled[rti]);
            }
          }
        }
      } else if (ammoIndex < ammoTable.length) {
        spawnTimer -= dt;
        while (spawnTimer <= 0 && ammoIndex < ammoTable.length) {
          var row = ammoTable[ammoIndex++];
          var bType = row[7];
          var bounces = 0;
          var colorHex = PALETTE[row[6]] || PALETTE[0];
          if (bType === TYPE_LASER) {
            spawnLaserHazard(row[0], row[1], row[2], row[3]);
            spawnTimer += stageInterval;
            continue;
          }
          if (bType === TYPE_BOUNCE) {
            bounces = (dlcConfig && dlcConfig.maxBounces) ? dlcConfig.maxBounces : 2;
            colorHex = (dlcConfig && dlcConfig.bounceColor) ? dlcConfig.bounceColor : PALETTE[5];
          } else if (bType === TYPE_SPLIT) {
            colorHex = (dlcConfig && dlcConfig.splitColor) ? dlcConfig.splitColor : PALETTE[6];
          } else if (bType === TYPE_BOMB) {
            colorHex = (dlcConfig && dlcConfig.bombColor) ? dlcConfig.bombColor : '#f97316';
          }
          spawnBulletFromParams(row[0], row[1], row[2], row[3], row[4], row[5], colorHex, bType, bounces);
          spawnTimer += stageInterval;
        }
      }

      for (var i = 0; i < MAX_BULLETS; i++) {
        var b = bulletPool[i];
        if (!b.active) continue;

        b.age += dt;
        if (b.type === TYPE_PULSE) {
          var boost = 1 + Math.min(1.1, b.age * 0.55);
          b.x += b.vx * boost * dt;
          b.y += b.vy * boost * dt;
        } else {
          b.x += b.vx * dt;
          b.y += b.vy * dt;
        }

        var hitWallX = b.x <= 4 || b.x >= W - 4;
        var hitWallY = b.y <= 4 || b.y >= H - 4;

        if (hitWallX || hitWallY) {
          if (b.type === TYPE_BOMB) {
            b.active = false;
            activeBulletCount--;
            triggerBombExplosion(Math.max(6, Math.min(W - 6, b.x)), Math.max(6, Math.min(H - 6, b.y)));
            continue;
          } else if (b.type === TYPE_BOUNCE && b.bouncesLeft > 0) {
            if (hitWallX) {
              b.vx = -b.vx;
              b.x = Math.max(5, Math.min(W - 5, b.x));
            }
            if (hitWallY) {
              b.vy = -b.vy;
              b.y = Math.max(5, Math.min(H - 5, b.y));
            }
            b.bouncesLeft -= 1;
            CardSDK.audio.playSynth({ wave: 'square', freqStart: 540, freqEnd: 820, durationSec: 0.04, volume: 0.22 });
          } else if (b.type === TYPE_SPLIT) {
            b.active = false;
            activeBulletCount--;
            spawnSplitChildren(b.x, b.y);
            continue;
          } else if (b.x < -28 || b.x > W + 28 || b.y < -28 || b.y > H + 28) {
            b.active = false;
            activeBulletCount--;
            continue;
          }
        }

        // 弹幕撞击障碍块：蓝色反弹墙弹开弹幕（不触发弹幕特殊效果）后变为灰色普通墙；普通墙则双方销毁
        var hitObstacle = false;
        var reflectedByWall = false;
        for (var oi = 0; oi < obstacles.length; oi++) {
          var ob = obstacles[oi];
          if (!ob.active) continue;
          var nearX = Math.max(ob.x, Math.min(b.x, ob.x + ob.w));
          var nearY = Math.max(ob.y, Math.min(b.y, ob.y + ob.h));
          var bdx = b.x - nearX;
          var bdy = b.y - nearY;
          if (bdx * bdx + bdy * bdy <= b.r * b.r) {
            if (b.type === TYPE_BOMB) {
              ob.active = false;
              b.active = false;
              activeBulletCount--;
              triggerBombExplosion(b.x, b.y);
              hitObstacle = true;
              break;
            }
            if (ob.kind === 'reflective') {
              var cx = ob.x + ob.w * 0.5;
              var cy = ob.y + ob.h * 0.5;
              var rx = b.x - cx;
              var ry = b.y - cy;
              if (Math.abs(rx) > Math.abs(ry)) {
                b.vx = -b.vx;
                b.x = rx >= 0 ? (ob.x + ob.w + b.r + 1) : (ob.x - b.r - 1);
              } else {
                b.vy = -b.vy;
                b.y = ry >= 0 ? (ob.y + ob.h + b.r + 1) : (ob.y - b.r - 1);
              }
              ob.kind = 'normal';
              var refCol = (dlcConfig && dlcConfig.reflectiveWallColor) ? dlcConfig.reflectiveWallColor : '#38bdf8';
              spawnParticles(cx, cy, refCol, 6, 100);
              CardSDK.audio.playSynth({ wave: 'square', freqStart: 860, freqEnd: 1180, durationSec: 0.045, volume: 0.22 });
              reflectedByWall = true;
              break;
            } else {
              ob.active = false;
              b.active = false;
              activeBulletCount--;
              spawnParticles(ob.x + ob.w * 0.5, ob.y + ob.h * 0.5, '#cbd5e1', 7, 95);
              CardSDK.audio.playSynth({ wave: 'triangle', freqStart: 240, freqEnd: 90, durationSec: 0.05, volume: 0.22 });
              hitObstacle = true;
              break;
            }
          }
        }
        if (hitObstacle) continue;

        var dx = b.x - px;
        var dy = b.y - py;
        var distSq = dx * dx + dy * dy;
        var p2DistSq = 1e12;
        if (p2Active) {
          var dx2 = b.x - p2x;
          var dy2 = b.y - p2y;
          p2DistSq = dx2 * dx2 + dy2 * dy2;
        }
        var minDistSq = Math.min(distSq, p2DistSq);
        var grazeX = p2DistSq < distSq ? p2x : px;
        var grazeY = p2DistSq < distSq ? p2y : py;
        var hitDist = b.r + coreRadius;
        var grazeDist = b.r + grazeRadius;

        if (!b.grazed && minDistSq >= hitDist * hitDist && minDistSq < grazeDist * grazeDist) {
          b.grazed = true;
          var grazeGain = Math.round(50 * scoreMult);
          score += grazeGain;
          grazeCount += 1;
          spawnPopup(grazeX, grazeY - 14, '+' + grazeGain, frenzyTimer > 0 ? '#c084fc' : '#facc15');
          spawnParticles((grazeX + b.x) * 0.5, (grazeY + b.y) * 0.5, '#facc15', 4, 75);
          CardSDK.audio.playSynth({ wave: 'sine', freqStart: 980, freqEnd: 1320, durationSec: 0.045, volume: 0.2 });
        }

        if (minDistSq < hitDist * hitDist) {
          b.active = false;
          activeBulletCount--;

          if (invulnTimer <= 0) {
            unlockBulletCodex(b.type);
            consumeShieldHit();
            stageHits += 1;
            invulnTimer = 1.25;
            shakeTimer = 0.22;
            chromaticTimer = 0.18;
            CardSDK.shader.setPostProcess([
              { effect: 'crt' },
              { effect: 'chromatic' },
              { effect: 'vignette' }
            ]);
            CardSDK.input.rumble(0.75, 160);
            spawnParticles(px, py, '#f43f5e', 14, 150);
            CardSDK.audio.playSynth({ wave: 'noise', freqStart: 220, durationSec: 0.25, volume: 0.55 });

            if (shields <= 0) {
              settleRun('GAMEOVER');
              break;
            }
          }
        }
      }

      // 爆炸弹幕相互碰撞直接引爆
      for (var bi1 = 0; bi1 < MAX_BULLETS; bi1++) {
        var b1 = bulletPool[bi1];
        if (!b1.active || b1.type !== TYPE_BOMB) continue;
        for (var bi2 = bi1 + 1; bi2 < MAX_BULLETS; bi2++) {
          var b2 = bulletPool[bi2];
          if (!b2.active || b2.type !== TYPE_BOMB) continue;
          var bbx = b1.x - b2.x;
          var bby = b1.y - b2.y;
          var sumR = b1.r + b2.r;
          if (bbx * bbx + bby * bby <= sumR * sumR) {
            b1.active = false;
            b2.active = false;
            activeBulletCount -= 2;
            triggerBombExplosion((b1.x + b2.x) * 0.5, (b1.y + b2.y) * 0.5);
            break;
          }
        }
      }

      // 更新灭绝死光射线（滑入瞄准蓄力 -> 后坐力爆发粗激光 + 销毁沿途灰/蓝墙体 -> 收束消散）
      for (var li = 0; li < MAX_LASERS; li++) {
        var lz = laserPool[li];
        if (!lz.active) continue;
        lz.timer += dt;

        if (lz.timer < lz.warnSec) {
          var arrT = Math.min(1, lz.timer / 0.28);
          var ease = 1 - Math.pow(1 - arrT, 3);
          lz.curX = lz.startX + (lz.targetX - lz.startX) * ease;
          lz.curY = lz.startY + (lz.targetY - lz.startY) * ease;
          lz.jawOpen = (lz.timer / lz.warnSec) * 0.45;
          lz.widthScale = 0;
        } else {
          var fireT = Math.max(0, Math.min(1, (lz.timer - lz.warnSec) / lz.beamSec));
          var swell = Math.min(1, fireT / 0.16);
          var taper = 1 - Math.pow(Math.max(0, (fireT - 0.36) / 0.64), 1.6);
          lz.widthScale = swell * taper;
          lz.jawOpen = 0.45 + 0.55 * lz.widthScale;
          lz.recoil = Math.sin(Math.min(1, fireT * 2.2) * Math.PI * 0.5) * 14;
          lz.curX = lz.targetX - lz.dirX * lz.recoil;
          lz.curY = lz.targetY - lz.dirY * lz.recoil;

          if (!lz.fired) {
            lz.fired = true;
            shakeTimer = Math.max(shakeTimer, 0.18);
            CardSDK.audio.playSynth({ wave: 'sawtooth', freqStart: 640, freqEnd: 140, durationSec: 0.28, volume: 0.42 });
            CardSDK.audio.playSynth({ wave: 'noise', freqStart: 200, durationSec: 0.22, volume: 0.3 });

            // 销毁射线路径上的所有灰色与蓝色墙体
            var wallHitR = lz.halfW + CELL_SIZE * 0.5;
            for (var oi = 0; oi < obstacles.length; oi++) {
              var ob = obstacles[oi];
              if (!ob.active) continue;
              var ocx = ob.x + ob.w * 0.5;
              var ocy = ob.y + ob.h * 0.5;
              if (pointToSegDistSq(ocx, ocy, lz.curX, lz.curY, lz.x2, lz.y2) <= wallHitR * wallHitR) {
                ob.active = false;
                spawnParticles(ocx, ocy, ob.kind === 'reflective' ? '#38bdf8' : '#cbd5e1', 6, 110);
              }
            }
          }

          // 射线命中与极限闪避判定（激光核心有效宽度 >= 25% 时造成伤害）
          var effHalfW = lz.halfW * lz.widthScale;
          var pDistSq1 = pointToSegDistSq(px, py, lz.curX, lz.curY, lz.x2, lz.y2);
          var pDistSq2 = p2Active ? pointToSegDistSq(p2x, p2y, lz.curX, lz.curY, lz.x2, lz.y2) : 1e12;
          var pDistSq = Math.min(pDistSq1, pDistSq2);
          var beamHitR = effHalfW + coreRadius;
          var beamGrazeR = effHalfW + grazeRadius;
          if (lz.widthScale >= 0.25 && !lz.grazed && pDistSq >= beamHitR * beamHitR && pDistSq <= beamGrazeR * beamGrazeR) {
            lz.grazed = true;
            var lGain = Math.round(50 * scoreMult);
            score += lGain;
            grazeCount += 1;
            spawnPopup(px, py - 14, '+' + lGain, frenzyTimer > 0 ? '#c084fc' : '#facc15');
            CardSDK.audio.playSynth({ wave: 'sine', freqStart: 980, freqEnd: 1320, durationSec: 0.045, volume: 0.2 });
          }
          if (lz.widthScale >= 0.25 && pDistSq < beamHitR * beamHitR && itemInvulnTimer <= 0) {
            unlockBulletCodex(TYPE_LASER);
            consumeShieldHit();
            stageHits += 1;
            shakeTimer = 0.24;
            chromaticTimer = 0.18;
            CardSDK.shader.setPostProcess([
              { effect: 'crt' },
              { effect: 'chromatic' },
              { effect: 'vignette' }
            ]);
            CardSDK.input.rumble(0.8, 170);
            spawnParticles(px, py, '#f43f5e', 14, 150);
            CardSDK.audio.playSynth({ wave: 'noise', freqStart: 220, durationSec: 0.25, volume: 0.55 });
            if (shields <= 0) {
              settleRun('GAMEOVER');
              break;
            }
          }
        }

        if (lz.timer >= lz.warnSec + lz.beamSec) {
          lz.active = false;
          activeLaserCount--;
        }
      }

      if (state === 'PLAYING' && carnivalTimer <= 0 && ammoIndex >= ammoTable.length && activeBulletCount <= 0 && activeLaserCount <= 0) {
        handleStageCleared();
      }

      })(dt);
      if (isNetHost()) {
        netSnapTimer += dt;
        if (netSnapTimer >= 0.033) {
          netSnapTimer = 0;
          netSnapSeq++;
          CardSDK.net.send(buildHostSnapshot(netSnapSeq % 4 === 1));
        }
      }
    },

    onRender: function () {
      CardSDK.gfx.clear('#070b14');

      if (shakeTimer > 0) {
        var sx = Math.sin(CardSDK.env.elapsedSec * 90) * 4;
        var sy = Math.cos(CardSDK.env.elapsedSec * 110) * 4;
        CardSDK.gfx.setCamera(W / 2 + sx, H / 2 + sy, 1, 0);
      } else {
        CardSDK.gfx.resetCamera();
      }

      for (var gx = -32 + bgScroll; gx < W + 32; gx += 32) {
        CardSDK.gfx.drawLine(gx, 0, gx, H, '#111c33', 1, 0.55);
      }
      for (var gy = -32 + bgScroll; gy < H + 32; gy += 32) {
        CardSDK.gfx.drawLine(0, gy, W, gy, '#111c33', 1, 0.55);
      }

      // ---------------- TITLE SCREEN ----------------
      if (state === 'TITLE') {
        if (cheatInputMode) {
          var rgbCols = ['#ff003c', '#00ff66', '#38bdf8'];
          var rgbCol = rgbCols[Math.floor(CardSDK.env.elapsedSec * 15) % 3];
          CardSDK.gfx.fillRect(0, 0, 10, 10, rgbCol, 1.0);
        }

        CardSDK.gfx.setBlendMode('add');
        CardSDK.gfx.drawText('NEON DODGE v2.5', W / 2, 30, {
          size: 26, color: '#38bdf8', align: 'center', baseline: 'middle', outlineColor: '#0f172a', outlineWidth: 3
        });
        CardSDK.gfx.setBlendMode('normal');

        if (goldenAgeActive) {
          CardSDK.gfx.drawText('GOLDEN AGE', W / 2, 48, {
            size: 10, color: '#facc15', align: 'center', baseline: 'middle', outlineColor: '#422006', outlineWidth: 2
          });
        }

        var ptrRender = CardSDK.input.getPointer();
        var clHover = pointInRect(ptrRender.x, ptrRender.y, W - 122, 12, 110, 24) || titleCursor === 3;
        CardSDK.gfx.drawText('≡ CHANGELOG', W - 67, 24, {
          size: clHover ? 11 : 10,
          color: clHover ? '#facc15' : '#94a3b8',
          align: 'center',
          baseline: 'middle',
          outlineColor: clHover ? '#38bdf8' : '#000000',
          outlineWidth: clHover ? 2 : 0
        });

        CardSDK.gfx.drawText('5+5 闯关模式 · Hex 确定性弹药表系统', W / 2, 62, {
          size: 11, color: '#94a3b8', align: 'center', baseline: 'middle'
        });

        var dlcText = dlcConfig ? 'DLC 已挂载: 异变飞弹 (6~10关可用)' : '仅本体模式 (1~5关 · 挂载 DLC 解锁 6~10关)';
        CardSDK.gfx.drawText(dlcText, W / 2, 84, {
          size: 11, color: dlcConfig ? '#4ade80' : '#fbbf24', align: 'center', baseline: 'middle'
        });

        CardSDK.gfx.drawText('口令: ' + seedPhrase + '   HEX: ' + masterHex, W / 2, 106, {
          size: 11, color: '#cbd5e1', align: 'center', baseline: 'middle'
        });

        var bCnt = countUnlocked(codexBullets, BULLET_DEFS.length);
        var iCnt = countUnlocked(codexItems, ITEM_DEFS.length);

        var menuItems = [
          { y: 134, label: '开始 5+5 闯关模式', unlocked: true, accent: '#38bdf8' },
          {
            y: 178,
            label: endlessUnlocked ? ('无尽模式 (最高第 ' + bestEndlessWave + ' 波)') : '无尽模式 (通关 10 关解锁)',
            unlocked: endlessUnlocked,
            accent: '#f472b6'
          },
          { y: 222, label: '档案图鉴 (弹幕 ' + bCnt + '/8 · 道具 ' + iCnt + '/' + ITEM_DEFS.length + ')', unlocked: true, accent: '#facc15' }
        ];

        for (var m = 0; m < menuItems.length; m++) {
          var item = menuItems[m];
          var isSel = titleCursor === m;
          CardSDK.gfx.fillRect(190, item.y, 260, 34, isSel ? item.accent : '#1e293b', isSel ? 0.28 : 0.72);
          CardSDK.gfx.strokeRect(190, item.y, 260, 34, isSel ? item.accent : (item.unlocked ? '#475569' : '#334155'), isSel ? 2 : 1);
          CardSDK.gfx.drawText(item.label, W / 2, item.y + 17, {
            size: 13, color: item.unlocked ? '#f8fafc' : '#64748b', align: 'center', baseline: 'middle'
          });
        }

        CardSDK.gfx.fillRect(120, 272, 180, 28, '#1e293b', 0.85);
        CardSDK.gfx.strokeRect(120, 272, 180, 28, '#38bdf8', 1);
        CardSDK.gfx.drawText('[X] 录入种子', 210, 286, { size: 11, color: '#e2e8f0', align: 'center', baseline: 'middle' });

        CardSDK.gfx.fillRect(340, 272, 180, 28, '#1e293b', 0.85);
        CardSDK.gfx.strokeRect(340, 272, 180, 28, '#a855f7', 1);
        CardSDK.gfx.drawText('[Y] 随机种子', 430, 286, { size: 11, color: '#e2e8f0', align: 'center', baseline: 'middle' });

        var footerTip = isNetClient()
          ? '已接入 VNESR 局域网房间 (2P 客机) · 等待房主开启「双人舞」'
          : (isNetHost() ? 'VNESR 局域网房主 (1P) · 在线人数: ' + netPeerCount : '闯关最佳: ' + formatDisplayScore(bestScore) + '  |  无尽最佳: ' + formatDisplayScore(bestEndlessScore) + '   |   B 键慢速微操');
        CardSDK.gfx.drawText(footerTip, W / 2, 346, {
          size: 11, color: isNetConnected() ? '#4ade80' : '#64748b', align: 'center', baseline: 'middle'
        });

        // Bottom-left speaker button & expandable 10-level volume slider
        var spkHover = pointInRect(ptrRender.x, ptrRender.y, 14, 314, 28, 28) || volumeSliderOpen;
        CardSDK.gfx.fillRect(14, 314, 28, 28, '#0f172a', spkHover ? 0.95 : 0.8);
        CardSDK.gfx.strokeRect(14, 314, 28, 28, spkHover ? '#38bdf8' : '#475569', spkHover ? 1.5 : 1);
        // Speaker cone icon
        var spkCol = volumeLevel === 0 ? '#ef4444' : (spkHover ? '#38bdf8' : '#e2e8f0');
        CardSDK.gfx.fillRect(19, 325, 4, 6, spkCol, 1.0);
        CardSDK.gfx.drawLine(23, 325, 27, 321, spkCol, 1.8);
        CardSDK.gfx.drawLine(27, 321, 27, 335, spkCol, 1.8);
        CardSDK.gfx.drawLine(27, 335, 23, 331, spkCol, 1.8);
        if (volumeLevel === 0) {
          CardSDK.gfx.drawLine(30, 324, 37, 332, '#ef4444', 1.8);
          CardSDK.gfx.drawLine(37, 324, 30, 332, '#ef4444', 1.8);
        } else {
          if (volumeLevel >= 1) CardSDK.gfx.drawLine(31, 325, 31, 331, spkCol, 1.5);
          if (volumeLevel >= 4) CardSDK.gfx.drawLine(34, 323, 34, 333, spkCol, 1.5);
          if (volumeLevel >= 8) CardSDK.gfx.drawLine(37, 321, 37, 335, spkCol, 1.5);
        }

        if (volumeSliderOpen) {
          CardSDK.gfx.fillRect(46, 315, 148, 26, '#0f172a', 0.96);
          CardSDK.gfx.strokeRect(46, 315, 148, 26, '#38bdf8', 1.5);
          // 10-step bar track (x: 56..156, 10px per step)
          CardSDK.gfx.fillRect(56, 326, 100, 4, '#334155', 1.0);
          if (volumeLevel > 0) {
            CardSDK.gfx.fillRect(56, 326, volumeLevel * 10, 4, '#38bdf8', 1.0);
          }
          for (var vt = 0; vt <= 10; vt++) {
            var tx = 56 + vt * 10;
            CardSDK.gfx.drawLine(tx, 324, tx, 332, vt <= volumeLevel ? '#7dd3fc' : '#475569', 1);
          }
          var knobX = 56 + volumeLevel * 10;
          CardSDK.gfx.fillCircle(knobX, 328, 5, '#f8fafc', 1.0);
          CardSDK.gfx.strokeCircle(knobX, 328, 5, '#38bdf8', 1.5);
          CardSDK.gfx.drawText(String(volumeLevel), 176, 328, {
            size: 11, color: '#f8fafc', align: 'center', baseline: 'middle'
          });
        }
        return;
      }

      // ---------------- CHANGELOG SCREEN ----------------
      if (state === 'CHANGELOG') {
        CardSDK.gfx.fillRect(24, 18, 90, 28, '#1e293b', 0.9);
        CardSDK.gfx.strokeRect(24, 18, 90, 28, '#475569', 1);
        CardSDK.gfx.drawText('[B] 返回', 69, 32, { size: 11, color: '#e2e8f0', align: 'center', baseline: 'middle' });

        CardSDK.gfx.drawText('NEON DODGE v2.5 · CHANGELOG', W / 2, 32, {
          size: 16, color: '#facc15', align: 'center', baseline: 'middle', outlineColor: '#0f172a', outlineWidth: 2
        });

        CardSDK.gfx.fillRect(36, 60, W - 72, H - 96, '#0f172a', 0.92);
        CardSDK.gfx.strokeRect(36, 60, W - 72, H - 96, '#38bdf8', 1.5);

        var logs = [
          '1. 隐藏秘籍 [GOLDEN AGE]：主界面同时按住 A+B 进入输入模式（左上角 RGB 闪烁），',
          '   输入 ↑↑↓↓←→←→BABA 开启。当前种子局内绿盾变为 3 次免伤金盾（支持联机同步）。',
          '2. 狂欢时刻·弹幕：持续期间全局得分提升至 4 倍奖励。',
          '3. 无尽模式波次：每波基础弹幕数量在 64 ~ 256 之间随机抽取。',
          '4. 肉鸽新词条 [时空阻尼]：弹幕速度 -20%，可叠加至 200%。',
          '5. 独立排行榜：正常闯关与无尽模式最高分分开记录与展示。',
          '6. 更新补丁架构：v2.5 逻辑已整合至 .extracard 更新补丁。'
        ];
        for (var li = 0; li < logs.length; li++) {
          CardSDK.gfx.drawText(logs[li], 54, 86 + li * 30, {
            size: 11, color: li % 2 === 0 ? '#e2e8f0' : '#94a3b8', align: 'left', baseline: 'middle'
          });
        }
        CardSDK.gfx.drawText('按 A / B / 点击左上角返回主菜单', W / 2, H - 20, {
          size: 10, color: '#64748b', align: 'center', baseline: 'middle'
        });
        return;
      }

      // ---------------- CODEX SCREEN ----------------
      if (state === 'CODEX') {
        CardSDK.gfx.fillRect(24, 18, 90, 28, '#1e293b', 0.9);
        CardSDK.gfx.strokeRect(24, 18, 90, 28, '#475569', 1);
        CardSDK.gfx.drawText('[B] 返回', 69, 32, { size: 11, color: '#e2e8f0', align: 'center', baseline: 'middle' });

        CardSDK.gfx.drawText('档案图鉴 · 收集记录', W / 2, 28, {
          size: 18, color: '#facc15', align: 'center', baseline: 'middle'
        });


        var bCount = countUnlocked(codexBullets, BULLET_DEFS.length);
        var iCount = countUnlocked(codexItems, ITEM_DEFS.length);

        CardSDK.gfx.fillRect(160, 56, 150, 28, codexTab === 0 ? '#0ea5e9' : '#1e293b', codexTab === 0 ? 0.35 : 0.8);
        CardSDK.gfx.strokeRect(160, 56, 150, 28, codexTab === 0 ? '#38bdf8' : '#475569', codexTab === 0 ? 2 : 1);
        CardSDK.gfx.drawText('弹幕档案 (' + bCount + '/8)', 235, 70, { size: 11, color: '#f8fafc', align: 'center', baseline: 'middle' });

        CardSDK.gfx.fillRect(330, 56, 150, 28, codexTab === 1 ? '#a855f7' : '#1e293b', codexTab === 1 ? 0.35 : 0.8);
        CardSDK.gfx.strokeRect(330, 56, 150, 28, codexTab === 1 ? '#c084fc' : '#475569', codexTab === 1 ? 2 : 1);
        CardSDK.gfx.drawText('道具档案 (' + iCount + '/' + ITEM_DEFS.length + ')', 405, 70, { size: 11, color: '#f8fafc', align: 'center', baseline: 'middle' });

        var list = codexTab === 0 ? BULLET_DEFS : ITEM_DEFS;
        var mapObj = codexTab === 0 ? codexBullets : codexItems;

        var cols = 4;
        var cw = 140;
        var stepX = 148;
        var startX = 28;
        for (var idx = 0; idx < list.length; idx++) {
          var entry = list[idx];
          var col = idx % cols;
          var row = Math.floor(idx / cols);
          var cx = startX + col * stepX;
          var cy = 100 + row * 110;
          var ch = 98;
          var isUnlocked = !!mapObj[String(entry.id)];

          CardSDK.gfx.fillRect(cx, cy, cw, ch, isUnlocked ? '#0f172a' : '#090d16', isUnlocked ? 0.9 : 0.7);
          CardSDK.gfx.strokeRect(cx, cy, cw, ch, isUnlocked ? entry.color : '#334155', isUnlocked ? 1.5 : 1);

          var iconX = cx + 26;
          var iconY = cy + 30;
          if (isUnlocked) {
            if (codexTab === 0) {
              CardSDK.gfx.setBlendMode('add');
              CardSDK.gfx.fillCircle(iconX, iconY, entry.r + 4, entry.color, 0.28);
              CardSDK.gfx.fillCircle(iconX, iconY, entry.r, entry.color, 1);
              CardSDK.gfx.setBlendMode('normal');
            } else {
              CardSDK.gfx.setBlendMode('add');
              drawItemIcon(iconX, iconY, 12, entry.id, entry.color);
              CardSDK.gfx.setBlendMode('normal');
            }
            CardSDK.gfx.drawText(entry.name, cx + 50, cy + 20, { size: 12, color: entry.color });
            CardSDK.gfx.drawText(entry.dlc ? '[DLC]' : '[本体]', cx + 50, cy + 36, { size: 10, color: entry.dlc ? '#ec4899' : '#94a3b8' });

            var perLine = 11;
            var dText = entry.desc;
            var line1 = dText.slice(0, perLine);
            var line2 = dText.slice(perLine, perLine * 2);
            CardSDK.gfx.drawText(line1, cx + 10, cy + 60, { size: 10, color: '#cbd5e1' });
            if (line2) CardSDK.gfx.drawText(line2, cx + 10, cy + 75, { size: 10, color: '#cbd5e1' });
          } else {
            CardSDK.gfx.strokeCircle(iconX, iconY, 11, '#334155', 1.2, 0.8);
            CardSDK.gfx.drawText('?', iconX, iconY, { size: 12, color: '#475569', align: 'center', baseline: 'middle' });
            CardSDK.gfx.drawText('未解锁档案', cx + 50, cy + 22, { size: 12, color: '#64748b' });
            var unlockTip = codexTab === 0 ? '被对应弹幕命中解锁' : '拾取对应道具后解锁';
            CardSDK.gfx.drawText(unlockTip, cx + 10, cy + 64, { size: 10, color: '#475569' });
          }
        }

        CardSDK.gfx.drawText('左右方向键 / 点击标签切换 · 按 B 返回标题', W / 2, 336, {
          size: 11, color: '#64748b', align: 'center', baseline: 'middle'
        });
        return;
      }

      // ---------------- ENDLESS_MODS SCREEN ----------------
      if (state === 'ENDLESS_MODS') {
        CardSDK.gfx.fillRect(24, 18, 90, 28, '#1e293b', 0.9);
        CardSDK.gfx.strokeRect(24, 18, 90, 28, '#475569', 1);
        CardSDK.gfx.drawText('[B] 返回', 69, 32, { size: 11, color: '#e2e8f0', align: 'center', baseline: 'middle' });

        CardSDK.gfx.drawText('无尽模式 · 难度词条配置', W / 2, 26, {
          size: 18, color: '#f472b6', align: 'center', baseline: 'middle'
        });

        var modMultNow = computeEndlessModMult();
        CardSDK.gfx.drawText('当前词条总得分倍率: ' + Math.round(modMultNow * 100) + '%', W / 2, 54, {
          size: 12, color: modMultNow > 1.0 ? '#facc15' : '#94a3b8', align: 'center', baseline: 'middle'
        });

        CardSDK.gfx.fillRect(W - 126, 18, 102, 28, '#1e293b', 0.9);
        CardSDK.gfx.strokeRect(W - 126, 18, 102, 28, '#64748b', 1);
        CardSDK.gfx.drawText('[Y] 重置词条', W - 75, 32, { size: 10, color: '#cbd5e1', align: 'center', baseline: 'middle' });

        for (var k = 0; k < ENDLESS_MOD_DEFS.length; k++) {
          var mod = ENDLESS_MOD_DEFS[k];
          var col = k % 4;
          var row = Math.floor(k / 4);
          var mx = 24 + col * 150;
          var my = 84 + row * 94;
          var mw = 142;
          var mh = 84;
          var activeMod = !!endlessModFlags[k];
          var isCur = endlessModCursor === k;

          CardSDK.gfx.fillRect(mx, my, mw, mh, activeMod ? (mod.unique ? '#4c0519' : '#1e1b4b') : '#0f172a', activeMod ? 0.92 : 0.72);
          CardSDK.gfx.strokeRect(mx, my, mw, mh, isCur ? '#facc15' : (activeMod ? mod.color : (mod.unique ? '#be185d' : '#334155')), isCur ? 2.2 : (activeMod ? 1.8 : 1));

          CardSDK.gfx.drawText(mod.name, mx + 8, my + 14, { size: 12, color: activeMod ? mod.color : '#cbd5e1' });
          if (mod.unique) {
            CardSDK.gfx.drawText('[独特]', mx + mw - 8, my + 14, { size: 9, color: '#facc15', align: 'right' });
          }
          CardSDK.gfx.drawText(activeMod ? '● 已启用' : '○ 未启用', mx + 8, my + 32, {
            size: 9, color: activeMod ? '#4ade80' : '#64748b'
          });

          var parts = mod.desc.split('|');
          CardSDK.gfx.drawText(parts[0].trim(), mx + 8, my + 50, { size: 9, color: '#e2e8f0' });
          if (parts[1]) {
            CardSDK.gfx.drawText(parts[1].trim(), mx + 8, my + 65, { size: 9, color: '#facc15' });
          }
        }

        CardSDK.gfx.fillRect(210, 290, 220, 36, '#be185d', 0.85);
        CardSDK.gfx.strokeRect(210, 290, 220, 36, '#f472b6', 2);
        CardSDK.gfx.drawText('[X / START] 开始无尽挑战', W / 2, 308, {
          size: 13, color: '#ffffff', align: 'center', baseline: 'middle'
        });

        CardSDK.gfx.drawText('方向键/点击切换词条 · A 键开关 · START 或点击按钮开战', W / 2, 342, {
          size: 10, color: '#64748b', align: 'center', baseline: 'middle'
        });
        return;
      }

      // ---------------- WAITING_P2 SCREEN ----------------
      if (state === 'WAITING_P2') {
        CardSDK.gfx.fillRect(24, 18, 90, 28, '#1e293b', 0.9);
        CardSDK.gfx.strokeRect(24, 18, 90, 28, '#475569', 1);
        CardSDK.gfx.drawText('[B] 返回', 69, 32, { size: 11, color: '#e2e8f0', align: 'center', baseline: 'middle' });

        CardSDK.gfx.drawText('独特词条 · 双人舞 · 等待 P2 加入', W / 2, 86, {
          size: 20, color: '#f43f5e', align: 'center', baseline: 'middle'
        });
        CardSDK.gfx.drawText('基础护盾提升至 5  ·  护盾上限提升至 10  ·  两人共享护盾', W / 2, 134, {
          size: 12, color: '#4ade80', align: 'center', baseline: 'middle'
        });
        CardSDK.gfx.drawText('P1 浅色区域: 霓虹蓝 (WASD)    |    P2 浅色区域: 霓虹红 (IJKL / P2手柄)', W / 2, 166, {
          size: 12, color: '#e2e8f0', align: 'center', baseline: 'middle'
        });
        CardSDK.gfx.drawText('全局得分倍率额外 +200%（双人得分同时累加）', W / 2, 198, {
          size: 12, color: '#facc15', align: 'center', baseline: 'middle'
        });

        var pulseAlpha = 0.65 + 0.3 * Math.sin(CardSDK.env.elapsedSec * 5);
        CardSDK.gfx.fillRect(170, 246, 300, 42, '#881337', pulseAlpha);
        CardSDK.gfx.strokeRect(170, 246, 300, 42, '#fb7185', 2);
        CardSDK.gfx.drawText('等待 P2 按键加入（或按 A / 点击开始）', W / 2, 267, {
          size: 12, color: '#ffffff', align: 'center', baseline: 'middle'
        });
        return;
      }

      // ---------------- STAGE_SELECT SCREEN ----------------
      if (state === 'STAGE_SELECT') {
        var maxVis = dlcConfig ? TOTAL_CAMPAIGN_STAGES : BASE_STAGES;

        CardSDK.gfx.fillRect(24, 18, 90, 28, '#1e293b', 0.9);
        CardSDK.gfx.strokeRect(24, 18, 90, 28, '#475569', 1);
        CardSDK.gfx.drawText('[B] 返回', 69, 32, { size: 11, color: '#e2e8f0', align: 'center', baseline: 'middle' });

        CardSDK.gfx.drawText(dlcConfig ? '选择关卡 · 5+5 战役' : '选择关卡 · 本体战役 (1~5)', W / 2, 30, {
          size: 18, color: '#38bdf8', align: 'center', baseline: 'middle'
        });

        CardSDK.gfx.drawText('当前种子: ' + seedPhrase + ' (' + masterHex.slice(0, 10) + '...)', W / 2, 54, {
          size: 11, color: '#94a3b8', align: 'center', baseline: 'middle'
        });

        CardSDK.gfx.drawText('本体关卡 (1~5)', 36, 78, { size: 11, color: '#38bdf8' });
        if (dlcConfig) {
          CardSDK.gfx.drawText('DLC 异变关卡 (6~10)', 36, 172, { size: 11, color: '#4ade80' });
        }

        for (var n = 1; n <= maxVis; n++) {
          var r = getStageCardRect(n);
          var def = STAGE_DEFS[n - 1];
          var playable = isStagePlayable(n);
          var selected = cursorStage === n;
          var isDlcRow = n > BASE_STAGES;

          var borderCol = selected ? '#facc15' : (playable ? (isDlcRow ? '#ec4899' : '#38bdf8') : '#334155');
          var bgCol = selected ? (isDlcRow ? '#831843' : '#0c4a6e') : '#0f172a';
          CardSDK.gfx.fillRect(r.x, r.y, r.w, r.h, bgCol, playable ? 0.85 : 0.45);
          CardSDK.gfx.strokeRect(r.x, r.y, r.w, r.h, borderCol, selected ? 2 : 1);

          // 像素数字 1~10（未开放关卡为灰色）
          var numColor = playable ? (isDlcRow ? '#f9a8d4' : '#f8fafc') : '#64748b';
          drawPixelNumber(n, r.x + r.w / 2, r.y + 28, 3, numColor);

          CardSDK.gfx.drawText(def.short, r.x + r.w / 2, r.y + 56, {
            size: 11, color: playable ? (isDlcRow ? '#f472b6' : '#7dd3fc') : '#64748b', align: 'center', baseline: 'middle'
          });
        }

        CardSDK.gfx.drawText('方向键 / 点击选择关卡 · 按 A 键开始挑战', W / 2, 336, {
          size: 11, color: '#64748b', align: 'center', baseline: 'middle'
        });
        return;
      }

      // ---------------- OBSTACLES (浅灰色普通墙 / DLC 蓝色反弹墙) ----------------
      for (var oi = 0; oi < obstacles.length; oi++) {
        var ob = obstacles[oi];
        if (!ob.active) continue;
        if (ob.kind === 'reflective') {
          var rCol = (dlcConfig && dlcConfig.reflectiveWallColor) ? dlcConfig.reflectiveWallColor : '#38bdf8';
          CardSDK.gfx.fillRect(ob.x + 1, ob.y + 1, ob.w - 2, ob.h - 2, rCol, 0.88);
          CardSDK.gfx.strokeRect(ob.x + 1, ob.y + 1, ob.w - 2, ob.h - 2, '#bae6fd', 1.2, 0.95);
        } else {
          CardSDK.gfx.fillRect(ob.x + 1, ob.y + 1, ob.w - 2, ob.h - 2, '#cbd5e1', 0.88);
          CardSDK.gfx.strokeRect(ob.x + 1, ob.y + 1, ob.w - 2, ob.h - 2, '#94a3b8', 1, 0.95);
        }
      }

      // ---------------- GAMEPLAY ENTITIES ----------------
      CardSDK.gfx.setBlendMode('add');

      for (var pi = 0; pi < MAX_PARTICLES; pi++) {
        var p = particlePool[pi];
        if (!p.active) continue;
        CardSDK.gfx.fillCircle(p.x, p.y, p.size, p.color, Math.max(0, p.life / p.maxLife));
      }

      // 场上可拾取道具（独立矢量图标渲染）
      for (var ii = 0; ii < MAX_ITEMS; ii++) {
        var it = itemPool[ii];
        if (!it.active) continue;
        if (it.life < 2.5 && Math.floor(it.life * 10) % 2 === 0) continue;
        var def = ITEM_DEFS[it.id] || ITEM_DEFS[0];
        var pr = 11 + Math.sin(it.pulse) * 1.5;
        drawItemIcon(it.x, it.y, pr, it.id, def.color);
      }

      var rScale = (sizeMode === -1 ? 0.6 : (sizeMode === 1 ? 1.6 : 1.0)) * (isEndless ? rogueSizeMult : 1.0);
      var blinkOff = invulnTimer > 0 && Math.floor(invulnTimer * 18) % 2 === 0;
      if (!blinkOff) {
        var focus = CardSDK.input.isDown('B');
        var haloR = (focus ? 15 : 12.5) * rScale * (isEndless ? rogueGrazeMult : 1.0);
        var haloCol = frenzyTimer > 0 ? '#c084fc' : (invulnTimer > 1.3 ? '#facc15' : '#38bdf8');
        CardSDK.gfx.fillCircle(px, py, haloR, haloCol, 0.3);
        CardSDK.gfx.strokeCircle(px, py, haloR, haloCol, 1, 0.45);
        CardSDK.gfx.fillCircle(px, py, 6 * rScale, '#e0f2fe', 1);
        if (focus) {
          CardSDK.gfx.strokeCircle(px, py, 5 * rScale, '#facc15', 1.5, 0.9);
        }
        if (p2Active) {
          var focus2 = (isNetHost() && remoteP2Input.ttl > 0) ? remoteP2Input.focus : CardSDK.input.isDown('B', 1);
          var haloR2 = (focus2 ? 15 : 12.5) * rScale * (isEndless ? rogueGrazeMult : 1.0);
          var haloCol2 = frenzyTimer > 0 ? '#c084fc' : (invulnTimer > 1.3 ? '#facc15' : '#f43f5e');
          CardSDK.gfx.fillCircle(p2x, p2y, haloR2, haloCol2, 0.3);
          CardSDK.gfx.strokeCircle(p2x, p2y, haloR2, haloCol2, 1, 0.45);
          CardSDK.gfx.fillCircle(p2x, p2y, 6 * rScale, '#ffe4e6', 1);
          if (focus2) {
            CardSDK.gfx.strokeCircle(p2x, p2y, 5 * rScale, '#facc15', 1.5, 0.9);
          }
        }
      }

      // 渲染灭绝死光炮头、蓄力瞄准线与多层次激光束
      for (var li = 0; li < MAX_LASERS; li++) {
        var lz = laserPool[li];
        if (!lz.active) continue;
        if (lz.timer < lz.warnSec) {
          var blink = lz.timer > lz.warnSec - 0.25 && Math.floor(lz.timer * 30) % 2 === 0;
          CardSDK.gfx.drawLine(lz.curX + lz.dirX * 8, lz.curY + lz.dirY * 8, lz.x2, lz.y2, '#ef4444', blink ? 2 : 1, blink ? 0.95 : 0.55);
        } else if (lz.widthScale > 0.03) {
          var sx = lz.curX + lz.dirX * 8;
          var sy = lz.curY + lz.dirY * 8;
          CardSDK.gfx.drawLine(sx, sy, lz.x2, lz.y2, lz.color, lz.halfW * 2.6 * lz.widthScale, 0.32);
          CardSDK.gfx.drawLine(sx, sy, lz.x2, lz.y2, lz.color, lz.halfW * 1.5 * lz.widthScale, 0.85);
          CardSDK.gfx.drawLine(sx, sy, lz.x2, lz.y2, '#ffffff', Math.max(1.5, lz.halfW * 0.7 * lz.widthScale), 0.98);
        }
        drawGasterBlaster(lz);
      }

      // 渲染爆炸水波纹扩散冲击波 (0.35s)
      for (var ei = 0; ei < MAX_EXPLOSIONS; ei++) {
        var exp = explosionPool[ei];
        if (!exp.active) continue;
        var prog = Math.max(0, Math.min(1, 1 - exp.life / exp.maxLife));
        var ease = 1 - Math.pow(1 - prog, 2.2);
        var fade = Math.max(0, 1 - prog);
        var outerR = exp.maxR * (0.15 + 1.25 * ease);
        var innerR = exp.maxR * Math.max(0.05, 0.92 * ease - 0.1);
        if (prog < 0.35) {
          var flashA = (1 - prog / 0.35) * 0.45;
          CardSDK.gfx.fillCircle(exp.x, exp.y, exp.maxR * 0.65 * (1 - prog), exp.color, flashA);
        }
        CardSDK.gfx.strokeCircle(exp.x, exp.y, outerR, exp.color, 2.5 * fade + 0.6, fade * 0.95);
        if (ease > 0.14) {
          CardSDK.gfx.strokeCircle(exp.x, exp.y, innerR, '#fed7aa', 1.6 * fade + 0.4, fade * 0.75);
        }
      }

      for (var i = 0; i < MAX_BULLETS; i++) {
        var b = bulletPool[i];
        if (!b.active) continue;
        CardSDK.gfx.fillCircle(b.x, b.y, b.r + 3, b.color, 0.24);
        CardSDK.gfx.fillCircle(b.x, b.y, b.r, b.color, 1);
        if (b.type === TYPE_BOMB) {
          CardSDK.gfx.fillCircle(b.x, b.y, 2.5, '#fef08a', 0.95);
        }
      }

      CardSDK.gfx.setBlendMode('normal');
      for (var ii = 0; ii < MAX_ITEMS; ii++) {
        var it = itemPool[ii];
        if (!it.active) continue;
        if (it.life < 2.5 && Math.floor(it.life * 10) % 2 === 0) continue;
        var def = ITEM_DEFS[it.id] || ITEM_DEFS[0];
        CardSDK.gfx.drawText(def.tag, it.x, it.y + 16, {
          size: 8, color: def.color, align: 'center', baseline: 'middle', outlineColor: '#000000', outlineWidth: 2
        });
      }
      for (var qi = 0; qi < MAX_POPUPS; qi++) {
        var pop = popupPool[qi];
        if (!pop.active) continue;
        CardSDK.gfx.drawText(pop.text, pop.x, pop.y, {
          size: 11, color: pop.color, align: 'center', alpha: Math.max(0, pop.life / pop.maxLife), outlineColor: '#000000', outlineWidth: 2
        });
      }
      CardSDK.gfx.resetCamera();

      // ---------------- HUD ----------------
      var cfg = getStageConfig(currentStage, isEndless);
      var stageTag = isEndless ? ('ENDLESS W-' + currentStage) : ('STAGE ' + currentStage + '/' + TOTAL_CAMPAIGN_STAGES);
      CardSDK.gfx.drawText(stageTag + '  ' + cfg.name, 14, 12, {
        size: 12, color: '#38bdf8', outlineColor: '#000000', outlineWidth: 2
      });

      var remainingAmmo = Math.max(0, ammoTable.length - ammoIndex) + activeBulletCount;
      var totalAmmo = Math.max(1, ammoTable.length);
      var progress = Math.min(1, ammoIndex / totalAmmo);

      CardSDK.gfx.drawText('AMMO LEFT: ' + remainingAmmo + '/' + totalAmmo, 14, 30, {
        size: 11, color: '#e2e8f0', outlineColor: '#000000', outlineWidth: 2
      });
      CardSDK.gfx.fillRect(14, 46, 130, 5, '#1e293b', 0.9);
      CardSDK.gfx.fillRect(14, 46, 130 * (1 - progress), 5, carnivalTimer > 0 ? '#e879f9' : '#22d3ee', 0.95);
      if (carnivalTimer > 0) {
        CardSDK.gfx.drawText('弹幕狂欢 ' + carnivalTimer.toFixed(1) + 's [主表冻结 · 4倍得分]', W / 2, 50, {
          size: 11, color: '#f0abfc', align: 'center', baseline: 'middle', outlineColor: '#000000', outlineWidth: 2
        });
      }

      var shieldStr = '';
      var totalShieldSlots = getMaxShields();
      for (var s = 0; s < totalShieldSlots; s++) {
        shieldStr += s < shields ? '◆ ' : '◇ ';
      }
      var shieldLabel = goldenAgeActive ? ('GOLDEN SHIELD (' + shieldDurability + '/3) ' + shieldStr) : ('SHIELD ' + shieldStr);
      var shieldColor = goldenAgeActive ? '#facc15' : (shields > 1 ? '#4ade80' : '#f43f5e');
      CardSDK.gfx.drawText(shieldLabel, W / 2, 12, {
        size: 12, color: shieldColor, align: 'center', outlineColor: '#000000', outlineWidth: 2
      });
      CardSDK.gfx.drawText('SCORE: ' + formatDisplayScore(score) + '  BEST: ' + formatDisplayScore(isEndless ? bestEndlessScore : bestScore) + '  GRAZE: ' + grazeCount, W / 2, 30, {
        size: 11, color: '#f8fafc', align: 'center', outlineColor: '#000000', outlineWidth: 2
      });

      var buffStr = '';
      if (invulnTimer > 0) buffStr += '[无敌 ' + invulnTimer.toFixed(1) + 's] ';
      if (sizeTimer > 0) buffStr += (sizeMode < 0 ? '[小小 ' : '[大大 ') + sizeTimer.toFixed(1) + 's] ';
      if (frenzyTimer > 0) buffStr += '[狂欢×2 ' + frenzyTimer.toFixed(1) + 's]';
      if (buffStr) {
        CardSDK.gfx.drawText(buffStr, 14, H - 20, { size: 11, color: '#facc15', outlineColor: '#000000', outlineWidth: 2 });
      }

      CardSDK.gfx.drawText('HEX: ' + stageHex + '  FPS: ' + CardSDK.env.fps, W - 14, 12, {
        size: 11, color: '#94a3b8', align: 'right'
      });

      // ---------------- OVERLAYS ----------------
      if (state === 'ROGUELIKE_PICK') {
        CardSDK.gfx.fillRect(0, 0, W, H, '#020617', 0.86);
        CardSDK.gfx.drawText('WAVE ' + currentStage + ' CLEAR! · 选择一项肉鸽强化', W / 2, 36, {
          size: 20, color: '#4ade80', align: 'center', baseline: 'middle'
        });
        CardSDK.gfx.drawText('下一波 W-' + (currentStage + 1) + ' 弹药表已预生成: ' + nextAmmoTable.length + ' 发 · HEX ' + nextStageHex, W / 2, 66, {
          size: 11, color: '#38bdf8', align: 'center', baseline: 'middle'
        });

        for (var ri = 0; ri < rogueChoices.length; ri++) {
          var up = rogueChoices[ri];
          var rx = 44 + ri * 192;
          var ry = 108;
          var rw = 176;
          var rh = 176;
          var isSel = rogueCursor === ri;

          CardSDK.gfx.fillRect(rx, ry, rw, rh, isSel ? '#0f172a' : '#090d16', 0.94);
          CardSDK.gfx.strokeRect(rx, ry, rw, rh, isSel ? '#facc15' : up.color, isSel ? 2.5 : 1.2);

          CardSDK.gfx.setBlendMode('add');
          CardSDK.gfx.fillCircle(rx + rw / 2, ry + 48, 22, up.color, 0.25);
          CardSDK.gfx.strokeCircle(rx + rw / 2, ry + 48, 18, up.color, 1.5, 0.95);
          CardSDK.gfx.setBlendMode('normal');

          CardSDK.gfx.drawText(up.name, rx + rw / 2, ry + 92, {
            size: 15, color: up.color, align: 'center', baseline: 'middle'
          });

          var descText = up.desc;
          if (up.id === 4) {
            descText = rogueMaxShieldBonus < 2
              ? '护盾上限+1并回1盾(' + (MAX_SHIELD + rogueMaxShieldBonus) + '->' + (MAX_SHIELD + rogueMaxShieldBonus + 1) + ')'
              : '溢盾拾取额外+10分(当前+' + rogueShieldOverflowBonus + ')';
          }
          var d1 = descText.slice(0, 11);
          var d2 = descText.slice(11, 22);
          CardSDK.gfx.drawText(d1, rx + rw / 2, ry + 124, {
            size: 11, color: '#e2e8f0', align: 'center', baseline: 'middle'
          });
          if (d2) {
            CardSDK.gfx.drawText(d2, rx + rw / 2, ry + 142, {
              size: 11, color: '#e2e8f0', align: 'center', baseline: 'middle'
            });
          }
        }

        CardSDK.gfx.drawText('已叠加强化: ' + roguePickedCount + ' 项  |  左右选择 · 按 A 或点击卡片立即开始下一波', W / 2, 322, {
          size: 11, color: '#94a3b8', align: 'center', baseline: 'middle'
        });
      } else if (state === 'STAGE_CLEAR') {
        CardSDK.gfx.fillRect(0, H / 2 - 44, W, 88, '#020617', 0.78);
        CardSDK.gfx.drawText('STAGE ' + currentStage + ' CLEAR!', W / 2, H / 2 - 12, {
          size: 22, color: '#4ade80', align: 'center', baseline: 'middle'
        });
        var bonusTip = stageHits === 0 ? '无伤过关奖励 +120 · 护盾恢复' : '弹药数表已清空 · 准备进入下一波';
        CardSDK.gfx.drawText(bonusTip, W / 2, H / 2 + 18, {
          size: 12, color: '#e2e8f0', align: 'center', baseline: 'middle'
        });
      } else if (state === 'BASE_CLEAR') {
        CardSDK.gfx.fillRect(0, 0, W, H, '#020617', 0.75);
        CardSDK.gfx.drawText('本体 1~5 关全破!', W / 2, H / 2 - 36, {
          size: 24, color: '#38bdf8', align: 'center', baseline: 'middle'
        });
        CardSDK.gfx.drawText('挂载 neondodge_dlc_missiles.extracard 可解锁 6~10 关异变弹幕与无尽模式', W / 2, H / 2, {
          size: 11, color: '#fbbf24', align: 'center', baseline: 'middle'
        });
        CardSDK.gfx.drawText('按 A / 点击重玩第 5 关   |   按 B 返回标题', W / 2, H / 2 + 34, {
          size: 12, color: '#e2e8f0', align: 'center', baseline: 'middle'
        });
        CardSDK.gfx.drawText('下局新种子: ' + seedPhrase, W / 2, H / 2 + 58, {
          size: 10, color: '#38bdf8', align: 'center', baseline: 'middle'
        });
      } else if (state === 'VICTORY') {
        CardSDK.gfx.fillRect(0, 0, W, H, '#020617', 0.78);
        CardSDK.gfx.drawText('CAMPAIGN VICTORY! (10/10)', W / 2, H / 2 - 38, {
          size: 22, color: '#4ade80', align: 'center', baseline: 'middle'
        });
        CardSDK.gfx.drawText('无尽模式已永久解锁!  最终得分: ' + formatDisplayScore(score), W / 2, H / 2 - 4, {
          size: 13, color: '#facc15', align: 'center', baseline: 'middle'
        });
        CardSDK.gfx.drawText('按 A / 点击进入无尽模式   |   按 B 返回标题', W / 2, H / 2 + 32, {
          size: 12, color: '#e2e8f0', align: 'center', baseline: 'middle'
        });
        CardSDK.gfx.drawText('下局新种子: ' + seedPhrase, W / 2, H / 2 + 56, {
          size: 10, color: '#38bdf8', align: 'center', baseline: 'middle'
        });
      } else if (state === 'GAMEOVER') {
        CardSDK.gfx.fillRect(0, 0, W, H, '#020617', 0.72);
        CardSDK.gfx.drawText('GAME OVER', W / 2, H / 2 - 30, {
          size: 24, color: '#f43f5e', align: 'center', baseline: 'middle'
        });
        CardSDK.gfx.drawText('到达: ' + stageTag + '  |  得分: ' + formatDisplayScore(score), W / 2, H / 2 + 2, {
          size: 12, color: '#cbd5e1', align: 'center', baseline: 'middle'
        });
        CardSDK.gfx.drawText('按 A / 点击从当前关重来   |   按 B 返回标题', W / 2, H / 2 + 32, {
          size: 12, color: '#e2e8f0', align: 'center', baseline: 'middle'
        });
        CardSDK.gfx.drawText('下局新种子: ' + seedPhrase, W / 2, H / 2 + 56, {
          size: 10, color: '#38bdf8', align: 'center', baseline: 'middle'
        });
      }
    }
  });
})();
