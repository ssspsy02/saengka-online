/* ════════════════════════════════════════════════════════════
   🎂 현우 ♡ 나기 온라인 기념 카페 — sw.js (오프라인 PWA) v4.2
   · 모든 경로는 상대 경로('./') — GitHub Pages 서브경로(/saengka-online/)에서도 안전
   · v4.2: h 2인석 → 4인석 전환해 (1160,1520)으로 이동 · g 4인석 삭제 · 포토존 옆 풍선을 GUEST BOARD 뒤쪽 오른쪽 모서리로 이동(보드보다 먼저 그림) · e(1290,775)·j(1120,595) 이동 (총 8세트 24석) · 현우 NPC 정지 버그 수정(스폰이 seat-j solid 안에 들어가 있던 문제)
   · v4.1: HTML·JS·CSS·JSON 요청은 network-first(오프라인/실패 시에만 캐시 폴백) · 이미지·폰트만 cache-first
     → index.html 은 새 버전인데 app.js/styles.css/i18n.js/db.js 는 옛 캐시가 섞여 실행되는 '버전 엇갈림' 영구 차단
     → index.html 이 ./styles.css?v=4.2 · ./i18n.js?v=4.2 · ./db.js?v=4.2 · ./app.js?v=4.2 로 요청
     → CORE_ASSETS 도 같은 ?v=4.2 URL 로 precache, 오프라인 매치는 ignoreSearch 로 안전 폴백
   · v4.0: 등신대 구역을 예절샷 포토존 옆으로 이동 · 기존 자리(카페 가운데)에 유튜브 스크린 구역 신설(관리 → 전시·티켓 🎬 유튜브 스크린 / BGM · youtube-nocookie 임베드 모달 · 미니 플레이어 BGM 모드 · 4개 언어)
   · v3.9: g 4인석·h 2인석 테이블을 바로 아래 빈자리로 이동(가운데 가로 통로 확보) · 쿠키 한입 마스크를 실제 불투명 영역(bbox) 기준 위→아래 물결로 교체(75%/50%/25% 단계 확실히 구분, 커스텀 세로형 이미지 포함)
   · v3.8: 피포야 32종 아바타 단일화(기본 동물 5종·탭 제거, 구버전 값 nekonin001 자동 이행) · 케이크·GUEST BOARD ↔ 왼쪽 g/h 테이블 자리 맞바꾸기 · 등신대 기념샷 드래그·크기·대상 선택·초기화 편집기 + 가로형 등신대 자동 fit
   · v3.7: PIPOYA NEKONIN 고양이·곰 32종 아바타(4방향 걷기 3프레임) · 출처 표기(ぴぽや · ahihipro) · 환영 토스트 ♡ 줄바꿈 보정
   · v3.6: 케이크 & GUEST BOARD 세트 맵 가로 중앙 이동 · 좌석 4세트 추가(총 10세트/28석) · 주문(구매) 전 미리보기 잠금 안내 · 주문 후 미리보기·도크 양쪽 한입/한모금 연동 + 다시 주문 시 100% 복원
   · v3.5: 외관 모바일 세로 중앙 정렬 · 입간판 테마 연동(칠판Bg/테두리/문구) · 풍선 7개 재배치(케이크 옆 통로 뚫음) · 주문 쿠키 단독+큰 미리보기 한입/한모금 · 🎨 테마 목록 팝업(외관에도 추가) · 🌐 다국어(한/영/일/중, i18n.js) · 외관 테마 팔레트 리컬러 · 손그림 외곽선 코코아 보정
   ════════════════════════════════════════════════════════════ */
var CACHE_VERSION = 'saengka-v15';
var CACHE_NAME = 'saengka-online-' + CACHE_VERSION;

var CORE_ASSETS = [
  './',
  './index.html',
  /* v4.2 · index.html 의 실제 요청 URL 과 같은 버전 쿼리 */
  './styles.css?v=4.2',
  './i18n.js?v=4.2',
  './app.js?v=4.2',
  './db.js?v=4.2',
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
  './assets/sheet-nagi.webp',
  /* v3.4 · 손그림 외관·입간판 프레임·타일 베이킹 배경·파츠 13종 */
  './assets/storefront_user.png',
  './assets/sign_frame.png',
  './assets/cafe_interior_bg.png',
  './assets/parts/menu_board.png',
  './assets/parts/window.png',
  './assets/parts/counter.png',
  './assets/parts/lucky_machine.png',
  './assets/parts/photo_zone.png',
  './assets/parts/cake.png',
  './assets/parts/guest_board.png',
  './assets/parts/balloon_a.png',
  './assets/parts/balloon_b.png',
  './assets/parts/plant_a.png',
  './assets/parts/plant_b.png',
  './assets/parts/table_4.png',
  './assets/parts/table_2.png',
  /* v3.7 · PIPOYA NEKONIN 고양이·곰 32종 스프라이트 시트 (96×128) */
  './assets/nekonin/pipo-nekonin001.png',
  './assets/nekonin/pipo-nekonin002.png',
  './assets/nekonin/pipo-nekonin003.png',
  './assets/nekonin/pipo-nekonin004.png',
  './assets/nekonin/pipo-nekonin005.png',
  './assets/nekonin/pipo-nekonin006.png',
  './assets/nekonin/pipo-nekonin007.png',
  './assets/nekonin/pipo-nekonin008.png',
  './assets/nekonin/pipo-nekonin009.png',
  './assets/nekonin/pipo-nekonin010.png',
  './assets/nekonin/pipo-nekonin011.png',
  './assets/nekonin/pipo-nekonin012.png',
  './assets/nekonin/pipo-nekonin013.png',
  './assets/nekonin/pipo-nekonin014.png',
  './assets/nekonin/pipo-nekonin015.png',
  './assets/nekonin/pipo-nekonin016.png',
  './assets/nekonin/pipo-nekonin017.png',
  './assets/nekonin/pipo-nekonin018.png',
  './assets/nekonin/pipo-nekonin019.png',
  './assets/nekonin/pipo-nekonin020.png',
  './assets/nekonin/pipo-nekonin021.png',
  './assets/nekonin/pipo-nekonin022.png',
  './assets/nekonin/pipo-nekonin023.png',
  './assets/nekonin/pipo-nekonin024.png',
  './assets/nekonin/pipo-nekonin025.png',
  './assets/nekonin/pipo-nekonin026.png',
  './assets/nekonin/pipo-nekonin027.png',
  './assets/nekonin/pipo-nekonin028.png',
  './assets/nekonin/pipo-nekonin029.png',
  './assets/nekonin/pipo-nekonin030.png',
  './assets/nekonin/pipo-nekonin031.png',
  './assets/nekonin/pipo-nekonin032.png'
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

  var isNavigate = req.mode === 'navigate';
  var isHtml = isNavigate || /\.html?$/i.test(url.pathname) || /\/$/.test(url.pathname);
  var isCode = isHtml || /\.(?:js|css|json)$/i.test(url.pathname);

  /* v4.1 · HTML · JS · CSS · JSON = network-first → 성공하면 캐시 갱신, 오프라인/실패 시에만 캐시 폴백
     (index.html 과 app.js/styles.css/i18n.js/db.js 가 서로 다른 버전으로 섞여 실행되는 것을 영구 차단)
     · cache: 'no-cache' — GitHub Pages 의 HTTP 캐시(max-age=600)까지 건너뛰고 서버에 재검증(304/200) */
  if (isCode) {
    event.respondWith(
      fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.open(CACHE_NAME).then(function (cache) {
          return cache.match(req).then(function (hit) {
            if (hit) return hit;
            return cache.match(req, { ignoreSearch: true }).then(function (hit2) {
              if (hit2) return hit2;
              if (isHtml) return cache.match('./index.html').then(function (idx) { return idx || cache.match('./'); });
              return new Response('', { status: 504, statusText: 'Offline' });
            });
          });
        });
      })
    );
    return;
  }

  /* 이미지 · 폰트 등 정적 자원: 캐시 우선 → 없으면 네트워크 + 캐시 저장 */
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
