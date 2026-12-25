(function () {
  'use strict';

  const DEFAULT_CONTENT = {
  "pageTitle": "Đêm Tuyết Hội Tụ",
  "brand": "Đêm Tuyết Hội Tụ",
  "canvasAriaLabel": "Cây thông tuyết bên trái với các hạt tuyết chi tiết phân bố xung quanh",
  "lettersAriaLabel": "Chồng ba lá thư Giáng sinh",
  "controls": {
    "audioOff": "Nhạc đêm",
    "audioOn": "Đang phát",
    "audioAriaLabel": "Bật hoặc tắt âm nhạc hộp nhạc",
    "hideUi": "Ngắm cảnh",
    "hideUiAriaLabel": "Ẩn giao diện để ngắm trọn khung cảnh",
    "restoreUi": "Hiện lại",
    "restoreUiAriaLabel": "Hiện lại điều khiển"
  },
  "letters": [
    {
      "id": 1,
      "title": "Gửi người giữa mùa đông",
      "orderLabel": "Lá thư 1 / 3",
      "paragraphs": [
        "Có những buổi tối cuối năm thật tĩnh lặng, khi từng bông tuyết nhỏ cứ lặng lẽ rơi mà chẳng cần ai gọi tên. Nhưng chỉ cần có một người để nhớ, cả khoảng trời lạnh giá bỗng hóa thành điều gì đó dịu dàng đến lạ.",
        "Cảm ơn vì sự hiện diện của bạn trong năm nay, như một tán thông xanh bền bỉ đứng vững qua bao mùa gió."
      ],
      "signature": "Từ những bông tuyết đầu tiên",
      "pullHint": "Lấy ra · Hội tụ cây thông"
    },
    {
      "id": 2,
      "title": "Ánh đèn nhỏ giữa đêm dài",
      "orderLabel": "Lá thư 2 / 3",
      "paragraphs": [
        "Người ta vẫn nói mùa đông đẹp nhất không phải lúc tuyết rơi nhiều nhất, mà là khoảnh khắc những dải đèn ấm áp chậm rãi thắp sáng từ gốc lên đến tận ngọn cây.",
        "Mong rằng trên mọi chặng đường sắp tới, sẽ luôn có những tia sáng dịu nhẹ như thế lặng lẽ dẫn lối và sưởi ấm trái tim bạn."
      ],
      "signature": "Gửi chút hơi ấm vàng hổ phách",
      "pullHint": "Lấy ra · Thắp đèn lên đỉnh"
    },
    {
      "id": 3,
      "title": "Nguyện ước dưới ngôi sao",
      "orderLabel": "Lá thư 3 / 3",
      "paragraphs": [
        "Khi cây thông đã trọn vẹn dáng hình và từng dải đèn đã kịp sáng hết vòng xoắn cuối cùng, chỉ còn một điều nhỏ bé nhất được đặt lên nơi cao nhất.",
        "Chúc bạn một mùa Giáng Sinh thật an lành, bình yên trong từng nhịp thở và luôn giữ được ánh sao trong trẻo của riêng mình."
      ],
      "signature": "Giáng Sinh An Lành",
      "pullHint": "Lấy ra · Thắp sáng ngôi sao"
    }
  ],
  "doneCard": {
    "title": "Giáng Sinh An Lành",
    "message": "Cả ba lá thư đã được mở ra và cây thông tuyết bên cạnh đã trọn vẹn ánh sáng.",
    "rereadButton": "Đọc lại chồng thư",
    "replayButton": "Tan thành tuyết"
  },
  "footer": {
    "remainingTemplate": "Còn {count} lá thư trên chồng giấy",
    "allOpened": "Đã mở hết 3 lá thư",
    "resetButton": "Xếp lại & tan tuyết"
  }
};

  let content = DEFAULT_CONTENT;
  let sheets = [];

  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d', { alpha: false });

  const brandTitle = document.getElementById('brandTitle');
  const lettersPanel = document.getElementById('lettersPanel');
  const stackStage = document.getElementById('stackStage');
  const doneCard = document.getElementById('doneCard');
  const doneTitle = document.getElementById('doneTitle');
  const doneMessage = document.getElementById('doneMessage');
  const stackStatus = document.getElementById('stackStatus');
  const resetStackBtn = document.getElementById('resetStackBtn');
  const rereadBtn = document.getElementById('rereadBtn');
  const replayAllBtn = document.getElementById('replayAllBtn');

  const audioBtn = document.getElementById('audioBtn');
  const audioIconOff = document.getElementById('audioIconOff');
  const audioIconOn = document.getElementById('audioIconOn');
  const audioLabel = document.getElementById('audioLabel');
  const hideUiBtn = document.getElementById('hideUiBtn');
  const hideUiLabel = document.getElementById('hideUiLabel');
  const restoreUiBtn = document.getElementById('restoreUiBtn');
  const restoreUiLabel = document.getElementById('restoreUiLabel');

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function loadContent() {
    try {
      const res = await fetch('./content.json', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.letters) && data.letters.length > 0) {
          content = data;
        }
      }
    } catch (_err) {
      // Fallback gracefully to DEFAULT_CONTENT when opened directly via file://
      content = DEFAULT_CONTENT;
    }
  }

  function applyContentToDOM() {
    document.title = content.pageTitle || DEFAULT_CONTENT.pageTitle;
    brandTitle.textContent = content.brand || '';
    canvas.setAttribute('aria-label', content.canvasAriaLabel || '');
    lettersPanel.setAttribute('aria-label', content.lettersAriaLabel || '');

    const ctrl = content.controls || DEFAULT_CONTENT.controls;
    audioBtn.setAttribute('aria-label', ctrl.audioAriaLabel || '');
    audioLabel.textContent = audioEnabled ? (ctrl.audioOn || '') : (ctrl.audioOff || '');
    hideUiBtn.setAttribute('aria-label', ctrl.hideUiAriaLabel || '');
    hideUiLabel.textContent = ctrl.hideUi || '';
    restoreUiBtn.setAttribute('aria-label', ctrl.restoreUiAriaLabel || '');
    restoreUiLabel.textContent = ctrl.restoreUi || '';

    const done = content.doneCard || DEFAULT_CONTENT.doneCard;
    doneTitle.textContent = done.title || '';
    doneMessage.textContent = done.message || '';
    rereadBtn.textContent = done.rereadButton || '';
    replayAllBtn.textContent = done.replayButton || '';

    const footer = content.footer || DEFAULT_CONTENT.footer;
    resetStackBtn.textContent = footer.resetButton || '';

    // Render stacked paper sheets from content.json
    stackStage.querySelectorAll('.paper-sheet').forEach((el) => el.remove());
    sheets = [];

    const letters = (content.letters || DEFAULT_CONTENT.letters).slice(0, 3);
    letters.forEach((letter, idx) => {
      const btn = document.createElement('button');
      btn.className = 'paper-sheet';
      btn.type = 'button';
      btn.dataset.sheet = String(idx + 1);
      btn.dataset.depth = String(idx);

      const paragraphsHtml = (letter.paragraphs || [])
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join('');

      btn.innerHTML = `
        <div class="sheet-head">
          <span class="sheet-title">${escapeHtml(letter.title || '')}</span>
          <span class="sheet-order">${escapeHtml(letter.orderLabel || '')}</span>
        </div>
        <div class="sheet-body">${paragraphsHtml}</div>
        <div class="sheet-foot">
          <span class="sheet-sign">${escapeHtml(letter.signature || '')}</span>
          <span class="sheet-pull-hint">
            <span>${escapeHtml(letter.pullHint || '')}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </span>
        </div>
      `;

      btn.addEventListener('click', () => pullTopSheet(idx));
      stackStage.insertBefore(btn, doneCard);
      sheets.push(btn);
    });
  }

  let W = 0;
  let H = 0;
  let DPR = 1;
  let fov = 720;

  let currentPhase = 0;
  let pulledCount = 0;
  let actStartTime = [0, -100, -100, -100];
  let simTime = 0;

  let rotY = 0;
  let rotVelY = 0.0022;
  let tiltX = 0.06;
  let targetTiltX = 0.06;
  let isDragging = false;
  let lastPointerX = 0;
  let lastPointerY = 0;

  const sprites = {};
  const flakeSprites = [];

  function createGlowSprite(innerColor, midColor, outerColor, size) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    const half = size / 2;
    const grad = g.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.28, midColor);
    grad.addColorStop(0.64, outerColor);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  }

  function createCrystalFlakeSprite(variant, bakedAngle) {
    const size = 44;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    const half = size / 2;

    const halo = g.createRadialGradient(half, half, 0, half, half, half);
    halo.addColorStop(0, 'rgba(255,255,255,0.65)');
    halo.addColorStop(0.38, 'rgba(205,232,255,0.22)');
    halo.addColorStop(1, 'rgba(150,200,255,0)');
    g.fillStyle = halo;
    g.fillRect(0, 0, size, size);

    g.save();
    g.translate(half, half);
    g.rotate(bakedAngle || 0);
    g.scale(0.68, 0.68);
    g.strokeStyle = 'rgba(248, 252, 255, 0.96)';
    g.fillStyle = 'rgba(255, 255, 255, 0.95)';
    g.lineCap = 'round';

    if (variant === 0) {
      g.lineWidth = 1.65;
      for (let i = 0; i < 6; i++) {
        g.save();
        g.rotate((i * Math.PI) / 3);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -21);
        g.moveTo(0, -11);
        g.lineTo(-5, -16);
        g.moveTo(0, -11);
        g.lineTo(5, -16);
        g.stroke();
        g.restore();
      }
    } else if (variant === 1) {
      g.lineWidth = 1.5;
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = Math.cos(a) * 7;
        const py = Math.sin(a) * 7;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.stroke();
      for (let i = 0; i < 6; i++) {
        g.save();
        g.rotate((i * Math.PI) / 3);
        g.beginPath();
        g.moveTo(0, -7);
        g.lineTo(0, -21);
        g.stroke();
        g.restore();
      }
    } else {
      const soft = g.createRadialGradient(0, 0, 0, 0, 0, 15);
      soft.addColorStop(0, 'rgba(255,255,255,0.98)');
      soft.addColorStop(0.5, 'rgba(220,238,255,0.62)');
      soft.addColorStop(1, 'rgba(180,218,255,0)');
      g.fillStyle = soft;
      g.beginPath();
      g.arc(0, 0, 15, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    return c;
  }

  function initSprites() {
    flakeSprites.length = 0;
    for (let v = 0; v < 6; v++) {
      flakeSprites.push(createCrystalFlakeSprite(v % 3, (v * Math.PI) / 9));
    }

    sprites.snow = createGlowSprite('rgba(255,255,255,1)', 'rgba(222,238,255,0.72)', 'rgba(155,198,255,0.12)', 38);
    sprites.pineDeep = createGlowSprite('rgba(168,255,214,0.95)', 'rgba(34,158,108,0.64)', 'rgba(8,64,46,0.06)', 28);
    sprites.pineMid = createGlowSprite('rgba(202,255,232,0.95)', 'rgba(62,190,144,0.58)', 'rgba(16,88,68,0.05)', 28);
    sprites.pineFrost = createGlowSprite('rgba(242,253,255,0.96)', 'rgba(136,216,210,0.55)', 'rgba(38,118,118,0.05)', 28);
    sprites.trunk = createGlowSprite('rgba(255,222,175,0.9)', 'rgba(176,118,74,0.6)', 'rgba(92,52,28,0.08)', 38);
    sprites.gold = createGlowSprite('rgba(255,252,236,1)', 'rgba(255,214,118,0.88)', 'rgba(235,152,48,0.18)', 52);
    sprites.rose = createGlowSprite('rgba(255,245,247,1)', 'rgba(255,164,184,0.86)', 'rgba(224,86,122,0.18)', 52);
    sprites.ruby = createGlowSprite('rgba(255,238,234,1)', 'rgba(255,112,98,0.88)', 'rgba(204,36,44,0.18)', 52);
    sprites.ice = createGlowSprite('rgba(255,255,255,1)', 'rgba(168,224,255,0.86)', 'rgba(84,162,245,0.18)', 52);
    sprites.champagne = createGlowSprite('rgba(255,253,245,1)', 'rgba(252,232,186,0.84)', 'rgba(216,174,102,0.16)', 48);
    sprites.star = createGlowSprite('rgba(255,255,250,1)', 'rgba(255,228,136,0.95)', 'rgba(255,184,66,0.25)', 68);
  }

  const bgStars = [];
  function initSky() {
    bgStars.length = 0;
    for (let i = 0; i < 85; i++) {
      bgStars.push({
        nx: Math.random(),
        ny: Math.random() * 0.78,
        size: 0.6 + Math.random() * 1.2,
        baseAlpha: 0.16 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 1.2
      });
    }
  }

  const TREE_HEIGHT = 425;
  const TREE_BASE_Y = 188;
  const TREE_TOP_Y = TREE_BASE_Y - TREE_HEIGHT;
  const TREE_MAX_RADIUS = 170;
  const SNOW_MIN_X = -1200;
  const SNOW_MAX_X = 1850;
  const SNOW_HALF_Y = 660;
  const SNOW_HALF_Z = 620;

  const entities = [];

  function randomSnowPos() {
    return {
      x: SNOW_MIN_X + Math.random() * (SNOW_MAX_X - SNOW_MIN_X),
      y: (Math.random() - 0.5) * SNOW_HALF_Y * 2,
      z: (Math.random() - 0.5) * SNOW_HALF_Z * 2
    };
  }

  function createSnowEntity(config) {
    const pos = randomSnowPos();
    const mass = 0.68 + Math.random() * 0.82;
    return {
      act: config.act,
      kind: config.kind,
      x: pos.x,
      y: pos.y,
      z: pos.z,
      vx: (Math.random() - 0.5) * 0.36,
      vy: (0.52 + Math.random() * 1.0) * mass,
      vz: (Math.random() - 0.5) * 0.3,
      baseVy: (0.52 + Math.random() * 1.0) * mass,
      flakeVariant: Math.floor(Math.random() * 6),
      flutterPhase: Math.random() * Math.PI * 2,
      flutterFreq: 0.7 + Math.random() * 1.25,
      flutterAmp: 0.28 + Math.random() * 0.65,
      snowSize: 2.2 + Math.random() * 3.1,
      tx: config.tx || 0,
      ty: config.ty || 0,
      tz: config.tz || 0,
      snakeT: config.snakeT || 0,
      targetSprite: config.targetSprite || 'snow',
      targetSize: config.targetSize || 2.8,
      captureDelay: config.captureDelay || 0,
      morph: 0,
      captured: false,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: config.twinkleSpeed || (1.3 + Math.random() * 2.1)
    };
  }

  function buildEntities() {
    entities.length = 0;

    const isCompact = Math.min(window.innerWidth, window.innerHeight) < 620;
    const treeCount = isCompact ? 3000 : 5400;
    const trunkBaseCount = isCompact ? 220 : 360;
    const garlandCount = isCompact ? 280 : 420;
    const ornamentCount = isCompact ? 52 : 76;
    const starCount = isCompact ? 95 : 135;
    const ambientCount = isCompact ? 220 : 340;

    const tiers = 9;

    for (let i = 0; i < treeCount; i++) {
      const u = Math.pow(Math.random(), 0.8);
      const tierPhase = u * tiers * Math.PI * 2;
      const boughFlare = 1 + 0.22 * Math.max(0, Math.sin(tierPhase));
      const angle = Math.random() * Math.PI * 2;
      const branchRidge = 1 + 0.1 * Math.sin(angle * 8 + Math.floor(u * tiers) * 1.15);
      const maxR = (4 + Math.pow(u, 0.93) * TREE_MAX_RADIUS) * boughFlare * branchRidge;

      const radialFill = Math.random() < 0.72
        ? 0.72 + Math.random() * 0.28
        : Math.pow(Math.random(), 0.5) * 0.72;
      const r = maxR * radialFill;
      const droop = radialFill * 16 * (0.28 + 0.72 * u);

      const tx = Math.cos(angle) * r;
      const ty = TREE_TOP_Y + u * TREE_HEIGHT + droop;
      const tz = Math.sin(angle) * r;

      const isSnowTip = radialFill > 0.91 && Math.random() < 0.26;
      const isFrostTip = radialFill > 0.82 && Math.random() < 0.42;
      const sprite = isSnowTip
        ? 'snow'
        : (isFrostTip ? 'pineFrost' : (Math.random() < 0.44 ? 'pineMid' : 'pineDeep'));

      entities.push(createSnowEntity({
        act: 1,
        kind: 'tree',
        tx, ty, tz,
        targetSprite: sprite,
        targetSize: isSnowTip ? 1.8 + Math.random() * 1.1 : 1.45 + Math.random() * 1.15,
        captureDelay: (1 - u) * 1.35 + Math.random() * 0.35
      }));
    }

    for (let i = 0; i < trunkBaseCount; i++) {
      const isBaseSnow = i >= trunkBaseCount * 0.4;
      let tx, ty, tz, sprite, size;
      if (!isBaseSnow) {
        const h = Math.random();
        const r = Math.random() * 19;
        const a = Math.random() * Math.PI * 2;
        tx = Math.cos(a) * r;
        ty = TREE_BASE_Y + 4 + h * 46;
        tz = Math.sin(a) * r;
        sprite = 'trunk';
        size = 2.5 + Math.random() * 1.9;
      } else {
        const r = 20 + Math.pow(Math.random(), 0.68) * 185;
        const a = Math.random() * Math.PI * 2;
        tx = Math.cos(a) * r;
        ty = TREE_BASE_Y + 48 + (Math.random() - 0.5) * 8;
        tz = Math.sin(a) * r;
        sprite = Math.random() < 0.28 ? 'champagne' : 'snow';
        size = 2.0 + Math.random() * 2.2;
      }
      entities.push(createSnowEntity({
        act: 1,
        kind: 'tree',
        tx, ty, tz,
        targetSprite: sprite,
        targetSize: size,
        captureDelay: Math.random() * 0.6
      }));
    }

    const turns = 6.2;
    const palette = ['gold', 'champagne', 'gold', 'rose', 'gold'];
    for (let i = 0; i < garlandCount; i++) {
      const t = i / (garlandCount - 1);
      const u = 1 - t;
      const angle = t * Math.PI * 2 * turns;
      const baseR = (10 + Math.pow(u, 0.91) * (TREE_MAX_RADIUS + 10)) * (1 + 0.05 * Math.sin(u * tiers * Math.PI * 2));
      const baseY = TREE_TOP_Y + 10 + u * (TREE_HEIGHT - 10);

      entities.push(createSnowEntity({
        act: 2,
        kind: 'garland',
        tx: Math.cos(angle) * baseR,
        ty: baseY,
        tz: Math.sin(angle) * baseR,
        snakeT: t,
        targetSprite: palette[i % palette.length],
        targetSize: 3.3 + (i % 3 === 0 ? 1.4 : 0.4),
        captureDelay: t * 4.4,
        twinkleSpeed: 2.2 + Math.random() * 1.8
      }));
    }

    const ornamentSprites = ['ruby', 'gold', 'rose', 'ice', 'champagne'];
    for (let i = 0; i < ornamentCount; i++) {
      const t = i / (ornamentCount - 1);
      const u = 0.94 - t * 0.82;
      const angle = i * 2.399963 + (Math.random() - 0.5) * 0.16;
      const r = 11 + Math.pow(u, 0.92) * (TREE_MAX_RADIUS + 5);
      entities.push(createSnowEntity({
        act: 2,
        kind: 'ornament',
        tx: Math.cos(angle) * r,
        ty: TREE_TOP_Y + 12 + u * (TREE_HEIGHT - 14),
        tz: Math.sin(angle) * r,
        targetSprite: ornamentSprites[i % ornamentSprites.length],
        targetSize: 5.4 + Math.random() * 2.4,
        captureDelay: t * 4.4 + 0.18,
        twinkleSpeed: 1.5 + Math.random() * 1.7
      }));
    }

    const starCenterY = TREE_TOP_Y - 22;
    const outerR = 36;
    const innerR = 14;
    const starVerts = [];
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const rad = k % 2 === 0 ? outerR : innerR;
      starVerts.push({ x: Math.cos(a) * rad, y: Math.sin(a) * rad });
    }

    for (let i = 0; i < starCount; i++) {
      let lx = 0, ly = 0, lz = 0, size = 3.0;
      if (i < starCount * 0.56) {
        const seg = i % 10;
        const p1 = starVerts[seg];
        const p2 = starVerts[(seg + 1) % 10];
        const f = Math.random();
        lx = p1.x + (p2.x - p1.x) * f;
        ly = p1.y + (p2.y - p1.y) * f;
        lz = (Math.random() - 0.5) * 5;
        size = 2.9 + Math.random() * 1.9;
      } else if (i < starCount * 0.88) {
        const seg = Math.floor(Math.random() * 10);
        const p1 = starVerts[seg];
        const p2 = starVerts[(seg + 1) % 10];
        const r1 = Math.random();
        const r2 = Math.random();
        const sq = Math.sqrt(r1);
        lx = sq * (1 - r2) * p1.x + sq * r2 * p2.x;
        ly = sq * (1 - r2) * p1.y + sq * r2 * p2.y;
        const distNorm = Math.hypot(lx, ly) / outerR;
        lz = (Math.random() < 0.5 ? 1 : -1) * (1 - distNorm) * 11;
        size = 3.1 + Math.random() * 2.2;
      } else {
        const a = Math.random() * Math.PI * 2;
        const rad = 24 + Math.random() * 22;
        lx = Math.cos(a) * rad;
        ly = Math.sin(a) * rad;
        lz = (Math.random() - 0.5) * 14;
        size = 1.9 + Math.random() * 1.8;
      }

      entities.push(createSnowEntity({
        act: 3,
        kind: 'star',
        tx: lx,
        ty: starCenterY + ly,
        tz: lz,
        targetSprite: i % 5 === 0 ? 'champagne' : 'star',
        targetSize: size,
        captureDelay: Math.random() * 0.85,
        twinkleSpeed: 2.3 + Math.random() * 2.6
      }));
    }

    for (let i = 0; i < ambientCount; i++) {
      entities.push(createSnowEntity({
        act: 0,
        kind: 'ambient'
      }));
    }
  }

  let audioCtx = null;
  let audioEnabled = false;
  let melodyTimer = null;
  let noteIndex = 0;

  const LULLABY = [
    392.00, 440.00, 392.00, 329.63,
    392.00, 440.00, 392.00, 329.63,
    587.33, 587.33, 493.88, 0,
    523.25, 523.25, 392.00, 0,
    440.00, 440.00, 523.25, 493.88, 440.00, 392.00, 440.00, 392.00, 329.63, 0,
    587.33, 587.33, 659.25, 587.33, 493.88, 523.25, 0,
    523.25, 392.00, 329.63, 392.00, 349.23, 293.66, 261.63, 0
  ];

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playBell(freq, duration, volume, delaySec) {
    if (!audioEnabled || !audioCtx || !freq) return;
    const now = audioCtx.currentTime + (delaySec || 0);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  function playPhaseChime(phase) {
    if (!audioEnabled || !audioCtx) return;
    if (phase === 1) {
      [392, 493.88, 587.33, 783.99].forEach((f, idx) => playBell(f, 2.0, 0.055, idx * 0.14));
    } else if (phase === 2) {
      [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((f, idx) => playBell(f, 1.9, 0.048, idx * 0.11));
    } else if (phase === 3) {
      [587.33, 783.99, 987.77, 1174.66, 1567.98].forEach((f, idx) => playBell(f, 2.8, 0.055, idx * 0.09));
    } else if (phase === 0) {
      [783.99, 659.25, 523.25, 392].forEach((f, idx) => playBell(f, 1.6, 0.04, idx * 0.1));
    }
  }

  function startMelodyLoop() {
    stopMelodyLoop();
    melodyTimer = window.setInterval(() => {
      if (!audioEnabled || !audioCtx) return;
      const freq = LULLABY[noteIndex % LULLABY.length];
      noteIndex++;
      if (freq > 0) playBell(freq * 1.5, 2.0, 0.032, 0);
    }, 680);
  }

  function stopMelodyLoop() {
    if (melodyTimer !== null) {
      clearInterval(melodyTimer);
      melodyTimer = null;
    }
  }

  function toggleAudio() {
    const ctrl = content.controls || DEFAULT_CONTENT.controls;
    if (!audioEnabled) {
      const ac = ensureAudio();
      if (!ac) return;
      audioEnabled = true;
      audioBtn.setAttribute('aria-pressed', 'true');
      audioIconOff.style.display = 'none';
      audioIconOn.style.display = 'block';
      audioLabel.textContent = ctrl.audioOn || '';
      playPhaseChime(currentPhase);
      startMelodyLoop();
    } else {
      audioEnabled = false;
      audioBtn.setAttribute('aria-pressed', 'false');
      audioIconOff.style.display = 'block';
      audioIconOn.style.display = 'none';
      audioLabel.textContent = ctrl.audioOff || '';
      stopMelodyLoop();
    }
  }

  function refreshPaperStackUI() {
    const total = sheets.length || 3;
    sheets.forEach((sheet, idx) => {
      if (idx < pulledCount) {
        sheet.dataset.depth = 'out';
        sheet.setAttribute('tabindex', '-1');
        sheet.setAttribute('aria-hidden', 'true');
      } else {
        const depth = idx - pulledCount;
        sheet.dataset.depth = String(depth);
        sheet.setAttribute('tabindex', depth === 0 ? '0' : '-1');
        sheet.setAttribute('aria-hidden', depth === 0 ? 'false' : 'true');
      }
    });

    const remaining = Math.max(0, total - pulledCount);
    const footer = content.footer || DEFAULT_CONTENT.footer;
    doneCard.classList.toggle('is-visible', remaining === 0);
    stackStatus.textContent = remaining > 0
      ? (footer.remainingTemplate || '').replace('{count}', String(remaining))
      : (footer.allOpened || '');
    resetStackBtn.classList.toggle('hidden', currentPhase === 0 && pulledCount === 0);
  }

  function setPhase(phase) {
    const prev = currentPhase;
    currentPhase = phase;

    for (let a = 1; a <= 3; a++) {
      if (phase >= a && prev < a) {
        actStartTime[a] = simTime;
      }
    }

    if (phase < prev) {
      const cY = Math.cos(rotY);
      const sY = Math.sin(rotY);
      for (let i = 0; i < entities.length; i++) {
        const p = entities[i];
        if (p.act > phase && p.captured) {
          p.captured = false;
          const wx = p.x * cY - p.z * sY;
          const wz = p.x * sY + p.z * cY;
          p.x = wx;
          p.z = wz;
          const angle = Math.atan2(p.z, p.x) + (Math.random() - 0.5) * 0.8;
          const burst = 1.4 + Math.random() * 2.4;
          p.vx += Math.cos(angle) * burst;
          p.vy += -0.7 + Math.random() * 1.4;
          p.vz += Math.sin(angle) * burst;
        }
      }
    }

    playPhaseChime(phase);
  }

  function pullTopSheet(sheetIdx) {
    if (sheetIdx !== pulledCount) return;
    if (audioEnabled) ensureAudio();
    pulledCount = Math.min(sheets.length, pulledCount + 1);
    if (currentPhase < pulledCount) {
      setPhase(pulledCount);
    }
    refreshPaperStackUI();
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    fov = Math.min(W, H) * 0.94 + 180;
  }

  function project(x, y, z, scaleFactor, cosY, sinY, cosX, sinX, cx, cy) {
    const sx = x * scaleFactor;
    const sy = y * scaleFactor;
    const sz = z * scaleFactor;

    const rx = sx * cosY - sz * sinY;
    const rz1 = sx * sinY + sz * cosY;

    const ry = sy * cosX - rz1 * sinX;
    const rz = sy * sinX + rz1 * cosX;

    const depth = fov + rz + 460;
    if (depth < 40) return null;
    const perspective = fov / depth;
    return {
      px: cx + rx * perspective,
      py: cy + ry * perspective,
      scale: perspective
    };
  }

  function drawBackground(time, cx, cy) {
    const grad = ctx.createRadialGradient(cx, cy + H * 0.18, 20, cx, cy, Math.max(W, H) * 0.9);
    grad.addColorStop(0, '#0f2140');
    grad.addColorStop(0.48, '#061022');
    grad.addColorStop(1, '#02050d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < bgStars.length; i++) {
      const s = bgStars[i];
      const twinkle = 0.55 + 0.45 * Math.sin(time * s.speed + s.phase);
      ctx.fillStyle = `rgba(235, 242, 255, ${(s.baseAlpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.nx * W, s.ny * H, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let rafId = null;
  let startTime = performance.now();

  function animate(now) {
    rafId = window.requestAnimationFrame(animate);
    const time = (now - startTime) * 0.001;
    simTime = time;

    if (!isDragging) {
      const baseSpin = currentPhase === 0 ? 0.0014 : 0.0042;
      rotVelY += (baseSpin - rotVelY) * 0.04;
      rotY += reducedMotion ? 0 : rotVelY;
    }
    tiltX += (targetTiltX - tiltX) * 0.06;

    const isMobile = W <= 860;
    const cx = isMobile ? W * 0.5 : (document.body.classList.contains('ui-hidden') ? W * 0.5 : W * 0.29);
    const cy = isMobile ? H * 0.32 : H * 0.49;
    const availH = isMobile ? H * 0.42 : H * 0.68;
    const availW = isMobile ? W * 0.72 : W * 0.48;
    const scaleFactor = Math.min(availH / 480, availW / 370, 1.18);

    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(tiltX);
    const sinX = Math.sin(tiltX);

    drawBackground(time, cx, cy);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const globalWindX = Math.sin(time * 0.34) * 0.22;

    for (let i = 0; i < entities.length; i++) {
      const p = entities[i];

      const shouldBeCaptured = p.act > 0 && currentPhase >= p.act && (time - actStartTime[p.act] >= p.captureDelay);
      if (shouldBeCaptured && !p.captured) {
        p.captured = true;
        const lx = p.x * cosY + p.z * sinY;
        const lz = -p.x * sinY + p.z * cosY;
        p.x = lx;
        p.z = lz;
      }

      if (p.captured) {
        const dx = p.tx - p.x;
        const dy = p.ty - p.y;
        const dz = p.tz - p.z;
        const distSq = dx * dx + dy * dy + dz * dz;

        if (reducedMotion) {
          p.x += dx * 0.24;
          p.y += dy * 0.24;
          p.z += dz * 0.24;
          p.morph += (1 - p.morph) * 0.24;
        } else {
          const stiffness = p.kind === 'garland' ? 0.042 : (p.act === 3 ? 0.022 : (p.act === 2 ? 0.025 : 0.016));
          const damp = p.kind === 'garland' ? 0.8 : 0.84;
          p.vx = (p.vx + dx * stiffness) * damp;
          p.vy = (p.vy + dy * stiffness) * damp;
          p.vz = (p.vz + dz * stiffness) * damp;
          p.x += p.vx;
          p.y += p.vy;
          p.z += p.vz;

          const targetMorph = distSq < 5200 ? 1 : 0.28;
          p.morph += (targetMorph - p.morph) * 0.12;
        }
      } else {
        if (!reducedMotion) {
          const flutterX = Math.sin(time * p.flutterFreq + p.flutterPhase) * p.flutterAmp;
          p.vx += (globalWindX + flutterX * 0.35 - p.vx) * 0.04;
          p.vy += (p.baseVy - p.vy) * 0.035;
          p.x += p.vx;
          p.y += p.vy;
          p.z += p.vz;

          if (p.y > SNOW_HALF_Y) {
            p.y = -SNOW_HALF_Y;
            p.x = SNOW_MIN_X + Math.random() * (SNOW_MAX_X - SNOW_MIN_X);
            p.z = (Math.random() - 0.5) * SNOW_HALF_Z * 2;
          }
          if (p.x > SNOW_MAX_X) p.x = SNOW_MIN_X;
          if (p.x < SNOW_MIN_X) p.x = SNOW_MAX_X;
        }
        p.morph += (0 - p.morph) * 0.08;
      }

      const proj = p.captured
        ? project(p.x, p.y, p.z, scaleFactor, cosY, sinY, cosX, sinX, cx, cy)
        : project(p.x, p.y, p.z, scaleFactor, 1, 0, 1, 0, cx, cy);
      if (!proj) continue;
      if (proj.px < -45 || proj.px > W + 45 || proj.py < -45 || proj.py > H + 45) continue;

      const twinkle = 0.72 + 0.28 * Math.sin(time * p.twinkleSpeed + p.twinklePhase);
      const depthAlpha = Math.min(1, 0.38 + 0.64 * proj.scale);

      if (p.morph < 0.94) {
        const flakeDrawR = p.snowSize * proj.scale * 1.6;
        ctx.globalAlpha = (1 - p.morph) * depthAlpha * (0.64 + 0.36 * twinkle);
        ctx.drawImage(flakeSprites[p.flakeVariant], proj.px - flakeDrawR, proj.py - flakeDrawR, flakeDrawR * 2, flakeDrawR * 2);
      }

      if (p.morph > 0.05 && p.act > 0) {
        let mult = p.kind === 'ornament' ? 2.0 : (p.kind === 'star' ? 2.0 : (p.kind === 'tree' ? 1.55 : 1.95));
        let boostAlpha = p.kind === 'tree' ? (0.48 + 0.26 * twinkle) : (0.72 + 0.28 * twinkle);
        if (p.kind === 'garland') {
          const elapsed2 = time - actStartTime[2];
          if (elapsed2 < 4.9) {
            const headT = elapsed2 / 4.4;
            const distFromHead = Math.abs(p.snakeT - headT);
            if (distFromHead < 0.06) {
              const headGlow = (1 - distFromHead / 0.06) * 0.55;
              mult += headGlow;
              boostAlpha = Math.min(1, boostAlpha + headGlow * 0.35);
            }
          }
        }
        const targetDrawR = p.targetSize * proj.scale * mult;
        ctx.globalAlpha = p.morph * depthAlpha * boostAlpha;
        ctx.drawImage(sprites[p.targetSprite], proj.px - targetDrawR, proj.py - targetDrawR, targetDrawR * 2, targetDrawR * 2);
      }
    }

    ctx.restore();
  }

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    rotVelY = dx * 0.0055;
    rotY += rotVelY;
    targetTiltX = Math.max(-0.22, Math.min(0.3, targetTiltX + dy * 0.0026));
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
  });

  function endDrag() {
    isDragging = false;
  }

  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  rereadBtn.addEventListener('click', () => {
    pulledCount = 0;
    refreshPaperStackUI();
  });

  function resetEverything() {
    pulledCount = 0;
    setPhase(0);
    refreshPaperStackUI();
  }

  replayAllBtn.addEventListener('click', resetEverything);
  resetStackBtn.addEventListener('click', resetEverything);
  audioBtn.addEventListener('click', toggleAudio);
  hideUiBtn.addEventListener('click', () => document.body.classList.add('ui-hidden'));
  restoreUiBtn.addEventListener('click', () => document.body.classList.remove('ui-hidden'));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('ui-hidden')) {
      document.body.classList.remove('ui-hidden');
    }
  });

  window.addEventListener('resize', resize);

  window.onload = async function () {
    await loadContent();
    applyContentToDOM();
    initSprites();
    resize();
    initSky();
    buildEntities();
    refreshPaperStackUI();
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    startTime = performance.now();
    rafId = window.requestAnimationFrame(animate);
  };
})();
