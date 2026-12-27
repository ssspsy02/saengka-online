/* ════════════════════════════════════════════════════════════
   🎂 현우 ♡ 나기 온라인 생일 카페 — db.js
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
    if (data.app !== 'saengka-online') throw new Error('현우♡나기 생카 백업 파일이 아니에요.');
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
    validateBackup: validateBackup
  };
})(window);
