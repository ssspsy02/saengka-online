/* ════════════════════════════════════════════════════════════
   🎂 온라인 최애 생일카페 — sw.js (오프라인 PWA) v5.9 / cache saengka-v25
   · v5.9: 방명록 방별 분리(온라인 방은 그 방 원격 방명록만 — 로컬·직전 방과 절대 합치지 않음 · 퇴장 시 로컬 방명록 복원 · 방 전환 시 이전 방 메모리 비움) · 창 전환(탭 숨김) 시 캐릭터 유지(removePresence 금지 · away:true · STALE 120초 · AWAY 10분 · presenceSeen) · ?v=5.9 · cache saengka-v25
   · v5.8: 럭키드로우 총 뽑기 횟수 100회 상한 해제(drawCount · dex 합계·draws 최댓값으로 복구) · SSR 확률 0.8%(SR 6.5 · R 23 · N 69.7 · 합계 100) · 주문 모달 전프레 카드 깜빡임 수정(렌더 시그니처 — 동일 내용 DOM 무변경 · 실제 주문만 popIn · 갱신은 no-anim) · ?v=5.8 · cache saengka-v24
   · v5.7: 이미지 다운로드 설정 카드를 관리 🎁 굿즈·전프레 탭 → 💾 데이터 탭 맨 위로 이동 · 토글 제목·설명에 전프레 포함(럭키드로우 · 특전 · 전프레) · ?v=5.7 · cache saengka-v23
   · v5.5: 실기기 피드백 18종 일괄 개선(좌석 방향·타인 보간/음료/말풍선·NPC 말 걸기·전시 사진 온라인 동기화·룩드 확률·포토존 배경 4장·뷰포트 컬링·방명록 무깜빡임 등) · ?v=5.5 · cache saengka-v21
   · 모든 경로는 상대 경로('./') — GitHub Pages 서브경로(/saengka-online/)에서도 안전
   · v5.4: 개인 테마 유지(saengka_theme_override_v1) 버그 수정 · ?v=5.4 · cache saengka-v20
   · v5.3: 무료 Firebase 한도 초과(resource-exhausted) 전용 친절 안내 + '한도 초과 · 로컬 모드' 칩 + 로컬 모드 폴백 · ?v=5.3 · cache saengka-v19
   · v5.2: 기본 카페 이름 최애 생일카페 · 구버전(v4.x 이하) 브라우저 저장 데이터 자동 정리(LOCAL_CLEAN_V = v52-clean) · ?v=5.2 · cache saengka-v18
   · v5.1: Firebase 프로젝트를 온라인 생카 전용 saengka-online 으로 교체 · firestore.rules 전용본
   · v5.0: 공개 클린 템플릿 — 개인 이미지 28장 제거 · online.js/firebase-config.js 추가
     HTML·JS·CSS·JSON 요청은 network-first(오프라인/실패 시에만 캐시 폴백) · 이미지·폰트만 cache-first
     → index.html 은 새 버전인데 app.js/styles.css/i18n.js/db.js 는 옛 캐시가 섞여 실행되는 '버전 엇갈림' 차단
     → index.html 이 ./styles.css?v=5.9 · ./i18n.js?v=5.9 · ./db.js?v=5.9 · ./firebase-config.js?v=5.9 · ./online.js?v=5.9 · ./app.js?v=5.9 로 요청
     → CORE_ASSETS 도 같은 ?v=5.9 URL 로 precache, 오프라인 매치는 ignoreSearch 로 안전 폴백
   · v5.6: 뒤로 지나가기 Y-sort(럭드 머신·풍선·화분·케이크·방명록·포토존·카운터) · 럭드 머신 +40px·0.88배 축소 · 케이크 옆 풍선 · GUEST BOARD 아래 2인석 k · 단체샷 체크 친구 개별 드래그/크기 · 예절샷 합성 사진 최대 4장 멀티 레이어 · 럭키드로우·특전 이미지 저장 허용 토글(allowRewardDownload) · ?v=5.6 · cache saengka-v22
   ════════════════════════════════════════════════════════════ */
var CACHE_VERSION = 'saengka-v25';
var CACHE_NAME = 'saengka-online-' + CACHE_VERSION;

var CORE_ASSETS = [
  './',
  './index.html',
  /* v5.9 · index.html 의 실제 요청 URL 과 같은 버전 쿼리 */
  './styles.css?v=5.9',
  './i18n.js?v=5.9',
  './db.js?v=5.9',
  './firebase-config.js?v=5.9',
  './online.js?v=5.9',
  './app.js?v=5.9',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './assets/fonts/Galmuri11.woff2',
  './assets/fonts/Galmuri11-Bold.woff2',
  './assets/fonts/Galmuri9.woff2',
  './assets/fonts/Galmuri7.woff2',
  /* v3.4 · 손그림 외관·입간판 프레임·타일 베이킹 배경·파츠 13종 (공용 템플릿 에셋) */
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
