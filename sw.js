/* ════════════════════════════════════════════════════════════
   🎂 현우 ♡ 나기 온라인 기념 카페 — sw.js (오프라인 PWA) v3.2
   · 모든 경로는 상대 경로('./') — GitHub Pages 서브경로(/saengka-online/)에서도 안전
   · 정적 파일은 cache-first, 내비게이션은 network-first + 캐시 폴백
   · v3.2: 입간판 2배 · 케이크 토퍼 · 등신대 키차이/이미지 · 쿠키/음료 한입 · NPC 7초 제한 · 굿즈 풀커스텀 · 1인/2인 · 포토존 배경
   ════════════════════════════════════════════════════════════ */
var CACHE_VERSION = 'saengka-v5';
var CACHE_NAME = 'saengka-online-' + CACHE_VERSION;

var CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './db.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './assets/fonts/Galmuri11.woff2',
  './assets/fonts/Galmuri11-Bold.woff2',
  './assets/fonts/Galmuri9.woff2',
  './assets/fonts/Galmuri7.woff2',
  './assets/4cut-a.webp',
  './assets/4cut-b.webp',
  './assets/doll-hyunwoo.webp',
  './assets/doll-nagi.webp',
  './assets/emblem-heart.webp',
  './assets/hyunwoo-casual.webp',
  './assets/hyunwoo-casual-cutout.webp',
  './assets/id-hyunwoo.webp',
  './assets/id-nagi.webp',
  './assets/kiss-bw.webp',
  './assets/kiss-color.webp',
  './assets/nagi-uniform.webp',
  './assets/nagi-uniform-cutout.webp',
  './assets/night3d.webp',
  './assets/photobooth-handheart.webp',
  './assets/poster-mirror.webp',
  './assets/sd-cat-bunny.webp',
  './assets/sd-duo.webp',
  './assets/sd-hyunwoo-600.webp',
  './assets/sd-hyunwoo.webp',
  './assets/sd-hyunwoo-cutout.webp',
  './assets/sd-nagi-apron.webp',
  './assets/sd-nagi-uniform.webp',
  './assets/sd-nagi-uniform-cutout.webp',
  './assets/selfie-frame.webp',
  './assets/selfie-original.webp',
  './assets/sheet-hyunwoo.webp',
  './assets/sheet-nagi.webp'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(CORE_ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; })
          .map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  // 내비게이션: 네트워크 우선 → 실패/오프라인 시 캐시된 index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put('./index.html', copy); });
        }
        return res;
      }).catch(function () {
        return caches.match('./index.html');
      })
    );
    return;
  }

  // 정적 자원: 캐시 우선 → 없으면 네트워크 + 캐시 저장
  event.respondWith(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.ok && res.type === 'basic') {
            var copy = res.clone();
            cache.put(req, copy);
          }
          return res;
        });
      });
    })
  );
});
