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

  /* ─────────────────────────────────────────────
     1. 상태 & 유틸리티
     ───────────────────────────────────────────── */
  var storage = null;

  var state = {
    meta: null,
    gallery: [],
    guestbook: [],
    visitor: defaultVisitor(),
    tab: 'gallery',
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
    return { nickname: '', ticketNo: null, ticketIssuedAt: null, tickets: [], orders: [], dex: {}, draws: [] };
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
      draws: Array.isArray(v.draws) ? v.draws : []
    };
  }
  function normalizeMeta(m) {
    var out = Object.assign({}, DEFAULT_META, m || {});
    if (THEMES.indexOf(out.theme) < 0) out.theme = 'strawberry';
    if (typeof out.nextTicketNo !== 'number' || out.nextTicketNo < 1) out.nextTicketNo = 1;
    return out;
  }
  function saveVisitor() {
    return storage.saveVisitor(state.visitor);
  }

  function syncBodyLock() {
    var anyOpen = !el('lightbox').classList.contains('hidden') ||
      !el('ticketModal').classList.contains('hidden') ||
      !el('adminModal').classList.contains('hidden');
    document.body.classList.toggle('modal-open', anyOpen);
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
  }

  function openTicketModal() {
    openModal(el('ticketModal'));
    var v = state.visitor;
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

  function closeTicketModal() { closeModal(el('ticketModal')); }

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

    Promise.all([storage.saveMeta(state.meta), saveVisitor()])
      .then(function () { return buildTicketCanvas(nick, no); })
      .then(function (canvas) {
        state.ticket.canvas = canvas;
        state.ticket.dataUrl = canvas.toDataURL('image/png');
        showTicketIssued(state.ticket.dataUrl);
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
    if (!state.ticket.canvas) return;
    var no = state.visitor.ticketNo || 0;
    downloadCanvas(state.ticket.canvas, 'saengka-ticket-No' + pad3(no) + '.png').then(function () {
      toast('입장 티켓 PNG를 다시 저장했어요!');
    });
  }

  async function buildTicketCanvas(nickname, no) {
    var W = 1080, H = 520;
    var canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    var meta = state.meta || DEFAULT_META;
    var cut = 44;

    // 기본 카드
    rr(ctx, 0, 0, W, H, cut);
    ctx.fillStyle = '#FFFBF6';
    ctx.fill();

    // 파스텔 워시
    ctx.save();
    rr(ctx, 0, 0, W, H, cut);
    ctx.clip();
    var wash = ctx.createLinearGradient(0, 0, W, H);
    wash.addColorStop(0, 'rgba(253,225,235,0.88)');
    wash.addColorStop(0.45, 'rgba(255,255,255,0)');
    wash.addColorStop(1, 'rgba(222,236,252,0.92)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(226,112,143,0.25)';
    for (var i = 0; i < 22; i++) {
      ctx.beginPath();
      ctx.arc(36 + i * 26, 32, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 테두리
    rr(ctx, 14, 14, W - 28, H - 28, 34);
    ctx.strokeStyle = '#F0C3D2';
    ctx.lineWidth = 3;
    ctx.stroke();

    // 스텁 구분선
    var stubX = 792;
    ctx.save();
    ctx.setLineDash([10, 9]);
    ctx.strokeStyle = '#DCBCC4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(stubX, 44);
    ctx.lineTo(stubX, H - 44);
    ctx.stroke();
    ctx.restore();

    // 엠블럼
    try {
      var emblem = await loadImage('./assets/emblem-heart.webp');
      ctx.save();
      ctx.beginPath();
      ctx.arc(126, 128, 64, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(emblem, 62, 64, 128, 128);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(126, 128, 64, 0, Math.PI * 2);
      ctx.strokeStyle = '#F6B8C8';
      ctx.lineWidth = 5;
      ctx.stroke();
    } catch (e) { /* 엠블럼 로드 실패해도 티켓은 그려짐 */ }

    // 헤더 텍스트
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#3D2E2A';
    fitText(ctx, meta.title || '현우 ♡ 나기 생일 카페', 210, 124, 556, '800', 46, 24, SERIF);
    ctx.fillStyle = '#E2708F';
    ctx.letterSpacing = '2px';
    var sub = String(meta.subtitle || 'HAPPY BIRTHDAY, HYUNWOO & NAGI').toUpperCase();
    fitText(ctx, sub, 212, 160, 548, '800', 17, 11, SANS);
    ctx.letterSpacing = '0px';

    ctx.strokeStyle = '#F0DAD2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(56, 210);
    ctx.lineTo(742, 210);
    ctx.stroke();

    ctx.fillStyle = '#E2708F';
    ctx.font = '800 16px ' + SANS;
    ctx.letterSpacing = '2.5px';
    ctx.fillText('VISITOR', 56, 248);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = '#3D2E2A';
    fitText(ctx, nickname, 54, 314, 560, '900', 60, 28, SANS);

    ctx.fillStyle = '#8A756E';
    fitText(ctx, meta.dates || '2026.12.20 — 2027.01.03', 56, 378, 560, '700', 22, 14, SANS);

    // ADMIT ONE 배지
    rr(ctx, 56, 416, 210, 44, 22);
    ctx.strokeStyle = '#E2708F';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#E2708F';
    ctx.font = '800 17px ' + SANS;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.letterSpacing = '2px';
    ctx.fillText('ADMIT ONE ♡', 161, 439);
    ctx.letterSpacing = '0px';

    // 스텁
    var cx = (stubX + W) / 2 + 4;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#E2708F';
    ctx.font = '800 18px ' + SANS;
    ctx.letterSpacing = '4px';
    ctx.fillText('NO.', cx, 94);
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

    ctx.fillStyle = '#E2708F';
    ctx.font = '800 13px ' + SANS;
    ctx.letterSpacing = '1.5px';
    ctx.fillText('HYUNWOO ♡ NAGI', cx, 464);
    ctx.letterSpacing = '0px';

    // 작은 하트 장식
    ctx.fillStyle = '#F6B8C8';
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
    state.entered = true;
    el('screen-entrance').classList.add('hidden');
    el('cafe').classList.remove('hidden');
    switchTab(state.tab || 'gallery');
    window.scrollTo(0, 0);
    var nick = state.visitor.nickname;
    if (nick) toast(nick + '님, 어서 오세요! 현우 ♡ 나기 생일 카페에 온 걸 환영해요 ♡');
    else toast('어서 오세요! 현우 ♡ 나기 생일 카페에 온 걸 환영해요 ♡');
  }

  function goHome() {
    state.entered = false;
    el('cafe').classList.add('hidden');
    el('screen-entrance').classList.remove('hidden');
    window.scrollTo(0, 0);
  }

  /* ─────────────────────────────────────────────
     6. 탭 전환
     ───────────────────────────────────────────── */
  function switchTab(name) {
    var valid = ['gallery', 'order', 'lucky', 'yejeol', 'guestbook'];
    if (valid.indexOf(name) < 0) name = 'gallery';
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
    if (state.tab === 'yejeol' && state.entered) renderPhotoStage();
  }

  function bindEvents() {
    // 입구
    el('enterBtn').addEventListener('click', openTicketModal);
    el('ticketQuickBtn').addEventListener('click', openTicketModal);

    // 티켓 시트
    el('ticketCloseBtn').addEventListener('click', closeTicketModal);
    el('ticketModal').addEventListener('click', function (e) { if (e.target === el('ticketModal')) closeTicketModal(); });
    el('ticketForm').addEventListener('submit', issueTicket);
    el('ticketSaveAgainBtn').addEventListener('click', redownloadTicket);
    el('enterCafeBtn').addEventListener('click', enterCafe);
    el('skipTicketBtn').addEventListener('click', enterCafe);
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
      }
    });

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

      window.__saengka = { state: state, storage: storage };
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
