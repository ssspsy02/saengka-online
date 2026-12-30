/* ════════════════════════════════════════════════════════════
   🎂 온라인 최애 생일카페 — db.js (v5.2)
   IndexedDB 저장소 + storageAdapter 추상화

   ▸ app.js 는 오직 `SaengkaDB.init()` 이 돌려주는 어댑터의 메서드만 사용합니다.
   ▸ 나중에 Firebase Firestore 공유로 바꿀 때는 아래 인터페이스와 똑같은
     `createFirestoreAdapter()` 를 만들어 `SaengkaDB.setAdapter()` 로 끼우면
     app.js 는 한 줄도 바꾸지 않아도 됩니다. (README 참고)

   [storageAdapter 인터페이스]
     kind                          'indexeddb' | 'memory' | 'firestore'
     getMeta()                     → meta | null
     saveMeta(meta)                → void
     getGallery()                  → [{id, src, caption, order, addedAt, custom}] (order 오름차순)
     addGalleryItem(item)          → void
     updateGalleryItem(id, patch)  → void
     deleteGalleryItem(id)         → void
     replaceGallery(items)         → void
     getGuestbook()                → [{id, nickname, message, color, createdAt}] (createdAt 오름차순)
     addGuestbook(entry)           → void
     deleteGuestbook(id)           → void
     replaceGuestbook(entries)     → void
     getVisitor()                  → visitorState | null
     saveVisitor(state)            → void
     exportAll()                   → {app, version, exportedAt, meta, gallery, guestbook, visitor}
     importAll(data)               → void (검증 실패 시 throw)
     usageBytes()                  → number (직렬화 기준 저장 바이트)

   [IndexedDB 구조 — DB: saengka-online v1]
     kv        : key 'meta'  → 생카 기본 정보
     gallery   : keyPath id  → 전시 사진 (src 는 './assets/x.webp' 또는 dataURL)
     guestbook : keyPath id  → 포스트잇 방명록
     visitor   : key 'default' → 방문객 로컬 상태(티켓·특혜·도감)
   ════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  var DB_NAME = 'saengka-online';
  var DB_VERSION = 1;
  var STORES = ['kv', 'gallery', 'guestbook', 'visitor'];

  function promisifyRequest(request) {
    return new Promise(function (resolve, reject) {
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error || new Error('IndexedDB request error')); };
    });
  }

  function txDone(tx) {
    return new Promise(function (resolve, reject) {
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { reject(tx.error || new Error('IndexedDB transaction error')); };
      tx.onabort = function () { reject(tx.error || new Error('IndexedDB transaction aborted')); };
    });
  }

  function byOrder(a, b) { return (a.order || 0) - (b.order || 0); }
  function byCreated(a, b) { return (a.createdAt || 0) - (b.createdAt || 0); }

  function clone(obj) {
    return obj == null ? obj : JSON.parse(JSON.stringify(obj));
  }

  /* ─────────────────────────────────────────────
     IndexedDB 어댑터
     ───────────────────────────────────────────── */
  function openIDB() {
    return new Promise(function (resolve, reject) {
      if (!('indexedDB' in global)) {
        reject(new Error('IndexedDB not supported'));
        return;
      }
      var req;
      try { req = global.indexedDB.open(DB_NAME, DB_VERSION); }
      catch (e) { reject(e); return; }

      req.onupgradeneeded = function () {
        var db = req.result;
        STORES.forEach(function (name) {
          if (!db.objectStoreNames.contains(name)) {
            if (name === 'gallery' || name === 'guestbook') db.createObjectStore(name, { keyPath: 'id' });
            else db.createObjectStore(name);
          }
        });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('IndexedDB open error')); };
      req.onblocked = function () { reject(new Error('IndexedDB blocked')); };
    });
  }

  function createIDBAdapter(db) {
    function getAll(store) {
      var tx = db.transaction(store, 'readonly');
      return promisifyRequest(tx.objectStore(store).getAll());
    }
    function getOne(store, key) {
      var tx = db.transaction(store, 'readonly');
      return promisifyRequest(tx.objectStore(store).get(key));
    }
    function putOne(store, value, key) {
      var tx = db.transaction(store, 'readwrite');
      var os = tx.objectStore(store);
      if (key === undefined) os.put(value); else os.put(value, key);
      return txDone(tx);
    }
    function deleteOne(store, key) {
      var tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(key);
      return txDone(tx);
    }
    function replaceAll(store, items) {
      var tx = db.transaction(store, 'readwrite');
      var os = tx.objectStore(store);
      os.clear();
      (items || []).forEach(function (item) { os.put(item); });
      return txDone(tx);
    }

    var adapter = {
      kind: 'indexeddb',

      getMeta: function () {
        return getOne('kv', 'meta').then(function (m) { return m || null; });
      },
      saveMeta: function (meta) {
        return putOne('kv', clone(meta), 'meta');
      },

      getGallery: function () {
        return getAll('gallery').then(function (list) { return list.sort(byOrder); });
      },
      addGalleryItem: function (item) { return putOne('gallery', clone(item)); },
      updateGalleryItem: function (id, patch) {
        return getOne('gallery', id).then(function (cur) {
          if (!cur) return;
          var next = Object.assign({}, cur, patch, { id: id });
          return putOne('gallery', next);
        });
      },
      deleteGalleryItem: function (id) { return deleteOne('gallery', id); },
      replaceGallery: function (items) { return replaceAll('gallery', items); },

      getGuestbook: function () {
        return getAll('guestbook').then(function (list) { return list.sort(byCreated); });
      },
      addGuestbook: function (entry) { return putOne('guestbook', clone(entry)); },
      deleteGuestbook: function (id) { return deleteOne('guestbook', id); },
      replaceGuestbook: function (entries) { return replaceAll('guestbook', entries); },

      getVisitor: function () {
        return getOne('visitor', 'default').then(function (v) { return v || null; });
      },
      saveVisitor: function (state) {
        return putOne('visitor', clone(state), 'default');
      },

      exportAll: function () {
        return Promise.all([
          adapter.getMeta(), adapter.getGallery(), adapter.getGuestbook(), adapter.getVisitor()
        ]).then(function (r) {
          return {
            app: 'saengka-online',
            version: 1,
            exportedAt: new Date().toISOString(),
            meta: r[0],
            gallery: r[1],
            guestbook: r[2],
            visitor: r[3]
          };
        });
      },
      importAll: function (data) {
        validateBackup(data);
        return Promise.resolve()
          .then(function () { return adapter.saveMeta(data.meta); })
          .then(function () { return adapter.replaceGallery(normalizeGallery(data.gallery)); })
          .then(function () { return adapter.replaceGuestbook(normalizeGuestbook(data.guestbook)); })
          .then(function () { if (data.visitor) return adapter.saveVisitor(data.visitor); });
      },
      usageBytes: function () {
        return adapter.exportAll().then(function (all) {
          return new Blob([JSON.stringify(all)]).size;
        });
      }
    };
    return adapter;
  }

  /* ─────────────────────────────────────────────
     메모리 폴백 어댑터 (IndexedDB 사용 불가 환경)
     ───────────────────────────────────────────── */
  function createMemoryAdapter() {
    var mem = { meta: null, gallery: [], guestbook: [], visitor: null };
    var adapter = {
      kind: 'memory',
      getMeta: function () { return Promise.resolve(clone(mem.meta)); },
      saveMeta: function (meta) { mem.meta = clone(meta); return Promise.resolve(); },
      getGallery: function () { return Promise.resolve(clone(mem.gallery).sort(byOrder)); },
      addGalleryItem: function (item) { mem.gallery.push(clone(item)); return Promise.resolve(); },
      updateGalleryItem: function (id, patch) {
        var i = mem.gallery.findIndex(function (x) { return x.id === id; });
        if (i >= 0) mem.gallery[i] = Object.assign({}, mem.gallery[i], patch, { id: id });
        return Promise.resolve();
      },
      deleteGalleryItem: function (id) {
        mem.gallery = mem.gallery.filter(function (x) { return x.id !== id; });
        return Promise.resolve();
      },
      replaceGallery: function (items) { mem.gallery = clone(items || []); return Promise.resolve(); },
      getGuestbook: function () { return Promise.resolve(clone(mem.guestbook).sort(byCreated)); },
      addGuestbook: function (entry) { mem.guestbook.push(clone(entry)); return Promise.resolve(); },
      deleteGuestbook: function (id) {
        mem.guestbook = mem.guestbook.filter(function (x) { return x.id !== id; });
        return Promise.resolve();
      },
      replaceGuestbook: function (entries) { mem.guestbook = clone(entries || []); return Promise.resolve(); },
      getVisitor: function () { return Promise.resolve(clone(mem.visitor)); },
      saveVisitor: function (state) { mem.visitor = clone(state); return Promise.resolve(); },
      exportAll: function () {
        return Promise.resolve({
          app: 'saengka-online', version: 1, exportedAt: new Date().toISOString(),
          meta: clone(mem.meta), gallery: clone(mem.gallery), guestbook: clone(mem.guestbook), visitor: clone(mem.visitor)
        });
      },
      importAll: function (data) {
        validateBackup(data);
        mem.meta = clone(data.meta);
        mem.gallery = normalizeGallery(data.gallery);
        mem.guestbook = normalizeGuestbook(data.guestbook);
        if (data.visitor) mem.visitor = clone(data.visitor);
        return Promise.resolve();
      },
      usageBytes: function () {
        return Promise.resolve(new Blob([JSON.stringify({
          meta: mem.meta, gallery: mem.gallery, guestbook: mem.guestbook, visitor: mem.visitor
        })]).size);
      }
    };
    return adapter;
  }

  /* ─────────────────────────────────────────────
     백업 검증 · 정규화
     ───────────────────────────────────────────── */
  function validateBackup(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('백업 파일 형식이 아니에요.');
    if (data.app !== 'saengka-online') throw new Error('온라인 생카 백업 파일이 아니에요.');
    if (!data.meta || typeof data.meta !== 'object') throw new Error('생카 기본 정보가 없어요.');
    if (!Array.isArray(data.gallery)) throw new Error('전시 사진 목록이 없어요.');
    if (!Array.isArray(data.guestbook)) throw new Error('방명록 목록이 없어요.');
  }

  function normalizeGallery(items) {
    return items.map(function (it, i) {
      return {
        id: String(it.id || ('g-' + Date.now() + '-' + i)),
        src: String(it.src || ''),
        caption: String(it.caption || ''),
        order: typeof it.order === 'number' ? it.order : i + 1,
        addedAt: it.addedAt || Date.now(),
        custom: !!it.custom
      };
    }).filter(function (it) { return it.src; });
  }

  function normalizeGuestbook(entries) {
    return entries.map(function (en, i) {
      return {
        id: String(en.id || ('gb-' + Date.now() + '-' + i)),
        nickname: String(en.nickname || '익명').slice(0, 20),
        message: String(en.message || '').slice(0, 200),
        color: ['pink', 'blue', 'cream', 'mint'].indexOf(en.color) >= 0 ? en.color : 'pink',
        createdAt: en.createdAt || Date.now()
      };
    }).filter(function (en) { return en.message; });
  }

  /* ─────────────────────────────────────────────
     v5.2 · 구버전(v4.x 이하 · v5.0/v5.1) 브라우저 저장 데이터 자동 정리
     · LOCAL_CLEAN_V('v52-clean') 마커가 없는 예전 IndexedDB 데이터를 한 번만 청소한다.
     · ① 삭제된 28장의 개인 이미지 경로(assets/ 하위 옛 에셋 webp/png 등)를 참조하는 항목 → 제거 또는 공란
     · ② 기본값으로 남아 있던 옛 개인 캐릭터 이름 문구 → 최애 생일카페 / 캐릭터 1 / 캐릭터 2
     · ③ 주인장이 올린 data:image 사진은 절대 삭제하지 않는다 (경로만 옛 에셋이면 비운다).
     · ④ v5.2 이후에는 마커가 있어 다시 돌지 않으므로, 새로 적은 이름·새로 올린 사진은 보존된다.
     · 소스에 옛 이름이 그대로 남지 않도록 유니코드 이스케이프/문자열 결합으로 적는다.
     ───────────────────────────────────────────── */
  var LOCAL_CLEAN_V = 'v52-clean';
  var LS_MARK_KEY = 'saengka_local_clean_v';

  var OLD_A = '\ud604\uc6b0';          /* 구버전 기본 캐릭터 1 이름 */
  var OLD_B = '\ub098\uae30';          /* 구버전 기본 캐릭터 2 이름 */
  var OLD_PAIR = '\ud604\ub098';       /* 구버전 두 이름 약칭 */
  var OLD_EN_SUB1 = 'HAPPY HYE\u004fNNA DAY, HYUN\u0057OO & NA\u0047I';
  var OLD_EN_SUB2 = 'HAPPY BIRTHDAY, HYUN\u0057OO & NA\u0047I';
  var OLD_NPC_IDS = ['hyun\u0077oo', 'na\u0067i'];

  var CLEAN_DEFAULTS = {
    title: '최애 생일카페',
    subtitle: '함께 축하하는 공간',
    host: '최애 생일카페 준비위원회',
    welcome: '소중한 날을 함께 축하하러 와 줘서 고마워요! 따뜻한 한 잔과 마음을 가득 담아 드릴게요 ♡',
    bannerLine: '함께 축하해요 ♡'
  };
  var LEGACY_DEFAULT_TEXTS = {
    title: [OLD_A + ' ♡ ' + OLD_B + ' 기념 카페', OLD_A + ' ♡ ' + OLD_B + ' 생일 카페', OLD_A + '♡' + OLD_B + ' 기념 카페', OLD_A + '♡' + OLD_B + ' 생일 카페', '기념 카페'],
    subtitle: [OLD_EN_SUB1, OLD_EN_SUB2],
    host: [OLD_PAIR + ' 기념 카페 준비위원회', OLD_PAIR + ' 생카 준비위원회', '기념 카페 준비위원회'],
    welcome: [
      OLD_A + '와 ' + OLD_B + '의 소중한 날을 함께 축하하러 와 줘서 고마워요! 따뜻한 한 잔과 마음을 가득 담아 드릴게요 ♡',
      OLD_A + '와 ' + OLD_B + '의 생일을 함께 축하하러 와 주셔서 고마워요! 따뜻한 한 잔과 마음을 가득 담아 드릴게요 ♡'
    ],
    bannerLine: ['함께 축하해, 우리의 ' + OLD_A + ' ♡ ' + OLD_B, '생일 축하해, 우리의 ' + OLD_A + ' ♡ ' + OLD_B]
  };
  var LEGACY_NAME_RE = new RegExp('\\ud604\\uc6b0|\\ub098\\uae30|\\ud604\\ub098|hyun\\u0077oo|na\\u0067i|hye\\u006fnna', 'i');

  function isDataImg(v) { return typeof v === 'string' && /^data:image\//.test(v); }
  /* 업로드 이미지는 항상 data:image — 그 밖의 경로(assets/*.webp 등)는 삭제한 옛 에셋 참조 */
  function isLegacyImgRef(v) {
    if (typeof v !== 'string') return false;
    var t = v.trim();
    if (!t) return false;
    if (isDataImg(t)) return false;
    if (t.indexOf('assetref:') === 0) return false;
    return true;
  }

  function scrubLegacyText(s) {
    if (typeof s !== 'string' || !LEGACY_NAME_RE.test(s)) return s;
    return s
      .replace(/\ud604\uc6b0\s*♡\s*\ub098\uae30/g, '최애')
      .replace(/\ub098\uae30\s*♡\s*\ud604\uc6b0/g, '최애')
      .replace(/\ud604\uc6b0\s*&\s*\ub098\uae30/g, '최애')
      .replace(/\ud604\uc6b0\s*와\s*\ub098\uae30/g, '최애')
      .replace(/\ud604\uc6b0\s*[·\/,]\s*\ub098\uae30/g, '최애')
      .replace(/\ud604\ub098/g, '최애')
      .replace(/\ud604\uc6b0/g, '캐릭터 1')
      .replace(/\ub098\uae30/g, '캐릭터 2')
      .replace(/HYE\u004fNNA/g, 'BIRTHDAY')
      .replace(/HYUN\u0057OO/g, 'CHARACTER 1')
      .replace(/NA\u0047I/g, 'CHARACTER 2')
      .replace(/Hye\u006fnna/g, 'Birthday')
      .replace(/Hyun\u0077oo/g, 'Character 1')
      .replace(/Na\u0067i/g, 'Character 2')
      .replace(/hye\u006fnna/g, 'birthday')
      .replace(/hyun\u0077oo/g, 'character 1')
      .replace(/na\u0067i/g, 'character 2');
  }

  var LEGACY_HOLDER_NAMES = ['손하트 원형', '냥이 & 토끼', '냥이&토끼'];
  var LEGACY_PERK_NAMES = { '포토카드 2종': '포토카드', '엽서 (셀카컷)': '엽서', '미니 스티커 SD': '스티커' };
  var LEGACY_LUCKY_NAMES = ['3D 밤하늘 아크릴', '핑크 ' + OLD_B + ' 인형', '블루 ' + OLD_A + ' 인형', '냥이&토끼 포카', 'SD 듀오 포카', '4컷 키링 A', '4컷 키링 B', '앞치마 SD', OLD_A + ' SD', '교복 SD'];
  var LUCKY_DEFAULT_GRADES = ['SSR', 'SSR', 'SR', 'SR', 'R', 'R', 'N', 'N', 'N', 'N'];
  var LUCKY_NEW_IDS = { p1: 1, p2: 1, p3: 1, p4: 1, p5: 1, p6: 1, p7: 1, p8: 1, p9: 1, p10: 1 };

  function cleanMetaText(m, ctx) {
    Object.keys(LEGACY_DEFAULT_TEXTS).forEach(function (k) {
      if (typeof m[k] === 'string' && LEGACY_DEFAULT_TEXTS[k].indexOf(m[k].trim()) >= 0) {
        m[k] = CLEAN_DEFAULTS[k]; ctx.changed = true;
      }
    });
    ['title', 'subtitle', 'host', 'welcome', 'bannerLine', 'signboardText', 'youtubeTitle'].forEach(function (k) {
      if (typeof m[k] === 'string') {
        var nv = scrubLegacyText(m[k]);
        if (nv !== m[k]) { m[k] = nv; ctx.changed = true; }
      }
    });
  }

  function cleanLegacyMeta(m, ctx) {
    if (!m || typeof m !== 'object') return m;
    cleanMetaText(m, ctx);

    /* 이미지 필드: data:image 가 아닌 옛 에셋 경로면 공란 */
    ['signboardImg', 'cookieImg'].forEach(function (k) {
      if (isLegacyImgRef(m[k])) { m[k] = ''; ctx.changed = true; }
    });

    /* 기념 티켓 디자인 */
    if (m.ticketDesign && typeof m.ticketDesign === 'object') {
      var td = m.ticketDesign;
      if (isLegacyImgRef(td.image)) { td.image = ''; ctx.changed = true; }
      if (typeof td.topLabel === 'string') {
        var tl = td.topLabel.trim();
        if (tl === OLD_EN_SUB1 || tl === OLD_EN_SUB2) {
          td.topLabel = 'ONLINE SAENGKA'; ctx.changed = true;
        } else {
          var tl2 = scrubLegacyText(td.topLabel);
          if (tl2 !== td.topLabel) { td.topLabel = tl2; ctx.changed = true; }
        }
      }
      ['footer', 'numberPrefix'].forEach(function (k) {
        if (typeof td[k] === 'string') { var nv = scrubLegacyText(td[k]); if (nv !== td[k]) { td[k] = nv; ctx.changed = true; } }
      });
    }

    /* 캐릭터 NPC */
    if (Array.isArray(m.npcs)) {
      m.npcs.forEach(function (n, i) {
        if (!n || typeof n !== 'object') return;
        var wantId = i === 0 ? 'char1' : 'char2';
        if (OLD_NPC_IDS.indexOf(n.id) >= 0) { n.id = wantId; ctx.changed = true; }
        if (typeof n.name === 'string') { var nn = scrubLegacyText(n.name); if (nn !== n.name) { n.name = nn; ctx.changed = true; } }
        ['img', 'standeeImg'].forEach(function (k) {
          if (isLegacyImgRef(n[k])) { n[k] = ''; ctx.changed = true; }
        });
        if (Array.isArray(n.lines)) {
          n.lines = n.lines.map(function (l) { var nl = scrubLegacyText(String(l)); if (nl !== String(l)) ctx.changed = true; return nl; });
        }
      });
    }

    /* 컵홀더 */
    if (Array.isArray(m.holders)) {
      m.holders.forEach(function (h, i) {
        if (!h || typeof h !== 'object') return;
        var img = typeof h.img === 'string' ? h.img : '';
        var dead = isLegacyImgRef(img);
        var legacyName = LEGACY_HOLDER_NAMES.indexOf(String(h.name || '').trim()) >= 0;
        if (dead) { h.img = ''; ctx.changed = true; }
        if (legacyName || (dead && !String(h.name || '').trim())) { h.name = '컵홀더 ' + (i + 1); ctx.changed = true; }
        else if (typeof h.name === 'string') { var nh = scrubLegacyText(h.name); if (nh !== h.name) { h.name = nh; ctx.changed = true; } }
        if (h.id === 'emblem' || h.id === 'sd') { h.id = 'holder' + (i + 1); ctx.changed = true; }
      });
    }

    /* 전프레 */
    if (Array.isArray(m.perks)) {
      m.perks.forEach(function (p) {
        if (!p || typeof p !== 'object') return;
        var img = typeof p.img === 'string' ? p.img : '';
        if (isLegacyImgRef(img)) { p.img = ''; ctx.changed = true; }
        var nm = String(p.name || '').trim();
        if (LEGACY_PERK_NAMES[nm]) { p.name = LEGACY_PERK_NAMES[nm]; ctx.changed = true; }
        else if (typeof p.name === 'string') { var np = scrubLegacyText(p.name); if (np !== p.name) { p.name = np; ctx.changed = true; } }
        ['tag', 'grade'].forEach(function (k) {
          if (typeof p[k] === 'string') { var nv = scrubLegacyText(p[k]); if (nv !== p[k]) { p[k] = nv; ctx.changed = true; } }
        });
      });
    }

    /* 럭키드로우 경품 — 옛 경품(삭제된 옛 이미지·옛 id·옛 이름)은 v5.2 기본 경품으로 교체 (data:image 는 보존) */
    if (Array.isArray(m.luckyItems)) {
      m.luckyItems = m.luckyItems.map(function (it, i) {
        if (!it || typeof it !== 'object') return it;
        var img = typeof it.img === 'string' ? it.img : '';
        var hasData = isDataImg(img);
        var dead = isLegacyImgRef(img);
        var nm = String(it.name || '').trim();
        var legacy = dead || !LUCKY_NEW_IDS[it.id] || LEGACY_LUCKY_NAMES.indexOf(nm) >= 0;
        if (legacy) {
          ctx.changed = true;
          var gi = Math.min(i, LUCKY_DEFAULT_GRADES.length - 1);
          return {
            id: 'p' + (gi + 1),
            name: (hasData && nm && LEGACY_LUCKY_NAMES.indexOf(nm) < 0) ? scrubLegacyText(nm) : ('럭드 굿즈 ' + (gi + 1)),
            grade: LUCKY_DEFAULT_GRADES[gi],
            img: hasData ? img : ''
          };
        }
        if (typeof it.name === 'string') { var nl = scrubLegacyText(it.name); if (nl !== it.name) { it.name = nl; ctx.changed = true; } }
        return it;
      });
      ctx.luckyReset = true;
    }

    /* 케이크 토퍼 — 옛 기본 토퍼(삭제된 이미지) 제거, data:image 토퍼는 보존 */
    if (Array.isArray(m.cakeToppers)) {
      var before = m.cakeToppers.length;
      m.cakeToppers = m.cakeToppers.filter(function (t) {
        if (!t || typeof t !== 'object') return false;
        if (!isDataImg(t.img)) { ctx.changed = true; return false; }
        if (typeof t.name === 'string') { var nt = scrubLegacyText(t.name); if (nt !== t.name) { t.name = nt; ctx.changed = true; } }
        return true;
      });
      if (m.cakeToppers.length !== before) ctx.changed = true;
    }

    /* 예절샷 포토존 배경 — 옛 절차적 기본 배경(현수막/3D 밤하늘/카페 벽면) 제거, data:image 배경은 보존 */
    if (Array.isArray(m.photoBgs)) {
      var beforeB = m.photoBgs.length;
      m.photoBgs = m.photoBgs.filter(function (b) {
        if (!b || typeof b !== 'object') return false;
        if (!isDataImg(b.img)) { ctx.changed = true; return false; }
        if (typeof b.name === 'string') { var nb = scrubLegacyText(b.name); if (nb !== b.name) { b.name = nb; ctx.changed = true; } }
        return true;
      });
      if (m.photoBgs.length !== beforeB) ctx.changed = true;
    }

    return m;
  }

  function cleanVisitor(v, meta, ctx) {
    if (!v || typeof v !== 'object') return v;
    /* 배치된 케이크 토퍼: 사라진 토퍼를 가리키면 제거 */
    var ids = {};
    (Array.isArray(meta && meta.cakeToppers) ? meta.cakeToppers : []).forEach(function (t) { if (t && t.id) ids[t.id] = 1; });
    if (Array.isArray(v.cakeToppers)) {
      var before = v.cakeToppers.length;
      v.cakeToppers = v.cakeToppers.filter(function (t) { return t && ids[t.topperId]; });
      if (v.cakeToppers.length !== before) ctx.changed = true;
    }
    /* 옛 럭드 도감·뽑기 기록은 경품 목록이 바뀌었으므로 비운다 */
    if (ctx.luckyReset) {
      if (v.dex && typeof v.dex === 'object' && Object.keys(v.dex).length) { v.dex = {}; ctx.changed = true; }
      if (Array.isArray(v.draws) && v.draws.length) { v.draws = []; ctx.changed = true; }
      /* v5.8 · 총 뽑기 횟수(drawCount)도 함께 초기화 */
      if (v.drawCount !== 0) { v.drawCount = 0; ctx.changed = true; }
    }
    return v;
  }

  function cleanGallery(list, ctx) {
    var arr = Array.isArray(list) ? list : [];
    var out = arr.filter(function (it) {
      if (!it || typeof it !== 'object') { ctx.changed = true; return false; }
      var src = typeof it.src === 'string' ? it.src : '';
      if (!isDataImg(src)) { ctx.changed = true; return false; }
      return true;
    });
    if (out.length !== arr.length) ctx.changed = true;
    return out;
  }

  function cleanGuestbook(list, ctx) {
    var arr = Array.isArray(list) ? list : [];
    var out = arr.filter(function (en) {
      if (!en || typeof en !== 'object') { ctx.changed = true; return false; }
      var id = String(en.id || '');
      /* v4.x 기본 데모 방명록(하루·모모·린·달빛)은 기본값이므로 제거 */
      if (id.indexOf('gb-demo') === 0) { ctx.changed = true; return false; }
      if (!String(en.message || '').trim()) { ctx.changed = true; return false; }
      return true;
    });
    if (out.length !== arr.length) ctx.changed = true;
    return out;
  }

  function migrateLegacyData(bundle) {
    var src = bundle || {};
    var ctx = { changed: false, luckyReset: false };
    var out = {
      meta: clone(src.meta) || null,
      gallery: clone(src.gallery) || [],
      guestbook: clone(src.guestbook) || [],
      visitor: clone(src.visitor) || null
    };
    if (out.meta && typeof out.meta === 'object') {
      cleanLegacyMeta(out.meta, ctx);
      cleanVisitor(out.visitor, out.meta, ctx);
      if (out.meta.localCleanV !== LOCAL_CLEAN_V) { out.meta.localCleanV = LOCAL_CLEAN_V; ctx.changed = true; }
    }
    out.gallery = cleanGallery(out.gallery, ctx);
    out.guestbook = cleanGuestbook(out.guestbook, ctx);
    return { changed: ctx.changed, meta: out.meta, gallery: out.gallery, guestbook: out.guestbook, visitor: out.visitor, version: LOCAL_CLEAN_V };
  }

  /* localStorage 에 남은 옛 생카 흔적(있다면)도 정리 — 언어 설정(saengka_lang)과 v5.4 개인 테마(saengka_theme_override_v1)는 보존 */
  function cleanLegacyLocalStorage() {
    try {
      var ls = global.localStorage;
      if (!ls) return false;
      var removed = false;
      for (var i = ls.length - 1; i >= 0; i--) {
        var k = ls.key(i);
        if (!k || k.indexOf('saengka') !== 0) continue;
        if (k === 'saengka_lang' || k === LS_MARK_KEY || k === 'saengka_theme_override_v1') continue;
        var v = ls.getItem(k) || '';
        if (LEGACY_NAME_RE.test(v) || /assets\/[\w./-]+\.(?:webp|png|jpe?g|gif)/i.test(v)) {
          ls.removeItem(k); removed = true;
        }
      }
      ls.setItem(LS_MARK_KEY, LOCAL_CLEAN_V);
      return removed;
    } catch (e) { return false; }
  }

  /* ─────────────────────────────────────────────
     싱글턴 파사드
     ───────────────────────────────────────────── */
  var activeAdapter = null;
  var initPromise = null;

  function init() {
    if (activeAdapter) return Promise.resolve(activeAdapter);
    if (initPromise) return initPromise;
    initPromise = openIDB().then(function (db) {
      activeAdapter = createIDBAdapter(db);
      return activeAdapter;
    }).catch(function (err) {
      // IndexedDB 를 못 쓰는 환경(시크릿 모드 일부 등)에서도 절대 멈추지 않도록 메모리로 폴백
      console.warn('[saengka-db] IndexedDB 사용 불가 → 메모리 저장소로 동작합니다:', err && err.message);
      activeAdapter = createMemoryAdapter();
      return activeAdapter;
    });
    return initPromise;
  }

  /* Firebase Firestore 어댑터를 나중에 붙일 때 쓸 자리 (README 참고)
     - 위 [storageAdapter 인터페이스]와 동일한 메서드를 가진 객체를 만들어 setAdapter(adapter) 호출
     - 예: onSnapshot 으로 gallery/guestbook 을 구독해 app.js 의 reloadFromStorage() 를 부르면
       여러 방문객이 실시간으로 같은 전시·방명록을 보며 함께 꾸밀 수 있음 */
  function setAdapter(adapter) {
    activeAdapter = adapter;
    initPromise = Promise.resolve(adapter);
    return adapter;
  }

  global.SaengkaDB = {
    init: init,
    setAdapter: setAdapter,
    getAdapter: function () { return activeAdapter; },
    createMemoryAdapter: createMemoryAdapter,
    validateBackup: validateBackup,
    /* v5.2 · 구버전 저장 데이터 자동 정리 */
    LOCAL_CLEAN_V: LOCAL_CLEAN_V,
    migrateLegacyData: migrateLegacyData,
    cleanLegacyLocalStorage: cleanLegacyLocalStorage,
    scrubLegacyText: scrubLegacyText
  };
})(window);
