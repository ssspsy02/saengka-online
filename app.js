/* ════════════════════════════════════════════════════════════
   🎂 현우 ♡ 나기 온라인 생일 카페 — app.js  (v1.0)
   순수 바닐라 JS · 외부 라이브러리 0 · 무료 0원
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ─────────────────────────────────────────────
     0. 상수 & 기본 데모 데이터
     ───────────────────────────────────────────── */
  var THEMES = ['strawberry', 'retro', 'gallery'];
  var THEME_LABELS = { strawberry: '딸기 밀크', retro: '레트로 喫茶', gallery: '화이트 갤러리' };

  var SANS = '"Noto Sans CJK KR", "Noto Sans KR", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  var SERIF = '"Noto Serif CJK KR", "Noto Serif KR", "Gowun Batang", Georgia, "Times New Roman", serif';

  var DEFAULT_META = {
    title: '현우 ♡ 나기 생일 카페',
    subtitle: 'HAPPY BIRTHDAY, HYUNWOO & NAGI',
    dates: '2026.12.20 — 2027.01.03',
    host: '현나 생카 준비위원회',
    welcome: '현우와 나기의 생일을 함께 축하하러 와 주셔서 고마워요! 따뜻한 한 잔과 마음을 가득 담아 드릴게요 ♡',
    bannerLine: '생일 축하해, 우리의 현우 ♡ 나기',
    theme: 'strawberry',
    nextTicketNo: 1
  };

  var DEFAULT_GALLERY = [
    { id: 'g-poster', src: 'assets/poster-mirror.webp', caption: '거울 앞에서 한 컷 · 현우♡나기 낙서', order: 1 },
    { id: 'g-selfie-frame', src: 'assets/selfie-frame.webp', caption: '카메라 프레임 속 우리 둘', order: 2 },
    { id: 'g-selfie-orig', src: 'assets/selfie-original.webp', caption: '오리지널 셀카 · 현우 & 나기', order: 3 },
    { id: 'g-sheet-hyunwoo', src: 'assets/sheet-hyunwoo.webp', caption: '현우 캐릭터 시트 · 표정 모음', order: 4 },
    { id: 'g-sheet-nagi', src: 'assets/sheet-nagi.webp', caption: '나기 캐릭터 시트 · 표정 모음', order: 5 },
    { id: 'g-nagi-uniform', src: 'assets/nagi-uniform.webp', caption: '나기 · 교복 전신', order: 6 },
    { id: 'g-hyunwoo-casual', src: 'assets/hyunwoo-casual.webp', caption: '현우 · 데일리 전신', order: 7 },
    { id: 'g-id-hyunwoo', src: 'assets/id-hyunwoo.webp', caption: '현우 증명사진', order: 8 },
    { id: 'g-id-nagi', src: 'assets/id-nagi.webp', caption: '나기 증명사진', order: 9 },
    { id: 'g-kiss-color', src: 'assets/kiss-color.webp', caption: '컬러 키스 일러스트', order: 10 },
    { id: 'g-kiss-bw', src: 'assets/kiss-bw.webp', caption: '흑백 키스 일러스트', order: 11 },
    { id: 'g-night3d', src: 'assets/night3d.webp', caption: '3D 밤하늘 · 잠든 투샷', order: 12 },
    { id: 'g-photobooth', src: 'assets/photobooth-handheart.webp', caption: '인생네컷 · 손하트', order: 13 },
    { id: 'g-4cut-a', src: 'assets/4cut-a.webp', caption: '4컷 키링 · 손하트 & 토끼', order: 14 }
  ];

  var DEFAULT_GUESTBOOK = [
    { id: 'gb-demo-1', nickname: '하루', message: '현우야 나기야 생일 축하해!! 올 한 해도 우리 곁에 있어 줘서 고마워 ♡', color: 'pink', createdAt: new Date(2026, 11, 24, 13, 10).getTime() },
    { id: 'gb-demo-2', nickname: '모모', message: '케이크 촛불 끄는 거 보고 나도 소원 빌었어요 ㅎㅎ 평생 다정하게!', color: 'blue', createdAt: new Date(2026, 11, 25, 18, 42).getTime() },
    { id: 'gb-demo-3', nickname: '린', message: '둘 다 생일 축하해요~! 전프레 다 받아 갑니다 🍓💙', color: 'cream', createdAt: new Date(2026, 11, 26, 11, 5).getTime() },
    { id: 'gb-demo-4', nickname: '달빛', message: '밤하늘 3D 투샷 너무 예뻐요... 오늘 진짜 행복하자!', color: 'mint', createdAt: new Date(2026, 11, 27, 21, 30).getTime() }
  ];

  var DRINKS = [
    { id: 'americano', name: '아이스 아메리카노', price: 4500, emoji: '☕' },
    { id: 'strawberry', name: '딸기 라떼', price: 5500, emoji: '🍓' },
    { id: 'bluelemon', name: '블루 레몬에이드', price: 5500, emoji: '🍋' }
  ];

  var HOLDERS = [
    { id: 'emblem', name: '손하트 원형', img: 'assets/emblem-heart.webp' },
    { id: 'sd', name: '냥이 & 토끼', img: 'assets/sd-cat-bunny.webp' }
  ];

  var PERKS = [
    { id: 'cupholder', name: '커스텀 컵홀더', tag: '컵홀더', dynamic: true },
    { id: 'photocard', name: '포토카드 2종', tag: '포토카드', img: 'assets/id-hyunwoo.webp' },
    { id: 'postcard', name: '엽서 (셀카컷)', tag: '엽서', img: 'assets/selfie-original.webp' },
    { id: 'sticker', name: '미니 스티커 SD', tag: '스티커', img: 'assets/sd-hyunwoo.webp' }
  ];

  var LUCKY_TIERS = [
    { rank: 1, label: '1등', tierName: '스페셜 아크릴 스탠드', prob: 5, rarity: 'SSR', items: [
      { id: 'p1', name: '3D 밤하늘 아크릴', img: 'assets/night3d.webp' }
    ] },
    { rank: 2, label: '2등', tierName: '3D 솜인형 키링', prob: 15, rarity: 'SSR', items: [
      { id: 'p2n', name: '핑크 나기 인형', img: 'assets/doll-nagi.webp' },
      { id: 'p2h', name: '블루 현우 인형', img: 'assets/doll-hyunwoo.webp' }
    ] },
    { rank: 3, label: '3등', tierName: 'SD 포토카드', prob: 25, rarity: 'SR', items: [
      { id: 'p3a', name: '냥이&토끼 포카', img: 'assets/sd-cat-bunny.webp' },
      { id: 'p3b', name: 'SD 듀오 포카', img: 'assets/sd-duo.webp' }
    ] },
    { rank: 4, label: '4등', tierName: '인생네컷', prob: 30, rarity: 'R', items: [
      { id: 'p4a', name: '4컷 키링 A', img: 'assets/4cut-a.webp' },
      { id: 'p4b', name: '4컷 키링 B', img: 'assets/4cut-b.webp' }
    ] },
    { rank: 5, label: '5등', tierName: '미니 스티커', prob: 25, rarity: 'N', items: [
      { id: 'p5a', name: '앞치마 SD', img: 'assets/sd-nagi-apron.webp' },
      { id: 'p5b', name: '현우 SD', img: 'assets/sd-hyunwoo-600.webp' },
      { id: 'p5c', name: '교복 SD', img: 'assets/sd-nagi-uniform.webp' }
    ] }
  ];

  var LUCKY_ITEMS = [];
  LUCKY_TIERS.forEach(function (t) {
    t.items.forEach(function (it) {
      LUCKY_ITEMS.push({ id: it.id, name: it.name, img: it.img, rank: t.rank, label: t.label, tierName: t.tierName, rarity: t.rarity });
    });
  });

  var PHOTO_BGS = [
    { id: 'banner', name: '현수막' },
    { id: 'night', name: '3D 밤하늘' },
    { id: 'wall', name: '카페 벽면' }
  ];

  var GUEST_COLORS = ['pink', 'blue', 'cream', 'mint'];
  var GUEST_COLOR_LABELS = { pink: '핑크', blue: '블루', cream: '크림', mint: '민트' };

  /* ── v2 · 아바타 꾸미기 옵션 ── */
  var AVATAR_SKINS = [
    { id: 0, name: '아이보리', color: '#FFE9DA', shade: '#F3CBB2' },
    { id: 1, name: '피치', color: '#FBD3B8', shade: '#ECB393' },
    { id: 2, name: '허니', color: '#EDBA91', shade: '#D79A6E' },
    { id: 3, name: '코코아', color: '#C99068', shade: '#AF7550' }
  ];
  var AVATAR_HAIRS = [
    { id: 'bob', name: '단발' },
    { id: 'short', name: '숏컷' },
    { id: 'wave', name: '웨이브' },
    { id: 'twin', name: '양갈래' }
  ];
  var AVATAR_HAIR_COLORS = [
    { id: 'black', name: '검정', color: '#322E3A', dark: '#221F2A', light: '#585268' },
    { id: 'chestnut', name: '밤색', color: '#7B4B2B', dark: '#5D371E', light: '#A26C46' },
    { id: 'blonde', name: '금발', color: '#F4D47E', dark: '#D6AE55', light: '#FFEBB0' },
    { id: 'navy', name: '네이비', color: '#3D4E7A', dark: '#2B385B', light: '#6478A6' },
    { id: 'pink', name: '핑크', color: '#F5A6C4', dark: '#DC7CA3', light: '#FFC9DE' },
    { id: 'mint', name: '민트', color: '#95DCC7', dark: '#6BB9A2', light: '#C0F0E1' }
  ];
  var AVATAR_OUTFITS = [
    { id: 'pink', name: '딸기 핑크', color: '#F8A9BF', dark: '#E27D99', light: '#FFD0DD' },
    { id: 'blue', name: '하늘 블루', color: '#A9C8EB', dark: '#7EA7D9', light: '#D3E5FA' },
    { id: 'cream', name: '크림', color: '#FFF1DA', dark: '#E7D0B2', light: '#FFFFFF' },
    { id: 'butter', name: '버터', color: '#FFE08A', dark: '#E5C063', light: '#FFF0BE' },
    { id: 'lavender', name: '라벤더', color: '#C8B4EE', dark: '#A48AD9', light: '#E3D7FA' },
    { id: 'charcoal', name: '차콜', color: '#505462', dark: '#383B47', light: '#7A7F92' }
  ];
  var AVATAR_ACCS = [
    { id: 'none', name: '없음' },
    { id: 'bunny', name: '토끼귀' },
    { id: 'cat', name: '고양이귀' },
    { id: 'ribbon', name: '작은 리본' },
    { id: 'heartpin', name: '하트 핀' }
  ];

  /* ── v2 · 기념 티켓 디자인 기본값 ── */
  var TICKET_DESIGN_DEFAULTS = {
    image: '',
    accent: '#E2708F',
    topLabel: 'HAPPY BIRTHDAY, HYUNWOO & NAGI',
    footer: 'ADMIT ONE ♡',
    numberPrefix: 'No.'
  };
  var TICKET_ACCENT_PRESETS = [
    { name: '딸기 핑크', color: '#E2708F' },
    { name: '하늘 블루', color: '#6C99D6' },
    { name: '레트로 브라운', color: '#9A5E35' },
    { name: '민트', color: '#5E9E86' },
    { name: '라벤더', color: '#8B6FD6' }
  ];

  /* ── v2 · 카페 맵 상수 ── */
  var CAFE_W = 720, CAFE_H = 680;
  var CAFE_BOUNDS = { x0: 22, y0: 154, x1: 698, y1: 662 };
  var CAFE_PLAYER_R = 14;
  var CAFE_START = { x: 360, y: 628 };
  var CAFE_SOLIDS = [
    { x: 40, y: 190, w: 225, h: 92, name: 'counter' },
    { x: 573, y: 154, w: 114, h: 112, name: 'lucky' },
    { x: 573, y: 358, w: 118, h: 146, name: 'photo' },
    { x: 78, y: 358, w: 144, h: 144, name: 'cake' },
    { x: 292, y: 420, w: 152, h: 92, name: 'standee' },
    { x: 646, y: 608, w: 52, h: 54, name: 'plant-r' },
    { x: 20, y: 478, w: 42, h: 52, name: 'plant-l' }
  ];
  var CAFE_ZONES = [
    { id: 'order', emoji: '☕', name: '주문 카운터', label: '주문 · 특전 받기', x: 152, y: 322, r: 64 },
    { id: 'lucky', emoji: '🎁', name: '럭드 머신', label: '럭드 뽑기', x: 630, y: 314, r: 62 },
    { id: 'gallery', emoji: '🖼️', name: '전시 벽면', label: '벽면 전시 보기', x: 380, y: 188, r: 66 },
    { id: 'yejeol', emoji: '📸', name: '포토월', label: '예절샷 찍기', x: 536, y: 442, r: 64 },
    { id: 'standee', emoji: '🧍', name: '현우 & 나기 등신대', label: '등신대랑 사진 찍기', x: 368, y: 550, r: 70 },
    { id: 'guestbook', emoji: '🎂', name: '케이크 & 방명록', label: '촛불 끄기 · 메모 남기기', x: 150, y: 528, r: 64 }
  ];
  var CAFE_NPC_SAY = [
    '와 줘서 고마워!', '생일 축하해~', '음료 맛있게 먹어!', '전프레 꼭 챙겨 가!',
    '등신대랑 사진 찍자♡', '오늘 너무 행복해!', '케이크 촛불 꺼 봐!'
  ];
  var CAFE_PALETTES = {
    strawberry: {
      wall: '#FFE4EC', wall2: '#FFD4E1', wallLine: '#F3B7C9', floor: '#F8E1CB', floor2: '#F1D2B7',
      floorLine: '#E3BD9D', accent: '#E2708F', accentSoft: '#FBD3DF', accent2: '#7FA8E0', accent2Soft: '#D5E5F8',
      cream: '#FFF8F0', ink: '#4A3833', wood: '#D9A47C', woodDark: '#B57F57', woodLight: '#EBC7A6',
      rugA: '#FFD9E3', rugB: '#FFF5F8', leaf: '#86C49B', leafDark: '#5FA57B', pot: '#F2B5A0', sky: '#DDF0FF', sun: '#FFF3C4'
    },
    retro: {
      wall: '#F3E0C6', wall2: '#EAD1AF', wallLine: '#D3B086', floor: '#DDB88C', floor2: '#CFA575',
      floorLine: '#BB9062', accent: '#9A5E35', accentSoft: '#EBD3B5', accent2: '#6E8259', accent2Soft: '#DCE5D1',
      cream: '#FFF9EE', ink: '#42301F', wood: '#B98056', woodDark: '#8E5E3C', woodLight: '#D5A77C',
      rugA: '#E4C49B', rugB: '#F8EEE0', leaf: '#8CA77A', leafDark: '#6C8760', pot: '#C98B62', sky: '#EAF1E2', sun: '#FFF0CC'
    },
    gallery: {
      wall: '#F6F6F3', wall2: '#ECECE8', wallLine: '#D5D5D0', floor: '#EAE4D8', floor2: '#DFD8C9',
      floorLine: '#CCC4B3', accent: '#4C5867', accentSoft: '#E3E7EC', accent2: '#8F99A6', accent2Soft: '#EDEFF2',
      cream: '#FFFFFF', ink: '#2E3238', wood: '#C9B99F', woodDark: '#A8977E', woodLight: '#DDD0BA',
      rugA: '#E6E8EC', rugB: '#F8F8F6', leaf: '#9CB8A2', leafDark: '#7D9C86', pot: '#C9CDD2', sky: '#EEF3F7', sun: '#FFF9E8'
    }
  };
  var CUP_COLORS = {
    americano: ['#A77455', '#5C3826', '#3C2419'],
    strawberry: ['#FFE0E9', '#F8A9C2', '#EC86A6'],
    bluelemon: ['#E9F5FF', '#B9D6F4', '#86B4EA']
  };

  /* ─────────────────────────────────────────────
     1. 상태 & 유틸리티
     ───────────────────────────────────────────── */
  var storage = null;

  var state = {
    meta: null,
    gallery: [],
    guestbook: [],
    visitor: defaultVisitor(),
    tab: 'cafe',
    avatarMode: 'first',
    entered: false,
    order: { drink: 'strawberry', holder: 'emblem' },
    lucky: { drawing: false },
    photo: { bg: 'banner', img: null, imgSrc: null, cx: 0.5, cy: 0.60, scale: 100, rot: 0, opacity: 100 },
    guestColor: 'pink',
    cakeBlown: [false, false, false],
    lightbox: { open: false, index: 0 },
    ticket: { canvas: null, dataUrl: null }
  };

  function el(id) { return document.getElementById(id); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad3(n) { return String(n).padStart(3, '0'); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function assetUrl(src) {
    if (!src) return '';
    if (/^(data:|blob:|https?:)/.test(src)) return src;
    return './' + String(src).replace(/^\.?\//, '');
  }

  function stamp() {
    var d = new Date();
    function p2(x) { return String(x).padStart(2, '0'); }
    return d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + p2(d.getSeconds());
  }

  function fmtDate(ts, withTime) {
    var d = new Date(ts);
    var s = String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
    if (withTime) s += ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    return s;
  }

  var toastTimer = null;
  function toast(msg, ms) {
    var t = el('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, ms || 2600);
  }

  var imageCache = new Map();
  function loadImage(src) {
    if (imageCache.has(src)) return imageCache.get(src);
    var p = new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error('이미지 로드 실패: ' + src)); };
      img.src = src;
    });
    imageCache.set(src, p);
    return p;
  }

  function canvasToBlob(canvas, type, quality) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (blob) resolve(blob); else reject(new Error('이미지를 만들지 못했어요.'));
      }, type, quality);
    });
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { try { a.remove(); } catch (e) {} URL.revokeObjectURL(url); }, 5000);
  }

  function downloadCanvas(canvas, filename) {
    return canvasToBlob(canvas, 'image/png').then(function (blob) { downloadBlob(blob, filename); });
  }

  function defaultVisitor() {
    return { nickname: '', ticketNo: null, ticketIssuedAt: null, tickets: [], orders: [], dex: {}, draws: [], avatar: defaultAvatar() };
  }
  function normalizeVisitor(v) {
    var d = defaultVisitor();
    if (!v || typeof v !== 'object') return d;
    return {
      nickname: typeof v.nickname === 'string' ? v.nickname : '',
      ticketNo: typeof v.ticketNo === 'number' ? v.ticketNo : null,
      ticketIssuedAt: v.ticketIssuedAt || null,
      tickets: Array.isArray(v.tickets) ? v.tickets : [],
      orders: Array.isArray(v.orders) ? v.orders : [],
      dex: v.dex && typeof v.dex === 'object' ? v.dex : {},
      draws: Array.isArray(v.draws) ? v.draws : [],
      avatar: normalizeAvatar(v.avatar)
    };
  }
  function normalizeMeta(m) {
    var out = Object.assign({}, DEFAULT_META, m || {});
    if (THEMES.indexOf(out.theme) < 0) out.theme = 'strawberry';
    if (typeof out.nextTicketNo !== 'number' || out.nextTicketNo < 1) out.nextTicketNo = 1;
    out.ticketDesign = normalizeTicketDesign(m && m.ticketDesign);
    return out;
  }
  function saveVisitor() {
    return storage.saveVisitor(state.visitor);
  }

  var visitorSaveTimer = null;
  function scheduleVisitorSave(ms) {
    if (visitorSaveTimer) clearTimeout(visitorSaveTimer);
    visitorSaveTimer = setTimeout(function () {
      visitorSaveTimer = null;
      saveVisitor().catch(function (e) { console.warn(e); });
    }, ms || 220);
  }
  function isModalOpen() {
    return !el('lightbox').classList.contains('hidden') ||
      !el('ticketModal').classList.contains('hidden') ||
      !el('adminModal').classList.contains('hidden') ||
      !el('standeeModal').classList.contains('hidden');
  }
  function syncBodyLock() {
    document.body.classList.toggle('modal-open', isModalOpen());
  }

  /* ─────────────────────────────────────────────
     2. 캔버스 드로잉 헬퍼
     ───────────────────────────────────────────── */
  function rr(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function heartPath(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, 0.9);
    ctx.bezierCurveTo(-1.3, 0.05, -1.0, -1.0, -0.35, -1.0);
    ctx.bezierCurveTo(-0.1, -1.0, 0, -0.8, 0, -0.6);
    ctx.bezierCurveTo(0, -0.8, 0.1, -1.0, 0.35, -1.0);
    ctx.bezierCurveTo(1.0, -1.0, 1.3, 0.05, 0, 0.9);
    ctx.closePath();
    ctx.restore();
  }

  function fitText(ctx, text, x, y, maxW, weight, size, minSize, family, align) {
    var s = size;
    for (;;) {
      ctx.font = weight + ' ' + s + 'px ' + family;
      if (ctx.measureText(text).width <= maxW || s <= minSize) break;
      s -= 2;
    }
    ctx.textAlign = align || 'left';
    ctx.fillText(text, x, y);
    return s;
  }

  function drawCover(ctx, img, dx, dy, dw, dh) {
    var iw = img.naturalWidth || img.width;
    var ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    var k = Math.max(dw / iw, dh / ih);
    var sw = dw / k, sh = dh / k;
    var sx = (iw - sw) / 2, sy = (ih - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  }

  /* ─────────────────────────────────────────────
     3. 테마
     ───────────────────────────────────────────── */
  function applyTheme(theme, persist) {
    var t = THEMES.indexOf(theme) >= 0 ? theme : 'strawberry';
    if (state.meta) state.meta.theme = t;
    document.documentElement.dataset.theme = t;
    var tc = document.querySelector('meta[name="theme-color"]');
    if (tc) {
      var bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
      tc.setAttribute('content', bg || '#FFF9F4');
    }
    $$('#themeOptions button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.themeBtn === t);
    });
    if (typeof cafe !== 'undefined' && cafe) cafe.palette = null;
    if (persist && state.meta) storage.saveMeta(state.meta);
  }

  function cycleTheme() {
    var i = THEMES.indexOf(state.meta.theme);
    var next = THEMES[(i + 1) % THEMES.length];
    applyTheme(next, true);
    toast('테마를 바꿨어요 · ' + THEME_LABELS[next]);
  }

  /* ─────────────────────────────────────────────
     4. 입구 화면
     ───────────────────────────────────────────── */
  function setStyledTitle(node, text) {
    node.textContent = '';
    var parts = String(text || '').split('♡');
    parts.forEach(function (p, i) {
      if (i > 0) {
        var span = document.createElement('span');
        span.className = 'heart';
        span.textContent = '♡';
        node.appendChild(span);
      }
      node.appendChild(document.createTextNode(p));
    });
  }

  function renderEntrance() {
    var m = state.meta;
    var title = m.title || DEFAULT_META.title;
    setStyledTitle(el('entranceTitle'), title);
    el('entranceSubtitle').textContent = m.subtitle || '';
    el('entranceBannerLine').textContent = m.bannerLine || '';
    el('entranceDates').textContent = m.dates || '';
    el('entranceWelcome').textContent = m.welcome || '';
    el('entranceHost').textContent = '주최 · ' + (m.host || '');
    el('topbarTitle').textContent = title;
    document.title = title + ' · ONLINE SAENGKA';
    updateEntranceState();
  }

  function updateEntranceState() {
    var v = state.visitor || {};
    var av = normalizeAvatar(v.avatar);
    var enterBtn = el('enterBtn'), quickBtn = el('ticketQuickBtn'), revisit = el('entranceRevisit');
    if (enterBtn) enterBtn.textContent = (av.done && !v.ticketNo) ? '🎟 카페 입장하기' : '🎟 입장하기';
    if (quickBtn) {
      if (v.ticketNo) quickBtn.textContent = '🎟 내 입장 티켓 다시 보기 · 저장';
      else quickBtn.textContent = '🎟 기념 티켓 발급 & 캐릭터 꾸미기';
    }
    if (revisit) {
      if (v.nickname && (av.done || v.ticketNo)) {
        var msg = (v.nickname + '님, 다시 오셨네요!');
        if (v.ticketNo) msg += ' No.' + pad3(v.ticketNo) + ' 티켓 보관 중';
        if (av.done) msg += ' · 캐릭터 준비 완료 ♡';
        revisit.textContent = msg;
        revisit.classList.remove('hidden');
      } else {
        revisit.classList.add('hidden');
      }
    }
  }

  /* ─────────────────────────────────────────────
     5. 입장 티켓 (캔버스 PNG)
     ───────────────────────────────────────────── */
  function openModal(modalEl) {
    modalEl.classList.remove('hidden');
    syncBodyLock();
  }
  function closeModal(modalEl) {
    modalEl.classList.add('hidden');
    syncBodyLock();
  }

  function showTicketForm() {
    el('ticketPreview').classList.add('hidden');
    el('ticketPlaceholder').classList.remove('hidden');
    el('ticketForm').classList.remove('hidden');
    el('ticketDoneActions').classList.add('hidden');
    el('skipTicketBtn').classList.remove('hidden');
    el('reissueTicketBtn').classList.add('hidden');
    if (state.visitor.nickname) el('ticketNick').value = state.visitor.nickname;
    updateTicketModalLabels();
  }

  function showTicketIssued(dataUrl) {
    var prev = el('ticketPreview');
    prev.src = dataUrl;
    prev.classList.remove('hidden');
    el('ticketPlaceholder').classList.add('hidden');
    el('ticketForm').classList.add('hidden');
    el('ticketDoneActions').classList.remove('hidden');
    el('skipTicketBtn').classList.add('hidden');
    el('reissueTicketBtn').classList.remove('hidden');
    updateTicketModalLabels();
  }

  function openTicketModal() {
    openModal(el('ticketModal'));
    var v = state.visitor;
    updateTicketModalLabels();
    if (v.ticketNo) {
      buildTicketCanvas(v.nickname || 'GUEST', v.ticketNo).then(function (canvas) {
        state.ticket.canvas = canvas;
        state.ticket.dataUrl = canvas.toDataURL('image/png');
        showTicketIssued(state.ticket.dataUrl);
      }).catch(function (err) {
        console.warn('[saengka] 티켓 미리보기 실패', err);
        showTicketForm();
      });
    } else {
      showTicketForm();
      setTimeout(function () { try { el('ticketNick').focus(); } catch (e) {} }, 150);
    }
  }

  function closeTicketModal() {
    closeModal(el('ticketModal'));
    updateAvatarTicketLink();
  }

  function issueTicket(ev) {
    if (ev) ev.preventDefault();
    var nickInput = el('ticketNick');
    var nick = (nickInput.value || '').trim().slice(0, 12);
    if (!nick) {
      toast('닉네임을 입력해 주세요!');
      try { nickInput.focus(); } catch (e) {}
      return;
    }
    var no = state.meta.nextTicketNo || 1;
    state.meta.nextTicketNo = no + 1;
    var at = Date.now();
    state.visitor.nickname = nick;
    state.visitor.ticketNo = no;
    state.visitor.ticketIssuedAt = at;
    state.visitor.tickets = (state.visitor.tickets || []).concat([{ no: no, nickname: nick, issuedAt: at }]).slice(-30);
    var avatarNickInput = el('avatarNick');
    if (avatarNickInput) avatarNickInput.value = nick;

    Promise.all([storage.saveMeta(state.meta), saveVisitor()])
      .then(function () { return buildTicketCanvas(nick, no); })
      .then(function (canvas) {
        state.ticket.canvas = canvas;
        state.ticket.dataUrl = canvas.toDataURL('image/png');
        showTicketIssued(state.ticket.dataUrl);
        updateAvatarTicketLink();
        updateEntranceState();
        return downloadCanvas(canvas, 'saengka-ticket-No' + pad3(no) + '.png');
      })
      .then(function () {
        toast('No. ' + pad3(no) + ' 입장 티켓 발급 완료! PNG로 저장했어요 ♡');
      })
      .catch(function (err) {
        console.warn('[saengka] 티켓 발급 오류', err);
        toast('티켓을 만들지 못했어요. 다시 시도해 주세요.');
      });
  }

  function redownloadTicket() {
    var no = state.visitor.ticketNo || 0;
    if (!no) return;
    // 현재 티켓 디자인으로 새로 그려서 저장 (관리 모드에서 디자인을 바꿨으면 바로 반영!)
    buildTicketCanvas(state.visitor.nickname || 'GUEST', no).then(function (canvas) {
      state.ticket.canvas = canvas;
      state.ticket.dataUrl = canvas.toDataURL('image/png');
      el('ticketPreview').src = state.ticket.dataUrl;
      return downloadCanvas(canvas, 'saengka-ticket-No' + pad3(no) + '.png');
    }).then(function () {
      toast('입장 티켓 PNG를 다시 저장했어요!');
    }).catch(function (err) {
      console.warn('[saengka] 티켓 다시 저장 실패', err);
      toast('티켓을 다시 만들지 못했어요.');
    });
  }

  async function buildTicketCanvas(nickname, no) {
    var W = 1080, H = 520;
    var canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    var meta = state.meta || DEFAULT_META;
    var td = normalizeTicketDesign(meta.ticketDesign);
    var accent = td.accent || '#E2708F';
    var accentSoft = mixHex(accent, '#FFFFFF', 0.55);
    var cut = 44;
    var topLabel = td.topLabel || meta.subtitle || 'HAPPY BIRTHDAY, HYUNWOO & NAGI';
    var footer = td.footer || 'ADMIT ONE ♡';
    var prefix = td.numberPrefix || 'No.';

    // 기본 카드
    rr(ctx, 0, 0, W, H, cut);
    ctx.fillStyle = '#FFFBF6';
    ctx.fill();

    // 파스텔 워시 (강조색 반영)
    ctx.save();
    rr(ctx, 0, 0, W, H, cut);
    ctx.clip();
    var wash = ctx.createLinearGradient(0, 0, W, H);
    wash.addColorStop(0, rgbaStr(accent, 0.24));
    wash.addColorStop(0.45, 'rgba(255,255,255,0)');
    wash.addColorStop(1, rgbaStr(accent, 0.20));
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = rgbaStr(accent, 0.28);
    for (var i = 0; i < 22; i++) {
      ctx.beginPath();
      ctx.arc(36 + i * 26, 32, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 테두리
    rr(ctx, 14, 14, W - 28, H - 28, 34);
    ctx.strokeStyle = accentSoft;
    ctx.lineWidth = 3;
    ctx.stroke();

    // 스텁 구분선
    var stubX = 792;
    ctx.save();
    ctx.setLineDash([10, 9]);
    ctx.strokeStyle = mixHex(accent, '#FFFFFF', 0.5);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(stubX, 44);
    ctx.lineTo(stubX, H - 44);
    ctx.stroke();
    ctx.restore();

    // 엠블럼 / 커스텀 티켓 이미지
    try {
      var imgSrc = td.image || './assets/emblem-heart.webp';
      var emblem = await loadImage(imgSrc);
      ctx.save();
      ctx.beginPath();
      ctx.arc(126, 128, 64, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      if (td.image) drawCover(ctx, emblem, 62, 64, 128, 128);
      else ctx.drawImage(emblem, 62, 64, 128, 128);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(126, 128, 64, 0, Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.stroke();
    } catch (e) {
      if (td.image) {
        try {
          var em2 = await loadImage('./assets/emblem-heart.webp');
          ctx.save(); ctx.beginPath(); ctx.arc(126, 128, 64, 0, Math.PI * 2); ctx.clip();
          ctx.drawImage(em2, 62, 64, 128, 128); ctx.restore();
          ctx.beginPath(); ctx.arc(126, 128, 64, 0, Math.PI * 2);
          ctx.strokeStyle = accent; ctx.lineWidth = 5; ctx.stroke();
        } catch (e2) {}
      }
    }

    // 헤더 텍스트
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#3D2E2A';
    fitText(ctx, meta.title || '현우 ♡ 나기 생일 카페', 210, 112, 556, '800', 44, 24, SERIF);
    ctx.fillStyle = accent;
    ctx.letterSpacing = '2px';
    fitText(ctx, String(topLabel).toUpperCase(), 212, 154, 548, '800', 17, 10, SANS);
    ctx.letterSpacing = '0px';

    ctx.strokeStyle = '#F0DAD2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(56, 206);
    ctx.lineTo(742, 206);
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.font = '800 16px ' + SANS;
    ctx.letterSpacing = '2.5px';
    ctx.fillText('VISITOR', 56, 244);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = '#3D2E2A';
    fitText(ctx, nickname, 54, 312, 560, '900', 60, 28, SANS);

    ctx.fillStyle = '#8A756E';
    fitText(ctx, meta.dates || '2026.12.20 — 2027.01.03', 56, 376, 560, '700', 22, 14, SANS);

    // 하단 한 줄 문구 배지
    var footerTxt = String(footer);
    ctx.font = '800 17px ' + SANS;
    var fw = Math.min(640, Math.max(190, ctx.measureText(footerTxt).width + 44));
    rr(ctx, 56, 410, fw, 46, 23);
    ctx.fillStyle = rgbaStr(accent, 0.07);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.letterSpacing = '1.5px';
    fitText(ctx, footerTxt, 56 + fw / 2, 434, fw - 36, '800', 17, 11, SANS, 'center');
    ctx.letterSpacing = '0px';

    // 스텁
    var cx = (stubX + W) / 2 + 4;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = accent;
    ctx.font = '800 18px ' + SANS;
    ctx.letterSpacing = '3px';
    fitText(ctx, prefix, cx, 94, 230, '800', 18, 11, SANS, 'center');
    ctx.letterSpacing = '0px';

    ctx.fillStyle = '#3D2E2A';
    fitText(ctx, pad3(no), cx, 224, 230, '900', 108, 60, SANS, 'center');

    ctx.fillStyle = '#8A756E';
    ctx.font = '700 18px ' + SANS;
    ctx.fillText('입장 티켓', cx, 262);

    // 바코드
    var seed = (no || 1) * 9301 + 49297;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    ctx.fillStyle = 'rgba(61,46,42,0.85)';
    var bx = stubX + 28;
    while (bx < W - 30) {
      var bw = 2 + Math.floor(rnd() * 4);
      var gap = 2 + Math.floor(rnd() * 4);
      if (bx + bw > W - 28) break;
      ctx.fillRect(bx, 330, bw, 92);
      bx += bw + gap;
    }

    ctx.fillStyle = accent;
    ctx.font = '800 13px ' + SANS;
    ctx.letterSpacing = '1.5px';
    ctx.fillText('HYUNWOO ♡ NAGI', cx, 464);
    ctx.letterSpacing = '0px';

    // 작은 하트 장식
    ctx.fillStyle = mixHex(accent, '#FFFFFF', 0.35);
    heartPath(ctx, 716, 96, 12); ctx.fill();
    ctx.fillStyle = '#A9C8EB';
    heartPath(ctx, 746, 84, 8); ctx.fill();

    // 티켓 노치 커팅
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(stubX, 4, 24, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(stubX, H - 4, 24, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    return canvas;
  }

  function enterCafe() {
    closeTicketModal();
    closeAvatarScreen();
    state.entered = true;
    el('screen-entrance').classList.add('hidden');
    el('cafe').classList.remove('hidden');
    switchTab('cafe');
    window.scrollTo(0, 0);
    var nick = state.visitor.nickname;
    if (nick) toast(nick + '님, 어서 오세요! 현우 ♡ 나기 생일 카페에 온 걸 환영해요 ♡');
    else toast('어서 오세요! 현우 ♡ 나기 생일 카페에 온 걸 환영해요 ♡');
  }

  function goHome() {
    state.entered = false;
    stopCafeLoop();
    el('cafe').classList.add('hidden');
    el('screen-entrance').classList.remove('hidden');
    window.scrollTo(0, 0);
    renderEntrance();
  }

  /* ─────────────────────────────────────────────
     6. 탭 전환
     ───────────────────────────────────────────── */
  function switchTab(name) {
    var valid = ['cafe', 'gallery', 'order', 'lucky', 'yejeol', 'guestbook'];
    if (valid.indexOf(name) < 0) name = 'cafe';
    state.tab = name;
    $$('.tab-panel').forEach(function (p) {
      p.classList.toggle('hidden', p.dataset.panel !== name);
    });
    $$('.nav-btn').forEach(function (b) {
      var on = b.dataset.tab === name;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    window.scrollTo(0, 0);
    if (name === 'cafe') {
      cafeOnEnter();
    } else {
      stopCafeLoop();
      cafe.keys = {};
      cafe.joy.x = 0; cafe.joy.y = 0;
      cafe.path = [];
      cafe.pathGoal = null;
    }
    if (name === 'yejeol') {
      renderPhotoStage();
    }
  }

  /* ─────────────────────────────────────────────
     7. 전시 갤러리 + 라이트박스
     ───────────────────────────────────────────── */
  function renderGallery() {
    var grid = el('galleryGrid');
    grid.textContent = '';
    state.gallery.forEach(function (item, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'frame';
      btn.dataset.index = String(idx);
      btn.setAttribute('aria-label', (item.caption || '전시 사진') + ' 크게 보기');

      var tape = document.createElement('span');
      tape.className = 'frame-tape';
      tape.setAttribute('aria-hidden', 'true');

      var img = document.createElement('img');
      img.className = 'frame-img';
      img.src = assetUrl(item.src);
      img.alt = item.caption || '전시 사진';
      img.loading = 'eager';
      img.decoding = 'async';

      var gloss = document.createElement('span');
      gloss.className = 'frame-gloss';
      gloss.setAttribute('aria-hidden', 'true');

      var cap = document.createElement('span');
      cap.className = 'frame-cap';
      cap.textContent = item.caption || ' ';

      btn.append(tape, img, gloss, cap);
      btn.addEventListener('click', function () { openLightbox(idx); });
      grid.appendChild(btn);
    });
    el('galleryCount').textContent = state.gallery.length + '장';
  }

  function openLightbox(index) {
    if (!state.gallery.length) return;
    state.lightbox.open = true;
    state.lightbox.index = clamp(index, 0, state.gallery.length - 1);
    updateLightbox();
    el('lightbox').classList.remove('hidden');
    syncBodyLock();
  }
  function updateLightbox() {
    var list = state.gallery;
    if (!list.length) return;
    var i = clamp(state.lightbox.index, 0, list.length - 1);
    state.lightbox.index = i;
    var item = list[i];
    var img = el('lbImg');
    img.src = assetUrl(item.src);
    img.alt = item.caption || '전시 사진';
    el('lbCaption').textContent = item.caption || '';
    el('lbCounter').textContent = (i + 1) + ' / ' + list.length;
  }
  function stepLightbox(delta) {
    if (!state.lightbox.open) return;
    var n = state.gallery.length;
    if (!n) return;
    state.lightbox.index = (state.lightbox.index + delta + n) % n;
    updateLightbox();
  }
  function closeLightbox() {
    state.lightbox.open = false;
    el('lightbox').classList.add('hidden');
    syncBodyLock();
  }

  /* ─────────────────────────────────────────────
     8. 주문 · 특전
     ───────────────────────────────────────────── */
  function renderDrinks() {
    var grid = el('drinkGrid');
    grid.textContent = '';
    DRINKS.forEach(function (d) {
      var b = document.createElement('button');
      b.type = 'button';
      var on = state.order.drink === d.id;
      b.className = 'drink-card' + (on ? ' active' : '');
      b.dataset.drink = d.id;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.innerHTML = '<span class="drink-check" aria-hidden="true">✓</span>' +
        '<span class="drink-emoji" aria-hidden="true">' + d.emoji + '</span>' +
        '<span class="drink-name">' + esc(d.name) + '</span>' +
        '<span class="drink-price">₩' + d.price.toLocaleString() + '</span>';
      b.addEventListener('click', function () {
        state.order.drink = d.id;
        renderDrinks();
        renderCup();
      });
      grid.appendChild(b);
    });
  }

  function renderHolders() {
    var box = el('holderOptions');
    box.textContent = '';
    HOLDERS.forEach(function (h) {
      var b = document.createElement('button');
      b.type = 'button';
      var on = state.order.holder === h.id;
      b.className = 'holder-opt' + (on ? ' active' : '');
      b.dataset.holder = h.id;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.innerHTML = '<img src="' + assetUrl(h.img) + '" alt="">' +
        '<span>' + esc(h.name) + '</span>';
      b.addEventListener('click', function () {
        state.order.holder = h.id;
        renderHolders();
        renderCup();
      });
      box.appendChild(b);
    });
  }

  function currentHolder() {
    for (var i = 0; i < HOLDERS.length; i++) if (HOLDERS[i].id === state.order.holder) return HOLDERS[i];
    return HOLDERS[0];
  }

  function renderCup() {
    var cup = el('cupPreview');
    if (!cup) return;
    cup.dataset.drink = state.order.drink;
    var holder = currentHolder();
    el('cupSleeve').style.backgroundImage = 'url("' + assetUrl(holder.img) + '")';
  }

  function placeOrder() {
    var drink = DRINKS.filter(function (d) { return d.id === state.order.drink; })[0] || DRINKS[1];
    var holder = currentHolder();
    var now = Date.now();
    var order = { id: 'o-' + now, drink: drink.id, holder: holder.id, at: now };
    state.visitor.orders = (state.visitor.orders || []).concat([order]).slice(-30);
    saveVisitor().catch(function (e) { console.warn(e); });

    var cup = el('cupPreview');
    cup.classList.remove('served');
    void cup.offsetWidth;
    cup.classList.add('served');

    renderPerkTray(drink, holder);
    renderShelf();
    // v2 · 카페로 돌아가면 내 캐릭터가 이 음료를 들고 다녀요!
    cafe.pendingDrinkBubble = true;
    var cc = el('cafeCanvas');
    if (cc) cc.dataset.holdingDrink = drink.id;
    toast(drink.name + ' 주문 완료! 기본 특전 4종을 받았어요 ♡');
  }

  function renderPerkTray(drink, holder) {
    var tray = el('perkTray');
    tray.textContent = '';
    PERKS.forEach(function (p, i) {
      var imgSrc = p.dynamic ? holder.img : p.img;
      var card = document.createElement('div');
      card.className = 'perk-card';
      card.style.animationDelay = (i * 110) + 'ms';
      card.innerHTML = '<span class="perk-tag">전프레</span>' +
        '<div class="perk-thumb"><img src="' + assetUrl(imgSrc) + '" alt="' + esc(p.name) + '"></div>' +
        '<p class="perk-name">' + esc(p.name) + '</p>';
      tray.appendChild(card);
    });
  }

  function renderShelf() {
    var orders = state.visitor.orders || [];
    var grid = el('shelfGrid');
    grid.textContent = '';
    var has = orders.length > 0;
    var lastHolder = has ? (HOLDERS.filter(function (h) { return h.id === orders[orders.length - 1].holder; })[0] || HOLDERS[0]) : HOLDERS[0];
    PERKS.forEach(function (p) {
      var item = document.createElement('div');
      item.className = 'shelf-item' + (has ? '' : ' locked');
      var imgSrc = p.dynamic ? lastHolder.img : p.img;
      item.innerHTML = (has ? '<span class="shelf-count-badge">×' + orders.length + '</span>' : '') +
        '<div class="perk-thumb"><img src="' + assetUrl(imgSrc) + '" alt="' + esc(p.name) + '"></div>' +
        '<p class="perk-name">' + esc(p.name) + '</p>';
      grid.appendChild(item);
    });
    el('shelfCount').textContent = orders.length + '세트';
  }

  /* ─────────────────────────────────────────────
     9. 럭키드로우
     ───────────────────────────────────────────── */
  function renderProbList() {
    var ul = el('probList');
    ul.textContent = '';
    LUCKY_TIERS.forEach(function (t) {
      var li = document.createElement('li');
      li.innerHTML = '<span><span class="p-rank">' + t.label + '</span>' + esc(t.tierName) +
        ' <small style="color:var(--ink-soft);font-weight:600">(' + t.items.length + '종)</small></span>' +
        '<span class="p-prob">' + t.prob + '%</span>';
      ul.appendChild(li);
    });
  }

  function renderDex() {
    var dex = state.visitor.dex || {};
    var grid = el('dexGrid');
    grid.textContent = '';
    var collected = 0;
    LUCKY_ITEMS.forEach(function (it) {
      var count = dex[it.id] || 0;
      if (count > 0) collected += 1;
      var d = document.createElement('div');
      d.className = 'dex-item' + (count > 0 ? ' got' : ' locked');
      d.innerHTML = '<span class="dex-rank">' + it.label + '</span>' +
        (count > 1 ? '<span class="dex-count">×' + count + '</span>' : '') +
        '<div class="dex-thumb"><img src="' + assetUrl(it.img) + '" alt="' + esc(it.name) + '" loading="eager"></div>' +
        '<p class="dex-name">' + esc(it.name) + '</p>';
      grid.appendChild(d);
    });
    el('dexChip').textContent = collected + ' / ' + LUCKY_ITEMS.length + ' 수집 완료';
    el('dexBarFill').style.width = Math.round((collected / LUCKY_ITEMS.length) * 100) + '%';
    var draws = state.visitor.draws || [];
    el('drawCountChip').textContent = draws.length + '회 뽑음';
  }

  function showLuckyResult(tier, item) {
    var rc = el('resultCard');
    rc.className = 'result-card rarity-' + tier.rarity.toLowerCase();
    rc.innerHTML = '<div class="result-holo" aria-hidden="true"></div>' +
      '<span class="rarity-tag">' + tier.rarity + '</span>' +
      '<span class="rank-badge">' + tier.label + ' · ' + tier.rarity + '</span>' +
      '<div class="result-img-wrap"><img src="' + assetUrl(item.img) + '" alt="' + esc(item.name) + '"></div>' +
      '<p class="result-name">' + esc(item.name) + '</p>' +
      '<p class="result-tier">' + esc(tier.tierName) + '</p>';
  }

  function drawLucky() {
    if (state.lucky.drawing) return;
    state.lucky.drawing = true;
    var btn = el('drawBtn');
    var env = el('foilEnvelope');
    var result = el('resultCard');
    btn.disabled = true;
    result.classList.add('hidden');
    result.textContent = '';
    env.classList.remove('gone', 'shaking');
    void env.offsetWidth;
    env.classList.add('shaking');

    setTimeout(function () {
      env.classList.remove('shaking');

      var roll = Math.random() * 100;
      var acc = 0;
      var chosen = LUCKY_TIERS[0];
      for (var i = 0; i < LUCKY_TIERS.length; i++) {
        acc += LUCKY_TIERS[i].prob;
        if (roll < acc) { chosen = LUCKY_TIERS[i]; break; }
      }
      var item = chosen.items[Math.floor(Math.random() * chosen.items.length)];

      state.visitor.dex = state.visitor.dex || {};
      state.visitor.dex[item.id] = (state.visitor.dex[item.id] || 0) + 1;
      state.visitor.draws = (state.visitor.draws || []).concat([{ itemId: item.id, rank: chosen.rank, at: Date.now() }]).slice(-100);
      saveVisitor().catch(function (e) { console.warn(e); });

      renderDex();
      env.classList.add('gone');
      showLuckyResult(chosen, item);

      state.lucky.drawing = false;
      btn.disabled = false;
      btn.textContent = '한 번 더 뽑기 ✨';

      if (chosen.rank <= 2) {
        launchConfetti(70);
        toast(chosen.rarity + ' 대박!! ' + chosen.label + ' ' + item.name + ' 당첨!');
      } else {
        toast(chosen.label + ' · ' + item.name + ' 획득!');
      }
    }, 700);
  }

  /* ─────────────────────────────────────────────
     10. 예절샷 (포토존)
     ───────────────────────────────────────────── */
  function drawBannerBg(ctx, W, H) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#FFD9E5');
    g.addColorStop(0.5, '#FFF4EF');
    g.addColorStop(1, '#FFE3EC');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // 도트 패턴
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    var gap = W / 12;
    for (var y = gap; y < H; y += gap) {
      var off = (Math.round(y / gap) % 2) ? gap / 2 : 0;
      for (var x = off + gap / 2; x < W; x += gap) {
        ctx.beginPath();
        ctx.arc(x, y, W * 0.006, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 가랜드
    var cols = ['#F6B8C8', '#A9C8EB', '#FFE2A8', '#BFE6D3'];
    var n = 9, yTop = H * 0.035;
    ctx.strokeStyle = 'rgba(61,46,42,0.35)';
    ctx.lineWidth = Math.max(2, W * 0.004);
    ctx.beginPath();
    ctx.moveTo(0, yTop);
    ctx.lineTo(W, yTop);
    ctx.stroke();
    for (var i = 0; i < n; i++) {
      var x0 = (W / n) * i, x1 = x0 + W / n, xm = (x0 + x1) / 2;
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.moveTo(x0 + 6, yTop);
      ctx.lineTo(x1 - 6, yTop);
      ctx.lineTo(xm, yTop + H * 0.062);
      ctx.closePath();
      ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#E2708F';
    ctx.font = '800 ' + Math.round(W * 0.052) + 'px ' + SANS;
    ctx.letterSpacing = Math.round(W * 0.006) + 'px';
    ctx.fillText('HAPPY BIRTHDAY', W / 2, H * 0.205);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = '#3D2E2A';
    var title = (state.meta && state.meta.title) || '현우 ♡ 나기 생일 카페';
    fitText(ctx, title, W / 2, H * 0.325, W * 0.86, '900', Math.round(W * 0.118), Math.round(W * 0.06), SERIF, 'center');

    // 날짜 pill
    var pillW = W * 0.68, pillH = H * 0.06, pillX = (W - pillW) / 2, pillY = H * 0.37;
    rr(ctx, pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fillStyle = 'rgba(255,255,255,0.93)';
    ctx.fill();
    ctx.strokeStyle = '#3D2E2A';
    ctx.lineWidth = Math.max(2, W * 0.0035);
    ctx.stroke();
    ctx.fillStyle = '#3D2E2A';
    var dates = (state.meta && state.meta.dates) || '2026.12.20 — 2027.01.03';
    fitText(ctx, dates, W / 2, pillY + pillH * 0.62, pillW * 0.9, '800', Math.round(W * 0.042), 16, SANS, 'center');

    // 하트 산포
    var hearts = [
      [0.10, 0.52, 0.016, '#F6B8C8'], [0.90, 0.52, 0.014, '#A9C8EB'],
      [0.08, 0.88, 0.02, '#F6B8C8'], [0.92, 0.86, 0.016, '#A9C8EB'],
      [0.07, 0.72, 0.012, '#E2708F'], [0.93, 0.72, 0.012, '#E2708F']
    ];
    hearts.forEach(function (h) {
      ctx.fillStyle = h[3];
      heartPath(ctx, W * h[0], H * h[1], W * h[2]);
      ctx.fill();
    });

    ctx.fillStyle = 'rgba(61,46,42,0.55)';
    ctx.font = '800 ' + Math.round(W * 0.03) + 'px ' + SANS;
    ctx.letterSpacing = Math.round(W * 0.006) + 'px';
    ctx.fillText('ONLINE SAENGKA · HYUNWOO ♡ NAGI', W / 2, H * 0.955);
    ctx.letterSpacing = '0px';
  }

  function drawWallFrame(ctx, x, y, w, h, color, label, deg, small) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(deg * Math.PI / 180);
    ctx.translate(-(x + w / 2), -(y + h / 2));

    ctx.save();
    ctx.shadowColor = 'rgba(61,46,42,0.22)';
    ctx.shadowBlur = Math.max(6, w * 0.06);
    ctx.shadowOffsetY = Math.max(2, w * 0.025);
    rr(ctx, x, y, w, h, w * 0.045);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();

    var pad = w * 0.055;
    rr(ctx, x + pad, y + pad, w - pad * 2, h - pad * 2, w * 0.03);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    var fs = Math.round(small ? w * 0.135 : w * 0.28);
    ctx.font = '900 ' + fs + 'px ' + SERIF;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2 - (small ? 0 : h * 0.03));
    if (!small) {
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      heartPath(ctx, x + w / 2, y + h * 0.67, w * 0.05);
      ctx.fill();
    }
    ctx.restore();
    ctx.textBaseline = 'alphabetic';
  }

  function drawCafeWall(ctx, W, H) {
    ctx.fillStyle = '#F8EAE2';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(240,170,190,0.30)';
    var step = W / 9;
    for (var row = 0; row * step < H * 0.67; row++) {
      var y = step * 0.55 + row * step;
      var off = (row % 2) ? step / 2 : 0;
      for (var x = off + step / 2; x < W; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, W * 0.007, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = '#F1D6CB';
    ctx.fillRect(0, H * 0.67, W, H * 0.33);
    ctx.fillStyle = '#FFF8F2';
    ctx.fillRect(0, H * 0.67, W, H * 0.016);
    ctx.strokeStyle = 'rgba(200,150,140,0.35)';
    ctx.lineWidth = Math.max(2, W * 0.0035);
    for (var i = 1; i < 5; i++) {
      var lx = W * i / 5;
      ctx.beginPath();
      ctx.moveTo(lx, H * 0.70);
      ctx.lineTo(lx, H);
      ctx.stroke();
    }

    drawWallFrame(ctx, W * 0.06, H * 0.07, W * 0.38, H * 0.24, '#F9D2DE', 'HYUN', -2.5, false);
    drawWallFrame(ctx, W * 0.56, H * 0.07, W * 0.38, H * 0.24, '#CFE2F7', 'NAGI', 2.5, false);
    drawWallFrame(ctx, W * 0.30, H * 0.36, W * 0.40, H * 0.19, '#FFF3D2', 'HAPPY BDAY', 0, true);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(61,46,42,0.55)';
    ctx.font = '800 ' + Math.round(W * 0.03) + 'px ' + SANS;
    ctx.letterSpacing = Math.round(W * 0.006) + 'px';
    ctx.fillText('HYUNWOO ♡ NAGI · CAFE WALL', W / 2, H * 0.955);
    ctx.letterSpacing = '0px';
  }

  async function drawPhotoBg(ctx, W, H, bgId) {
    ctx.save();
    if (bgId === 'night') {
      try {
        var img = await loadImage('./assets/night3d.webp');
        drawCover(ctx, img, 0, 0, W, H);
      } catch (e) {
        ctx.fillStyle = '#2A1E3D';
        ctx.fillRect(0, 0, W, H);
      }
      var vg = ctx.createLinearGradient(0, 0, 0, H);
      vg.addColorStop(0, 'rgba(25,16,40,0.25)');
      vg.addColorStop(0.3, 'rgba(0,0,0,0)');
      vg.addColorStop(0.75, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(25,16,40,0.38)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    } else if (bgId === 'wall') {
      drawCafeWall(ctx, W, H);
    } else {
      drawBannerBg(ctx, W, H);
    }
    ctx.restore();
  }

  function drawPolaroidFrame(ctx, W, H) {
    var border = Math.round(W * 0.027);
    var bottom = Math.round(W * 0.092);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, border);
    ctx.fillRect(0, H - bottom, W, bottom);
    ctx.fillRect(0, border, border, H - border - bottom);
    ctx.fillRect(W - border, border, border, H - border - bottom);

    ctx.fillStyle = '#8B7670';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 ' + Math.round(W * 0.026) + 'px ' + SANS;
    ctx.letterSpacing = Math.round(W * 0.003) + 'px';
    ctx.fillText('HYUNWOO ♡ NAGI · ONLINE SAENGKA', W / 2, H - (bottom + border) / 2 + 1);
    ctx.letterSpacing = '0px';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  async function renderBgOptions() {
    var box = el('bgOptions');
    if (!box) return;
    box.textContent = '';
    for (var i = 0; i < PHOTO_BGS.length; i++) {
      var bg = PHOTO_BGS[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      var on = state.photo.bg === bg.id;
      btn.className = 'bg-opt' + (on ? ' active' : '');
      btn.dataset.bg = bg.id;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', on ? 'true' : 'false');

      var c = document.createElement('canvas');
      c.width = 120; c.height = 150;
      try { await drawPhotoBg(c.getContext('2d'), 120, 150, bg.id); } catch (e) {}

      var span = document.createElement('span');
      span.textContent = bg.name;
      btn.append(c, span);
      btn.addEventListener('click', (function (id) {
        return function () { selectPhotoBg(id); };
      })(bg.id));
      box.appendChild(btn);
    }
  }

  function selectPhotoBg(id) {
    state.photo.bg = id;
    $$('#bgOptions .bg-opt').forEach(function (b) {
      var on = b.dataset.bg === id;
      b.classList.toggle('active', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    if (state.tab === 'yejeol') renderPhotoStage();
  }

  async function renderPhotoStage() {
    var stage = el('photoStage');
    if (!stage) return;
    var w = stage.clientWidth || 340;
    var h = stage.clientHeight || Math.round(w * 1.25);
    var canvas = el('photoBgCanvas');
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    try { await drawPhotoBg(ctx, w, h, state.photo.bg); } catch (e) { console.warn(e); }
    applyPhotoTransform();
  }

  function applyPhotoTransform() {
    var img = el('photoUserImg');
    var stage = el('photoStage');
    var p = state.photo;
    var hasImg = !!p.img;
    img.classList.toggle('hidden', !hasImg);
    el('photoHint').classList.toggle('hidden', hasImg);
    if (!hasImg) return;
    var w = stage.clientWidth || 340;
    img.style.width = (w * 0.62 * (p.scale / 100)) + 'px';
    img.style.left = (p.cx * 100) + '%';
    img.style.top = (p.cy * 100) + '%';
    img.style.opacity = String(p.opacity / 100);
    img.style.transform = 'translate(-50%, -50%) rotate(' + p.rot + 'deg)';
  }

  function syncPhotoSliders() {
    el('photoScale').value = state.photo.scale;
    el('photoScaleOut').textContent = state.photo.scale + '%';
    el('photoRotate').value = state.photo.rot;
    el('photoRotateOut').textContent = state.photo.rot + '°';
    el('photoOpacity').value = state.photo.opacity;
    el('photoOpacityOut').textContent = state.photo.opacity + '%';
  }

  function onPhotoUpload(ev) {
    var file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('이미지 파일만 올릴 수 있어요!'); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        state.photo.img = img;
        state.photo.imgSrc = reader.result;
        state.photo.cx = 0.5;
        state.photo.cy = 0.60;
        state.photo.scale = 100;
        state.photo.rot = 0;
        state.photo.opacity = 100;
        el('photoUserImg').src = reader.result;
        syncPhotoSliders();
        applyPhotoTransform();
        toast('사진을 올렸어요! 드래그해서 위치를 옮겨 보세요 ♡');
      };
      img.onerror = function () { toast('사진을 불러오지 못했어요.'); };
      img.src = reader.result;
    };
    reader.onerror = function () { toast('사진을 읽지 못했어요.'); };
    reader.readAsDataURL(file);
  }

  function resetPhoto() {
    state.photo.img = null;
    state.photo.imgSrc = null;
    state.photo.cx = 0.5;
    state.photo.cy = 0.60;
    state.photo.scale = 100;
    state.photo.rot = 0;
    state.photo.opacity = 100;
    var img = el('photoUserImg');
    img.removeAttribute('src');
    syncPhotoSliders();
    applyPhotoTransform();
    toast('사진을 지웠어요. 다시 올려 보세요!');
  }

  function bindPhotoDrag() {
    var img = el('photoUserImg');
    var stage = el('photoStage');
    var dragging = false, lastX = 0, lastY = 0, pid = null;

    img.addEventListener('pointerdown', function (e) {
      if (!state.photo.img) return;
      dragging = true;
      pid = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      try { img.setPointerCapture(pid); } catch (err) {}
      e.preventDefault();
    });
    img.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      state.photo.cx = clamp(state.photo.cx + dx / rect.width, -0.1, 1.1);
      state.photo.cy = clamp(state.photo.cy + dy / rect.height, -0.1, 1.1);
      applyPhotoTransform();
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      try { if (pid != null) img.releasePointerCapture(pid); } catch (err) {}
      pid = null;
    }
    img.addEventListener('pointerup', endDrag);
    img.addEventListener('pointercancel', endDrag);
  }

  async function saveYejeolShot() {
    var W = 1080, H = 1350;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    try {
      await drawPhotoBg(ctx, W, H, state.photo.bg);
      var p = state.photo;
      if (p.img) {
        var bw = W * 0.62 * (p.scale / 100);
        var bh = bw * (p.img.naturalHeight / p.img.naturalWidth);
        ctx.save();
        ctx.globalAlpha = p.opacity / 100;
        ctx.translate(p.cx * W, p.cy * H);
        ctx.rotate(p.rot * Math.PI / 180);
        ctx.shadowColor = 'rgba(0,0,0,.22)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 10;
        ctx.drawImage(p.img, -bw / 2, -bh / 2, bw, bh);
        ctx.restore();
      }
      drawPolaroidFrame(ctx, W, H);
      await downloadCanvas(c, 'saengka-yejeolshot-' + stamp() + '.png');
      toast('예절샷 PNG를 저장했어요! X에 자랑해 주세요 ♡');
    } catch (err) {
      console.warn('[saengka] 예절샷 저장 실패', err);
      toast('예절샷을 저장하지 못했어요. 다시 시도해 주세요.');
    }
  }

  /* ─────────────────────────────────────────────
     11. 케이크 촛불 + 콘페티 + 방명록
     ───────────────────────────────────────────── */
  var confettiRaf = 0;

  function launchConfetti(count) {
    var canvas = el('confettiCanvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var vw = window.innerWidth, vh = window.innerHeight;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);

    if (confettiRaf) { cancelAnimationFrame(confettiRaf); confettiRaf = 0; }

    var colors = ['#F6B8C8', '#A9C8EB', '#FFD98A', '#B8E6D0', '#F47C9A', '#7FA8E0', '#FFF1D6'];
    var parts = [];
    var total = count || 110;
    for (var i = 0; i < total; i++) {
      parts.push({
        x: vw / 2 + (Math.random() - 0.5) * vw * 0.55,
        y: vh * 0.42 + (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 10,
        vy: -Math.random() * 12 - 4,
        g: 0.28 + Math.random() * 0.14,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.32,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: Math.random() < 0.3 ? 'circle' : 'rect'
      });
    }

    var start = performance.now();
    function tick(now) {
      var t = now - start;
      ctx.clearRect(0, 0, vw, vh);
      var alive = false;
      for (var j = 0; j < parts.length; j++) {
        var p = parts[j];
        p.vy += p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.995;
        p.rot += p.vr;
        if (p.y < vh + 30) alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, 1 - t / 2800);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
      if (alive && t < 2900) {
        confettiRaf = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, vw, vh);
        confettiRaf = 0;
      }
    }
    confettiRaf = requestAnimationFrame(tick);
  }

  function getCandles() {
    return $$('#cakeWrap .candle');
  }

  function updateCakeUi() {
    var count = state.cakeBlown.filter(Boolean).length;
    var all = count === 3;
    el('blowAllBtn').classList.toggle('hidden', all);
    el('relightBtn').classList.toggle('hidden', !all);
    if (all) {
      el('cakeSub').textContent = '소원을 빌었나요? 생일 축하해요, 현우 ♡ 나기!';
    } else if (count === 0) {
      el('cakeSub').textContent = '촛불 3개를 하나씩 탭해서 끄고 소원을 빌어 보세요!';
    } else {
      el('cakeSub').textContent = '촛불 ' + (3 - count) + '개 남았어요 — 탭해서 모두 끄고 소원을 빌어 보세요!';
    }
  }

  function onAllCandlesBlown() {
    launchConfetti(120);
    updateCakeUi();
    toast('🕯️ 촛불을 모두 껐어요! 소원 메시지를 마음에 담았어요 ♡');
  }

  function blowCandle(i) {
    if (i < 0 || i > 2) return;
    if (state.cakeBlown[i]) {
      toast('이미 꺼진 촛불이에요!');
      return;
    }
    state.cakeBlown[i] = true;
    var candles = getCandles();
    if (candles[i]) candles[i].classList.add('blown');
    if (state.cakeBlown.every(Boolean)) {
      onAllCandlesBlown();
    } else {
      updateCakeUi();
      toast('후— ' + (i + 1) + '번 촛불을 껐어요! (' + state.cakeBlown.filter(Boolean).length + '/3)');
    }
  }

  function blowAllCandles() {
    if (state.cakeBlown.every(Boolean)) return;
    var remaining = [0, 1, 2].filter(function (i) { return !state.cakeBlown[i]; });
    var candles = getCandles();
    remaining.forEach(function (i, k) {
      setTimeout(function () {
        state.cakeBlown[i] = true;
        if (candles[i]) candles[i].classList.add('blown');
        if (k === remaining.length - 1) onAllCandlesBlown();
        else updateCakeUi();
      }, k * 180);
    });
  }

  function relightCandles() {
    state.cakeBlown = [false, false, false];
    getCandles().forEach(function (c) { c.classList.remove('blown'); });
    updateCakeUi();
    toast('촛불을 다시 켰어요 🕯');
  }

  /* 방명록 */
  function renderColorPicks() {
    var box = el('colorPicks');
    box.textContent = '';
    GUEST_COLORS.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      var on = state.guestColor === c;
      b.className = 'color-dot' + (on ? ' active' : '');
      b.dataset.color = c;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.setAttribute('aria-label', GUEST_COLOR_LABELS[c] + ' 포스트잇');
      b.title = GUEST_COLOR_LABELS[c];
      b.addEventListener('click', function () {
        state.guestColor = c;
        renderColorPicks();
      });
      box.appendChild(b);
    });
  }

  function hashRot(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return ((Math.abs(h) % 7) - 3) * 0.95; // -2.85 ~ +2.85 deg
  }

  function renderGuestbook() {
    var wall = el('postitWall');
    wall.textContent = '';
    state.guestbook.forEach(function (en) {
      var art = document.createElement('article');
      art.className = 'postit color-' + (GUEST_COLORS.indexOf(en.color) >= 0 ? en.color : 'pink');
      art.style.setProperty('--rot', hashRot(en.id) + 'deg');

      var msg = document.createElement('p');
      msg.className = 'postit-msg';
      msg.textContent = en.message;

      var foot = document.createElement('footer');
      foot.className = 'postit-foot';
      var nick = document.createElement('span');
      nick.className = 'postit-nick';
      nick.textContent = '— ' + en.nickname;
      var time = document.createElement('time');
      time.textContent = fmtDate(en.createdAt);
      foot.append(nick, time);

      art.append(msg, foot);
      wall.appendChild(art);
    });
    el('guestCountChip').textContent = state.guestbook.length + '장';
  }

  async function onGuestSubmit(ev) {
    ev.preventDefault();
    var nickEl = el('guestNick');
    var msgEl = el('guestMsg');
    var nick = (nickEl.value || '').trim().slice(0, 10);
    var msg = (msgEl.value || '').trim().slice(0, 80);
    if (!nick) { toast('닉네임을 입력해 주세요!'); try { nickEl.focus(); } catch (e) {} return; }
    if (!msg) { toast('축하 메시지를 입력해 주세요!'); try { msgEl.focus(); } catch (e) {} return; }

    var entry = {
      id: 'gb-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      nickname: nick,
      message: msg,
      color: state.guestColor,
      createdAt: Date.now()
    };
    try {
      await storage.addGuestbook(entry);
      state.guestbook.push(entry);
      renderGuestbook();
      renderAdminGuest();
      msgEl.value = '';
      el('guestMsgCount').textContent = '0';
      toast('포스트잇을 방명록 벽에 붙였어요 ♡');
    } catch (err) {
      console.warn('[saengka] 방명록 저장 실패', err);
      toast('방명록을 저장하지 못했어요. 다시 시도해 주세요.');
    }
  }

  /* ─────────────────────────────────────────────
     12. 주인장 관리 모드
     ───────────────────────────────────────────── */
  function openAdmin() {
    var m = state.meta;
    el('fTitle').value = m.title || '';
    el('fSubtitle').value = m.subtitle || '';
    el('fDates').value = m.dates || '';
    el('fHost').value = m.host || '';
    el('fWelcome').value = m.welcome || '';
    el('fBannerLine').value = m.bannerLine || '';
    $$('#themeOptions button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.themeBtn === m.theme);
    });
    renderAdminGallery();
    renderAdminGuest();
    updateUsage();
    renderTicketDesignForm();
    openModal(el('adminModal'));
  }
  function closeAdmin() {
    resetPendingDelete();
    closeModal(el('adminModal'));
  }

  async function saveMetaFromForm() {
    var m = state.meta;
    m.title = (el('fTitle').value || '').trim().slice(0, 40) || DEFAULT_META.title;
    m.subtitle = (el('fSubtitle').value || '').trim().slice(0, 60);
    m.dates = (el('fDates').value || '').trim().slice(0, 40);
    m.host = (el('fHost').value || '').trim().slice(0, 30);
    m.welcome = (el('fWelcome').value || '').trim().slice(0, 160);
    m.bannerLine = (el('fBannerLine').value || '').trim().slice(0, 60);
    try {
      await storage.saveMeta(m);
      renderEntrance();
      renderBgOptions();
      if (state.tab === 'yejeol') renderPhotoStage();
      toast('기본 정보를 저장했어요!');
    } catch (err) {
      console.warn(err);
      toast('저장하지 못했어요. 다시 시도해 주세요.');
    }
  }

  function describeSize(src) {
    if (!src) return '';
    if (src.indexOf('data:') === 0) {
      var b64 = src.split(',')[1] || '';
      var bytes = Math.round(b64.length * 0.75);
      return bytes > 1024 * 1024 ? (bytes / 1024 / 1024).toFixed(2) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
    }
    return '기본 에셋 · ' + src.split('/').pop();
  }

  function renderAdminGallery() {
    var box = el('adminGallery');
    box.textContent = '';
    if (!state.gallery.length) {
      var p = document.createElement('p');
      p.className = 'empty-admin';
      p.textContent = '전시 사진이 없어요. 사진을 추가해 보세요!';
      box.appendChild(p);
      return;
    }
    state.gallery.forEach(function (item, idx) {
      var row = document.createElement('div');
      row.className = 'admin-g-item';
      row.dataset.id = item.id;

      var img = document.createElement('img');
      img.src = assetUrl(item.src);
      img.alt = '';
      img.loading = 'eager';

      var meta = document.createElement('div');
      meta.className = 'admin-g-meta';

      var input = document.createElement('input');
      input.type = 'text';
      input.className = 'caption-input';
      input.value = item.caption || '';
      input.maxLength = 50;
      input.placeholder = '캡션 입력';
      input.setAttribute('aria-label', '사진 캡션');
      input.addEventListener('change', function () {
        var val = input.value.trim().slice(0, 50);
        storage.updateGalleryItem(item.id, { caption: val }).then(function () {
          item.caption = val;
          renderGallery();
          if (state.lightbox.open) updateLightbox();
          toast('캡션을 저장했어요!');
        });
      });

      var sub = document.createElement('span');
      sub.className = 'admin-g-sub';
      sub.textContent = '#' + (idx + 1) + ' · ' + describeSize(item.src);

      meta.append(input, sub);

      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'del-btn';
      del.textContent = '삭제';
      del.addEventListener('click', function () {
        storage.deleteGalleryItem(item.id).then(function () {
          state.gallery = state.gallery.filter(function (g) { return g.id !== item.id; });
          renderGallery();
          renderAdminGallery();
          updateUsage();
          toast('사진을 삭제했어요.');
        });
      });

      row.append(img, meta, del);
      box.appendChild(row);
    });
  }

  function compressImageFile(file, maxSide, quality) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var w = img.naturalWidth, h = img.naturalHeight;
          if (!w || !h) throw new Error('이미지 크기를 읽을 수 없음');
          var s = Math.min(1, maxSide / Math.max(w, h));
          var c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(w * s));
          c.height = Math.max(1, Math.round(h * s));
          var ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, c.width, c.height);
          var out = c.toDataURL('image/webp', quality);
          if (out.indexOf('data:image/webp') !== 0) out = c.toDataURL('image/jpeg', quality);
          URL.revokeObjectURL(url);
          resolve(out);
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
        }
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('이미지 로드 실패'));
      };
      img.src = url;
    });
  }

  async function onGalleryUpload(ev) {
    var files = Array.prototype.slice.call(ev.target.files || []);
    ev.target.value = '';
    if (!files.length) return;
    if (state.gallery.length + files.length > 80) {
      toast('전시 사진은 최대 80장까지 저장할 수 있어요.');
      return;
    }
    toast('사진을 압축해서 저장하는 중…');
    var added = 0;
    var orderCursor = state.gallery.reduce(function (m, g) { return Math.max(m, g.order || 0); }, 0);
    for (var i = 0; i < files.length; i++) {
      var file = files[i];
      if (!/^image\//.test(file.type)) continue;
      try {
        var dataUrl = await compressImageFile(file, 1024, 0.85);
        var item = {
          id: 'g-' + Date.now() + '-' + Math.floor(Math.random() * 10000),
          src: dataUrl,
          caption: String(file.name || '내 사진').replace(/\.[^.]+$/, '').slice(0, 30),
          order: ++orderCursor,
          addedAt: Date.now(),
          custom: true
        };
        await storage.addGalleryItem(item);
        state.gallery.push(item);
        added++;
      } catch (err) {
        console.warn('[saengka] 이미지 처리 실패', err);
      }
    }
    renderGallery();
    renderAdminGallery();
    await updateUsage();
    if (added) toast('사진 ' + added + '장을 전시 벽에 추가했어요! (IndexedDB 저장 완료)');
    else toast('사진을 추가하지 못했어요. 이미지 파일인지 확인해 주세요.');
  }

  async function updateUsage() {
    try {
      var bytes = await storage.usageBytes();
      var mb = bytes / (1024 * 1024);
      var txt = mb < 0.1 ? mb.toFixed(3) : mb.toFixed(2);
      el('usageLine').textContent = '현재 저장 사용량: ' + txt + ' MB · 전시 사진 ' + state.gallery.length + '장 (IndexedDB)';
    } catch (e) {
      el('usageLine').textContent = '사용량을 계산하지 못했어요';
    }
  }

  /* 방명록 삭제 — 인라인 2차 확인 (정말 삭제? → 3.5초 자동 원복) */
  var pendingDelete = { id: null, timer: null, btn: null };

  function resetPendingDelete() {
    if (pendingDelete.timer) clearTimeout(pendingDelete.timer);
    if (pendingDelete.btn) {
      pendingDelete.btn.classList.remove('confirm');
      pendingDelete.btn.textContent = '삭제';
    }
    pendingDelete = { id: null, timer: null, btn: null };
  }

  function renderAdminGuest() {
    resetPendingDelete();
    var box = el('adminGuest');
    box.textContent = '';
    if (!state.guestbook.length) {
      var p = document.createElement('p');
      p.className = 'empty-admin';
      p.textContent = '아직 방명록이 없어요.';
      box.appendChild(p);
      return;
    }
    state.guestbook.slice().reverse().forEach(function (en) {
      var item = document.createElement('div');
      item.className = 'admin-gb-item';
      item.dataset.id = en.id;

      var top = document.createElement('div');
      top.className = 'admin-gb-top';

      var strong = document.createElement('strong');
      strong.textContent = en.nickname;

      var time = document.createElement('time');
      time.textContent = fmtDate(en.createdAt, true);

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'del-btn';
      btn.dataset.delGuest = en.id;
      btn.textContent = '삭제';
      btn.addEventListener('click', function () { onGuestDeleteClick(btn, en.id); });

      var p = document.createElement('p');
      p.textContent = en.message;

      top.append(strong, time, btn);
      item.append(top, p);
      box.appendChild(item);
    });
  }

  function onGuestDeleteClick(btn, id) {
    if (pendingDelete.id === id) {
      clearTimeout(pendingDelete.timer);
      pendingDelete = { id: null, timer: null, btn: null };
      doDeleteGuest(id);
      return;
    }
    resetPendingDelete();
    pendingDelete = {
      id: id,
      btn: btn,
      timer: setTimeout(function () { resetPendingDelete(); }, 3500)
    };
    btn.classList.add('confirm');
    btn.textContent = '정말 삭제?';
  }

  async function doDeleteGuest(id) {
    try {
      await storage.deleteGuestbook(id);
      state.guestbook = state.guestbook.filter(function (g) { return g.id !== id; });
      renderGuestbook();
      renderAdminGuest();
      toast('방명록을 삭제했어요.');
    } catch (err) {
      console.warn(err);
      toast('삭제하지 못했어요. 다시 시도해 주세요.');
    }
  }

  /* 백업 / 복원 */
  async function exportBackup() {
    try {
      var data = await storage.exportAll();
      data.exportedAt = new Date().toISOString();
      var blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
      downloadBlob(blob, 'saengka-backup-' + stamp() + '.json');
      toast('전체 데이터를 JSON으로 내보냈어요!');
    } catch (err) {
      console.warn(err);
      toast('백업을 만들지 못했어요.');
    }
  }

  async function onImportFile(ev) {
    var file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    try {
      var text = await file.text();
      var data = JSON.parse(text);
      SaengkaDB.validateBackup(data);
      await storage.importAll(data);
      await reloadState();
      applyTheme(state.meta.theme, false);
      renderAll();
      toast('백업을 불러왔어요! (사진 ' + state.gallery.length + '장 · 방명록 ' + state.guestbook.length + '장)');
    } catch (err) {
      console.warn('[saengka] 백업 불러오기 실패', err);
      toast('백업 파일을 읽지 못했어요: ' + (err && err.message ? err.message : '형식 오류'));
    }
  }

  /* ─────────────────────────────────────────────
     v2 · 14. 내 캐릭터(아바타) 꾸미기 & 드로잉
     ───────────────────────────────────────────── */
  function defaultAvatar() {
    return { skin: 0, hair: 'bob', hairColor: 'chestnut', outfit: 'pink', acc: 'none', done: false };
  }
  function normalizeAvatar(a) {
    var d = defaultAvatar();
    if (!a || typeof a !== 'object') return d;
    if (typeof a.skin === 'number' && a.skin >= 0 && a.skin < AVATAR_SKINS.length) d.skin = a.skin;
    if (AVATAR_HAIRS.some(function (h) { return h.id === a.hair; })) d.hair = a.hair;
    if (AVATAR_HAIR_COLORS.some(function (h) { return h.id === a.hairColor; })) d.hairColor = a.hairColor;
    if (AVATAR_OUTFITS.some(function (h) { return h.id === a.outfit; })) d.outfit = a.outfit;
    if (AVATAR_ACCS.some(function (h) { return h.id === a.acc; })) d.acc = a.acc;
    d.done = !!a.done;
    return d;
  }
  function avatarLook(av) {
    var a = normalizeAvatar(av);
    var skin = AVATAR_SKINS[a.skin] || AVATAR_SKINS[0];
    var hair = AVATAR_HAIRS.filter(function (h) { return h.id === a.hair; })[0] || AVATAR_HAIRS[0];
    var hc = AVATAR_HAIR_COLORS.filter(function (c) { return c.id === a.hairColor; })[0] || AVATAR_HAIR_COLORS[0];
    var outfit = AVATAR_OUTFITS.filter(function (c) { return c.id === a.outfit; })[0] || AVATAR_OUTFITS[0];
    return { skin: skin, hair: hair, hc: hc, outfit: outfit, acc: a.acc };
  }

  function starPath(ctx, x, y, R, r, n) {
    ctx.beginPath();
    for (var i = 0; i < n * 2; i++) {
      var rad = (i % 2 === 0) ? R : r;
      var ang = -Math.PI / 2 + i * Math.PI / n;
      var px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  /* 미니 음료 컵 (아바타 손 + 메뉴판 + 등신대 기념샷 공용) */
  function drawMiniCup(ctx, x, bottomY, w, h, drinkId, holderId, holderImg) {
    var cols = CUP_COLORS[drinkId] || CUP_COLORS.strawberry;
    ctx.save();
    // 빨대
    ctx.strokeStyle = '#F28BA8'; ctx.lineWidth = Math.max(1.2, w * 0.13); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + w * 0.12, bottomY - h * 0.86); ctx.lineTo(x + w * 0.32, bottomY - h * 1.26); ctx.stroke();
    // 컵 몸통 (사다리꼴)
    var topW = w, botW = w * 0.74, topY = bottomY - h;
    ctx.beginPath();
    ctx.moveTo(x - topW / 2, topY);
    ctx.lineTo(x + topW / 2, topY);
    ctx.lineTo(x + botW / 2, bottomY);
    ctx.lineTo(x - botW / 2, bottomY);
    ctx.closePath();
    var g = ctx.createLinearGradient(0, topY, 0, bottomY);
    g.addColorStop(0, cols[0]); g.addColorStop(0.55, cols[1]); g.addColorStop(1, cols[2]);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = Math.max(0.8, w * 0.055); ctx.stroke();
    // 뚜껑
    rr(ctx, x - topW / 2 - w * 0.08, topY - h * 0.09, topW + w * 0.16, h * 0.14, h * 0.06);
    ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.strokeStyle = '#E2D3CB'; ctx.lineWidth = Math.max(0.6, w * 0.045); ctx.stroke();
    // 컵홀더 슬리브
    var sy0 = bottomY - h * 0.66, sh = h * 0.36;
    var swTop = topW * 0.94;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - swTop / 2 + w * 0.03, sy0);
    ctx.lineTo(x + swTop / 2 - w * 0.03, sy0);
    ctx.lineTo(x + swTop / 2 - w * 0.10, sy0 + sh);
    ctx.lineTo(x - swTop / 2 + w * 0.10, sy0 + sh);
    ctx.closePath();
    ctx.clip();
    if (holderImg) {
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x - w, sy0, w * 2, sh);
      drawCover(ctx, holderImg, x - swTop / 2, sy0, swTop, sh);
    } else if (holderId === 'sd') {
      ctx.fillStyle = '#DCEBFA'; ctx.fillRect(x - w, sy0, w * 2, sh);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(x, sy0 + sh * 0.6, w * 0.19, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - w * 0.2, sy0 + sh * 0.48); ctx.lineTo(x - w * 0.14, sy0 + sh * 0.14); ctx.lineTo(x - w * 0.03, sy0 + sh * 0.42); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + w * 0.2, sy0 + sh * 0.48); ctx.lineTo(x + w * 0.14, sy0 + sh * 0.14); ctx.lineTo(x + w * 0.03, sy0 + sh * 0.42); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x - w, sy0, w * 2, sh);
      ctx.fillStyle = '#E2708F';
      heartPath(ctx, x, sy0 + sh * 0.52, w * 0.17); ctx.fill();
    }
    ctx.restore();
    // 슬리브 테두리
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = Math.max(0.8, w * 0.055);
    ctx.beginPath(); ctx.moveTo(x - swTop / 2 + w * 0.05, sy0); ctx.lineTo(x + swTop / 2 - w * 0.05, sy0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - swTop / 2 + w * 0.12, sy0 + sh); ctx.lineTo(x + swTop / 2 - w * 0.12, sy0 + sh); ctx.stroke();
    ctx.restore();
  }

  function drawAvatarHairBack(ctx, look) {
    var c = look.hc.color;
    ctx.fillStyle = c;
    if (look.hair.id === 'wave') {
      ctx.beginPath(); ctx.ellipse(0, -86, 35, 33, 0, 0, Math.PI * 2); ctx.fill();
      for (var ws = -1; ws <= 1; ws += 2) {
        ctx.beginPath();
        ctx.moveTo(ws * 29, -96);
        ctx.bezierCurveTo(ws * 45, -82, ws * 39, -62, ws * 43, -46);
        ctx.bezierCurveTo(ws * 46, -35, ws * 29, -32, ws * 27, -46);
        ctx.bezierCurveTo(ws * 25, -58, ws * 30, -72, ws * 24, -88);
        ctx.closePath(); ctx.fill();
      }
    } else if (look.hair.id === 'bob') {
      ctx.beginPath(); ctx.ellipse(0, -86, 34, 31, 0, 0, Math.PI * 2); ctx.fill();
      rr(ctx, -36, -94, 14, 38, 7); ctx.fill();
      rr(ctx, 22, -94, 14, 38, 7); ctx.fill();
    } else if (look.hair.id === 'twin') {
      ctx.beginPath(); ctx.ellipse(0, -88, 33, 29, 0, 0, Math.PI * 2); ctx.fill();
      for (var ts = -1; ts <= 1; ts += 2) {
        ctx.save();
        ctx.translate(ts * 33, -78);
        ctx.rotate(ts * 0.32);
        ctx.beginPath(); ctx.ellipse(0, 16, 10.5, 23, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#FF89A6';
        ctx.beginPath(); ctx.arc(ts * 30, -89, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = c;
      }
    } else {
      ctx.beginPath(); ctx.ellipse(0, -90, 33, 28, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawAvatarHairFront(ctx, look) {
    var c = look.hc.color, l = look.hc.light;
    ctx.fillStyle = c;
    if (look.hair.id === 'short') {
      ctx.beginPath();
      ctx.ellipse(0, -90, 32.5, 28, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(32, -86);
      ctx.lineTo(25, -87); ctx.lineTo(19, -95); ctx.lineTo(9, -88); ctx.lineTo(0, -96);
      ctx.lineTo(-9, -88); ctx.lineTo(-19, -95); ctx.lineTo(-25, -87); ctx.lineTo(-32, -87);
      ctx.closePath(); ctx.fill();
    } else if (look.hair.id === 'bob') {
      ctx.beginPath(); ctx.ellipse(0, -90, 33, 29, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill();
      rr(ctx, -35, -94, 12, 34, 6); ctx.fill();
      rr(ctx, 23, -94, 12, 34, 6); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-28, -95);
      ctx.quadraticCurveTo(-27, -90, -21, -90);
      ctx.quadraticCurveTo(-17, -90, -14, -95);
      ctx.quadraticCurveTo(-9, -90, -2, -90);
      ctx.quadraticCurveTo(2, -90, 4, -95);
      ctx.quadraticCurveTo(9, -90, 15, -90);
      ctx.quadraticCurveTo(20, -90, 22, -95);
      ctx.quadraticCurveTo(25, -92, 28, -93);
      ctx.lineTo(29, -95);
      ctx.closePath(); ctx.fill();
    } else if (look.hair.id === 'wave') {
      ctx.beginPath(); ctx.ellipse(0, -90, 33, 29, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill();
      for (var sx = -1; sx <= 1; sx += 2) {
        ctx.beginPath();
        ctx.moveTo(sx * 26, -98);
        ctx.bezierCurveTo(sx * 38, -86, sx * 33, -70, sx * 38, -58);
        ctx.bezierCurveTo(sx * 40, -49, sx * 29, -45, sx * 26, -54);
        ctx.bezierCurveTo(sx * 23, -62, sx * 30, -72, sx * 23, -86);
        ctx.closePath(); ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(-29, -96);
      ctx.quadraticCurveTo(-21, -89, -7, -93);
      ctx.quadraticCurveTo(4, -96, 15, -93);
      ctx.quadraticCurveTo(24, -90, 29, -95);
      ctx.closePath(); ctx.fill();
    } else { // twin
      ctx.beginPath(); ctx.ellipse(0, -90, 32.5, 29, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill();
      rr(ctx, -35, -94, 11, 26, 5.5); ctx.fill();
      rr(ctx, 24, -94, 11, 26, 5.5); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-27, -95);
      ctx.quadraticCurveTo(-25, -90, -19, -90);
      ctx.quadraticCurveTo(-13, -90, -11, -95);
      ctx.quadraticCurveTo(-6, -90, 0, -90);
      ctx.quadraticCurveTo(6, -90, 9, -95);
      ctx.quadraticCurveTo(14, -90, 20, -90);
      ctx.quadraticCurveTo(24, -90, 27, -94);
      ctx.lineTo(27, -95);
      ctx.closePath(); ctx.fill();
    }
    // 하이라이트
    ctx.strokeStyle = l; ctx.globalAlpha = 0.75; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-17, -106); ctx.quadraticCurveTo(-6, -112, 6, -111); ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function drawAvatarAcc(ctx, look) {
    var acc = look.acc;
    if (acc === 'bunny') {
      for (var sx = -1; sx <= 1; sx += 2) {
        ctx.save();
        ctx.translate(sx * 14, -112);
        ctx.rotate(sx * 0.22);
        ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#E9DCE2'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.ellipse(0, -18, 7.8, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFC0D4';
        ctx.beginPath(); ctx.ellipse(0, -17, 3.3, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else if (acc === 'cat') {
      for (var cs = -1; cs <= 1; cs += 2) {
        ctx.fillStyle = look.hc.color;
        ctx.beginPath();
        ctx.moveTo(cs * 4, -110); ctx.lineTo(cs * 20, -133); ctx.lineTo(cs * 28, -104);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFC0D4';
        ctx.beginPath();
        ctx.moveTo(cs * 10, -111); ctx.lineTo(cs * 19, -124); ctx.lineTo(cs * 23, -107);
        ctx.closePath(); ctx.fill();
      }
    } else if (acc === 'ribbon') {
      ctx.save();
      ctx.translate(17, -108); ctx.rotate(0.25);
      ctx.fillStyle = '#F26D92';
      ctx.beginPath(); ctx.ellipse(-8, 0, 8.5, 6, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(8, 0, 8.5, 6, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E2537C';
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.arc(-9, -2, 2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (acc === 'heartpin') {
      ctx.save();
      ctx.translate(20, -98); ctx.rotate(0.2);
      ctx.fillStyle = '#FF6F91';
      heartPath(ctx, 0, 0, 7.2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath(); ctx.arc(-2.6, -2.6, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  /* 동글동글 치비 아바타 그리기 — 단위 좌표계: 발바닥 (0,0), 위로 음수 */
  function drawAvatar(ctx, cx, feetY, unit, av, opts) {
    opts = opts || {};
    var look = avatarLook(av);
    var flip = opts.flip === -1 ? -1 : 1;
    var walk = opts.walk || 0;
    var moving = !!opts.moving;
    var skin = look.skin, hc = look.hc, of = look.outfit;
    ctx.save();
    ctx.translate(cx, feetY);
    ctx.scale(unit * flip, unit);

    if (opts.shadow !== false) {
      ctx.fillStyle = 'rgba(70,45,40,0.16)';
      ctx.beginPath(); ctx.ellipse(0, 0, 27, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    }

    drawAvatarHairBack(ctx, look);

    // 다리 & 신발
    var stepL = moving ? Math.max(0, Math.sin(walk)) * 4 : 0;
    var stepR = moving ? Math.max(0, -Math.sin(walk)) * 4 : 0;
    ctx.fillStyle = skin.color;
    rr(ctx, -14, -24 - stepL, 10, 19, 4.5); ctx.fill();
    rr(ctx, 4, -24 - stepR, 10, 19, 4.5); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    rr(ctx, -14, -11 - stepL, 10, 5, 2); ctx.fill();
    rr(ctx, 4, -11 - stepR, 10, 5, 2); ctx.fill();
    ctx.fillStyle = '#6E5852';
    rr(ctx, -16.5, -6.5 - stepL, 14.5, 6.8, 3.2); ctx.fill();
    rr(ctx, 2, -6.5 - stepR, 14.5, 6.8, 3.2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    rr(ctx, -16.5, -2.2 - stepL, 14.5, 2.2, 1.1); ctx.fill();
    rr(ctx, 2, -2.2 - stepR, 14.5, 2.2, 1.1); ctx.fill();

    // 옷 (원피스)
    ctx.fillStyle = of.color;
    ctx.beginPath();
    ctx.moveTo(-17, -58);
    ctx.quadraticCurveTo(0, -62, 17, -58);
    ctx.lineTo(25, -22);
    ctx.quadraticCurveTo(0, -17, -25, -22);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = of.dark; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(-23.5, -22.5); ctx.quadraticCurveTo(0, -17.5, 23.5, -22.5); ctx.stroke();
    ctx.globalAlpha = 1;
    // 카라
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.moveTo(-9, -58.5); ctx.lineTo(0, -49.5); ctx.lineTo(9, -58.5); ctx.closePath(); ctx.fill();
    // 하트 엠블럼
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    heartPath(ctx, 0, -37, 4.0); ctx.fill();
    ctx.fillStyle = of.dark;
    ctx.beginPath(); ctx.arc(0, -52.5, 2.4, 0, Math.PI * 2); ctx.fill();

    // 팔 & 손
    var hasDrink = !!opts.drink;
    ctx.save(); ctx.translate(-19, -54); ctx.rotate(0.30); ctx.fillStyle = of.color; rr(ctx, -5, 0, 10, 23, 5); ctx.fill(); ctx.restore();
    ctx.fillStyle = skin.color; ctx.beginPath(); ctx.arc(-26.5, -31, 5.4, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(19, -54); ctx.rotate(hasDrink ? -0.40 : -0.30); ctx.fillStyle = of.color; rr(ctx, -5, 0, 10, 23, 5); ctx.fill(); ctx.restore();
    ctx.fillStyle = skin.color; ctx.beginPath(); ctx.arc(hasDrink ? 28 : 26.5, hasDrink ? -33 : -31, 5.4, 0, Math.PI * 2); ctx.fill();

    // 목
    ctx.fillStyle = skin.shade;
    rr(ctx, -4.5, -66, 9, 10, 3); ctx.fill();

    // 머리
    ctx.fillStyle = skin.color;
    ctx.beginPath(); ctx.ellipse(0, -86, 30, 27.5, 0, 0, Math.PI * 2); ctx.fill();

    // 얼굴
    var blink = !!opts.blink;
    for (var es = -1; es <= 1; es += 2) {
      var ex = es * 12, ey = -84;
      if (blink) {
        ctx.strokeStyle = '#4A322E'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(ex, ey - 2, 4.6, Math.PI * 0.16, Math.PI * 0.84); ctx.stroke();
      } else {
        ctx.fillStyle = '#3E2C2A';
        ctx.beginPath(); ctx.ellipse(ex, ey, 3.9, 5.1, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = hc.dark; ctx.globalAlpha = 0.75;
        ctx.beginPath(); ctx.ellipse(ex, ey + 2.1, 2.5, 1.9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(ex - 1.3, ey - 2.0, 1.45, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(255,120,150,0.36)';
    ctx.beginPath(); ctx.ellipse(-20, -76, 5.6, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(20, -76, 5.6, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#A24A56'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -75.5, 4.2, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke();

    drawAvatarHairFront(ctx, look);
    drawAvatarAcc(ctx, look);

    // 손에 든 음료
    if (hasDrink) {
      drawMiniCup(ctx, 30, -27, 15, 24, opts.drink.drink, opts.drink.holder, opts.drink.holderImg || null);
      ctx.fillStyle = skin.color;
      ctx.beginPath(); ctx.arc(26, -31, 3.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /* ── 아바타 꾸미기 화면 UI ── */
  var avatarPreviewRaf = 0;

  function updateAvatarTicketLink() {
    var link = el('avatarTicketLink');
    if (!link) return;
    link.textContent = state.visitor && state.visitor.ticketNo ? '🎟 내 입장 티켓 보기 · 다시 저장' : '🎟 기념 입장 티켓 발급받기';
  }
  function syncAvatarNickInput() {
    var inp = el('avatarNick');
    if (inp && document.activeElement !== inp) inp.value = state.visitor.nickname || '';
    updateAvatarTicketLink();
  }
  function drawAvatarPreview(nowMs) {
    var c = el('avatarPreviewCanvas'); if (!c) return;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    var av = normalizeAvatar(state.visitor.avatar);
    var blink = (nowMs % 3600) > 3400;
    drawAvatar(ctx, c.width / 2, 566, 3.2, av, { blink: blink, shadow: true });
    c.dataset.avatarHair = av.hair;
    c.dataset.avatarHairColor = av.hairColor;
    c.dataset.avatarOutfit = av.outfit;
    c.dataset.avatarAcc = av.acc;
    c.dataset.avatarSkin = String(av.skin);
  }
  function startAvatarPreviewLoop() {
    if (avatarPreviewRaf) return;
    var tick = function (now) {
      if (el('screen-avatar').classList.contains('hidden')) { avatarPreviewRaf = 0; return; }
      drawAvatarPreview(now);
      avatarPreviewRaf = requestAnimationFrame(tick);
    };
    avatarPreviewRaf = requestAnimationFrame(tick);
  }
  function stopAvatarPreviewLoop() {
    if (avatarPreviewRaf) cancelAnimationFrame(avatarPreviewRaf);
    avatarPreviewRaf = 0;
  }
  function drawTopAvatar() {
    var c = el('topAvatarCanvas'); if (!c) return;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    drawAvatar(ctx, c.width / 2, 92, 0.60, state.visitor.avatar, { shadow: false, blink: false });
  }
  function renderAvatarOptions() {
    var av = normalizeAvatar(state.visitor.avatar);
    state.visitor.avatar = av;
    var skinBox = el('optSkin');
    if (skinBox) {
      skinBox.textContent = '';
      AVATAR_SKINS.forEach(function (s) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'swatch-btn' + (av.skin === s.id ? ' active' : '');
        b.style.background = s.color;
        b.dataset.group = 'skin'; b.dataset.val = String(s.id);
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', av.skin === s.id ? 'true' : 'false');
        b.setAttribute('aria-label', '피부톤 ' + s.name); b.title = s.name;
        b.addEventListener('click', function () { setAvatarField('skin', s.id); });
        skinBox.appendChild(b);
      });
    }
    var hairBox = el('optHair');
    if (hairBox) {
      hairBox.textContent = '';
      AVATAR_HAIRS.forEach(function (h) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip-btn' + (av.hair === h.id ? ' active' : '');
        b.dataset.group = 'hair'; b.dataset.val = h.id;
        b.textContent = h.name;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', av.hair === h.id ? 'true' : 'false');
        b.addEventListener('click', function () { setAvatarField('hair', h.id); });
        hairBox.appendChild(b);
      });
    }
    var hcBox = el('optHairColor');
    if (hcBox) {
      hcBox.textContent = '';
      AVATAR_HAIR_COLORS.forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'swatch-btn' + (av.hairColor === c.id ? ' active' : '');
        b.style.background = c.color;
        b.dataset.group = 'hairColor'; b.dataset.val = c.id;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', av.hairColor === c.id ? 'true' : 'false');
        b.setAttribute('aria-label', '헤어 컬러 ' + c.name); b.title = c.name;
        b.addEventListener('click', function () { setAvatarField('hairColor', c.id); });
        hcBox.appendChild(b);
      });
    }
    var ofBox = el('optOutfit');
    if (ofBox) {
      ofBox.textContent = '';
      AVATAR_OUTFITS.forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'swatch-btn' + (av.outfit === c.id ? ' active' : '');
        b.style.background = c.color;
        b.dataset.group = 'outfit'; b.dataset.val = c.id;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', av.outfit === c.id ? 'true' : 'false');
        b.setAttribute('aria-label', '옷 컬러 ' + c.name); b.title = c.name;
        b.addEventListener('click', function () { setAvatarField('outfit', c.id); });
        ofBox.appendChild(b);
      });
    }
    var accBox = el('optAcc');
    if (accBox) {
      accBox.textContent = '';
      AVATAR_ACCS.forEach(function (a) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip-btn' + (av.acc === a.id ? ' active' : '');
        b.dataset.group = 'acc'; b.dataset.val = a.id;
        b.textContent = a.name;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', av.acc === a.id ? 'true' : 'false');
        b.addEventListener('click', function () { setAvatarField('acc', a.id); });
        accBox.appendChild(b);
      });
    }
  }
  function setAvatarField(group, val) {
    var av = normalizeAvatar(state.visitor.avatar);
    av[group] = val;
    state.visitor.avatar = av;
    scheduleVisitorSave(120);
    renderAvatarOptions();
    drawAvatarPreview(performance.now());
    drawTopAvatar();
  }
  function onEnterClick() {
    var av = normalizeAvatar(state.visitor.avatar);
    if (av.done) enterCafe();
    else openAvatarScreen('first');
  }
  function onTicketEnter() {
    var av = normalizeAvatar(state.visitor.avatar);
    if (!av.done) {
      closeTicketModal();
      openAvatarScreen('first');
    } else {
      enterCafe();
    }
  }
  function updateTicketModalLabels() {
    var av = normalizeAvatar(state.visitor.avatar);
    var enter = el('enterCafeBtn'), skip = el('skipTicketBtn');
    if (enter) enter.textContent = av.done ? '카페 입장하기 →' : '캐릭터 꾸미고 입장하기 →';
    if (skip) skip.textContent = av.done ? '티켓 없이 바로 입장' : '티켓 없이 캐릭터 꾸미기 →';
  }
  function openAvatarScreen(mode) {
    state.avatarMode = mode || (state.entered ? 'edit' : 'first');
    stopCafeLoop();
    el('screen-entrance').classList.add('hidden');
    el('cafe').classList.add('hidden');
    el('screen-avatar').classList.remove('hidden');
    el('avatarNick').value = state.visitor.nickname || '';
    el('avatarBackBtn').textContent = state.avatarMode === 'edit' ? '← 카페로' : '← 입구로';
    el('avatarEnterBtn').textContent = state.avatarMode === 'edit' ? '꾸미고 카페로 돌아가기 →' : '카페 입장하기 →';
    updateAvatarTicketLink();
    renderAvatarOptions();
    drawAvatarPreview(performance.now());
    window.scrollTo(0, 0);
    startAvatarPreviewLoop();
  }
  function closeAvatarScreen() {
    stopAvatarPreviewLoop();
    var s = el('screen-avatar');
    if (s) s.classList.add('hidden');
  }
  function backFromAvatar() {
    if (state.avatarMode === 'edit' && state.entered) {
      closeAvatarScreen();
      el('cafe').classList.remove('hidden');
      switchTab('cafe');
    } else {
      closeAvatarScreen();
      el('screen-entrance').classList.remove('hidden');
      renderEntrance();
      window.scrollTo(0, 0);
    }
  }
  function confirmAvatar() {
    var nick = (el('avatarNick').value || '').trim().slice(0, 12);
    if (nick) state.visitor.nickname = nick;
    var av = normalizeAvatar(state.visitor.avatar);
    av.done = true;
    state.visitor.avatar = av;
    saveVisitor().catch(function (e) { console.warn(e); });
    var wasEdit = state.avatarMode === 'edit' && state.entered;
    closeAvatarScreen();
    if (wasEdit) {
      el('cafe').classList.remove('hidden');
      switchTab('cafe');
      updateCafeHeader();
      toast('캐릭터를 저장했어요! 다시 카페로 출발 ♡');
    } else {
      enterCafe();
    }
  }

  /* ─────────────────────────────────────────────
     v2 · 15. 카페 돌아다니기 맵 (2D 캔버스)
     ───────────────────────────────────────────── */
  var cafe = {
    raf: 0, running: false, lastT: 0, time: 0,
    player: { x: CAFE_START.x, y: CAFE_START.y, facing: 1, walk: 0, moving: false, bubble: null, stuckT: 0 },
    path: [],
    pathGoal: null,
    joy: { x: 0, y: 0 },
    keys: {},
    zone: null,
    dust: [],
    dustT: 0,
    npcs: [
      { id: 'hyunwoo', img: 'assets/sd-hyunwoo.webp', x: 596, y: 566, tx: 596, ty: 566, wait: 1.4, phase: 0, speed: 33, facing: 1, bubble: null, stuck: 0 },
      { id: 'nagi', img: 'assets/sd-nagi-uniform.webp', x: 246, y: 596, tx: 246, ty: 596, wait: 2.4, phase: 2.1, speed: 29, facing: 1, bubble: null, stuck: 0 }
    ],
    bubbleAt: 1.4,
    pendingDrinkBubble: false,
    palette: null,
    paletteTheme: '',
    images: {},
    imagesReady: false
  };

  function cafePalette() {
    var theme = (state.meta && state.meta.theme) || 'strawberry';
    if (!cafe.palette || cafe.paletteTheme !== theme) {
      cafe.palette = CAFE_PALETTES[theme] || CAFE_PALETTES.strawberry;
      cafe.paletteTheme = theme;
    }
    return cafe.palette;
  }
  function cafeLoadImages() {
    if (cafe.imagesReady) return Promise.resolve();
    var list = [
      ['frame1', './assets/poster-mirror.webp'],
      ['frame2', './assets/selfie-frame.webp'],
      ['frame3', './assets/night3d.webp'],
      ['frame4', './assets/kiss-color.webp'],
      ['frame5', './assets/photobooth-handheart.webp'],
      ['poster', './assets/poster-mirror.webp'],
      ['npc0', './assets/sd-hyunwoo.webp'],
      ['npc1', './assets/sd-nagi-uniform.webp'],
      ['standeeH', './assets/hyunwoo-casual.webp'],
      ['standeeN', './assets/nagi-uniform.webp'],
      ['holder_emblem', './assets/emblem-heart.webp'],
      ['holder_sd', './assets/sd-cat-bunny.webp']
    ];
    return Promise.all(list.map(function (it) {
      return loadImage(it[1]).then(function (img) { cafe.images[it[0]] = img; }).catch(function () {});
    })).then(function () { cafe.imagesReady = true; });
  }
  function cafeHits(x, y, r) {
    if (x < CAFE_BOUNDS.x0 + r || x > CAFE_BOUNDS.x1 - r) return true;
    if (y < CAFE_BOUNDS.y0 + r || y > CAFE_BOUNDS.y1 - r) return true;
    for (var i = 0; i < CAFE_SOLIDS.length; i++) {
      var s = CAFE_SOLIDS[i];
      if (x > s.x - r && x < s.x + s.w + r && y > s.y - r && y < s.y + s.h + r) return true;
    }
    return false;
  }
  var CAFE_GRID = 20;
  function cafeCellWalkable(cx, cy) {
    var wx = cx * CAFE_GRID + CAFE_GRID / 2;
    var wy = cy * CAFE_GRID + CAFE_GRID / 2;
    return !cafeHits(wx, wy, CAFE_PLAYER_R + 1);
  }
  function cafeLineClear(x1, y1, x2, y2) {
    var dx = x2 - x1, dy = y2 - y1;
    var d = Math.sqrt(dx * dx + dy * dy);
    var steps = Math.max(1, Math.ceil(d / 7));
    for (var i = 1; i < steps; i++) {
      var t = i / steps;
      if (cafeHits(x1 + dx * t, y1 + dy * t, CAFE_PLAYER_R)) return false;
    }
    return true;
  }
  /* 탭한 지점까지 장애물을 피해가는 BFS 경로 (격자 20px + 시야 단순화) */
  function cafeFindPath(sx, sy, tx, ty) {
    var cols = Math.floor(CAFE_W / CAFE_GRID), rows = Math.floor(CAFE_H / CAFE_GRID);
    function toCell(x, y) {
      return { cx: clamp(Math.floor(x / CAFE_GRID), 0, cols - 1), cy: clamp(Math.floor(y / CAFE_GRID), 0, rows - 1) };
    }
    function nearestWalkable(cx, cy) {
      if (cafeCellWalkable(cx, cy)) return { cx: cx, cy: cy };
      for (var r = 1; r < 9; r++) {
        var best = null, bestD = 1e9;
        for (var yy = cy - r; yy <= cy + r; yy++) {
          for (var xx = cx - r; xx <= cx + r; xx++) {
            if (xx < 0 || yy < 0 || xx >= cols || yy >= rows) continue;
            if (Math.abs(xx - cx) !== r && Math.abs(yy - cy) !== r) continue;
            if (!cafeCellWalkable(xx, yy)) continue;
            var d = (xx - cx) * (xx - cx) + (yy - cy) * (yy - cy);
            if (d < bestD) { bestD = d; best = { cx: xx, cy: yy }; }
          }
        }
        if (best) return best;
      }
      return null;
    }
    var start = toCell(sx, sy);
    if (!cafeCellWalkable(start.cx, start.cy)) {
      var ns = nearestWalkable(start.cx, start.cy);
      if (ns) start = ns;
    }
    var goal0 = toCell(tx, ty);
    var goal = nearestWalkable(goal0.cx, goal0.cy);
    if (!goal) return null;
    var total = cols * rows;
    var prev = new Int32Array(total);
    for (var pi = 0; pi < total; pi++) prev[pi] = -1;
    var seen = new Uint8Array(total);
    var startIdx = start.cy * cols + start.cx;
    var goalIdx = goal.cy * cols + goal.cx;
    var q = [startIdx];
    seen[startIdx] = 1;
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    var found = false;
    var qh = 0;
    while (qh < q.length) {
      var cur = q[qh++];
      if (cur === goalIdx) { found = true; break; }
      var cx = cur % cols, cy = Math.floor(cur / cols);
      for (var di = 0; di < dirs.length; di++) {
        var nx = cx + dirs[di][0], ny = cy + dirs[di][1];
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        var ni = ny * cols + nx;
        if (seen[ni]) continue;
        if (!cafeCellWalkable(nx, ny)) continue;
        if (dirs[di][0] && dirs[di][1]) {
          if (!cafeCellWalkable(cx + dirs[di][0], cy) || !cafeCellWalkable(cx, cy + dirs[di][1])) continue;
        }
        seen[ni] = 1;
        prev[ni] = cur;
        q.push(ni);
      }
    }
    if (!found) return null;
    var cells = [];
    var idx = goalIdx;
    while (idx !== -1) {
      cells.push({ x: (idx % cols) * CAFE_GRID + CAFE_GRID / 2, y: Math.floor(idx / cols) * CAFE_GRID + CAFE_GRID / 2 });
      if (idx === startIdx) break;
      idx = prev[idx];
    }
    cells.reverse();
    if (!cafeHits(tx, ty, CAFE_PLAYER_R)) cells.push({ x: tx, y: ty });
    var pts = cells.filter(function (c) { return !(Math.abs(c.x - sx) < CAFE_GRID && Math.abs(c.y - sy) < CAFE_GRID); });
    if (!pts.length) return [{ x: tx, y: ty }];
    var out = [];
    var ax = sx, ay = sy, i = 0;
    while (i < pts.length) {
      var far = i;
      for (var j = pts.length - 1; j > i; j--) {
        if (cafeLineClear(ax, ay, pts[j].x, pts[j].y)) { far = j; break; }
      }
      out.push(pts[far]);
      ax = pts[far].x; ay = pts[far].y;
      i = far + 1;
    }
    return out;
  }
  function currentHeldDrink() {
    var orders = (state.visitor && state.visitor.orders) || [];
    if (!orders.length) return null;
    var last = orders[orders.length - 1];
    if (!last || !last.drink) return null;
    return { drink: last.drink, holder: last.holder || 'emblem' };
  }
  function updateCafeHeader() {
    var chip = el('cafeNickChip');
    if (chip) chip.textContent = (state.visitor.nickname || '손님') + ' ♡';
    var cc = el('cafeCanvas');
    if (cc) {
      var held = currentHeldDrink();
      cc.dataset.holdingDrink = held ? held.drink : '';
    }
  }
  function cafeEnsureSize() {
    var c = el('cafeCanvas'); if (!c) return;
    var cssW = c.clientWidth;
    if (!cssW) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var bw = Math.round(cssW * dpr);
    var bh = Math.round(cssW * (CAFE_H / CAFE_W) * dpr);
    if (c.width !== bw || c.height !== bh) { c.width = bw; c.height = bh; }
  }
  function cafeSyncZoneUi() {
    var btn = el('cafeActionBtn'), tag = el('cafeZoneTag'), hint = el('cafeHint');
    if (!btn) return;
    if (cafe.zone) {
      btn.textContent = cafe.zone.emoji + ' ' + cafe.zone.label;
      btn.dataset.zone = cafe.zone.id;
      btn.classList.remove('hidden');
      btn.style.animation = 'none'; void btn.offsetWidth; btn.style.animation = '';
      if (tag) { tag.textContent = cafe.zone.emoji + ' ' + cafe.zone.name + ' 앞'; tag.classList.remove('hidden'); }
      if (hint) hint.classList.add('hidden');
    } else {
      btn.classList.add('hidden');
      btn.dataset.zone = '';
      if (tag) tag.classList.add('hidden');
      if (hint) hint.classList.remove('hidden');
    }
  }
  function cafeInteract() {
    if (!state.entered || state.tab !== 'cafe' || !cafe.zone) return;
    var id = cafe.zone.id;
    if (id === 'standee') { openStandeePhoto(); return; }
    switchTab(id);
  }
  function cafePickNpcTarget(n) {
    for (var i = 0; i < 30; i++) {
      var x = 70 + Math.random() * 580;
      var y = 215 + Math.random() * 400;
      if (cafeHits(x, y, 26)) continue;
      if (Math.abs(x - cafe.player.x) < 56 && Math.abs(y - cafe.player.y) < 56) continue;
      if (Math.sqrt((x - cafe.player.x) * (x - cafe.player.x) + (y - cafe.player.y) * (y - cafe.player.y)) < 70) continue;
      n.tx = x; n.ty = y;
      return;
    }
    n.tx = 360; n.ty = 330;
  }
  function cafeUpdate(dt) {
    var p = cafe.player;
    cafe.time += dt;

    // 입력
    var ix = 0, iy = 0;
    var k = cafe.keys;
    if (k.left) ix -= 1;
    if (k.right) ix += 1;
    if (k.up) iy -= 1;
    if (k.down) iy += 1;
    if (cafe.joy.x || cafe.joy.y) { ix = cafe.joy.x; iy = cafe.joy.y; }
    if (ix || iy) {
      cafe.path = [];
      cafe.pathGoal = null;
      p.stuckT = 0;
    } else if (cafe.path && cafe.path.length) {
      var wp = cafe.path[0];
      var tx = wp.x - p.x, ty = wp.y - p.y;
      var dist = Math.sqrt(tx * tx + ty * ty);
      if (dist < 6) {
        cafe.path.shift();
        if (!cafe.path.length) cafe.pathGoal = null;
      } else {
        ix = tx / dist; iy = ty / dist;
      }
    }
    var len = Math.sqrt(ix * ix + iy * iy);
    if (len > 1) { ix /= len; iy /= len; len = 1; }
    var moving = false;
    if (len > 0.01) {
      var speed = 128;
      var dx = ix * speed * dt, dy = iy * speed * dt;
      var movedX = false, movedY = false;
      if (dx) {
        if (!cafeHits(p.x + dx, p.y, CAFE_PLAYER_R)) { p.x += dx; movedX = true; }
      }
      if (dy) {
        if (!cafeHits(p.x, p.y + dy, CAFE_PLAYER_R)) { p.y += dy; movedY = true; }
      }
      moving = movedX || movedY;
      if (!moving && cafe.pathGoal) {
        p.stuckT += dt;
        if (p.stuckT > 0.25) {
          p.stuckT = 0;
          var repath = cafeFindPath(p.x, p.y, cafe.pathGoal.x, cafe.pathGoal.y);
          if (repath && repath.length) cafe.path = repath;
          else { cafe.path = []; cafe.pathGoal = null; }
        }
      } else if (moving) {
        p.stuckT = 0;
      }
      if (ix > 0.12) p.facing = 1;
      else if (ix < -0.12) p.facing = -1;
    }
    p.moving = moving;
    if (moving) {
      p.walk += dt * 11.5;
      cafe.dustT += dt;
      if (cafe.dustT > 0.11) {
        cafe.dustT = 0;
        cafe.dust.push({
          x: p.x + (Math.random() - 0.5) * 12, y: p.y + 1,
          r: 2.4 + Math.random() * 2.4, life: 0.5, max: 0.5, dx: (Math.random() - 0.5) * 12
        });
      }
    } else {
      p.walk += dt * 2;
    }
    for (var di = cafe.dust.length - 1; di >= 0; di--) {
      var d = cafe.dust[di];
      d.life -= dt; d.y -= dt * 14; d.x += d.dx * dt;
      if (d.life <= 0) cafe.dust.splice(di, 1);
    }

    // NPC 아장아장
    cafe.npcs.forEach(function (n) {
      if (n.wait > 0) { n.wait -= dt; return; }
      var nx = n.tx - n.x, ny = n.ty - n.y;
      var nd = Math.sqrt(nx * nx + ny * ny);
      if (nd < 3) {
        n.wait = 1.2 + Math.random() * 2.2;
        cafePickNpcTarget(n);
        return;
      }
      var mvx = (nx / nd) * n.speed * dt, mvy = (ny / nd) * n.speed * dt;
      var nmoved = false;
      if (!cafeHits(n.x + mvx, n.y, 20)) { n.x += mvx; nmoved = true; }
      if (!cafeHits(n.x, n.y + mvy, 20)) { n.y += mvy; nmoved = true; }
      if (mvx > 0.01) n.facing = 1; else if (mvx < -0.01) n.facing = -1;
      if (!nmoved) {
        n.stuck += dt;
        if (n.stuck > 0.3) { n.stuck = 0; n.wait = 0.4; cafePickNpcTarget(n); }
      } else {
        n.stuck = 0;
      }
    });

    // NPC 말풍선 스케줄
    if (cafe.time >= cafe.bubbleAt) {
      cafe.bubbleAt = cafe.time + 3.4 + Math.random() * 2.6;
      var speaker = cafe.npcs[Math.floor(Math.random() * cafe.npcs.length)];
      speaker.bubble = { text: CAFE_NPC_SAY[Math.floor(Math.random() * CAFE_NPC_SAY.length)], until: cafe.time + 2.8 };
    }

    // 구역 판정
    var zone = null;
    for (var zi = 0; zi < CAFE_ZONES.length; zi++) {
      var z = CAFE_ZONES[zi];
      var zdx = p.x - z.x, zdy = p.y - z.y;
      if (zdx * zdx + zdy * zdy <= z.r * z.r) { zone = z; break; }
    }
    var prevId = cafe.zone ? cafe.zone.id : null;
    var nextId = zone ? zone.id : null;
    if (prevId !== nextId) {
      cafe.zone = zone;
      cafeSyncZoneUi();
    }
  }

  function drawBubble(ctx, x, bottomY, text, P, isMe) {
    ctx.save();
    var fs = 19;
    ctx.font = '800 ' + fs + 'px ' + SANS;
    var tw = ctx.measureText(text).width;
    var bw = tw + 26, bh = 36;
    var bx = clamp(x - bw / 2, 8, CAFE_W - bw - 8);
    var by = bottomY - bh;
    ctx.shadowColor = 'rgba(60,40,30,0.18)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    rr(ctx, bx, by, bw, bh, 15); ctx.fillStyle = isMe ? P.accent : '#FFFFFF'; ctx.fill();
    ctx.shadowColor = 'transparent';
    var tailX = clamp(x, bx + 18, bx + bw - 18);
    ctx.beginPath();
    ctx.moveTo(tailX - 6, by + bh - 1);
    ctx.lineTo(tailX, by + bh + 9);
    ctx.lineTo(tailX + 6, by + bh - 1);
    ctx.closePath(); ctx.fill();
    if (!isMe) { ctx.strokeStyle = P.accent; ctx.lineWidth = 2; rr(ctx, bx, by, bw, bh, 15); ctx.stroke(); }
    ctx.fillStyle = isMe ? '#FFFFFF' : P.ink;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + bw / 2, by + bh / 2 + 1);
    ctx.restore();
  }

  function drawCafePlant(ctx, x, y, sc, P) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(60,40,30,0.13)';
    ctx.beginPath(); ctx.ellipse(0, 2, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
    [-0.8, -0.4, 0, 0.4, 0.8].forEach(function (a, i) {
      ctx.save(); ctx.translate(0, -14); ctx.rotate(a);
      ctx.fillStyle = i % 2 ? P.leafDark : P.leaf;
      ctx.beginPath(); ctx.ellipse(0, -18, 7, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = P.pot;
    ctx.beginPath(); ctx.moveTo(-15, -14); ctx.lineTo(15, -14); ctx.lineTo(11, 2); ctx.lineTo(-11, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; rr(ctx, -17, -18, 34, 7, 3.5); ctx.fill();
    ctx.restore();
  }

  function drawCafeCounter(ctx, P) {
    ctx.save();
    ctx.fillStyle = 'rgba(60,40,30,0.14)';
    rr(ctx, 46, 272, 223, 14, 8); ctx.fill();
    // 캐비닛
    rr(ctx, 44, 206, 217, 78, 10); ctx.fillStyle = P.wood; ctx.fill();
    for (var i = 0; i < 3; i++) {
      ctx.fillStyle = P.woodLight;
      rr(ctx, 56 + i * 68, 218, 58, 54, 7); ctx.fill();
      ctx.fillStyle = P.woodDark;
      ctx.beginPath(); ctx.arc(85 + i * 68, 242, 4, 0, Math.PI * 2); ctx.fill();
    }
    // 상판
    rr(ctx, 40, 190, 225, 22, 10); ctx.fillStyle = P.woodLight; ctx.fill();
    ctx.fillStyle = P.woodDark; ctx.globalAlpha = 0.5; rr(ctx, 40, 208, 225, 4, 2); ctx.fill(); ctx.globalAlpha = 1;
    // ORDER 사인
    ctx.fillStyle = P.cream; rr(ctx, 116, 248, 76, 20, 10); ctx.fill();
    ctx.fillStyle = P.accent; ctx.font = '900 12px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.letterSpacing = '1.5px'; ctx.fillText('ORDER', 154, 258.5); ctx.letterSpacing = '0px';
    // 레지스터
    ctx.fillStyle = P.accent2; rr(ctx, 58, 164, 42, 30, 6); ctx.fill();
    ctx.fillStyle = P.accent2Soft; rr(ctx, 64, 170, 30, 14, 3); ctx.fill();
    ctx.fillStyle = P.accent2; rr(ctx, 66, 190, 26, 5, 2); ctx.fill();
    // 벨
    ctx.fillStyle = '#FFD36E'; ctx.beginPath(); ctx.arc(118, 188, 7, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E8B84F'; ctx.fillRect(110, 188, 16, 3);
    // 주문 음료 3잔 트레이
    ctx.fillStyle = P.cream; rr(ctx, 164, 186, 78, 8, 4); ctx.fill();
    drawMiniCup(ctx, 186, 188, 17, 28, 'strawberry', 'emblem', null);
    drawMiniCup(ctx, 206, 188, 17, 28, 'americano', 'emblem', null);
    drawMiniCup(ctx, 226, 188, 17, 28, 'bluelemon', 'emblem', null);
    ctx.restore();
  }

  function drawCafeLucky(ctx, P, t) {
    ctx.save();
    ctx.fillStyle = 'rgba(60,40,30,0.14)';
    rr(ctx, 580, 258, 102, 14, 7); ctx.fill();
    // 몸체
    rr(ctx, 588, 196, 84, 66, 14); ctx.fillStyle = P.accent; ctx.fill();
    rr(ctx, 596, 206, 68, 22, 8); ctx.fillStyle = P.cream; ctx.fill();
    ctx.fillStyle = P.accent; ctx.font = '900 11px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.letterSpacing = '1.5px'; ctx.fillText('LUCKY', 630, 217.5); ctx.letterSpacing = '0px';
    // 손잡이
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(630, 243, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.accent; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(630, 243); ctx.lineTo(638, 236); ctx.stroke();
    // 배출구
    ctx.fillStyle = P.woodDark; rr(ctx, 612, 254, 36, 8, 4); ctx.fill();
    // 유리 돔
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.beginPath(); ctx.arc(630, 186, 38, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.accent2Soft;
    ctx.beginPath(); ctx.arc(630, 186, 32, 0, Math.PI * 2); ctx.fill();
    var caps = [[616, 178, P.accent], [634, 172, '#FFD36E'], [644, 188, P.accent2], [622, 194, '#9ADBC8'], [636, 200, '#FFB7CB'], [612, 192, '#C8B4EE']];
    caps.forEach(function (c, i) {
      var bob = Math.sin(t * 2 + i) * 1.2;
      ctx.fillStyle = c[2]; ctx.beginPath(); ctx.arc(c[0], c[1] + bob, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.arc(c[0] - 2, c[1] + bob - 2.4, 2.2, 0, Math.PI * 2); ctx.fill();
    });
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(630, 186, 38, Math.PI * 1.05, Math.PI * 1.5); ctx.stroke();
    ctx.strokeStyle = P.accent; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(630, 186, 38, 0, Math.PI * 2); ctx.stroke();
    // 별 토퍼
    ctx.fillStyle = '#FFD36E'; starPath(ctx, 630, 142, 12, 5.4, 5); ctx.fill();
    ctx.fillStyle = P.accent2; rr(ctx, 620, 152, 20, 7, 3); ctx.fill();
    ctx.restore();
  }

  function drawCafePhotoWall(ctx, P, im) {
    ctx.save();
    ctx.fillStyle = 'rgba(60,40,30,0.14)';
    rr(ctx, 580, 496, 106, 14, 7); ctx.fill();
    rr(ctx, 575, 360, 112, 140, 12); ctx.fillStyle = P.accentSoft; ctx.fill();
    ctx.strokeStyle = P.accent; ctx.lineWidth = 3; rr(ctx, 575, 360, 112, 140, 12); ctx.stroke();
    ctx.fillStyle = P.accent; ctx.font = '900 11px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.letterSpacing = '1.5px'; ctx.fillText('PHOTO ZONE', 631, 376); ctx.letterSpacing = '0px';
    // 큰 폴라로이드
    ctx.fillStyle = '#FFFFFF'; rr(ctx, 590, 388, 82, 82, 5); ctx.fill();
    ctx.save(); rr(ctx, 596, 394, 70, 64, 3); ctx.clip();
    if (im.poster) drawCover(ctx, im.poster, 596, 394, 70, 64);
    else { ctx.fillStyle = P.accent2Soft; ctx.fillRect(596, 394, 70, 64); }
    ctx.restore();
    ctx.fillStyle = P.accent; ctx.font = '800 8px ' + SANS; ctx.textBaseline = 'middle';
    ctx.fillText('현우 ♡ 나기', 631, 464);
    // 작은 폴라로이드 2장
    ctx.fillStyle = '#FFFFFF'; rr(ctx, 582, 470, 26, 24, 3); ctx.fill();
    ctx.fillStyle = '#FFD36E'; rr(ctx, 586, 474, 18, 12, 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; rr(ctx, 654, 470, 26, 24, 3); ctx.fill();
    ctx.fillStyle = '#FFB7CB'; rr(ctx, 658, 474, 18, 12, 2); ctx.fill();
    ctx.restore();
  }

  function drawCafeCakeTable(ctx, P, t) {
    ctx.save();
    ctx.fillStyle = 'rgba(60,40,30,0.14)';
    ctx.beginPath(); ctx.ellipse(152, 470, 74, 30, 0, 0, Math.PI * 2); ctx.fill();
    // 둥근 테이블 + 테이블보
    ctx.fillStyle = P.cream;
    ctx.beginPath(); ctx.ellipse(150, 432, 72, 58, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.accent; ctx.lineWidth = 3; ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.ellipse(150, 432, 72, 58, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = P.accentSoft;
    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(150 + Math.cos(a) * 66, 432 + Math.sin(a) * 52, 6.2, 0, Math.PI * 2); ctx.fill();
    }
    // 접시 & 케이크
    ctx.fillStyle = P.rugB; ctx.beginPath(); ctx.ellipse(150, 436, 44, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FDF3EC'; rr(ctx, 114, 400, 72, 32, 9); ctx.fill();
    ctx.strokeStyle = '#EFD2C4'; ctx.lineWidth = 1.5; rr(ctx, 114, 400, 72, 32, 9); ctx.stroke();
    ctx.fillStyle = '#F9C6D5'; rr(ctx, 124, 376, 52, 28, 8); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    for (var ci = 0; ci < 6; ci++) { ctx.beginPath(); ctx.arc(127 + ci * 9.2, 379, 4.6, 0, Math.PI * 2); ctx.fill(); }
    for (var cj = 0; cj < 8; cj++) { ctx.beginPath(); ctx.arc(119 + cj * 8.8, 403, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#EE6B83';
    ctx.beginPath(); ctx.arc(132, 368, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(168, 368, 4.2, 0, Math.PI * 2); ctx.fill();
    // 촛불 3개
    for (var k = 0; k < 3; k++) {
      var cx0 = 138 + k * 12, cy0 = 356;
      ctx.fillStyle = ['#F6B8C8', '#A9C8EB', '#F6B8C8'][k];
      ctx.fillRect(cx0 - 2.2, cy0, 4.4, 16);
      var fl = 0.8 + Math.sin(t * 7 + k * 1.7) * 0.2;
      ctx.fillStyle = '#FFB84D';
      ctx.beginPath(); ctx.ellipse(cx0, cy0 - 5, 3.4, 6 * fl, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFE27A';
      ctx.beginPath(); ctx.ellipse(cx0, cy0 - 4, 1.7, 3.2 * fl, 0, 0, Math.PI * 2); ctx.fill();
    }
    // 포스트잇 메모 + 펜
    var notes = [[180, 458, '#FDE0E8', -0.12], [198, 470, '#DCECFC', 0.1], [176, 476, '#FFF4D2', 0.04]];
    notes.forEach(function (n) {
      ctx.save(); ctx.translate(n[0], n[1]); ctx.rotate(n[3]);
      ctx.fillStyle = n[2]; rr(ctx, -9, -9, 18, 18, 2); ctx.fill();
      ctx.strokeStyle = 'rgba(120,90,80,0.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-5, -3); ctx.lineTo(5, -3); ctx.moveTo(-5, 1); ctx.lineTo(4, 1); ctx.stroke();
      ctx.restore();
    });
    ctx.strokeStyle = P.accent; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(206, 446); ctx.lineTo(216, 456); ctx.stroke();
    ctx.restore();
  }

  function drawCafeStandee(ctx, cx, baseY, who, P, im) {
    var img = who === 'hyunwoo' ? im.standeeH : im.standeeN;
    var name = who === 'hyunwoo' ? '현우' : '나기';
    var col = who === 'hyunwoo' ? P.accent2 : P.accent;
    var w = 62, h = 172, top = baseY - h - 4;
    ctx.save();
    ctx.fillStyle = 'rgba(60,40,30,0.18)';
    ctx.beginPath(); ctx.ellipse(cx, baseY, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.ellipse(cx, baseY - 2, 31, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.ellipse(cx, baseY - 2, 31, 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    // 아크릴 판
    ctx.save();
    ctx.shadowColor = 'rgba(60,40,30,0.22)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    rr(ctx, cx - w / 2, top, w, h, 12); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.restore();
    ctx.save();
    rr(ctx, cx - w / 2 + 4, top + 4, w - 8, h - 8, 9); ctx.clip();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(cx - w / 2 + 4, top + 4, w - 8, h - 8);
    if (img) drawCover(ctx, img, cx - w / 2 + 4, top + 4, w - 8, h - 8);
    var gl = ctx.createLinearGradient(cx - w / 2, top, cx + w / 2, top + h);
    gl.addColorStop(0, 'rgba(255,255,255,0.42)'); gl.addColorStop(0.35, 'rgba(255,255,255,0.05)'); gl.addColorStop(1, 'rgba(255,255,255,0.12)');
    ctx.fillStyle = gl; ctx.fillRect(cx - w / 2 + 4, top + 4, w - 8, h - 8);
    ctx.restore();
    ctx.strokeStyle = col; ctx.lineWidth = 2.5;
    rr(ctx, cx - w / 2, top, w, h, 12); ctx.stroke();
    // 이름표
    var plateW = 48;
    rr(ctx, cx - plateW / 2, baseY - 12, plateW, 20, 10); ctx.fillStyle = col; ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 13px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(name, cx, baseY - 1.5);
    ctx.restore();
  }

  function drawCafeNpc(ctx, n, im, t) {
    var size = 54;
    var img = im['npc' + (n.id === 'hyunwoo' ? 0 : 1)];
    var bob = Math.sin(t * 5 + n.phase) * 1.8;
    var x = n.x, y = n.y + bob;
    ctx.save();
    ctx.fillStyle = 'rgba(60,40,30,0.16)';
    ctx.beginPath(); ctx.ellipse(n.x, n.y + 2, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(x, y - size / 2 - 4);
    if (n.facing === -1) ctx.scale(-1, 1);
    ctx.shadowColor = 'rgba(60,40,30,0.22)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
    rr(ctx, -size / 2, -size / 2, size, size, 15);
    ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.save(); rr(ctx, -size / 2 + 3, -size / 2 + 3, size - 6, size - 6, 12); ctx.clip();
    if (img) ctx.drawImage(img, -size / 2 + 3, -size / 2 + 3, size - 6, size - 6);
    ctx.restore();
    ctx.strokeStyle = n.id === 'hyunwoo' ? '#A9C8EB' : '#F6B8C8'; ctx.lineWidth = 2.2;
    rr(ctx, -size / 2, -size / 2, size, size, 15); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function drawCafePlayer(ctx, t, P, im) {
    var p = cafe.player;
    var held = currentHeldDrink();
    var blink = (t % 3.8) > 3.55;
    var bob = p.moving ? Math.abs(Math.sin(p.walk)) * 2.2 : Math.sin(t * 2.2) * 0.8;
    var holderImg = held ? (held.holder === 'sd' ? im.holder_sd : im.holder_emblem) : null;
    drawAvatar(ctx, p.x, p.y - bob, 0.80, state.visitor.avatar, {
      flip: p.facing === -1 ? -1 : 1,
      blink: blink,
      walk: p.walk,
      moving: p.moving,
      shadow: true,
      drink: held ? { drink: held.drink, holder: held.holder, holderImg: holderImg } : null
    });
  }

  function drawCafe() {
    var c = el('cafeCanvas'); if (!c) return;
    if (!c.width || !c.height) return;
    var ctx = c.getContext('2d');
    var k = c.width / CAFE_W;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    var P = cafePalette();
    var im = cafe.images;
    var t = cafe.time;

    // 1. 벽
    ctx.fillStyle = P.wall;
    ctx.fillRect(0, 0, CAFE_W, 130);
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = P.wall2;
    for (var sx = 0; sx < CAFE_W; sx += 36) ctx.fillRect(sx, 0, 18, 130);
    ctx.globalAlpha = 1;
    ctx.fillStyle = P.wallLine; ctx.fillRect(0, 0, CAFE_W, 8);
    ctx.fillStyle = P.cream; ctx.fillRect(0, 116, CAFE_W, 14);
    ctx.fillStyle = P.wallLine; ctx.fillRect(0, 128, CAFE_W, 2.5);

    // 2. 바닥 (나무 마루)
    ctx.fillStyle = P.floor;
    ctx.fillRect(0, 130, CAFE_W, CAFE_H - 130);
    var plankH = 46;
    for (var row = 0; row * plankH < CAFE_H - 130; row++) {
      var py = 130 + row * plankH;
      if (row % 2 === 0) { ctx.fillStyle = P.floor2; ctx.fillRect(0, py, CAFE_W, plankH); }
      ctx.fillStyle = P.floorLine; ctx.globalAlpha = 0.5;
      ctx.fillRect(0, py, CAFE_W, 1.5);
      ctx.globalAlpha = 0.38;
      var off = (row % 2) ? 70 : 0;
      for (var px = off; px < CAFE_W; px += 140) {
        ctx.fillRect(px, py + 4, 1.5, plankH - 8);
      }
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = P.floorLine; ctx.lineWidth = 1.2;
      for (var gi = 0; gi < 2; gi++) {
        var gx = ((row * 131 + gi * 263) % (CAFE_W - 120)) + 20;
        var gy = py + 12 + gi * 16;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + 22, gy - 3, gx + 44, gy + 1); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // 햇살 빛줄기
    ctx.save();
    ctx.globalAlpha = 0.28; ctx.fillStyle = P.sun;
    ctx.beginPath(); ctx.moveTo(516, 130); ctx.lineTo(672, 130); ctx.lineTo(770, 360); ctx.lineTo(500, 360); ctx.closePath(); ctx.fill();
    ctx.restore();

    // 3. 라운드 러그 + 현관 체크 매트
    ctx.save();
    ctx.translate(368, 520);
    ctx.fillStyle = P.rugA;
    ctx.beginPath(); ctx.ellipse(0, 0, 168, 74, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.rugB;
    ctx.beginPath(); ctx.ellipse(0, 0, 132, 56, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.rugA; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.ellipse(0, 0, 150, 65, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    for (var my = 0; my < 3; my++) {
      for (var mx = 0; mx < 6; mx++) {
        ctx.fillStyle = ((mx + my) % 2) ? P.accentSoft : P.cream;
        ctx.fillRect(300 + mx * 20, 630 + my * 14, 20, 14);
      }
    }
    ctx.strokeStyle = P.accent; ctx.lineWidth = 2; ctx.globalAlpha = 0.55;
    rr(ctx, 300, 630, 120, 42, 6); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = P.ink; ctx.globalAlpha = 0.5; ctx.font = '800 14px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('WELCOME ♡', 360, 651);
    ctx.globalAlpha = 1;

    // 4. 꼬마전구 가랜드
    ctx.save();
    ctx.strokeStyle = 'rgba(90,70,60,0.38)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 12); ctx.quadraticCurveTo(180, 34, 360, 14);
    ctx.moveTo(360, 14); ctx.quadraticCurveTo(540, 34, 720, 12);
    ctx.stroke();
    var bulbCols = [P.accent, '#FFD98A', P.accent2, '#9ADBC8', '#FFB7CB'];
    for (var bi = 0; bi < 12; bi++) {
      var tt = (bi + 0.5) / 12;
      var bx0, by0;
      var p0x = 0, p0y = 12, pcx = 180, pcy = 34, p1x = 360, p1y = 14;
      if (tt <= 0.5) {
        var u = tt * 2;
        bx0 = (1 - u) * (1 - u) * p0x + 2 * (1 - u) * u * pcx + u * u * p1x;
        by0 = (1 - u) * (1 - u) * p0y + 2 * (1 - u) * u * pcy + u * u * p1y;
      } else {
        var u2 = (tt - 0.5) * 2;
        bx0 = (1 - u2) * (1 - u2) * 360 + 2 * (1 - u2) * u2 * 540 + u2 * u2 * 720;
        by0 = (1 - u2) * (1 - u2) * 14 + 2 * (1 - u2) * u2 * 34 + u2 * u2 * 12;
      }
      var glow = 0.65 + 0.35 * Math.sin(t * 3 + bi);
      ctx.globalAlpha = glow;
      ctx.fillStyle = bulbCols[bi % bulbCols.length];
      ctx.beginPath(); ctx.arc(bx0, by0 + 7, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.arc(bx0 - 1.5, by0 + 5.5, 1.7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // 5. 메뉴 칠판
    ctx.save();
    rr(ctx, 46, 20, 204, 92, 14); ctx.fillStyle = '#FFFDF8'; ctx.fill();
    ctx.strokeStyle = P.woodDark; ctx.lineWidth = 5; rr(ctx, 46, 20, 204, 92, 14); ctx.stroke();
    ctx.fillStyle = P.accent; ctx.font = '900 12px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.letterSpacing = '2px'; ctx.fillText('CAFE MENU', 148, 35); ctx.letterSpacing = '0px';
    drawMiniCup(ctx, 84, 98, 22, 34, 'strawberry', 'emblem', null);
    drawMiniCup(ctx, 148, 98, 22, 34, 'americano', 'emblem', null);
    drawMiniCup(ctx, 212, 98, 22, 34, 'bluelemon', 'emblem', null);
    ctx.restore();

    // 6. 전시 미니 액자 5개
    var frameKeys = ['frame1', 'frame2', 'frame3', 'frame4', 'frame5'];
    for (var fi = 0; fi < 5; fi++) {
      var fx = 268 + fi * 45, fy = 30 + (fi % 2) * 5, fw = 40, fh = 46;
      ctx.save();
      ctx.translate(fx + fw / 2, fy + fh / 2); ctx.rotate((fi % 2 ? 1 : -1) * 0.03); ctx.translate(-(fx + fw / 2), -(fy + fh / 2));
      ctx.fillStyle = 'rgba(60,40,30,0.16)'; rr(ctx, fx + 2, fy + 3, fw, fh, 5); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; rr(ctx, fx, fy, fw, fh, 5); ctx.fill();
      ctx.save(); rr(ctx, fx + 4, fy + 4, fw - 8, fh - 12, 3); ctx.clip();
      var fimg = im[frameKeys[fi]];
      if (fimg) drawCover(ctx, fimg, fx + 4, fy + 4, fw - 8, fh - 12);
      else { ctx.fillStyle = P.accentSoft; ctx.fillRect(fx + 4, fy + 4, fw - 8, fh - 12); }
      ctx.restore();
      ctx.fillStyle = P.accent; ctx.font = '800 7px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('현우♡나기', fx + fw / 2, fy + fh - 4.5);
      ctx.restore();
    }

    // 7. 햇살 창문
    ctx.save();
    rr(ctx, 508, 16, 172, 94, 12); ctx.fillStyle = P.cream; ctx.fill();
    rr(ctx, 516, 24, 156, 78, 6); ctx.fillStyle = P.sky; ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(548, 50, 12, 0, Math.PI * 2); ctx.arc(562, 46, 15, 0, Math.PI * 2); ctx.arc(578, 52, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.sun; ctx.beginPath(); ctx.arc(642, 46, 14, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = P.cream; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(594, 24); ctx.lineTo(594, 102); ctx.moveTo(516, 63); ctx.lineTo(672, 63); ctx.stroke();
    ctx.fillStyle = P.accentSoft;
    ctx.beginPath(); ctx.moveTo(514, 20); ctx.quadraticCurveTo(536, 46, 524, 104); ctx.lineTo(512, 104); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(674, 20); ctx.quadraticCurveTo(652, 46, 664, 104); ctx.lineTo(676, 104); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.wallLine; ctx.lineWidth = 2.5; rr(ctx, 508, 16, 172, 94, 12); ctx.stroke();
    ctx.restore();

    // 8. 가구
    drawCafeCounter(ctx, P);
    drawCafeLucky(ctx, P, t);
    drawCafePhotoWall(ctx, P, im);
    drawCafeCakeTable(ctx, P, t);
    drawCafePlant(ctx, 672, 636, 1, P);
    drawCafePlant(ctx, 41, 505, 0.78, P);

    // 9. 엔티티 (발 y 기준 정렬)
    var ents = [
      { y: 500, kind: 'standee', who: 'hyunwoo', x: 322 },
      { y: 500, kind: 'standee', who: 'nagi', x: 418 }
    ];
    cafe.npcs.forEach(function (n) { ents.push({ y: n.y, kind: 'npc', npc: n }); });
    ents.push({ y: cafe.player.y, kind: 'player' });
    ents.sort(function (a, b) { return a.y - b.y; });
    ents.forEach(function (e) {
      if (e.kind === 'standee') drawCafeStandee(ctx, e.x, 500, e.who, P, im);
      else if (e.kind === 'npc') drawCafeNpc(ctx, e.npc, im, t);
      else drawCafePlayer(ctx, t, P, im);
    });

    // 10. 이동 목표 마커
    if (cafe.pathGoal) {
      var pg = cafe.pathGoal;
      var pr = 11 + Math.sin(t * 6) * 2.5;
      ctx.strokeStyle = P.accent; ctx.lineWidth = 3; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.ellipse(pg.x, pg.y, pr, pr * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = P.accent; heartPath(ctx, pg.x, pg.y - 4, 5); ctx.fill();
    }
    // 11. 구역 반짝임
    if (cafe.zone) {
      var z = cafe.zone;
      var pulse = 0.5 + Math.sin(t * 4) * 0.5;
      ctx.save();
      ctx.globalAlpha = 0.26 + pulse * 0.18;
      ctx.fillStyle = P.accent;
      ctx.beginPath(); ctx.ellipse(z.x, z.y + 4, z.r * 0.86, z.r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      for (var si = 0; si < 5; si++) {
        var ang = t * 1.6 + si * (Math.PI * 2 / 5);
        var spx = z.x + Math.cos(ang) * z.r * 0.7;
        var spy = z.y + 4 + Math.sin(ang) * z.r * 0.36;
        var ss = 3.5 + Math.sin(t * 7 + si) * 1.5;
        ctx.fillStyle = si % 2 ? '#FFFFFF' : P.accent;
        ctx.globalAlpha = 0.78;
        starPath(ctx, spx, spy, ss * 1.9, ss * 0.7, 4); ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    // 12. 먼지 파티클
    cafe.dust.forEach(function (d) {
      var a = d.life / d.max;
      ctx.fillStyle = 'rgba(255,255,255,' + (0.55 * a).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * (1.3 - a * 0.3), 0, Math.PI * 2); ctx.fill();
    });
    // 13. 말풍선
    cafe.npcs.forEach(function (n) {
      if (n.bubble && n.bubble.until > cafe.time) drawBubble(ctx, n.x, n.y - 62, n.bubble.text, P, false);
    });
    if (cafe.player.bubble && cafe.player.bubble.until > cafe.time) {
      drawBubble(ctx, cafe.player.x, cafe.player.y - 108, cafe.player.bubble.text, P, true);
    }
  }

  function startCafeLoop() {
    if (cafe.running) return;
    cafe.running = true;
    cafe.lastT = performance.now();
    cafe.raf = requestAnimationFrame(cafeTick);
  }
  function stopCafeLoop() {
    cafe.running = false;
    if (cafe.raf) cancelAnimationFrame(cafe.raf);
    cafe.raf = 0;
  }
  function cafeTick(now) {
    if (!cafe.running) return;
    var dt = (now - cafe.lastT) / 1000;
    if (!(dt > 0) || dt > 0.08) dt = 0.016;
    cafe.lastT = now;
    if (state.tab === 'cafe' && state.entered && !el('cafe').classList.contains('hidden')) {
      cafeUpdate(dt);
      drawCafe();
    }
    cafe.raf = requestAnimationFrame(cafeTick);
  }
  function cafeOnEnter() {
    cafeEnsureSize();
    updateCafeHeader();
    cafeLoadImages().then(function () { if (state.tab === 'cafe') drawCafe(); });
    if (cafe.pendingDrinkBubble) {
      cafe.pendingDrinkBubble = false;
      if (currentHeldDrink()) {
        cafe.player.bubble = { text: '꿀꺽~ 맛있다! ♡', until: cafe.time + 3.0 };
      }
    }
    cafeSyncZoneUi();
    startCafeLoop();
  }
  function bindCafeEvents() {
    var canvas = el('cafeCanvas');
    canvas.addEventListener('pointerdown', function (e) {
      if (state.tab !== 'cafe' || !state.entered) return;
      if (document.activeElement && document.activeElement.blur) { try { document.activeElement.blur(); } catch (err) {} }
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var x = (e.clientX - rect.left) / rect.width * CAFE_W;
      var y = (e.clientY - rect.top) / rect.height * CAFE_H;
      if (x < CAFE_BOUNDS.x0 || x > CAFE_BOUNDS.x1 || y < CAFE_BOUNDS.y0 || y > CAFE_BOUNDS.y1) return;
      var txx = clamp(x, CAFE_BOUNDS.x0 + CAFE_PLAYER_R, CAFE_BOUNDS.x1 - CAFE_PLAYER_R);
      var tyy = clamp(y, CAFE_BOUNDS.y0 + CAFE_PLAYER_R, CAFE_BOUNDS.y1 - CAFE_PLAYER_R);
      var path = cafeFindPath(cafe.player.x, cafe.player.y, txx, tyy);
      if (path && path.length) {
        cafe.path = path;
        cafe.pathGoal = path[path.length - 1];
      }
      cafe.joy.x = 0; cafe.joy.y = 0;
      el('cafeJoyKnob').style.transform = 'translate(0,0)';
      cafe.player.stuckT = 0;
    });

    // 미니 조이스틱 (맵 아래 왼쪽 반투명 패드)
    var joy = el('cafeJoy'), knob = el('cafeJoyKnob');
    var joyPid = null;
    function joySet(e) {
      var rect = joy.getBoundingClientRect();
      var cx = rect.left + rect.width / 2, cy = rect.top + rect.height * 0.55;
      var dx = e.clientX - cx, dy = e.clientY - cy;
      var R = rect.height * 0.62;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d > R) { dx = dx / d * R; dy = dy / d * R; }
      var nx = dx / R, ny = dy / R;
      if (Math.sqrt(nx * nx + ny * ny) < 0.18) { nx = 0; ny = 0; }
      cafe.joy.x = nx; cafe.joy.y = ny;
      if (nx || ny) { cafe.path = []; cafe.pathGoal = null; }
      knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    }
    function joyEnd() {
      joyPid = null;
      cafe.joy.x = 0; cafe.joy.y = 0;
      knob.style.transform = 'translate(0,0)';
    }
    joy.addEventListener('pointerdown', function (e) {
      joyPid = e.pointerId;
      try { joy.setPointerCapture(joyPid); } catch (err) {}
      joySet(e);
      e.preventDefault();
    });
    joy.addEventListener('pointermove', function (e) { if (joyPid !== e.pointerId) return; joySet(e); });
    joy.addEventListener('pointerup', function (e) { if (joyPid === e.pointerId) joyEnd(); });
    joy.addEventListener('pointercancel', function (e) { if (joyPid === e.pointerId) joyEnd(); });

    el('cafeActionBtn').addEventListener('click', cafeInteract);

    // 키보드 (WASD / 방향키 / Space·Enter 상호작용)
    document.addEventListener('keydown', function (e) {
      if (state.tab !== 'cafe' || !state.entered) return;
      if (el('cafe').classList.contains('hidden') || isModalOpen()) return;
      var tag = ((document.activeElement && document.activeElement.tagName) || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      var key = e.key;
      var k = cafe.keys;
      if (key === 'ArrowUp' || key === 'w' || key === 'W') { k.up = true; e.preventDefault(); }
      else if (key === 'ArrowDown' || key === 's' || key === 'S') { k.down = true; e.preventDefault(); }
      else if (key === 'ArrowLeft' || key === 'a' || key === 'A') { k.left = true; e.preventDefault(); }
      else if (key === 'ArrowRight' || key === 'd' || key === 'D') { k.right = true; e.preventDefault(); }
      else if (key === ' ' || key === 'Enter') {
        if (cafe.zone) { e.preventDefault(); cafeInteract(); }
      }
    });
    document.addEventListener('keyup', function (e) {
      var key = e.key;
      var k = cafe.keys;
      if (key === 'ArrowUp' || key === 'w' || key === 'W') k.up = false;
      else if (key === 'ArrowDown' || key === 's' || key === 'S') k.down = false;
      else if (key === 'ArrowLeft' || key === 'a' || key === 'A') k.left = false;
      else if (key === 'ArrowRight' || key === 'd' || key === 'D') k.right = false;
    });
    window.addEventListener('blur', function () {
      cafe.keys = {}; cafe.joy.x = 0; cafe.joy.y = 0;
    });
    window.addEventListener('resize', function () {
      if (state.tab === 'cafe' && state.entered) { cafeEnsureSize(); drawCafe(); }
    });
  }

  /* ─────────────────────────────────────────────
     v2 · 16. 현우 & 나기 등신대 기념샷 (1080×1080 PNG)
     ───────────────────────────────────────────── */
  var standeePhotoCanvas = null;
  var standeePhotoUrl = null;
  var standeeBusy = false;

  function fmtToday(ts) {
    var d = new Date(ts || Date.now());
    return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
  }

  function openStandeePhoto() {
    openModal(el('standeeModal'));
    var loading = el('standeeLoading');
    loading.textContent = '사진을 찍는 중… 📸';
    loading.classList.remove('hidden');
    el('standeePhotoImg').removeAttribute('src');
    shotStandeePhoto();
  }

  async function shotStandeePhoto() {
    if (standeeBusy) return;
    standeeBusy = true;
    try {
      var canvas = await buildStandeePhotoCanvas();
      standeePhotoCanvas = canvas;
      standeePhotoUrl = canvas.toDataURL('image/png');
      var img = el('standeePhotoImg');
      img.src = standeePhotoUrl;
      img.dataset.ready = '1';
      img.dataset.width = String(canvas.width);
      img.dataset.height = String(canvas.height);
      el('standeeLoading').classList.add('hidden');
      launchConfetti(60);
    } catch (err) {
      console.warn('[saengka] 등신대 기념샷 생성 실패', err);
      el('standeeLoading').textContent = '사진을 만들지 못했어요. 다시 시도해 주세요.';
      toast('기념샷을 만들지 못했어요. 다시 시도해 주세요.');
    } finally {
      standeeBusy = false;
    }
  }

  function saveStandeePhoto() {
    if (!standeePhotoCanvas) { toast('사진을 아직 찍지 못했어요!'); return; }
    downloadCanvas(standeePhotoCanvas, 'saengka-standee-shot-' + stamp() + '.png').then(function () {
      toast('등신대 기념샷 PNG를 저장했어요! ♡');
    }).catch(function (err) {
      console.warn('[saengka] 기념샷 저장 실패', err);
      toast('기념샷을 저장하지 못했어요. 다시 시도해 주세요.');
    });
  }

  function drawGarlandWide(ctx, W) {
    var cols = ['#F6B8C8', '#FFD98A', '#A9C8EB', '#9ADBC8', '#FFB7CB'];
    ctx.save();
    ctx.strokeStyle = 'rgba(90,70,60,0.4)'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(20, 34); ctx.quadraticCurveTo(W / 2, 114, W - 20, 34);
    ctx.stroke();
    var n = 15;
    for (var i = 0; i < n; i++) {
      var u = (i + 0.5) / n;
      var x = (1 - u) * (1 - u) * 20 + 2 * (1 - u) * u * (W / 2) + u * u * (W - 20);
      var y = (1 - u) * (1 - u) * 34 + 2 * (1 - u) * u * 114 + u * u * 34;
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath(); ctx.arc(x, y + 14, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.beginPath(); ctx.arc(x - 4, y + 10, 4.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawStandeeBig(ctx, cx, baseY, w, h, img, name, col) {
    var top = baseY - h;
    ctx.fillStyle = 'rgba(70,45,40,0.20)';
    ctx.beginPath(); ctx.ellipse(cx, baseY + 8, w * 0.62, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath(); ctx.ellipse(cx, baseY + 2, w * 0.58, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(cx, baseY + 2, w * 0.58, 20, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.save();
    ctx.shadowColor = 'rgba(70,45,40,0.25)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rr(ctx, cx - w / 2, top, w, h, 36); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.restore();
    ctx.save();
    rr(ctx, cx - w / 2 + 12, top + 12, w - 24, h - 24, 26); ctx.clip();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(cx - w / 2 + 12, top + 12, w - 24, h - 24);
    if (img) drawCover(ctx, img, cx - w / 2 + 12, top + 12, w - 24, h - 24);
    var gl = ctx.createLinearGradient(cx - w / 2, top, cx + w / 2, top + h);
    gl.addColorStop(0, 'rgba(255,255,255,0.45)'); gl.addColorStop(0.35, 'rgba(255,255,255,0.04)'); gl.addColorStop(1, 'rgba(255,255,255,0.14)');
    ctx.fillStyle = gl; ctx.fillRect(cx - w / 2 + 12, top + 12, w - 24, h - 24);
    ctx.restore();
    ctx.strokeStyle = col; ctx.lineWidth = 7;
    rr(ctx, cx - w / 2, top, w, h, 36); ctx.stroke();
    var pw = 150, ph = 54;
    rr(ctx, cx - pw / 2, baseY - 20, pw, ph, 27); ctx.fillStyle = col; ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 34px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(name, cx, baseY + 8);
  }

  function drawPhotoBubble(ctx, x, bottomY, text) {
    ctx.save();
    ctx.font = '900 34px ' + SANS;
    var tw = ctx.measureText(text).width;
    var bw = tw + 52, bh = 64;
    var bx = x - bw / 2, by = bottomY - bh;
    ctx.shadowColor = 'rgba(70,45,40,0.18)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    rr(ctx, bx, by, bw, bh, 28); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.beginPath(); ctx.moveTo(x - 12, by + bh - 2); ctx.lineTo(x, by + bh + 16); ctx.lineTo(x + 12, by + bh - 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#E2708F'; ctx.lineWidth = 4; rr(ctx, bx, by, bw, bh, 28); ctx.stroke();
    ctx.fillStyle = '#E2708F'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, by + bh / 2 + 2);
    ctx.restore();
  }

  async function buildStandeePhotoCanvas() {
    var W = 1080, H = 1080;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    var meta = state.meta || DEFAULT_META;
    var av = normalizeAvatar(state.visitor.avatar);
    var held = currentHeldDrink();
    var nick = (state.visitor.nickname || '').trim() || 'GUEST';

    // 배경
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#FFE6EE'); bg.addColorStop(0.55, '#FFF5F0'); bg.addColorStop(1, '#FFE9F0');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (var y = 40; y < 780; y += 62) {
      var xoff = (Math.round(y / 62) % 2) ? 31 : 0;
      for (var x = xoff + 24; x < W; x += 62) {
        ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.save(); ctx.globalAlpha = 0.20; ctx.fillStyle = '#FFF3C4';
    ctx.beginPath(); ctx.moveTo(120, 0); ctx.lineTo(410, 0); ctx.lineTo(880, 860); ctx.lineTo(450, 860); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(470, 0); ctx.lineTo(590, 0); ctx.lineTo(1050, 860); ctx.lineTo(900, 860); ctx.closePath(); ctx.fill();
    ctx.restore();
    drawGarlandWide(ctx, W);

    // 바닥
    var floorY = 828;
    ctx.fillStyle = '#F8E1CB'; ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = '#FFF8F2'; ctx.fillRect(0, floorY, W, 8);
    ctx.strokeStyle = 'rgba(220,180,150,0.55)'; ctx.lineWidth = 3;
    for (var fx = 0; fx <= W; fx += 180) { ctx.beginPath(); ctx.moveTo(fx, floorY + 8); ctx.lineTo(fx, H); ctx.stroke(); }
    ctx.fillStyle = '#FFD9E3'; ctx.beginPath(); ctx.ellipse(390, 930, 310, 72, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFF5F8'; ctx.beginPath(); ctx.ellipse(390, 930, 250, 52, 0, 0, Math.PI * 2); ctx.fill();

    // 등신대 2명
    var imH = null, imN = null;
    try { imH = await loadImage('./assets/hyunwoo-casual.webp'); } catch (e) {}
    try { imN = await loadImage('./assets/nagi-uniform.webp'); } catch (e) {}
    drawStandeeBig(ctx, 286, 884, 236, 580, imH, '현우', '#6C99D6');
    drawStandeeBig(ctx, 496, 884, 214, 580, imN, '나기', '#E2708F');

    // 내 아바타 (음료 들고 있으면 포함!)
    var holderImg = null;
    if (held) {
      try { holderImg = await loadImage(held.holder === 'sd' ? './assets/sd-cat-bunny.webp' : './assets/emblem-heart.webp'); } catch (e) {}
    }
    ctx.fillStyle = 'rgba(70,45,40,0.18)';
    ctx.beginPath(); ctx.ellipse(806, 904, 104, 22, 0, 0, Math.PI * 2); ctx.fill();
    drawAvatar(ctx, 806, 900, 2.95, av, {
      flip: 1, blink: false, shadow: false,
      drink: held ? { drink: held.drink, holder: held.holder, holderImg: holderImg } : null
    });
    drawPhotoBubble(ctx, 806, 470, nick + ' ♡');

    // 상단 타이틀
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#3D2E2A';
    fitText(ctx, meta.title || '현우 ♡ 나기 생일 카페', W / 2, 180, W - 200, '900', 60, 34, SERIF, 'center');
    var pillTxt = '등신대 기념샷 · ' + fmtToday();
    ctx.font = '800 26px ' + SANS;
    var pw2 = ctx.measureText(pillTxt).width + 64;
    rr(ctx, (W - pw2) / 2, 198, pw2, 52, 26);
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fill();
    ctx.strokeStyle = '#E2708F'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#E2708F'; ctx.textBaseline = 'middle'; ctx.fillText(pillTxt, W / 2, 225);

    // 하단 정보 패널
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    rr(ctx, 54, 948, W - 108, 96, 30);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill();
    ctx.strokeStyle = '#F0C3D2'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#E2708F'; ctx.font = '800 20px ' + SANS;
    ctx.letterSpacing = '2px'; ctx.fillText('PHOTO ZONE · HYUNWOO ♡ NAGI', 90, 974); ctx.letterSpacing = '0px';
    ctx.fillStyle = '#8B7670';
    fitText(ctx, meta.dates || '', 90, 1010, 500, '700', 22, 13, SANS);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#3D2E2A';
    fitText(ctx, 'with. ' + nick, W - 104, 996, 340, '900', 40, 20, SANS, 'right');

    // 프레임 테두리 & 모서리 하트
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 22;
    rr(ctx, 14, 14, W - 28, H - 28, 44); ctx.stroke();
    ctx.strokeStyle = '#F4B8C9'; ctx.lineWidth = 5;
    rr(ctx, 30, 30, W - 60, H - 60, 34); ctx.stroke();
    [[70, 70], [W - 70, 70], [64, 1024], [W - 64, 1024]].forEach(function (p, i) {
      ctx.fillStyle = i % 2 ? '#A9C8EB' : '#F6B8C8';
      heartPath(ctx, p[0], p[1], i < 2 ? 20 : 13); ctx.fill();
    });

    return c;
  }

  /* ─────────────────────────────────────────────
     v2 · 17. 기념 티켓 디자인 커스터마이즈
     ───────────────────────────────────────────── */
  function defaultTicketDesign() { return Object.assign({}, TICKET_DESIGN_DEFAULTS); }
  function normalizeTicketDesign(td) {
    var d = defaultTicketDesign();
    if (!td || typeof td !== 'object') return d;
    if (typeof td.image === 'string') d.image = /^data:image\//.test(td.image) ? td.image : '';
    if (typeof td.accent === 'string' && /^#[0-9a-fA-F]{6}$/.test(td.accent)) d.accent = td.accent.toUpperCase();
    if (typeof td.topLabel === 'string') d.topLabel = td.topLabel.slice(0, 30);
    if (typeof td.footer === 'string') d.footer = td.footer.slice(0, 24);
    if (typeof td.numberPrefix === 'string') d.numberPrefix = td.numberPrefix.slice(0, 10);
    return d;
  }
  function hexRgb(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) return { r: 226, g: 112, b: 143 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function rgbaStr(hex, a) {
    var c = hexRgb(hex);
    return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a + ')';
  }
  function mixHex(hex, targetHex, t) {
    var a = hexRgb(hex), b = hexRgb(targetHex);
    function m(x, y) { return Math.round(x + (y - x) * t); }
    return 'rgb(' + m(a.r, b.r) + ',' + m(a.g, b.g) + ',' + m(a.b, b.b) + ')';
  }

  var ticketPreviewTimer = null;
  var ticketSaveTimer = null;

  function currentTicketDesign() {
    if (!state.meta) state.meta = normalizeMeta(null);
    if (!state.meta.ticketDesign) state.meta.ticketDesign = defaultTicketDesign();
    return state.meta.ticketDesign;
  }

  function renderTicketDesignForm() {
    var td = normalizeTicketDesign(state.meta && state.meta.ticketDesign);
    el('ticketTopLabel').value = td.topLabel;
    el('ticketFooter').value = td.footer;
    el('ticketNumberPrefix').value = td.numberPrefix;
    el('ticketAccentPicker').value = td.accent;
    el('ticketImgThumb').src = td.image || './assets/emblem-heart.webp';
    var box = el('ticketAccentSwatches');
    box.textContent = '';
    TICKET_ACCENT_PRESETS.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      var on = p.color.toUpperCase() === td.accent.toUpperCase();
      b.className = 'accent-swatch' + (on ? ' active' : '');
      b.style.background = p.color;
      b.dataset.color = p.color;
      b.title = p.name;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.setAttribute('aria-label', '티켓 강조색 ' + p.name);
      b.addEventListener('click', function () { setTicketAccent(p.color); scheduleTicketDesignSave(); });
      box.appendChild(b);
    });
    renderTicketDesignPreview();
  }

  function setTicketAccent(color) {
    var td = currentTicketDesign();
    var hex = String(color || '#E2708F').toUpperCase();
    if (!/^#[0-9A-F]{6}$/.test(hex)) return;
    td.accent = hex;
    el('ticketAccentPicker').value = td.accent;
    $$('#ticketAccentSwatches .accent-swatch').forEach(function (b) {
      var on = (b.dataset.color || '').toUpperCase() === td.accent;
      b.classList.toggle('active', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    renderTicketDesignPreview();
  }

  function scheduleTicketDesignPreview() {
    if (ticketPreviewTimer) clearTimeout(ticketPreviewTimer);
    ticketPreviewTimer = setTimeout(function () {
      ticketPreviewTimer = null;
      renderTicketDesignPreview();
    }, 50);
  }

  async function renderTicketDesignPreview() {
    var c = el('ticketDesignPreview');
    if (!c) return;
    try {
      var td = normalizeTicketDesign(state.meta && state.meta.ticketDesign);
      var ticket = await buildTicketCanvas('딸기우유', 1);
      var ctx = c.getContext('2d');
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(ticket, 0, 0, c.width, c.height);
      c.dataset.previewReady = '1';
      c.dataset.ticketAccent = td.accent;
      c.dataset.ticketLabel = td.topLabel || '';
      c.dataset.ticketFooter = td.footer || '';
      c.dataset.ticketPrefix = td.numberPrefix || '';
      c.dataset.ticketHasImage = td.image ? '1' : '0';
    } catch (e) {
      console.warn('[saengka] 티켓 미리보기 실패', e);
    }
  }

  function ticketDesignChanged() {
    var td = currentTicketDesign();
    td.topLabel = (el('ticketTopLabel').value || '').slice(0, 30);
    td.footer = (el('ticketFooter').value || '').slice(0, 24);
    td.numberPrefix = (el('ticketNumberPrefix').value || '').slice(0, 10);
    scheduleTicketDesignPreview();
    scheduleTicketDesignSave();
  }

  function scheduleTicketDesignSave() {
    if (ticketSaveTimer) clearTimeout(ticketSaveTimer);
    ticketSaveTimer = setTimeout(function () {
      ticketSaveTimer = null;
      saveTicketDesignNow();
    }, 350);
  }

  function saveTicketDesignNow() {
    if (ticketSaveTimer) { clearTimeout(ticketSaveTimer); ticketSaveTimer = null; }
    if (!state.meta) return Promise.resolve();
    return storage.saveMeta(state.meta).then(function () {
      refreshIssuedTicketAfterDesign();
    }).catch(function (e) { console.warn(e); });
  }

  function refreshIssuedTicketAfterDesign() {
    var v = state.visitor;
    if (v && v.ticketNo) {
      buildTicketCanvas(v.nickname || 'GUEST', v.ticketNo).then(function (canvas) {
        state.ticket.canvas = canvas;
        state.ticket.dataUrl = canvas.toDataURL('image/png');
        if (!el('ticketModal').classList.contains('hidden') && !el('ticketPreview').classList.contains('hidden')) {
          el('ticketPreview').src = state.ticket.dataUrl;
        }
      }).catch(function () {});
    }
  }

  function saveTicketDesignClick() {
    var td = currentTicketDesign();
    td.topLabel = (el('ticketTopLabel').value || '').slice(0, 30);
    td.footer = (el('ticketFooter').value || '').slice(0, 24);
    td.numberPrefix = (el('ticketNumberPrefix').value || '').slice(0, 10);
    renderTicketDesignPreview();
    saveTicketDesignNow();
    toast('티켓 디자인을 저장했어요! 이제 발급되는 티켓에 반영돼요 🎟');
  }

  function resetTicketDesignClick() {
    state.meta.ticketDesign = defaultTicketDesign();
    renderTicketDesignForm();
    saveTicketDesignNow();
    toast('기본 티켓 디자인으로 복원했어요.');
  }

  async function onTicketImageUpload(ev) {
    var file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('이미지 파일만 올릴 수 있어요!'); return; }
    try {
      toast('티켓 이미지를 압축하는 중…');
      var dataUrl = await compressImageFile(file, 512, 0.85);
      var td = currentTicketDesign();
      td.image = dataUrl;
      el('ticketImgThumb').src = dataUrl;
      renderTicketDesignPreview();
      await saveTicketDesignNow();
      toast('티켓 이미지를 올렸어요! (WebP 자동 압축)');
    } catch (err) {
      console.warn('[saengka] 티켓 이미지 업로드 실패', err);
      toast('이미지를 올리지 못했어요. 다시 시도해 주세요.');
    }
  }

  function resetTicketImage() {
    var td = currentTicketDesign();
    td.image = '';
    el('ticketImgThumb').src = './assets/emblem-heart.webp';
    renderTicketDesignPreview();
    saveTicketDesignNow();
    toast('티켓 이미지를 기본 엠블럼으로 되돌렸어요 ♡');
  }

  /* ── v2 이벤트 바인딩 ── */
  function bindV2Events() {
    // 아바타 꾸미기 화면
    el('avatarBackBtn').addEventListener('click', backFromAvatar);
    el('avatarEnterBtn').addEventListener('click', confirmAvatar);
    el('avatarTicketLink').addEventListener('click', openTicketModal);
    el('avatarNick').addEventListener('input', function () {
      state.visitor.nickname = (el('avatarNick').value || '').slice(0, 12);
      scheduleVisitorSave(220);
      updateCafeHeader();
    });
    el('avatarBtn').addEventListener('click', function () { openAvatarScreen('edit'); });
    el('ticketViewBtn').addEventListener('click', openTicketModal);

    // 등신대 모달
    el('standeeCloseBtn').addEventListener('click', function () { closeModal(el('standeeModal')); });
    el('standeeModal').addEventListener('click', function (e) { if (e.target === el('standeeModal')) closeModal(el('standeeModal')); });
    el('standeeSaveBtn').addEventListener('click', saveStandeePhoto);
    el('standeeShootAgainBtn').addEventListener('click', function () {
      el('standeeLoading').textContent = '사진을 찍는 중… 📸';
      el('standeeLoading').classList.remove('hidden');
      shotStandeePhoto();
      toast('한 장 더 찍었어요! 📸');
    });

    // 관리 모드 · 티켓 디자인
    el('ticketTopLabel').addEventListener('input', ticketDesignChanged);
    el('ticketFooter').addEventListener('input', ticketDesignChanged);
    el('ticketNumberPrefix').addEventListener('input', ticketDesignChanged);
    el('ticketAccentPicker').addEventListener('input', function () {
      setTicketAccent(el('ticketAccentPicker').value);
      scheduleTicketDesignSave();
    });
    el('ticketAccentPicker').addEventListener('change', function () {
      setTicketAccent(el('ticketAccentPicker').value);
      saveTicketDesignNow();
    });
    el('ticketImgUpload').addEventListener('change', onTicketImageUpload);
    el('ticketImgResetBtn').addEventListener('click', resetTicketImage);
    el('saveTicketDesignBtn').addEventListener('click', saveTicketDesignClick);
    el('resetTicketDesignBtn').addEventListener('click', resetTicketDesignClick);

    // 카페 맵
    bindCafeEvents();
  }

  /* ─────────────────────────────────────────────
     13. 전체 렌더 · 초기화
     ───────────────────────────────────────────── */
  async function reloadState() {
    var meta = await storage.getMeta();
    var gallery = await storage.getGallery();
    var guestbook = await storage.getGuestbook();
    var visitor = await storage.getVisitor();
    state.meta = normalizeMeta(meta);
    state.gallery = gallery;
    state.guestbook = guestbook;
    state.visitor = normalizeVisitor(visitor);
  }

  function renderAll() {
    renderEntrance();
    applyTheme(state.meta.theme, false);
    renderGallery();
    renderDrinks();
    renderHolders();
    renderCup();
    renderShelf();
    renderProbList();
    renderDex();
    renderColorPicks();
    renderGuestbook();
    renderAdminGallery();
    renderAdminGuest();
    updateUsage();
    renderBgOptions();
    updateCakeUi();
    renderAvatarOptions();
    syncAvatarNickInput();
    drawTopAvatar();
    updateCafeHeader();
    if (state.tab === 'yejeol' && state.entered) renderPhotoStage();
    if (state.tab === 'cafe' && state.entered) { cafeEnsureSize(); drawCafe(); }
  }

  function bindEvents() {
    // 입구
    el('enterBtn').addEventListener('click', onEnterClick);
    el('ticketQuickBtn').addEventListener('click', openTicketModal);

    // 티켓 시트
    el('ticketCloseBtn').addEventListener('click', closeTicketModal);
    el('ticketModal').addEventListener('click', function (e) { if (e.target === el('ticketModal')) closeTicketModal(); });
    el('ticketForm').addEventListener('submit', issueTicket);
    el('ticketSaveAgainBtn').addEventListener('click', redownloadTicket);
    el('enterCafeBtn').addEventListener('click', onTicketEnter);
    el('skipTicketBtn').addEventListener('click', onTicketEnter);
    el('reissueTicketBtn').addEventListener('click', showTicketForm);

    // 상단바
    el('brandHome').addEventListener('click', goHome);
    el('themeCycleBtn').addEventListener('click', cycleTheme);
    el('adminBtn').addEventListener('click', openAdmin);

    // 하단 탭
    $$('.nav-btn').forEach(function (b) {
      b.addEventListener('click', function () { switchTab(b.dataset.tab); });
    });

    // 라이트박스
    el('lbCloseBtn').addEventListener('click', closeLightbox);
    el('lbPrevBtn').addEventListener('click', function () { stepLightbox(-1); });
    el('lbNextBtn').addEventListener('click', function () { stepLightbox(1); });
    var lb = el('lightbox');
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
    var lbStart = null;
    lb.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) { lbStart = null; return; }
      lbStart = { x: e.clientX, y: e.clientY };
    });
    lb.addEventListener('pointerup', function (e) {
      if (!lbStart) return;
      var dx = e.clientX - lbStart.x;
      var dy = e.clientY - lbStart.y;
      lbStart = null;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) stepLightbox(dx < 0 ? 1 : -1);
    });

    // 키보드
    document.addEventListener('keydown', function (e) {
      if (!el('lightbox').classList.contains('hidden')) {
        if (e.key === 'Escape') { closeLightbox(); e.preventDefault(); }
        else if (e.key === 'ArrowLeft') { stepLightbox(-1); e.preventDefault(); }
        else if (e.key === 'ArrowRight') { stepLightbox(1); e.preventDefault(); }
        return;
      }
      if (e.key === 'Escape') {
        if (!el('ticketModal').classList.contains('hidden')) closeTicketModal();
        else if (!el('adminModal').classList.contains('hidden')) closeAdmin();
        else if (!el('standeeModal').classList.contains('hidden')) closeModal(el('standeeModal'));
      }
    });
    bindV2Events();

    // 주문·특전
    el('orderBtn').addEventListener('click', placeOrder);

    // 럭드
    el('drawBtn').addEventListener('click', drawLucky);
    el('foilEnvelope').addEventListener('click', drawLucky);

    // 예절샷
    el('photoUpload').addEventListener('change', onPhotoUpload);
    el('photoResetBtn').addEventListener('click', resetPhoto);
    el('photoSaveBtn').addEventListener('click', saveYejeolShot);
    el('photoScale').addEventListener('input', function () {
      state.photo.scale = Number(el('photoScale').value);
      el('photoScaleOut').textContent = state.photo.scale + '%';
      applyPhotoTransform();
    });
    el('photoRotate').addEventListener('input', function () {
      state.photo.rot = Number(el('photoRotate').value);
      el('photoRotateOut').textContent = state.photo.rot + '°';
      applyPhotoTransform();
    });
    el('photoOpacity').addEventListener('input', function () {
      state.photo.opacity = Number(el('photoOpacity').value);
      el('photoOpacityOut').textContent = state.photo.opacity + '%';
      applyPhotoTransform();
    });
    bindPhotoDrag();
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(function () {
        if (state.tab === 'yejeol' && !el('cafe').classList.contains('hidden')) applyPhotoTransform();
      });
      ro.observe(el('photoStage'));
    }

    // 케이크 촛불
    getCandles().forEach(function (c, i) {
      c.addEventListener('click', function () { blowCandle(i); });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); blowCandle(i); }
      });
    });
    el('blowAllBtn').addEventListener('click', blowAllCandles);
    el('relightBtn').addEventListener('click', relightCandles);

    // 방명록
    el('guestForm').addEventListener('submit', onGuestSubmit);
    el('guestMsg').addEventListener('input', function () {
      el('guestMsgCount').textContent = String(el('guestMsg').value.length);
    });

    // 관리 모드
    el('adminCloseBtn').addEventListener('click', closeAdmin);
    el('adminModal').addEventListener('click', function (e) { if (e.target === el('adminModal')) closeAdmin(); });
    el('saveMetaBtn').addEventListener('click', saveMetaFromForm);
    $$('#themeOptions button').forEach(function (b) {
      b.addEventListener('click', function () {
        applyTheme(b.dataset.themeBtn, true);
        if (state.tab === 'yejeol') renderPhotoStage();
        toast('테마를 바꿨어요 · ' + THEME_LABELS[b.dataset.themeBtn]);
      });
    });
    el('galleryUpload').addEventListener('change', onGalleryUpload);
    el('exportBtn').addEventListener('click', exportBackup);
    el('importFile').addEventListener('change', onImportFile);

    window.addEventListener('resize', function () {
      if (state.tab === 'yejeol' && !el('cafe').classList.contains('hidden')) applyPhotoTransform();
    });
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (!/^https?:$/.test(location.protocol)) return;
    var doRegister = function () {
      navigator.serviceWorker.register('./sw.js').catch(function (err) {
        console.warn('[saengka] Service Worker 등록 실패:', err && err.message);
      });
    };
    if (document.readyState === 'complete') doRegister();
    else window.addEventListener('load', doRegister);
  }

  async function init() {
    try {
      storage = await SaengkaDB.init();
      var meta = await storage.getMeta();
      var gallery = await storage.getGallery();
      var guestbook = await storage.getGuestbook();
      var visitor = await storage.getVisitor();

      // 첫 방문 → 기본 데모 생카 데이터 심기
      if (!meta) {
        meta = Object.assign({}, DEFAULT_META);
        await storage.saveMeta(meta);
        var now = Date.now();
        await storage.replaceGallery(DEFAULT_GALLERY.map(function (g, i) {
          return Object.assign({ addedAt: now - (DEFAULT_GALLERY.length - i) * 60000, custom: false }, g);
        }));
        await storage.replaceGuestbook(DEFAULT_GUESTBOOK);
        gallery = await storage.getGallery();
        guestbook = await storage.getGuestbook();
      }

      state.meta = normalizeMeta(meta);
      state.gallery = gallery;
      state.guestbook = guestbook;
      state.visitor = normalizeVisitor(visitor);

      applyTheme(state.meta.theme, false);
      bindEvents();
      renderAll();
      registerServiceWorker();

      window.__saengka = {
        state: state, storage: storage, cafe: cafe,
        cafeConfig: { W: CAFE_W, H: CAFE_H, ZONES: CAFE_ZONES, SOLIDS: CAFE_SOLIDS, BOUNDS: CAFE_BOUNDS, START: CAFE_START },
        drawAvatar: drawAvatar,
        buildTicketCanvas: buildTicketCanvas,
        buildStandeePhotoCanvas: buildStandeePhotoCanvas,
        openAvatarScreen: openAvatarScreen,
        openStandeePhoto: openStandeePhoto,
        enterCafe: enterCafe,
        switchTab: switchTab
      };
    } catch (err) {
      console.error('[saengka] 초기화 실패', err);
      toast('앱을 불러오지 못했어요. 새로고침해 주세요.');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
