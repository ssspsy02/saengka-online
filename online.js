/* ════════════════════════════════════════════════════════════════════════
   🌐 온라인 생카 v5.9 — 무료 Firebase 실시간 온라인 (online.js)
   · v5.9: 창 전환(탭 숨김)에도 캐릭터 유지 — visibilitychange 숨김 시 removePresence 금지 · away:true 하트비트 전송 · STALE_MS 120초 · AWAY_STALE_MS(away) 10분 · presenceSeen(로컬 목격 시각) 기준 유예 판정 · 숨김 하트비트 60초 이상 스로틀 · 방 입장/퇴장 훅(onRoom)으로 방명록 방별 분리 지원
   · v5.5: 전시 사진(state.gallery) assets 서브컬렉션(gallery__*) 동기화 · presence 에 음료·쿠키·말풍선(drink/cookie/bubble/bubbleAt) 포함 · isConnected/isOwner 공개 · 2초 스로틀 유지
   · v5.3: 무료 Spark 일일 한도 초과(resource-exhausted · quota) 전용 친절 안내 + 칩 "한도 초과 · 로컬 모드" + 로컬 모드 폴백
   ────────────────────────────────────────────────────────────────────────
   · 온라인 생카 전용 무료 Firebase Spark 프로젝트(saengka-online · 마이룸과 완전 분리, 0원)
   · Firestore 경로 (전용 프로젝트 안 saengka/ 만 사용 — 절대 충돌 없음)
       saengka/{cafeCode}                    → 방 문서 (kind:'saengka', keys:{...}, updatedBy)
       saengka/{cafeCode}/assets/{assetKey}  → 큰 이미지(data URL) 서브컬렉션 (950KB 안전선)
     · 방 코드 형식: XXXX-XXXX (ABCDEFGHJKMNPQRSTUVWXYZ23456789 — 0·O·1·I·L 제외)
     · URL 쿼리 ?cafe=XXXX-XXXX 로 초대 링크 자동 입장 지원
   · 익명 로그인(Anonymous Auth) · 한 방 최대 10명(MAX_PLAYERS)
   · 실시간 동기화 범위
       ① 접속자 아바타·닉네임·좌표·방향 (presence 맵 · 일반 120초 · 자리비움(away) 10분 이상 갱신 없는 유령 자동 정리)
       ② 방명록 메모(guestbook)  ③ 케이크 토퍼(toppers, 공유 배치)
       ④ 카페 설정·문구·테마(meta — 주최자 방 생성 시 동기화 · 큰 이미지는 assets 서브컬렉션)
   · 쓰기 한도 보호 (무료 20,000건/일)
       · 이동 좌표: 변화할 때만 · 최소 2초(2000ms) 간격으로만 전송 · 멈추면 1회 최종 좌표 전송
       · 메타 700ms · 방명록 400ms · 토퍼 400ms 디바운스 · 동일 값이면 쓰지 않음
       · visibilitychange(숨김) 시 삭제하지 않고 away:true 로 유지, 다시 보이면 away:false 즉시 복귀 · pagehide(이탈)/leaveRoom 시에만 즉시 삭제
       · heartbeat 12초 (숨김 상태에서는 60초 이상 간격 스로틀 · presence ts 갱신)
   · 안전장치: 모든 요청 15초 타임아웃 · 오프라인/권한 실패 시 깔끔한 안내 + 로컬 모드 폴백
   · 방 코드를 입력하지 않으면 지금처럼 완전 로컬 모드(IndexedDB)로 100% 동작
   ════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── 상수 ── */
  var ROOM_COLLECTION = 'saengka';
  var SDK_VERSION = '10.14.1';
  var SDK_BASE = 'https://www.gstatic.com/firebasejs/' + SDK_VERSION + '/';
  var SDK_FILES = ['firebase-app-compat.js', 'firebase-firestore-compat.js', 'firebase-auth-compat.js'];
  var REQ_TIMEOUT_MS = 15000;
  var MAX_PLAYERS = 10;
  var STALE_MS = 120000;             /* v5.9 — 25초→120초: 잠시 말을 멈춘 창·느린 네트워크에서도 상대가 사라지지 않게 */
  var AWAY_STALE_MS = 600000;        /* v5.9 — 탭이 숨겨진(away) 접속자는 10분까지 유지: 다른 창 쓰는 동안 캐릭터가 사라져 보이던 버그 수정 */
  var HEARTBEAT_MS = 12000;
  var HEARTBEAT_HIDDEN_MIN_MS = 55000;  /* v5.9 — 탭이 숨겨진 동안 하트비트는 60초 이상 간격으로만 (쓰기 폭주 방지) */
  var PRESENCE_RESEND_MIN_MS = 2500; /* v5.9 — 내 presence 자가 복구 최소 간격 */
  var POS_DEBOUNCE_MS = 2000;
  var META_DEBOUNCE_MS = 700;
  var GUEST_DEBOUNCE_MS = 400;
  var TOPPER_DEBOUNCE_MS = 400;
  var ASSET_MAX_CHARS = 950000;         /* Firestore 문서 1MB 한도 안전선 (data URL 문자열 길이) */
  var GALLERY_PREFIX = 'gallery__';     /* v5.5 · 전시 사진 assets 키 접두어 */
  var GALLERY_MAX = 80;                 /* v5.5 · 전시 사진 최대 동기화 수 */
  var GALLERY_DEBOUNCE_MS = 400;        /* v5.5 · 전시 목록 쓰기 디바운스 */
  var GUEST_MAX = 150;                  /* 방명록 문서에 담는 최대 개수 (문서 1MB 보호) */
  var CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  var CODE_RE = /^[A-Z0-9]{4}-[A-Z0-9]{4}$/;
  /* v5.3 · 무료 Firebase 일일 한도(쓰기 2만·읽기 5만 건) 초과 — Daily Pacific midnight(한국 시간 오후 5시쯤)에 리셋 */
  var QUOTA_MSG = '오늘 무료 온라인 한도가 다 찼어요! 한국 시간 오후 5시쯤 다시 열려요. 지금은 로컬 모드로 계속 구경할 수 있어요 ♡';

  var CFG = (window.SAENGKA_FIREBASE_CONFIG && typeof window.SAENGKA_FIREBASE_CONFIG === 'object') ? window.SAENGKA_FIREBASE_CONFIG : {};
  function configReady() {
    return !!(CFG && String(CFG.apiKey || '').trim() && String(CFG.projectId || '').trim() && String(CFG.appId || '').trim());
  }

  /* ── 내부 상태 ── */
  var hooks = {};
  var sess = null;        /* 현재 연결된 방 세션 */
  var sdkPromise = null;
  var fbPromise = null;
  var state = {
    connecting: false,
    error: '',
    errorQuota: false,      /* v5.3 · 지금 error 가 한도 초과 안내인지 */
    peers: [],
    presenceRaw: {},
    presenceSeen: {},        /* v5.9 · 각 접속자 presence 값의 변화를 내가 목격한 로컬 시각(기기 시계 오차 방어) */
    roomMetaRaw: null,
    guestRaw: [],
    toppersRaw: [],
    galleryRaw: [],
    assets: {},
    myPresence: null,
    lastPos: null,
    lastSentPresenceKey: '',
    lastPresenceSentAt: 0,   /* v5.5 · presence 쓰기 간격 보호(2초 스로틀) 기준 시각 */
    silentAuto: false
  };
  var uiBound = false;

  /* ── 유틸 ── */
  function el(id) { return document.getElementById(id); }
  function notify(msg, ms) {
    if (hooks.toast) { try { hooks.toast(msg, ms); return; } catch (e) {} }
    var t = el('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    if (notify._t) clearTimeout(notify._t);
    notify._t = setTimeout(function () { t.classList.remove('show'); }, ms || 2800);
  }
  function friendly(msg) { var e = new Error(msg); e.saengkaFriendly = true; return e; }
  function hashStr(s) {
    s = String(s == null ? '' : s);
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return ('00000000' + h.toString(16)).slice(-8) + ':' + s.length;
  }
  function safeJsonSig(v) { try { return hashStr(JSON.stringify(v || null)); } catch (e) { return 'err'; } }
  function withTimeout(promise, ms, msg) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var timer = setTimeout(function () {
        if (done) return; done = true;
        reject(friendly(msg || '응답이 15초 넘게 없어요. 인터넷 연결을 확인해 주세요.'));
      }, ms || REQ_TIMEOUT_MS);
      Promise.resolve(promise).then(function (v) {
        if (done) return; done = true; clearTimeout(timer); resolve(v);
      }, function (e) {
        if (done) return; done = true; clearTimeout(timer); reject(e);
      });
    });
  }
  function errCodeOf(err) {
    if (!err) return '';
    return String(err.code || (err._delegate && err._delegate.code) || '');
  }
  function isQuotaErr(err) {
    if (!err) return false;
    if (/resource-exhausted/i.test(errCodeOf(err))) return true;   /* code === 'resource-exhausted' */
    var msg = (err.message) ? err.message : String(err || '');
    return /resource-exhausted|quota/i.test(msg);
  }
  function errText(err) {
    if (err && err.saengkaFriendly) return err.message;
    if (isQuotaErr(err)) return QUOTA_MSG;                        /* v5.3 · 한도 초과 전용 친절 안내 */
    var msg = (err && err.message) ? err.message : String(err || '');
    if (/permission|insufficient|missing or insufficient/i.test(msg)) {
      return '실시간 방 권한이 없어요. Firebase 콘솔에 firestore.rules(saengka 규칙)를 게시했는지 확인해 주세요. 지금은 로컬 모드로 계속 쓸 수 있어요.';
    }
    if (/offline|network|failed to fetch|unavailable|disconnect|timeout|시간/i.test(msg)) {
      return '인터넷 연결이 불안정해요. 잠시 후 다시 시도해 주세요. 지금은 로컬 모드로 계속 동작해요.';
    }
    if (/auth|anonymous/i.test(msg)) {
      return '익명 로그인에 실패했어요. Firebase Authentication에서 익명(Anonymous) 로그인이 켜져 있는지 확인해 주세요.';
    }
    return '온라인 연결에 문제가 생겼어요. 잠시 후 다시 시도해 주세요. 지금은 로컬 모드로 계속 동작해요.';
  }
  function setError(msg, quota) { state.error = msg || ''; state.errorQuota = !!(msg && quota); }
  function normalizeCode(raw) {
    var s = String(raw == null ? '' : raw).toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (s.length > 8) s = s.slice(0, 8);
    if (s.length > 4) return s.slice(0, 4) + '-' + s.slice(4);
    return s;
  }
  function genRoomCode() {
    function block() {
      var s = '';
      for (var i = 0; i < 4; i++) s += CODE_ALPHABET.charAt(Math.floor(Math.random() * CODE_ALPHABET.length));
      return s;
    }
    return block() + '-' + block();
  }
  function trimGuestbook(list) {
    if (!Array.isArray(list)) return [];
    var out = list.filter(function (g) { return g && typeof g === 'object' && g.message; }).map(function (g) {
      return {
        id: String(g.id || '').slice(0, 64),
        nickname: String(g.nickname || '익명').slice(0, 20),
        message: String(g.message || '').slice(0, 200),
        color: ['pink', 'blue', 'cream', 'mint'].indexOf(g.color) >= 0 ? g.color : 'pink',
        createdAt: Number(g.createdAt) || Date.now()
      };
    });
    out.sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
    if (out.length > GUEST_MAX) out = out.slice(out.length - GUEST_MAX);
    return out;
  }
  function trimToppers(list) {
    if (!Array.isArray(list)) return [];
    return list.filter(function (t) { return t && typeof t === 'object' && t.topperId; }).map(function (t) {
      return {
        topperId: String(t.topperId).slice(0, 64),
        x: Math.max(0.05, Math.min(0.95, Number(t.x) || 0.5)),
        y: Math.max(0.06, Math.min(1, Number(t.y) || 0.52)),
        scale: Math.max(60, Math.min(160, Math.round(Number(t.scale) || 100))),
        rot: Math.max(-30, Math.min(30, Math.round(Number(t.rot) || 0)))
      };
    }).slice(0, 8);
  }
  function sanitizeAvatar(a) {
    if (!a || typeof a !== 'object') return null;
    return {
      species: String(a.species || '').slice(0, 24),
      bodyColor: String(a.bodyColor || '').slice(0, 16),
      pointColor: String(a.pointColor || '').slice(0, 16),
      acc: String(a.acc || '').slice(0, 16),
      done: true
    };
  }
  function me() {
    if (hooks.getMe) { try { return hooks.getMe() || {}; } catch (e) {} }
    return {};
  }
  function myPos() {
    if (hooks.getPos) { try { return hooks.getPos() || {}; } catch (e) {} }
    return {};
  }
  function currentPresencePayload() {
    var m = me();
    var p = myPos();
    var drink = (typeof m.drink === 'string' && /^[A-Za-z0-9_-]{1,24}$/.test(m.drink)) ? m.drink : '';
    return {
      nick: String(m.nick || '손님').slice(0, 12),
      avatar: sanitizeAvatar(m.avatar),
      x: Math.round(Number(p.x) || 800),
      y: Math.round(Number(p.y) || 1740),
      dir: ['down', 'left', 'right', 'up'].indexOf(p.dir) >= 0 ? p.dir : 'down',
      /* v5.5 · 타인에게도 보이는 상태 — 남은 음료>0 일 때 음료 id · 쿠키>0 여부 · 말풍선(최대 60자) · 말풍선 시각 */
      drink: drink,
      cookie: !!m.cookie,
      bubble: String(m.bubble == null ? '' : m.bubble).slice(0, 60),
      bubbleAt: Number(m.bubbleAt) || 0,
      away: !!document.hidden,           /* v5.9 — 탭이 숨겨진 상태(다른 창/탭 사용 중) 표시 */
      ts: Date.now()
    };
  }
  function presenceKeyOf(p) {
    if (!p) return '';
    return [p.x, p.y, p.dir, p.nick, JSON.stringify(p.avatar), p.drink, p.cookie ? '1' : '0', p.bubble, p.bubbleAt, p.away ? 1 : 0].join('|');
  }

  /* ── meta 직렬화/복원 (data URL 이미지 → assets 서브컬렉션) ── */
  function assetKeyFor(path) {
    var k = String(path || 'img').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    return ('meta__' + (k || 'img')).slice(0, 120);
  }
  function serializeMeta(meta) {
    var assets = [];
    var seen = {};
    function walk(v, path) {
      if (typeof v === 'string') {
        if (/^data:image\//.test(v)) {
          if (v.length > ASSET_MAX_CHARS) return '';
          var key = assetKeyFor(path);
          var n = 1;
          while (seen[key]) { n++; key = assetKeyFor(path) + '_' + n; }
          seen[key] = 1;
          assets.push({ key: key, v: v });
          return 'assetref:' + key;
        }
        if (v.length > 4000) return v.slice(0, 4000);
        return v;
      }
      if (typeof v === 'number' || typeof v === 'boolean' || v == null) return v;
      if (Array.isArray(v)) {
        return v.map(function (it, i) { return walk(it, (path ? path + '.' : '') + i); });
      }
      if (typeof v === 'object') {
        var o = {};
        Object.keys(v).forEach(function (k) {
          var val = v[k];
          if (typeof val === 'function' || val === undefined) return;
          o[k] = walk(val, (path ? path + '.' : '') + k);
        });
        return o;
      }
      return null;
    }
    var small = walk(meta || {}, '');
    return { small: small, assets: assets };
  }
  function resolveAssets(v, assetMap) {
    if (typeof v === 'string') {
      if (v.indexOf('assetref:') === 0) {
        var k = v.slice(9);
        return (assetMap && typeof assetMap[k] === 'string') ? assetMap[k] : '';
      }
      return v;
    }
    if (Array.isArray(v)) return v.map(function (it) { return resolveAssets(it, assetMap); });
    if (v && typeof v === 'object') {
      var o = {};
      Object.keys(v).forEach(function (k) { o[k] = resolveAssets(v[k], assetMap); });
      return o;
    }
    return v;
  }
  function collectAssetRefs(v, out) {
    if (typeof v === 'string') {
      if (v.indexOf('assetref:') === 0) out.push(v.slice(9));
    } else if (Array.isArray(v)) {
      v.forEach(function (it) { collectAssetRefs(it, out); });
    } else if (v && typeof v === 'object') {
      Object.keys(v).forEach(function (k) { collectAssetRefs(v[k], out); });
    }
    return out;
  }
  /* ── v5.5 · 전시 사진(gallery) 직렬화/복원 — 이미지는 assets gallery__* 로 분리, 방 문서엔 짧은 메타만 ── */
  function galleryKeyFor(item, i) {
    var base = String((item && item.id) || ('g' + i)).replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    return (GALLERY_PREFIX + (base || ('g' + i))).slice(0, 120);
  }
  function serializeGallery(list) {
    var assets = [], small = [], seen = {};
    (Array.isArray(list) ? list : []).slice(0, GALLERY_MAX).forEach(function (it, i) {
      if (!it || typeof it !== 'object') return;
      var src = typeof it.src === 'string' ? it.src : '';
      var out = {
        id: String(it.id || ('g-' + i)).slice(0, 80),
        src: '',
        caption: String(it.caption || '').slice(0, 50),
        order: Number(it.order) || (i + 1),
        addedAt: Number(it.addedAt) || 0,
        custom: !!it.custom
      };
      if (/^data:image\//.test(src)) {
        if (src.length > ASSET_MAX_CHARS) return;   /* 950k 초과 이미지는 문서 보호를 위해 건너뜀 (앱에서 미리 축소) */
        var key = galleryKeyFor(it, i), n = 1;
        while (seen[key]) { n++; key = galleryKeyFor(it, i) + '_' + n; }
        seen[key] = 1;
        assets.push({ key: key, v: src });
        out.src = 'assetref:' + key;
      } else {
        out.src = src.slice(0, 4000);
      }
      small.push(out);
    });
    return { small: small, assets: assets };
  }
  function resolveGallery(rawList, assetMap) {
    if (!Array.isArray(rawList)) return [];
    var out = [];
    rawList.forEach(function (it, i) {
      if (!it || typeof it !== 'object') return;
      var src = typeof it.src === 'string' ? it.src : '';
      if (src.indexOf('assetref:') === 0) {
        var k = src.slice(9);
        src = (assetMap && typeof assetMap[k] === 'string') ? assetMap[k] : '';
      }
      if (!src) return;
      out.push({
        id: String(it.id || ('g-' + Date.now() + '-' + i)),
        src: src,
        caption: String(it.caption || '').slice(0, 50),
        order: Number(it.order) || (i + 1),
        addedAt: Number(it.addedAt) || Date.now(),
        custom: !!it.custom
      });
    });
    out.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    return out.slice(0, GALLERY_MAX);
  }
  function galleryRefsReady(rawList) {
    var ok = true;
    (Array.isArray(rawList) ? rawList : []).forEach(function (it) {
      if (it && typeof it.src === 'string' && it.src.indexOf('assetref:') === 0) {
        if (typeof state.assets[it.src.slice(9)] !== 'string') ok = false;
      }
    });
    return ok;
  }
  function gallerySig(rawList) {
    var refs = [];
    (Array.isArray(rawList) ? rawList : []).forEach(function (it) {
      if (it && typeof it.src === 'string' && it.src.indexOf('assetref:') === 0) refs.push(it.src.slice(9));
    });
    var fp = refs.map(function (k) {
      var v = state.assets[k];
      return k + '=' + (typeof v === 'string' ? (v.length + ':' + v.slice(-24)) : '∅');
    }).join('|');
    return hashStr(JSON.stringify(rawList || []) + '|' + fp);
  }

  function assetsFingerprint(rawMeta) {
    var refs = collectAssetRefs(rawMeta, []);
    return refs.map(function (k) {
      var v = state.assets[k];
      return k + '=' + (typeof v === 'string' ? (v.length + ':' + v.slice(-24)) : '∅');
    }).join('|');
  }
  function metaSig(rawMeta) {
    var s = '';
    try { s = JSON.stringify(rawMeta); } catch (e) { s = 'err'; }
    return hashStr(s + '|' + assetsFingerprint(rawMeta));
  }

  /* ── Firebase SDK 불러오기 / 익명 로그인 ── */
  function sdkReady() {
    return !!(window.firebase && typeof window.firebase.initializeApp === 'function' && window.firebase.firestore && window.firebase.auth);
  }
  function loadSdk() {
    if (sdkReady()) return Promise.resolve();
    if (sdkPromise) return sdkPromise;
    sdkPromise = new Promise(function (resolve, reject) {
      var i = 0;
      function next() {
        if (sdkReady()) { resolve(); return; }
        if (i >= SDK_FILES.length) { reject(new Error('Firebase SDK를 불러오지 못했어요.')); return; }
        var url = SDK_BASE + SDK_FILES[i++];
        try {
          var s = document.createElement('script');
          s.src = url;
          s.async = false;
          var settled = false;
          var st = setTimeout(function () {
            if (settled) return; settled = true;
            reject(friendly('Firebase SDK를 불러오는 데 15초 넘게 걸려요. 인터넷 연결을 확인해 주세요.'));
          }, REQ_TIMEOUT_MS);
          s.onload = function () { if (settled) return; settled = true; clearTimeout(st); next(); };
          s.onerror = function () { if (settled) return; settled = true; clearTimeout(st); reject(friendly('Firebase SDK를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.')); };
          document.head.appendChild(s);
        } catch (e) { reject(e); }
      }
      next();
    });
    sdkPromise.then(null, function () { sdkPromise = null; });
    return sdkPromise;
  }
  function ensureFirebase() {
    if (fbPromise) return fbPromise;
    fbPromise = new Promise(function (resolve, reject) {
      loadSdk().then(function () {
        try {
          var fb = window.firebase;
          if (!fb.apps || !fb.apps.length) fb.initializeApp(CFG);
          var auth = fb.auth();
          var db = fb.firestore();
          var cur = auth.currentUser;
          if (cur && cur.uid) { resolve({ uid: cur.uid, db: db, auth: auth }); return; }
          withTimeout(Promise.resolve(auth.signInAnonymously()), REQ_TIMEOUT_MS, '익명 로그인 응답이 15초 넘게 없어요. 인터넷 연결을 확인해 주세요.').then(function (cred) {
            var u = (cred && cred.user) || auth.currentUser;
            if (!u || !u.uid) { reject(new Error('anonymous auth failed')); return; }
            resolve({ uid: u.uid, db: db, auth: auth });
          }, reject);
        } catch (e) { reject(e); }
      }, reject);
    });
    fbPromise.then(null, function () { fbPromise = null; });
    return fbPromise;
  }

  /* ── 방 문서 만들기 / 입장 ── */
  function createRoom() {
    if (state.connecting) return Promise.resolve(false);
    if (!configReady()) { setError('Firebase 설정(firebase-config.js)이 비어 있어 지금은 로컬 모드로 동작해요.'); renderUI(); return Promise.resolve(false); }
    if (sess && sess.joined) { notify('이미 온라인 방에 접속 중이에요 · 방 코드 ' + sess.code); return Promise.resolve(true); }
    state.connecting = true; setError(''); renderUI();
    var fbRef = null;
    return ensureFirebase().then(function (fb) {
      fbRef = fb;
      return tryCreateRoom(fb, 0);
    }).then(function (code) {
      state.connecting = false;
      attach(fbRef, code, { created: true });
      notify('🎉 방을 만들었어요! 방 코드 ' + code + ' · 링크를 복사해 친구를 초대해 보세요 ♡', 3600);
      return true;
    }).catch(function (err) {
      state.connecting = false;
      var q = isQuotaErr(err);
      setError(errText(err), q); renderUI();
      notify(q ? errText(err) : ('방을 만들지 못했어요 — ' + errText(err)), 4200);
      return false;
    });
  }
  function tryCreateRoom(fb, attempt) {
    var code = genRoomCode();
    var ref = fb.db.collection(ROOM_COLLECTION).doc(code);
    return withTimeout(ref.get(), REQ_TIMEOUT_MS, '방 코드를 확인하는 데 15초 넘게 걸렸어요.').then(function (snap) {
      if (snap && snap.exists) {
        if (attempt < 5) return tryCreateRoom(fb, attempt + 1);
        throw friendly('방 코드를 만들지 못했어요. 잠시 후 다시 시도해 주세요.');
      }
      var meta = hooks.getMeta ? hooks.getMeta() : {};
      var ser = serializeMeta(meta || {});
      var gal = serializeGallery(hooks.getGallery ? hooks.getGallery() : []);
      var guest = trimGuestbook(hooks.getGuestbook ? hooks.getGuestbook() : []);
      var toppers = trimToppers(hooks.getToppers ? hooks.getToppers() : []);
      var my = currentPresencePayload();
      var presence = {}; presence[fb.uid] = my;
      var now = Date.now();
      var keys = { owner: fb.uid, meta: ser.small, gallery: gal.small, guestbook: guest, toppers: toppers, presence: presence, createdAt: now, ver: 1 };
      var data = { kind: 'saengka', keys: keys, updatedAt: now, updatedBy: fb.uid };
      return withTimeout(ref.set(data), REQ_TIMEOUT_MS, '방을 만드는 데 15초 넘게 걸렸어요. 다시 시도해 주세요.').then(function () {
        /* 방 문서 먼저 만든 뒤, 큰 이미지(assets) 업로드 — meta 이미지 + 전시 사진(gallery__*) */
        state.myPresence = my;
        return uploadAssetList(ref.collection('assets'), fb.uid, ser.assets.concat(gal.assets)).then(function (uploadedSigs) {
          return {
            code: code,
            metaSig: hashStr(JSON.stringify(ser.small) + '|' + assetSigOf(ser.assets)),
            gallerySig: gallerySig(gal.small),
            uploadedSigs: uploadedSigs
          };
        });
      });
    }).then(function (res) {
      createRoom._pending = res;
      return res.code;
    });
  }
  function assetSigOf(assets) {
    return (assets || []).map(function (a) { return a.key + '=' + hashStr(a.v.length + ':' + a.v.slice(0, 32) + a.v.slice(-32)); }).join('|');
  }
  function uploadAssetList(assetsCol, uid, assets) {
    var uploaded = {};
    var chain = Promise.resolve();
    (assets || []).forEach(function (a) {
      chain = chain.then(function () {
        return withTimeout(
          assetsCol.doc(a.key).set({ k: a.key, v: a.v, t: Date.now(), by: uid }),
          REQ_TIMEOUT_MS, '이미지를 올리는 데 15초 넘게 걸렸어요.'
        ).then(function () { uploaded[a.key] = hashStr(a.v.length + ':' + a.v.slice(0, 32) + a.v.slice(-32)); });
      });
    });
    return chain.then(function () { return uploaded; });
  }

  function joinRoom(rawCode, opts) {
    opts = opts || {};
    var auto = !!opts.auto;
    var code = normalizeCode(rawCode);
    if (!CODE_RE.test(code)) {
      setError('방 코드는 XXXX-XXXX 형식 8자리예요. (예: ABCD-2345)');
      renderUI();
      if (!auto) notify('방 코드를 확인해 주세요 (예: ABCD-2345)');
      return Promise.resolve(false);
    }
    if (state.connecting) return Promise.resolve(false);
    if (sess && sess.joined && sess.code === code) { if (!auto) { notify('이미 이 방에 접속 중이에요'); } return Promise.resolve(true); }
    if (!configReady()) {
      setError('Firebase 설정(firebase-config.js)이 비어 있어 지금은 로컬 모드로 동작해요.');
      renderUI();
      return Promise.resolve(false);
    }
    state.connecting = true; setError(''); renderUI();
    var fbRef = null;
    return ensureFirebase().then(function (fb) {
      fbRef = fb;
      var ref = fb.db.collection(ROOM_COLLECTION).doc(code);
      return withTimeout(ref.get(), REQ_TIMEOUT_MS, '방에 연결하는 데 15초 넘게 걸렸어요. 다시 시도해 주세요.').then(function (snap) {
        if (!snap || !snap.exists) throw friendly('방을 찾지 못했어요. 코드를 다시 확인해 주세요.');
        var data = snap.data() || {};
        if (data.kind && data.kind !== 'saengka') throw friendly('이 코드는 온라인 생카 방이 아니에요.');
        var pres = (data.keys && data.keys.presence && typeof data.keys.presence === 'object') ? data.keys.presence : {};
        var now = Date.now();
        var active = 0;
        Object.keys(pres).forEach(function (u) {
          if (u === fb.uid) return;
          if (pres[u] && (now - (Number(pres[u].ts) || 0)) <= (pres[u].away ? AWAY_STALE_MS : STALE_MS)) active++;
        });
        if (active >= MAX_PLAYERS) throw friendly('현재 카페가 가득 찼어요 (최대 10명)');
        state.connecting = false;
        attach(fb, code, { created: false });
        notify((auto ? '🔗 초대 링크로 입장했어요! ' : '🌐 온라인 방에 입장했어요! ') + '방 코드 ' + code, 3400);
        return true;
      });
    }).catch(function (err) {
      state.connecting = false;
      var q = isQuotaErr(err);
      setError(errText(err), q); renderUI();
      notify(q ? errText(err) : ((auto ? '초대 링크로 입장하지 못했어요 — ' : '입장하지 못했어요 — ') + errText(err)), 4200);
      return false;
    });
  }

  /* ── 방 세션 연결/해제 ── */
  function callRoomHook(joined) {
    /* v5.9 · 방 입장/전환/퇴장을 app.js 에 알린다 (방명록 방별 분리 — 온라인 방은 그 방의 원격 방명록만 사용) */
    try {
      if (!hooks.onRoom) return;
      if (joined && sess) hooks.onRoom({ joined: true, code: sess.code, uid: sess.uid, created: !!sess.creating, owner: sess.owner || '' });
      else hooks.onRoom({ joined: false, code: '', uid: '', created: false, owner: '' });
    } catch (e) { console.warn('[saengka-online] onRoom', e); }
  }
  function attach(fb, code, opts) {
    /* v5.9 · 다른 방으로 바로 전환하는 경우, 이전 방의 내 presence 정리 */
    if (sess && sess.joined && sess.code !== code) { try { removePresence(); } catch (e) {} }
    detachSession(true);
    var roomRef = fb.db.collection(ROOM_COLLECTION).doc(code);
    sess = {
      uid: fb.uid, db: fb.db, code: code, roomRef: roomRef,
      assetsCol: roomRef.collection('assets'),
      unsubs: [], joined: true, owner: '', listenFail: 0,
      lastMetaSig: '', lastGuestSig: '', lastToppersSig: '', lastGallerySig: '',
      uploadedSig: {}, metaTimer: null, guestTimer: null, topperTimer: null, galleryTimer: null, posTimer: null, heartbeat: null,
      pendingMeta: null, pendingGuest: null, pendingToppers: null, pendingGallery: null, lastPruneAt: 0, applyTimer: null,
      creating: !!(opts && opts.created)
    };
    if (opts && opts.created && createRoom._pending && createRoom._pending.code === code) {
      sess.lastMetaSig = createRoom._pending.metaSig;
      sess.lastGallerySig = createRoom._pending.gallerySig || '';
      sess.uploadedSig = createRoom._pending.uploadedSigs || {};
      sess.owner = fb.uid;
      createRoom._pending = null;
    }
    state.assets = {};
    state.peers = [];
    state.roomMetaRaw = null; state.guestRaw = []; state.toppersRaw = []; state.galleryRaw = []; state.presenceRaw = {};
    state.presenceSeen = {};
    state.myPresence = currentPresencePayload();
    callRoomHook(true);
    try {
      sess.unsubs.push(sess.roomRef.onSnapshot(onRoomSnap, onListenErr));
      sess.unsubs.push(sess.assetsCol.onSnapshot(onAssetsSnap, onListenErr));
    } catch (e) {
      failHard(e);
      return;
    }
    /* 입장 즉시 내 presence 기록 (생성 직후엔 이미 있으므로 ts 만 갱신) */
    sendPresenceNow(true);
    if (sess.heartbeat) clearInterval(sess.heartbeat);
    sess.heartbeat = setInterval(function () {
      if (!sess || !sess.joined) return;
      /* v5.9 — 창을 내려도(다른 창·탭 사용) 하트비트를 멈추지 않는다 (away:true 포함).
         숨김 상태에서는 60초 이상 간격으로만 보내 쓰기 폭주를 막고, 10분 유예(AWAY_STALE_MS) 안에서
         상대 화면에 캐릭터가 계속 남아 있게 한다. */
      if (document.hidden && (Date.now() - (state.lastPresenceSentAt || 0)) < HEARTBEAT_HIDDEN_MIN_MS) return;
      sendPresenceNow(true);
    }, HEARTBEAT_MS);
    renderUI();
  }
  function detachSession(keepState) {
    if (!sess) return;
    try { sess.unsubs.forEach(function (u) { try { u(); } catch (e) {} }); } catch (e) {}
    if (sess.heartbeat) clearInterval(sess.heartbeat);
    ['metaTimer', 'guestTimer', 'topperTimer', 'galleryTimer', 'posTimer', 'applyTimer'].forEach(function (k) { if (sess[k]) { clearTimeout(sess[k]); sess[k] = null; } });
    sess = null;
    if (!keepState) {
      state.peers = []; state.presenceRaw = {}; state.presenceSeen = {}; state.roomMetaRaw = null; state.guestRaw = []; state.toppersRaw = []; state.galleryRaw = []; state.assets = {};
      state.lastSentPresenceKey = '';
      state.lastPresenceSentAt = 0;
    }
  }
  function failHard(err) {
    var msg = errText(err);
    var q = isQuotaErr(err) || msg === QUOTA_MSG;
    detachSession(false);
    callRoomHook(false);
    state.connecting = false;
    setError(msg, q);
    renderUI();
    if (hooks.onPeers) { try { hooks.onPeers([]); } catch (e) {} }
    if (!state.silentAuto) notify(msg, 4500);
    state.silentAuto = false;
  }
  function leaveRoom(silent) {
    var was = sess;
    var wasJoined = !!(was && was.joined);
    if (wasJoined) { try { removePresence(); } catch (e) {} }
    detachSession(false);
    if (wasJoined) callRoomHook(false);
    state.connecting = false;
    setError('');
    if (hooks.onPeers) { try { hooks.onPeers([]); } catch (e) {} }
    renderUI();
    if (!silent) notify('온라인 방에서 나왔어요. 이제 로컬 모드로 동작해요.');
  }

  /* ── 스냅샷 수신 ── */
  function onRoomSnap(snap) {
    if (!sess) return;
    if (!snap || !snap.exists) {
      failHard(friendly('방이 사라졌어요. 다시 방을 만들거나 코드로 입장해 주세요.'));
      return;
    }
    var data = snap.data() || {};
    if (data.kind && data.kind !== 'saengka') { failHard(friendly('이 코드는 온라인 생카 방이 아니에요.')); return; }
    var keys = (data.keys && typeof data.keys === 'object') ? data.keys : {};
    if (keys.owner) sess.owner = String(keys.owner);
    if (sess.creating && !keys.owner) sess.owner = sess.uid;
    state.roomMetaRaw = (keys.meta && typeof keys.meta === 'object') ? keys.meta : state.roomMetaRaw;
    state.guestRaw = Array.isArray(keys.guestbook) ? keys.guestbook : [];
    state.toppersRaw = Array.isArray(keys.toppers) ? keys.toppers : [];
    state.galleryRaw = Array.isArray(keys.gallery) ? keys.gallery : [];
    state.presenceRaw = (keys.presence && typeof keys.presence === 'object') ? keys.presence : {};
    sess.listenFail = 0;
    scheduleApply();
    updatePeersFromPresence();
    renderUI();
  }
  function onAssetsSnap(snap) {
    if (!sess) return;
    var map = {};
    try {
      snap.forEach(function (doc) {
        var d = doc.data() || {};
        if (typeof d.v === 'string') map[doc.id] = d.v;
      });
    } catch (e) {}
    state.assets = map;
    scheduleApply();
  }
  function onListenErr(err) {
    if (!sess) return;
    if (isQuotaErr(err)) { failHard(err); return; }   /* v5.3 · 한도 초과는 재시도 없이 바로 로컬 모드 폴백 */
    var msg = (err && err.message) ? err.message : String(err || '');
    if (/permission|insufficient/i.test(msg)) { failHard(err); return; }
    sess.listenFail++;
    if (sess.listenFail >= 3) { failHard(err); return; }
    setError('연결을 다시 시도하는 중이에요…');
    renderUI();
    var s = sess;
    setTimeout(function () {
      if (!sess || sess !== s) return;
      try {
        s.unsubs.forEach(function (u) { try { u(); } catch (e) {} });
        s.unsubs = [];
        s.unsubs.push(s.roomRef.onSnapshot(onRoomSnap, onListenErr));
        s.unsubs.push(s.assetsCol.onSnapshot(onAssetsSnap, onListenErr));
      } catch (e) {}
    }, 3000);
  }
  function scheduleApply() {
    if (!sess) return;
    if (sess.applyTimer) return;
    sess.applyTimer = setTimeout(function () {
      if (!sess) return;
      sess.applyTimer = null;
      applyRemote();
    }, 100);
  }
  function applyRemote() {
    if (!sess) return;
    /* ① 카페 설정·문구·테마 (meta) — 에셋까지 해석해서 전달 */
    if (state.roomMetaRaw) {
      var sig = metaSig(state.roomMetaRaw);
      if (sig !== sess.lastMetaSig) {
        sess.lastMetaSig = sig;
        var resolved = resolveAssets(state.roomMetaRaw, state.assets);
        try { if (hooks.applyMeta) hooks.applyMeta(resolved); } catch (e) { console.warn('[saengka-online] applyMeta', e); }
      }
    }
    /* ② 방명록 */
    var gsig = safeJsonSig(state.guestRaw);
    if (gsig !== sess.lastGuestSig) {
      sess.lastGuestSig = gsig;
      try { if (hooks.applyGuestbook) hooks.applyGuestbook(state.guestRaw || []); } catch (e) { console.warn('[saengka-online] applyGuestbook', e); }
    }
    /* ③ 케이크 토퍼 배치 */
    var tsig = safeJsonSig(state.toppersRaw);
    if (tsig !== sess.lastToppersSig) {
      sess.lastToppersSig = tsig;
      try { if (hooks.applyToppers) hooks.applyToppers(state.toppersRaw || []); } catch (e) { console.warn('[saengka-online] applyToppers', e); }
    }
    /* ④ v5.5 · 전시 사진 (assetref → assets 해석해서 전달) — 참조 이미지가 아직 도착 전이면 다음 assets 스냅샷을 기다린다 */
    var galSig = gallerySig(state.galleryRaw);
    if (galSig !== sess.lastGallerySig && galleryRefsReady(state.galleryRaw)) {
      sess.lastGallerySig = galSig;
      var resolvedGal = resolveGallery(state.galleryRaw || [], state.assets);
      try { if (hooks.applyGallery) hooks.applyGallery(resolvedGal); } catch (e) { console.warn('[saengka-online] applyGallery', e); }
    }
  }

  /* ── 호스트 설정(meta) 쓰기 ── */
  function isHostOrOpen() { return !!(sess && (!sess.owner || sess.owner === sess.uid)); }
  function pushMeta(meta) {
    if (!sess || !sess.joined || !meta) return;
    if (!isHostOrOpen()) return;   /* 카페 설정은 주최자(방 만든 사람)만 동기화 */
    sess.pendingMeta = meta;
    if (sess.metaTimer) clearTimeout(sess.metaTimer);
    sess.metaTimer = setTimeout(function () {
      if (!sess) return;
      sess.metaTimer = null;
      flushMeta();
    }, META_DEBOUNCE_MS);
  }
  function flushMeta() {
    if (!sess || !sess.joined || !sess.pendingMeta) return;
    var meta = sess.pendingMeta; sess.pendingMeta = null;
    var ser = serializeMeta(meta);
    var sig = hashStr(JSON.stringify(ser.small) + '|' + assetSigOf(ser.assets));
    if (sig === sess.lastMetaSig) return;
    var s = sess;
    var toUpload = ser.assets.filter(function (a) {
      return s.uploadedSig[a.key] !== hashStr(a.v.length + ':' + a.v.slice(0, 32) + a.v.slice(-32));
    });
    s.lastMetaSig = sig;
    var chain = Promise.resolve();
    toUpload.forEach(function (a) {
      chain = chain.then(function () {
        if (!sess || sess !== s) throw friendly('방 연결이 끊겼어요.');
        return withTimeout(s.assetsCol.doc(a.key).set({ k: a.key, v: a.v, t: Date.now(), by: s.uid }), REQ_TIMEOUT_MS, '이미지를 올리는 데 15초 넘게 걸렸어요.')
          .then(function () { s.uploadedSig[a.key] = hashStr(a.v.length + ':' + a.v.slice(0, 32) + a.v.slice(-32)); });
      });
    });
    chain.then(function () {
      if (!sess || sess !== s) return;
      return withTimeout(s.roomRef.update({ 'keys.meta': ser.small, updatedBy: s.uid, updatedAt: Date.now() }), REQ_TIMEOUT_MS, '카페 설정을 저장하는 데 15초 넘게 걸렸어요.');
    }).catch(function (err) {
      if (sess !== s) return;
      s.lastMetaSig = '';
      if (isQuotaErr(err)) { failHard(err); return; }
      setError(errText(err)); renderUI();
      notify('카페 설정을 온라인에 올리지 못했어요 — ' + errText(err), 3800);
    });
  }

  /* ── 방명록 · 토퍼 쓰기 ── */
  function pushGuestbook(list) {
    if (!sess || !sess.joined) return;
    sess.pendingGuest = trimGuestbook(list);
    if (sess.guestTimer) clearTimeout(sess.guestTimer);
    sess.guestTimer = setTimeout(function () {
      if (!sess) return;
      sess.guestTimer = null;
      var g = sess.pendingGuest; sess.pendingGuest = null;
      var sig = safeJsonSig(g);
      if (sig === sess.lastGuestSig) return;
      var s = sess;
      s.lastGuestSig = sig;
      withTimeout(s.roomRef.update({ 'keys.guestbook': g, updatedBy: s.uid, updatedAt: Date.now() }), REQ_TIMEOUT_MS, '방명록을 저장하는 데 15초 넘게 걸렸어요.')
        .catch(function (err) { if (sess === s) { s.lastGuestSig = ''; if (isQuotaErr(err)) { failHard(err); return; } setError(errText(err)); renderUI(); } });
    }, GUEST_DEBOUNCE_MS);
  }
  function pushToppers(list) {
    if (!sess || !sess.joined) return;
    sess.pendingToppers = trimToppers(list);
    if (sess.topperTimer) clearTimeout(sess.topperTimer);
    sess.topperTimer = setTimeout(function () {
      if (!sess) return;
      sess.topperTimer = null;
      var t = sess.pendingToppers; sess.pendingToppers = null;
      var sig = safeJsonSig(t);
      if (sig === sess.lastToppersSig) return;
      var s = sess;
      s.lastToppersSig = sig;
      withTimeout(s.roomRef.update({ 'keys.toppers': t, updatedBy: s.uid, updatedAt: Date.now() }), REQ_TIMEOUT_MS, '토퍼를 저장하는 데 15초 넘게 걸렸어요.')
        .catch(function (err) { if (sess === s) { s.lastToppersSig = ''; if (isQuotaErr(err)) { failHard(err); return; } setError(errText(err)); renderUI(); } });
    }, TOPPER_DEBOUNCE_MS);
  }

  /* ── v5.5 · 전시 사진(gallery) 쓰기 — 주최자만, 큰 이미지는 assets gallery__* 로 분리 ── */
  function pushGallery(list) {
    if (!sess || !sess.joined) return;
    if (!isHostOrOpen()) return;
    sess.pendingGallery = Array.isArray(list) ? list : [];
    if (sess.galleryTimer) clearTimeout(sess.galleryTimer);
    sess.galleryTimer = setTimeout(function () {
      if (!sess) return;
      sess.galleryTimer = null;
      flushGallery();
    }, GALLERY_DEBOUNCE_MS);
  }
  function flushGallery() {
    if (!sess || !sess.joined || !sess.pendingGallery) return;
    var list = sess.pendingGallery; sess.pendingGallery = null;
    var ser = serializeGallery(list);
    var sig = hashStr(JSON.stringify(ser.small));   /* 참조만 비교 — 이미지 내용은 uploadedSig 로 판단 */
    if (sig === sess.lastGallerySig) return;
    var s = sess;
    var toUpload = ser.assets.filter(function (a) {
      return s.uploadedSig[a.key] !== hashStr(a.v.length + ':' + a.v.slice(0, 32) + a.v.slice(-32));
    });
    s.lastGallerySig = sig;
    var chain = Promise.resolve();
    toUpload.forEach(function (a) {
      chain = chain.then(function () {
        if (!sess || sess !== s) throw friendly('방 연결이 끊겼어요.');
        return withTimeout(s.assetsCol.doc(a.key).set({ k: a.key, v: a.v, t: Date.now(), by: s.uid }), REQ_TIMEOUT_MS, '전시 사진을 올리는 데 15초 넘게 걸렸어요.')
          .then(function () { s.uploadedSig[a.key] = hashStr(a.v.length + ':' + a.v.slice(0, 32) + a.v.slice(-32)); });
      });
    });
    chain.then(function () {
      if (!sess || sess !== s) return;
      return withTimeout(s.roomRef.update({ 'keys.gallery': ser.small, updatedBy: s.uid, updatedAt: Date.now() }), REQ_TIMEOUT_MS, '전시 사진 목록을 저장하는 데 15초 넘게 걸렸어요.');
    }).catch(function (err) {
      if (sess !== s) return;
      s.lastGallerySig = '';
      if (isQuotaErr(err)) { failHard(err); return; }
      setError(errText(err)); renderUI();
      notify('전시 사진을 온라인에 올리지 못했어요 — ' + errText(err), 3800);
    });
  }

  /* ── 접속자 presence ── */
  function sendPresenceNow(force) {
    if (!sess || !sess.joined) return;
    var payload = currentPresencePayload();
    state.myPresence = payload;
    var key = presenceKeyOf(payload);
    if (!force && key === state.lastSentPresenceKey) return;
    state.lastSentPresenceKey = key;
    state.lastPresenceSentAt = Date.now();
    var patch = {};
    patch['keys.presence.' + sess.uid] = payload;
    patch.updatedBy = sess.uid;
    patch.updatedAt = payload.ts;
    withTimeout(sess.roomRef.update(patch), REQ_TIMEOUT_MS, '접속 정보를 보내는 데 15초 넘게 걸렸어요.')
      .catch(function (err) {
        state.lastSentPresenceKey = '';
        var msg = (err && err.message) ? err.message : String(err || '');
        if (/permission|insufficient/i.test(msg) || isQuotaErr(err)) { failHard(err); return; }
        setError(errText(err)); renderUI();
      });
    updatePeersFromPresence();
  }
  function removePresence() {
    if (!sess) return;
    var s = sess;
    try {
      if (!window.firebase || !window.firebase.firestore || !window.firebase.firestore.FieldValue) return;
      var patch = {};
      patch['keys.presence.' + s.uid] = window.firebase.firestore.FieldValue.delete();
      patch.updatedBy = s.uid;
      patch.updatedAt = Date.now();
      s.roomRef.update(patch).catch(function () {});
    } catch (e) {}
  }
  function updatePos(x, y, dir) {
    var nx = Number(x) || 0, ny = Number(y) || 0;
    var nd = (dir === 'left' || dir === 'right' || dir === 'up' || dir === 'down') ? dir : 'down';
    var prev = state.lastPos;
    state.lastPos = { x: nx, y: ny, dir: nd };
    if (!sess || !sess.joined) return;
    if (prev && Math.abs(prev.x - nx) < 1 && Math.abs(prev.y - ny) < 1 && prev.dir === nd) return;
    /* 2초 스로틀 + 정지 시 1회 최종 좌표(마지막 변경 후 2초 뒤 타이머가 전송) */
    if (sess.posTimer) return;
    sess.posTimer = setTimeout(function () {
      if (!sess) return;
      sess.posTimer = null;
      sendPresenceNow(false);
      /* 타이머가 도는 동안 또 움직였다면 다음 2초 창을 예약 (꼬리 전송) */
      if (state.lastPos) {
        var mpNow = currentPresencePayload();
        var mk = presenceKeyOf(mpNow);
        if (mk !== state.lastSentPresenceKey && sess && !sess.posTimer) {
          sess.posTimer = setTimeout(function () { if (!sess) return; sess.posTimer = null; sendPresenceNow(false); }, POS_DEBOUNCE_MS);
        }
      }
    }, POS_DEBOUNCE_MS);
  }
  /* v5.5 · 상태 변경(말풍선·음료·쿠키·닉네임) 알림 — 2초 쓰기 스로틀을 절대 깨지 않고 예약한다 */
  function requestPresence() {
    if (!sess || !sess.joined) return;
    if (sess.posTimer) return;   /* 예약된 전송이 있으면 그 안에 최신 payload 가 함께 나간다 */
    var wait = Math.max(0, POS_DEBOUNCE_MS - (Date.now() - (state.lastPresenceSentAt || 0)));
    sess.posTimer = setTimeout(function () {
      if (!sess) return;
      sess.posTimer = null;
      sendPresenceNow(false);
    }, wait);
  }
  function refreshMe() { requestPresence(); }
  /* v5.9 — 신선도 판정은 '원격 ts 와 내 Date.now() 의 차이'가 아니라
     '그 접속자의 presence 값이 마지막으로 바뀐 걸 내가 목격한 로컬 시각(presenceSeen.at)' 기준.
     → 휴대폰 시계가 PC와 120초 이상 어긋나도(앞서든 뒤서든) 상대가 사라지지 않는다. */
  function presenceEntrySig(p) {
    try {
      return JSON.stringify([p.nick, p.avatar, p.x, p.y, p.dir, p.drink, p.cookie ? 1 : 0, p.bubble, p.bubbleAt, p.away ? 1 : 0, p.ts]);
    } catch (e) { return 'e'; }
  }
  function updatePeersFromPresence() {
    var now = Date.now();
    var pres = state.presenceRaw || {};
    var meUid = sess ? sess.uid : '';
    var list = [];
    var selfEntry = null;
    var stale = [];
    var seen = state.presenceSeen;
    Object.keys(seen).forEach(function (u) { if (!pres[u]) delete seen[u]; });
    Object.keys(pres).forEach(function (uid) {
      var p = pres[uid];
      if (!p || typeof p !== 'object') return;
      var ts = Number(p.ts) || 0;
      var sig = presenceEntrySig(p);
      var rec = seen[uid];
      if (!rec || rec.sig !== sig) { rec = seen[uid] = { sig: sig, at: now }; }
      /* v5.9 — 탭을 내려 둔(away) 접속자는 10분, 일반 접속자는 120초까지 유령으로 본다.
         다른 창을 쓰는 동안 브라우저가 타이머를 늦추거나 멈춤해도 캐릭터가 사라져 보이지 않는다.
         (presenceSeen = 내가 목격한 로컬 시각 기준 → 기기 시계 오차 방어도 그대로) */
      var limit = p.away ? AWAY_STALE_MS : STALE_MS;
      if (now - rec.at > limit) { if (uid !== meUid) stale.push(uid); return; }
      if (uid === meUid) return;
      list.push({
        uid: uid, nick: String(p.nick || '손님').slice(0, 12), avatar: sanitizeAvatar(p.avatar),
        x: Number(p.x) || 800, y: Number(p.y) || 1740, dir: p.dir || 'down',
        drink: (typeof p.drink === 'string' && /^[A-Za-z0-9_-]{1,24}$/.test(p.drink)) ? p.drink : '',
        cookie: !!p.cookie,
        bubble: String(p.bubble == null ? '' : p.bubble).slice(0, 60),
        bubbleAt: Number(p.bubbleAt) || 0,
        away: !!p.away,
        ts: ts, seenAt: rec.at, isMe: false
      });
    });
    if (meUid) {
      var mp = state.myPresence || currentPresencePayload();
      selfEntry = {
        uid: meUid, nick: String(mp.nick || '손님').slice(0, 12), avatar: sanitizeAvatar(mp.avatar),
        x: Number(mp.x) || 800, y: Number(mp.y) || 1740, dir: mp.dir || 'down',
        drink: mp.drink || '', cookie: !!mp.cookie, bubble: mp.bubble || '', bubbleAt: Number(mp.bubbleAt) || 0,
        away: !!mp.away,
        ts: Number(mp.ts) || now, isMe: true
      };
    }
    list.sort(function (a, b) { return (b.seenAt || 0) - (a.seenAt || 0); });
    if (list.length > MAX_PLAYERS - (selfEntry ? 1 : 0)) list = list.slice(0, MAX_PLAYERS - (selfEntry ? 1 : 0));
    var peers = selfEntry ? [selfEntry].concat(list) : list;
    state.peers = peers;
    if (hooks.onPeers) { try { hooks.onPeers(peers); } catch (e) {} }
    /* 자가 복구: 내 presence 가 방 문서에서 사라졌으면 곧바로 다시 올린다 (쓰기 폭주를 막기 위해 최소 2.5초 간격 · 숨김 중에는 안 함) */
    if (sess && sess.joined && meUid && !pres[meUid] && !document.hidden) {
      if (Date.now() - (state.lastPresenceSentAt || 0) > PRESENCE_RESEND_MIN_MS) sendPresenceNow(true);
    }
    /* 120초(자리비움 10분) 이상 갱신 없는 유령 접속자 자동 정리 — 방장이 20초에 한 번만 조용히 삭제 */
    if (sess && sess.joined && sess.owner === sess.uid && stale.length && (Date.now() - sess.lastPruneAt) > 20000 &&
        window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue) {
      sess.lastPruneAt = Date.now();
      var patch = {};
      patch.updatedBy = sess.uid; patch.updatedAt = Date.now();
      stale.forEach(function (u) { patch['keys.presence.' + u] = window.firebase.firestore.FieldValue.delete(); });
      sess.roomRef.update(patch).catch(function () {});
    }
  }

  /* ── UI ── */
  function isJoined() { return !!(sess && sess.joined); }
  function openModal() {
    var m = el('onlineModal');
    if (!m) return;
    m.classList.remove('hidden');
    document.body.classList.add('modal-open');
    if (isJoined()) state.myPresence = currentPresencePayload();
    renderUI();
  }
  function closeModal() {
    var m = el('onlineModal');
    if (m) m.classList.add('hidden');
    var any = document.querySelector('.modal:not(.hidden), .lightbox:not(.hidden)');
    document.body.classList.toggle('modal-open', !!any);
  }
  function copyText(text, okMsg) {
    function done(ok) { notify(ok ? okMsg : '복사하지 못했어요. 길게 눌러 직접 복사해 주세요.'); }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallback(); });
        return;
      }
    } catch (e) {}
    fallback();
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.left = '-9999px'; ta.style.top = '0';
        document.body.appendChild(ta);
        ta.select(); ta.setSelectionRange(0, ta.value.length);
        var ok = document.execCommand && document.execCommand('copy');
        document.body.removeChild(ta);
        done(!!ok);
      } catch (e2) { done(false); }
    }
  }
  function shareLink() {
    if (!sess) return '';
    var base = location.origin + location.pathname;
    return base + '?cafe=' + encodeURIComponent(sess.code);
  }
  function renderUI() {
    var joined = isJoined();
    var connecting = state.connecting;
    var btn = el('onlineBtn');
    var badge = el('onlineBadge');
    if (badge) {
      if (joined) { badge.classList.remove('hidden'); badge.textContent = state.peers.length + '/' + MAX_PLAYERS; }
      else badge.classList.add('hidden');
    }
    if (btn) btn.classList.toggle('online-on', joined);
    var chip = el('onlineStateChip');
    if (chip) {
      chip.classList.remove('ok', 'warn');
      if (state.error) { chip.textContent = state.errorQuota ? '한도 초과 · 로컬 모드' : '연결 오류 · 로컬 모드'; chip.classList.add('warn'); }
      else if (connecting) { chip.textContent = '연결 중…'; chip.classList.add('warn'); }
      else if (joined) { chip.textContent = '온라인 연결됨'; chip.classList.add('ok'); }
      else chip.textContent = '로컬 모드';
    }
    var cnt = el('onlineCountChip');
    if (cnt) cnt.textContent = (joined ? state.peers.length : 0) + ' / ' + MAX_PLAYERS + '명';
    var codeRow = el('onlineCodeRow');
    if (codeRow) codeRow.classList.toggle('hidden', !joined);
    var codeTxt = el('onlineCodeText');
    if (codeTxt) codeTxt.textContent = joined ? sess.code : '----';
    var hint = el('onlineConnectHint');
    if (hint) hint.classList.toggle('hidden', joined);
    var createBtn = el('onlineCreateBtn');
    if (createBtn) createBtn.classList.toggle('hidden', joined || connecting);
    var copyBtn = el('onlineCopyLinkBtn');
    if (copyBtn) copyBtn.classList.toggle('hidden', !joined);
    var leaveBtn = el('onlineLeaveBtn');
    if (leaveBtn) leaveBtn.classList.toggle('hidden', !joined);
    var joinBox = el('onlineJoinBox');
    if (joinBox) joinBox.classList.toggle('hidden', joined);
    var joinBtn = el('onlineJoinBtn');
    if (joinBtn) { joinBtn.disabled = connecting; joinBtn.textContent = connecting ? '연결 중…' : '입장'; }
    if (createBtn) createBtn.disabled = connecting;
    var err = el('onlineError');
    if (err) {
      if (state.error) { err.textContent = state.error; err.classList.remove('hidden'); }
      else { err.textContent = ''; err.classList.add('hidden'); }
    }
    var ul = el('onlineUsers');
    if (ul) {
      ul.textContent = '';
      if (!joined) {
        var li0 = document.createElement('li');
        li0.className = 'online-user online-user-empty';
        li0.textContent = '아직 온라인 방에 연결되지 않았어요 (로컬 모드)';
        ul.appendChild(li0);
      } else if (!state.peers.length) {
        var li1 = document.createElement('li');
        li1.className = 'online-user online-user-empty';
        li1.textContent = '접속 중인 방문자가 아직 없어요';
        ul.appendChild(li1);
      } else {
        state.peers.forEach(function (p) {
          var li = document.createElement('li');
          li.className = 'online-user' + (p.isMe ? ' me' : '');
          var dot = document.createElement('span'); dot.className = 'online-user-dot'; dot.setAttribute('aria-hidden', 'true');
          var nm = document.createElement('b'); nm.textContent = p.nick || '손님';
          li.append(dot, nm);
          if (p.isMe) { var meTag = document.createElement('span'); meTag.className = 'online-user-tag'; meTag.textContent = '나'; li.appendChild(meTag); }
          if (sess && sess.owner === p.uid) { var hostTag = document.createElement('span'); hostTag.className = 'online-user-tag host'; hostTag.textContent = '방장'; li.appendChild(hostTag); }
          ul.appendChild(li);
        });
      }
    }
    try { if (hooks.onStatus) hooks.onStatus(getStatus()); } catch (e) {}
  }
  function bindUi() {
    if (uiBound) return;
    uiBound = true;
    var b = el('onlineBtn'); if (b) b.addEventListener('click', openModal);
    var c = el('onlineCloseBtn'); if (c) c.addEventListener('click', closeModal);
    var m = el('onlineModal');
    if (m) m.addEventListener('click', function (e) { if (e.target === m) closeModal(); });
    var createBtn = el('onlineCreateBtn'); if (createBtn) createBtn.addEventListener('click', function () { createRoom(); });
    var joinBtn = el('onlineJoinBtn'); if (joinBtn) joinBtn.addEventListener('click', function () { joinRoom(el('onlineCodeInput') ? el('onlineCodeInput').value : ''); });
    var inp = el('onlineCodeInput');
    if (inp) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); joinRoom(inp.value); } });
    if (inp) inp.addEventListener('input', function () {
      var v = normalizeCode(inp.value);
      if (v !== inp.value) inp.value = v;
    });
    var copyLink = el('onlineCopyLinkBtn'); if (copyLink) copyLink.addEventListener('click', function () { copyText(shareLink(), '초대 링크를 복사했어요! 친구에게 보내 보세요 ♡'); });
    var copyCode = el('onlineCopyCodeBtn'); if (copyCode) copyCode.addEventListener('click', function () { copyText(sess ? sess.code : '', '방 코드를 복사했어요!'); });
    var leave = el('onlineLeaveBtn'); if (leave) leave.addEventListener('click', function () { leaveRoom(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var mm = el('onlineModal');
        if (mm && !mm.classList.contains('hidden')) { closeModal(); e.preventDefault(); }
      }
    });
    document.addEventListener('visibilitychange', function () {
      if (!sess || !sess.joined) return;
      if (document.hidden) {
        if (sess.posTimer) { clearTimeout(sess.posTimer); sess.posTimer = null; }
        /* v5.9 — 창을 내려도(다른 창·탭 사용) presence 를 지우지 않는다: removePresence 금지!
           숨긴 시점에 away:true · 현재 좌표 · ts 로 마지막 하트비트 1회 전송 (이후 10분간 상대 화면에 유지) */
        sendPresenceNow(true);
      } else {
        /* v5.9 — 돌아오면 away:false 로 즉시 복귀 전송 */
        sendPresenceNow(true);
      }
    });
    window.addEventListener('pagehide', function () { if (sess && sess.joined) removePresence(); });
    window.addEventListener('pageshow', function (e) { if (e && e.persisted && sess && sess.joined) sendPresenceNow(true); });
    window.addEventListener('online', function () { if (sess && sess.joined && !document.hidden) sendPresenceNow(true); });
  }

  /* ── 공개 API ── */
  function init(h) {
    hooks = h || {};
    bindUi();
    renderUI();
  }
  function boot() {
    bindUi();
    var code = '';
    try {
      var sp = new URLSearchParams(location.search);
      code = sp.get('cafe') || sp.get('room') || '';
    } catch (e) {
      var m = /[?&](?:cafe|room)=([^&#]+)/.exec(location.search || '');
      if (m) code = decodeURIComponent(m[1]);
    }
    code = normalizeCode(code);
    if (code && CODE_RE.test(code)) {
      var inp = el('onlineCodeInput');
      if (inp) inp.value = code;
      state.silentAuto = true;
      joinRoom(code, { auto: true }).then(function () { state.silentAuto = false; });
    }
    renderUI();
  }
  function getPeers() { return state.peers.slice(); }
  function isConnected() { return isJoined(); }
  function isOwner() { return !!(sess && sess.joined && (!sess.owner || sess.owner === sess.uid)); }
  function getStatus() {
    return {
      joined: isJoined(), code: sess ? sess.code : '', owner: sess ? sess.owner : '', uid: sess ? sess.uid : '',
      connecting: state.connecting, error: state.error, errorQuota: !!state.errorQuota, peers: state.peers.slice(), max: MAX_PLAYERS,
      staleMs: STALE_MS, awayStaleMs: AWAY_STALE_MS, isOwner: isOwner()
    };
  }
  function getRoomGuestbook() { return Array.isArray(state.guestRaw) ? state.guestRaw.slice() : []; }

  window.SaengkaOnline = {
    MAX_PLAYERS: MAX_PLAYERS,
    init: init,
    boot: boot,
    createRoom: createRoom,
    joinRoom: joinRoom,
    leaveRoom: leaveRoom,
    openModal: openModal,
    closeModal: closeModal,
    pushMeta: pushMeta,
    pushGallery: pushGallery,
    pushGuestbook: pushGuestbook,
    pushToppers: pushToppers,
    updatePos: updatePos,
    refreshMe: refreshMe,
    requestPresence: requestPresence,
    isConnected: isConnected,
    isOwner: isOwner,
    getPeers: getPeers,
    getStatus: getStatus,
    getRoomGuestbook: getRoomGuestbook,
    STALE_MS: STALE_MS,
    AWAY_STALE_MS: AWAY_STALE_MS,
    renderUI: renderUI,
    normalizeCode: normalizeCode,
    /* 테스트용 내부 훅 */
    _state: state,
    _serializeMeta: serializeMeta,
    _resolveAssets: resolveAssets
  };
})();
