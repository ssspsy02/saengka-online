# 🎂 온라인 최애 생일카페 — `saengka-online` v5.9 (방명록 방별 분리 · 창 전환 시 캐릭터 유지)

소중한 날·기념일을 함께 축하하는 **온라인 최애 생일카페** 웹사이트입니다.
순수 HTML / CSS / JS + Canvas 도트 렌더링 + 로컬 에셋 + IndexedDB + 오프라인 PWA + 무료 Firebase 실시간 온라인.
외부 라이브러리·유료 API·AI 생성 이미지 0개(무료 0원)로 동작합니다.

- **라이브**: https://ssspsy02.github.io/saengka-online/ (v5.9 · `sw.js` `CACHE_VERSION = 'saengka-v25'`)
- **저장소**: https://github.com/ssspsy02/saengka-online (GitHub Pages `main` / `/ (root)` · `.nojekyll`)
- 모든 경로가 `./` 상대 경로라 루트 배포든 서브경로(`/saengka-online/`) 배포든 그대로 동작합니다.

> **v5.0 은 공개 배포용 클린 템플릿입니다.** 기본 상태에는 특정 인물의 사진·이름·방명록·대사가 전혀 없습니다.
> 이미지가 들어가야 할 모든 자리(액자·등신대·NPC·굿즈·전프레·컵홀더·토퍼·티켓·입간판 사진·포토존 배경 등)는
> **깔끔한 점선 빈 슬롯(＋ 안내)** 으로 비어 있고, 주인장 관리(⚙)에서 사진을 올리면 그 즉시 반영됩니다.
> AI 로 만든 기본 이미지·더미 이미지는 넣지 않았습니다.

---

## ✨ v5.9 업데이트 — 방명록 방별 분리 · PC·모바일 창 전환 시 캐릭터 유지

1. **방명록 방별 분리** — 온라인 방에 접속하면 그 방의 **원격 방명록만** 표시·사용합니다. `applyOnlineGuestbook()` 이 로컬 방명록과 원격을 합치던 `mergeGuestbookLocalRemote()` 와, 합친 결과를 로컬 IndexedDB 에 덮어쓰고 다른 방으로 다시 `pushGuestbook()` 하던 동작을 제거했습니다.
   - **로컬 모드(방 미접속)**: 지금과 100% 동일하게 로컬 IndexedDB `guestbook` 만 읽고 씁니다(데이터 유실 없음).
   - **방 만들기(`createRoom`)**: 생성 시점의 로컬 방명록이 그 방의 초기 방명록으로 한 번 복사됩니다(기존 동작 유지).
   - **기존 방 입장(`joinRoom` / `?cafe=` / 방 전환)**: `online.js` 의 새 훅 `onRoom` 이 입장을 알리면 화면의 로컬 방명록을 즉시 비우고(이전 방·다른 카페 글이 절대 섞이지 않음), 그 방의 원격 방명록만 받습니다. 방 코드가 A→B 로 바뀌어도 이전 방 메모리는 비워지고 B 원격만 표시됩니다. 다른 방으로 전환할 때는 이전 방의 내 presence 도 정리합니다.
   - **온라인 방에서 작성/삭제**: `state.guestbook` 과 원격(`pushOnlineGuestbook`)에만 반영하고 로컬 IndexedDB `guestbook` 은 건드리지 않습니다. 전체 초기화·백업 복불러오기 뒤에도 온라인 방에서는 로컬로 다시 읽은 방명록을 방에 올리지 않고 현재 방 원격 방명록을 유지합니다(`restoreOnlineGuestbookFromRoom`).
   - **퇴장(`leaveRoom`) · 한도/권한 오류 폴백(`failHard`)**: 로컬 IndexedDB 의 원래 `guestbook` 을 다시 불러와 `renderGuestbook` · `renderAdminGuest` · `drawCafe` 로 깔끔하게 복원합니다(`restoreLocalGuestbook`).
   - 이미 이전에 섞여 Firestore 에 올라가버린 글은 자동 삭제하지 않습니다(사용자 데이터 보호) — 코드로 향후 섞임·교차 푸시를 100% 차단합니다.
2. **PC·모바일 창 전환 시 캐릭터 유지 (`online.js`)** — 시상식 `online-awards` v2.4 에서 검증된 away presence 패턴을 그대로 적용했습니다.
   - `STALE_MS` 25초 → **120초** · `AWAY_STALE_MS = 600000`(자리비움 `away:true` 는 10분까지 유예).
   - `currentPresencePayload()` 에 `away: !!document.hidden` 를 추가해 presence 키·신선도 판정에 포함.
   - `visibilitychange`: 숨김(`document.hidden === true`)에 **`removePresence()` 를 호출하지 않고** `away:true` + 현재 좌표·`ts` 로 마지막 하트비트를 1회 전송 → 탭 전환·창 내리기에도 상대 화면에 캐릭터가 그대로 남습니다. 다시 보이면 `away:false` 로 즉시 복귀 전송.
   - 하트비트: 숨김 상태에서도 멈추지 않고 **60초(`HEARTBEAT_HIDDEN_MIN_MS` 55초) 이상 간격으로만 전송**해 쓰기 폭주를 막으면서 10분 유예 안에서 살아 있게 유지. 표시 상태는 기존 12초 주기 그대로.
   - `updatePeersFromPresence()` / `joinRoom()` 활성 인원: `p.away ? AWAY_STALE_MS : STALE_MS` 기준으로 유예 판정 + `presenceSeen`(그 접속자 값의 변화를 내가 목격한 로컬 시각) 기준으로 기기 시계 오차에도 강하게 판정. 자리비움 접속자는 `away` 필드로 peers 에 전달됩니다.
   - 진짜 퇴장(`pagehide` · `leaveRoom`) 시에만 기존대로 `removePresence()` 로 즉시 삭제. 2초 좌표 스로틀 · 무료 한도 보호(`resource-exhausted`) 100% 유지.
3. **i18n · 버전** — footer `ONLINE SAENGKA · v5.9`.

- **버전·캐시** — `index.html` 자산 쿼리 6종 `?v=5.9` · footer `ONLINE SAENGKA · v5.9` · `sw.js` `CACHE_VERSION = 'saengka-v25'` (`CORE_ASSETS` 6종 `?v=5.9`, network-first 유지) · `i18n.js` footer `v5.9` · `app.js` · `online.js` · `README.md` · `firebase-config.js` · `firestore.rules` · `db.js` · `styles.css` 변경 없음.
- **불변 유지** — v5.8 기능, `SaengkaProtect`, `firebase-config.js`, `firestore.rules`, 무료 0원.

---

## ✨ v5.8 업데이트 — 럭키드로우 총 뽑기 횟수 100회 상한 해제 · SSR 확률 0.8% 상향 · 전프레 카드 깜빡임 수정

1. **총 뽑기 횟수 무제한 표시** — 럭키드로우 상단 `N회 뽑음` 칩이 `draws` 배열(최근 100회만 보관하는 용량 보호 `slice(-100)` — 그대로 유지)의 길이를 보여 줘 100회에서 멈추던 문제를 고쳤습니다. 이제 방문자 데이터에 총 횟수 `drawCount`(비음수 정수 정규화)를 따로 저장하고, 뽑을 때마다 `max(drawCount, dex 합계, draws.length) + 1` 로 증가합니다. 표시값도 `max(drawCount, dex 합계, draws.length)` 로 계산해 **이미 100회 이상 뽑은 기존 방문자도 즉시 실제 누적 횟수(예: `137회 뽑음`)로 복구**됩니다. (`defaultVisitor` · `normalizeVisitor` · `sumDexValues` · `luckyDrawTotal` · `renderDex` · `drawLucky`)
2. **SSR 확률 0.5% → 0.8%** — `LUCKY_GRADE_PROB = { SSR: 0.8, SR: 6.5, R: 23, N: 69.7 }` (합계 100%). 차감한 0.3%는 N 에서 가져왔고, 확률표(`renderProbList`)는 값을 동적으로 계산해 `0.8% · 6.5% · 23% · 69.7%` 로 표시됩니다.
3. **럭드 데이터 초기화 시 `drawCount` 도 초기화** — `db.js` 의 `ctx.luckyReset` 분기에서 `dex` · `draws` 와 함께 `drawCount = 0` 으로 비웁니다.
4. **i18n 확인** — `^(\d+)회 뽑음$` 템플릿(ko/en/ja/zh)은 3자리·4자리 숫자(`105회 뽑음`, `1234회 뽑음`)도 그대로 처리합니다. footer `ONLINE SAENGKA · v5.8`.
5. **주문 모달 전프레(특전) 카드 깜빡임 수정** — `주문하기` 모달의 `#perkTray .perk-card` 6장이 `popIn` 애니메이션으로 계속 사라졌다 다시 나타나던 문제. 원인은 온라인 `meta` 수신(`applyOnlineMeta`) · 허용 토글 갱신(`refreshRewardDownloadUi`)마다 `renderPerkTray()` 가 `tray.textContent = ''` 로 DOM 을 전부 비우고 다시 만들어 `.perk-card { animation: popIn ... }` 이 매번 처음부터 재생되던 것이었습니다.
   - `renderPerkTray(drink, holder, opts)` · `renderShelf()` 에 내용 시그니처(`uiSigHash(전프레 id · 이름 · 등급 · 이미지 src · canDl 허용 상태 · 주문 수/마지막 주문)` · `dataset.perkTraySig` / `dataset.shelfSig`) 를 추가해 **내용이 같으면 DOM 무변경(재렌더 스킵)**.
   - **실제 주문(`placeOrder`) 직후에만** `renderPerkTray(drink, holder, { anim: true })` 로 `popIn` 이 한 번 재생되고, `refreshRewardDownloadUi()` · `applyOnlineMeta()` 로 인한 재렌더는 `.perk-card.no-anim { animation: none; }` 로 **깜빡임 0회**. `allowRewardDownload` 가 실제로 바뀌면 시그니처가 달라져 저장 버튼이 정상 갱신됩니다.
   - 같은 경로에서 열린 특전 상세 · 럭키드로우 수집 도감 상세 모달 · 결과 카드도 내용이 같으면 재렌더하지 않도록 보호(`state.perkDetailKey` · `state.luckyDetailKey`, 결과 카드는 항상 저장 버튼이라 재렌더 제거).

- **버전·캐시** — `index.html` 자산 쿼리 6종 `?v=5.8` · footer `ONLINE SAENGKA · v5.8` · `sw.js` `CACHE_VERSION = 'saengka-v24'` (`CORE_ASSETS` 6종 `?v=5.8`, network-first 유지) · `i18n.js` footer `v5.8` · `app.js` · `styles.css`(`.perk-card.no-anim`) · `db.js`(`luckyReset` 의 `drawCount` 초기화만) · `firebase-config.js` · `firestore.rules` · `online.js` 변경 없음.
- **불변 유지** — v5.7 기능(`이미지 다운로드 설정` · 수집 도감 상세 모달), `SaengkaProtect`, `firebase-config.js`, `firestore.rules`, 출처 표기, 무료 0원.

---

## ✨ v5.7 업데이트 — 이미지 다운로드 설정을 💾 데이터 탭 맨 위로 · 저장 허용은 「원본 이미지」만 · 럭키드로우 수집 도감 상세 보기

1. **`이미지 다운로드 설정` 카드 이동** — 관리(⚙) → 🎁 굿즈·전프레 탭 맨 아래 → **💾 데이터 탭 맨 위(첫 번째 카드)** 로 이동. 토글(`#fAllowRewardDownload` · `meta.allowRewardDownload`) 기본값은 여전히 끔.
2. **토글 동작 분리 — 「럭키드로우 결과 카드」는 항상 저장, 토글은 「원본 이미지」만 제어** — 토글 제목 `럭키드로우 · 특전 · 전프레 원본 이미지 저장 허용` / 설명 `켜면 특전·전프레·럭키드로우 원본 이미지를 저장할 수 있어요. 럭키드로우 결과 카드는 설정과 상관없이 항상 저장돼요. (기본: 끔 · 온라인 방 즉시 반영)`.
   - **항상 저장 가능**: 럭키드로우 결과 카드(프레임 합성 720×960 PNG, `saveLuckyResultPng` · `⬇ 결과 카드 PNG 저장`) — 토글이 꺼져 있어도 버튼이 보이고 저장됩니다.
   - **토글이 꺼졌을 때(기본)**: 특전 상세 · 전프레 타래 · 보관함의 `⬇ 이미지 저장`, 럭키드로우 수집 도감 상세의 `⬇ 원본 이미지 저장` 버튼이 숨겨지고 `downloadPerkImage` · `downloadLuckyImage` 직접 호출도 차단(안내 토스트 · `false`).
   - **토글이 켜졌을 때**: 특전·전프레·럭키드로우 원본 이미지를 PNG로 저장할 수 있습니다(최대 1400px).
3. **럭키드로우 수집 도감 상세 모달 (`#luckyDetailModal`)** — 럭키드로우 아래 수집 도감에서 **이미 뽑은(해금) 굿즈를 클릭하면** 큰 이미지 · 등급 배지(`SSR/SR/R/N` + 등급 이름) · 이름 · 보유 수량(`×N 보유`)을 보여 주는 모달이 열립니다. `⬇ 결과 카드 PNG 저장`은 토글과 무관하게 항상 사용 가능하고, `⬇ 원본 이미지 저장`은 허용(true)일 때만 노출됩니다. 미보유(자물쇠) 항목은 열리지 않고 안내 토스트만 나옵니다. (`openLuckyDetail` · `renderLuckyDetail` · `closeLuckyDetail`, ESC로 닫기)
4. **i18n 4개 언어 대칭** — `ko`/`en`/`ja`/`zh` 새 제목·설명·모달·버튼·토스트 문구 + `×N 보유` 템플릿 + footer `ONLINE SAENGKA · v5.7`.

- **버전·캐시** — `index.html` 자산 쿼리 6종 `?v=5.7` · footer `ONLINE SAENGKA · v5.7` · `sw.js` `CACHE_VERSION = 'saengka-v23'` (`CORE_ASSETS` 6종 `?v=5.7`, network-first 유지) · `i18n.js` footer `v5.7` · `styles.css`(럭키드로우 상세 모달 스타일만 추가) · `firebase-config.js` · `firestore.rules` · `db.js` · `online.js` 변경 없음.
- **불변 유지** — v5.6 기능(`SaengkaProtect` · `firebase-config.js` · `firestore.rules` · `online.js` · `db.js`), 출처 표기, 무료 0원.

---

## ✨ v5.6 업데이트 — 뒤로 지나가기·단체샷 친구 편집·예절샷 멀티 레이어·이미지 저장 허용

1. **뒤로 지나가기 Y-sort (발밑 `footY` 기준)** — 바닥 파츠(럭키드로우 머신 · 풍선 · 화분 · 케이크 · 방명록 보드 · 포토존 아치 · 카운터)를 배경에 고정으로 그리지 않고 `drawCafe()` 의 엔티티 정렬에 함께 넣습니다. `player.y < obj.footY`(오브젝트 뒤)면 오브젝트가 캐릭터보다 나중에(앞에) 그려져 유리돔·풍선 위로 캐릭터가 올라가 보이지 않고, `player.y >= obj.footY`(앞)이면 캐릭터가 앞에 그려집니다. NPC · 온라인 친구 · 등신대도 같은 규칙. 충돌 박스는 기존처럼 아래 받침대만 막아 뒤쪽 통행은 그대로 가능합니다. (`CAFE_FLOOR_PARTS[].sort · footY` · `cafe.trackSort` 로 정렬 순서 검증 가능)
2. **LUCKY 럭드 머신 재배치** — +40px 아래로 내리고 0.88배(170×282 → 150×248, `x=1362, y=386`, `footY=634`)로 살짝 축소해 뒤쪽 바닥 통행 여유를 확보했습니다. 받침대 충돌 박스도 그림에 맞춰 `1376, 518, 134×116`, 구역 표시도 `(1348, 644)` 로 이동. **풍선 위치는 v5.5 그대로** (Y-sort만 적용).
3. **케이크 옆 풍선 추가** — 케이크(`210,1058`) 바로 왼쪽에 `balloon_a` 1개 (`124, 1064, 80×146`, `footY 1210`)를 추가하고 받침대만 작게 막는 충돌 박스(`balloon-cake` · `146, 1170, 36×40`)를 둡니다.
4. **2인석 세트 k 추가** — GUEST BOARD 오른쪽 아래 · 아래 풍선 위 빈자리(테이블 중심 `680, 1360`)에 2인석 1세트(좌석 `k1` 왼쪽→`right`, `k2` 오른쪽→`left`, 충돌 박스 `seat-k` `609, 1322, 142×76`). 이제 9세트 26석(4인석 4 · 2인석 5).
5. **`등신대 기념샷` 단체샷 — 체크한 친구도 개별 드래그·크기 조절** — 단체샷에서 친구를 체크하면 `움직일 대상`에 `[지죤]` 처럼 친구별 버튼이 동적으로 추가되고, 친구마다 독립적인 `{dx, dy, zoom}`(`standeeEdit.items['g:<uid>']`)을 저장합니다. 선택 후 미리보기 드래그 · 크기 슬라이더(30~180%)가 본인·등신대와 똑같이 작동하고, `위치 초기화`는 등신대·본인·체크된 친구 전원을 기본 아치형 정렬로 되돌립니다. PNG 저장(`buildStandeePhotoCanvas`)에도 각 친구의 실제 위치·크기가 그대로 반영됩니다.
6. **`예절샷(PHOTO ZONE)` 합성 사진 최대 4장 멀티 레이어** — `사진 올리기`/`＋ 사진 추가`(다중 선택)로 최대 4장(`MAX_PHOTO_LAYERS = 4`, 초과 시 안내 토스트)까지 올리고, 썸네일 선택 바에서 편집 대상 선택 · `×` 로 레이어별 삭제. `크기` · `회전` · `투명도` 슬라이더와 드래그는 선택된 레이어에만 독립 적용되며, `예절샷 PNG 저장`은 올린 모든 레이어를 화면과 같은 순서·위치·크기·회전·투명도로 합성합니다. `초기화`는 합성 사진 전체를 비우고 안내 토스트를 띄웁니다. 주최자 포토존 배경 최대 4장(`meta.photoBgs`)은 그대로 유지.
7. **럭키드로우 · 특전 이미지 다운로드 허용 토글 (`meta.allowRewardDownload`, 기본 `false`)** — 관리(⚙) → 🎁 굿즈·전프레 맨 아래 `이미지 다운로드 설정` 스위치. **끔(기본)**: 럭키드로우 결과 카드 · 특전 상세 · 전프레 타래 · 보관함 어디에도 저장 버튼이 없고 `saveLuckyResultPng` · `downloadPerkImage` 직접 호출도 차단. **켬**: 결과 카드(`⬇ 결과 카드 PNG 저장`, 720×960 카드 PNG) · 특전 상세/타래/보관함(`⬇ 이미지 저장`)에서 PNG 저장이 동작합니다. `keys.meta` 로 게스트에게 즉시 동기화(수신 즉시 열린 화면도 갱신).
8. **특전 상세 보기 모달 추가** — 전프레 타래·보관함의 특전을 누르면 큰 이미지·이름·등급을 보여 주고, 다운로드 허용 시에만 저장 버튼이 보입니다.

- **버전·캐시** — `index.html` 자산 쿼리 6종 `?v=5.6` · footer `ONLINE SAENGKA · v5.6` · `sw.js` `CACHE_VERSION = 'saengka-v22'` (`CORE_ASSETS` 6종 `?v=5.6`, network-first 유지) · `i18n.js` 4개 언어 신규 문구 대칭 + footer `v5.6` · `firebase-config.js` · `firestore.rules` · `db.js` · `online.js` 변경 없음.
- **불변 유지** — v5.5 18종 수정, v5.4 개인 테마(`saengka_theme_override_v1`), v5.3 한도 초과 안내, `SaengkaProtect` 저장 방지, `firestore.rules`(`saengka/{cafeCode}` + `assets/{assetKey}`), 출처 표기(`LICENSE.txt`), 무료 0원.

---

## ✨ v5.5 업데이트 — 실기기 피드백 18종 일괄 개선

1. **앉기 자세** — 앉을 때 본인만 세로 0.82배로 찌그러지던 스케일을 제거(타인·NPC와 같은 1:1 비율). 좌석 방향을 테이블 마주보기로 통일(왼쪽 의자→`right` · 오른쪽→`left` · 위→`down` · 아래→`up`, 본인·타인·NPC 공통 `seatDirOf`).
2. **온라인 타인 보간 걷기** — `peerViews` 렌더 루프에서 목표 좌표 `(tx, ty)`로 일정 속도(280px/s) 보간 이동 + 걷기 프레임·sway. 최초 입장·600px 이상 점프만 즉시 스냅. 2초 쓰기 스로틀 유지(추가 DB 쓰기 0).
3. **타인 음료·쿠키·말풍선** — `presence` 에 `drink`(남은 양>0일 때 id) · `cookie` · `bubble`(최대 60자) · `bubbleAt` 포함, 변경 시에만·2초 스로틀 안에서 전송. 타인 렌더러가 손에 든 음료 아이콘·쿠키 아이콘과 4.5초 말풍선 표시.
4. **룩드 확률** — `LUCKY_GRADE_PROB = { SSR: 0.8, SR: 6.5, R: 23, N: 69.7 }`(합계 100%, v5.8 에서 SSR 0.5→0.8 · N 70→69.7). 확률표도 소수점 표시(0.8% · 6.5% · 69.7%).
5. **NPC 말 걸기** — 카페 맵에서 NPC를 탭/클릭하면 등록 대사 중 하나를 랜덤→순차로 말풍선 출력 + 0.7초 반응 모션. 관리 → 캐릭터의 대사 목록(줄바꿈 편집)은 `meta.npcs[].lines` 로 온라인 동기화. NPC/플레이어 통과(충돌 없음)는 그대로 유지.
6. **게스트 관리 버튼 숨김** — 온라인 방에 초대되어 입장한 게스트(`SaengkaOnline.isConnected() && !isOwner()`)에게 `관리(⚙)` 버튼을 숨기고 `openAdmin()` 진입도 차단. 방장·로컬 모드는 기존대로 표시.
7. **다시 주문 ↻** — 음료·쿠키를 다 먹은 뒤 `다시 주문 ↻` 를 누르면 이전 주문을 100%로 자동 복원하지 않고, 빈 선택 상태(`drink:null · cookie:false`)로 주문 모달을 엽니다.
8. **유튜브 스크린 간판** — 분홍 `유튜브 스크린` 라벨(상단 영역)까지 충돌 박스를 확장(`686,476,228×232`)해 글자 위를 걸어다니지 못하게 수정.
9. **등신대 제목·프레임 배지 번역** — 캐릭터 이름은 원문 보존, 뒤의 `등신대 기념샷` 문구와 캔버스 프레임 배지(`등신대 기념샷 · 날짜`)가 en/ja/zh 로 번역(`TPL` 규칙 + `SaengkaI18N.t`).
10. **NPC 온라인 워프 제거** — `applyOnlineMeta()` 가 `buildNpcs()` 로 좌표를 리셋하지 않고 `syncNpcsFromMeta()` 로 기존 NPC의 `x·y·facing·target` 을 보존한 채 이름·대사·이미지만 갱신.
11. **전시 사진 온라인 동기화** — `state.gallery` 를 `assets` 서브컬렉션 `gallery__*` 로 분리 업로드하고 방 문서 `keys.gallery` 에는 짧은 메타(`assetref:`)만 저장(1MB 한도 보호 · 900k 초과 시 클라이언트 축소 압축 `shrinkDataUrlToMaxChars`). 방장 추가·삭제·캡션 수정 시 `pushGallery` 로 동기화, 수신 시 `renderGallery` · `cafeReloadGalleryImages` · `cafeBuildBackground` 호출. 전시 모달 설명 문구 en/ja/zh 번역 추가.
12. **포토존 배경 최대 4장** — `MAX_PHOTO_BGS = 4`, `＋ 배경 추가` 다중 선택·일괄 압축, 선택(예절샷)·이름 변경·삭제·기본값 복원 유지, `meta.photoBgs` 로 온라인 동기화.
13. **뷰포트 컬링** — 카메라 시야 밖의 NPC·온라인 타인은 이름표·말풍선을 그리지 않음(`cafeInViewport`).
14. **GUEST BOARD 뒤 풍선** — `balloon_b` 위·오른쪽 모서리에 충돌 박스(`balloon-board` · `balloon-board-r`) 추가로 풍선을 밟지 못하게 수정.
15. **이동 속도** — 플레이어 이동 속도 190 → 240 px/s(+26%).
16. **주문대 오른쪽 풍선** — `balloon-top-l` 파츠·충돌 박스를 +50px 아래로만 이동.
17. **LUCKY 뽑기 기계** — 충돌 박스를 아래 받침대(`1368,462,152×132`)로 축소해 뒤쪽 통행 가능. `OPEN` 아래 풍선(`balloon-top-r`)은 +42px 아래로 이동.
18. **방명록 무깜빡임** — 데이터 시그니처(`guestbookSigOf`)가 같으면 `renderGuestbook` · `renderAdminGuest` · `applyOnlineGuestbook` 이 DOM/저장소를 다시 그리지 않습니다.

- **버전·캐시** — `index.html` 자산 쿼리 6종 `?v=5.5` · footer `ONLINE SAENGKA · v5.5` · `sw.js` `CACHE_VERSION = 'saengka-v21'` (`CORE_ASSETS` 6종 `?v=5.5`, network-first 유지) · `i18n.js` footer `ONLINE SAENGKA · v5.5` · `firebase-config.js` · `firestore.rules` · `db.js` 변경 없음.
- **불변 유지** — v5.4 개인 테마(`saengka_theme_override_v1`), v5.3 한도 초과 안내(`resource-exhausted`), `SaengkaProtect` 저장 방지, 출처 표기(`LICENSE.txt`), 무료 0원.

---

## ✨ v5.4 업데이트

- **각자 고른 테마 유지 버그 수정** — 방문자가 외관·카페의 `🎨`(또는 관리 ⚙ 설정 `#themeOptions`)로 테마를 직접 고른 뒤 온라인 방에 입장하면, `applyOnlineMeta(remoteMeta)` 가 주최자 테마로 덮어쓰던 문제를 고쳤습니다.
  - `app.js`: 사용자가 직접 고른 테마를 `localStorage` 키 `saengka_theme_override_v1`(유효한 테마 id만 · `try/catch` 안전)에 저장합니다.
  - 온라인 방에서 `applyOnlineMeta(remoteMeta)` 가 실행될 때 개인 테마가 있으면 **그 테마를 유지**(`applyTheme(override, false)`), 없으면 기존처럼 **주최자의 `remoteMeta.theme` 을 따라갑니다**.
  - 주최자가 테마를 바꾸면 기존처럼 `meta.theme` 에 반영·방에 동기화(`pushMeta`)되고, 본인 기기에도 개인 테마로 저장됩니다.
  - 앱 초기화·새로고침·백업 복원 때도 저장된 개인 테마를 우선 적용하고, 전체 데이터 초기화 때는 개인 테마도 함께 되돌립니다.
  - `db.js` `cleanLegacyLocalStorage()` 가 `saengka_theme_override_v1` 를 지우지 않도록 예외 처리 · `migrateLegacyData()` 는 이 키를 건드리지 않음.
- **버전·캐시** — `index.html` 자산 쿼리 6종 `?v=5.4` · footer `ONLINE SAENGKA · v5.4` · `sw.js` `CACHE_VERSION = 'saengka-v20'` (`CORE_ASSETS` 6종 `?v=5.4`, network-first 유지) · `i18n.js` footer 문자열 `ONLINE SAENGKA · v5.4` · `firebase-config.js` · `firestore.rules` · `online.js` 변경 없음.

---

## ✨ v5.3 업데이트

- **무료 온라인 한도 초과 전용 친절 안내** — 무료 Firebase Spark 일일 한도(쓰기 2만 · 읽기 5만 건)가 다 차서 `resource-exhausted` / `quota` 오류가 나면, 영문 기술 오류 대신 `오늘 무료 온라인 한도가 다 찼어요! 한국 시간 오후 5시쯤 다시 열려요. 지금은 로컬 모드로 계속 구경할 수 있어요 ♡` 라고 안내하고 로컬 모드로 계속 동작합니다.
  - `online.js` `errText(err)` — `err.code === 'resource-exhausted'` 또는 메시지의 `/resource-exhausted|quota/i` 를 감지해 한도 초과 문구를 반환(다른 오류 문구는 그대로).
  - 방 만들기 · 입장 · 쓰기(카페 설정·방명록·토퍼·접속 좌표·실시간 수신) 중 한도 초과가 나면 깔끔하게 방 연결을 정리하고 **로컬 모드 폴백**.
  - 온라인 모달 상단 칩: 한도 초과일 때 **`한도 초과 · 로컬 모드`**, 일반 오류는 기존 **`연결 오류 · 로컬 모드`** 유지.
- `i18n.js` ko / en / ja / zh 4개 언어에 새 안내 문구·칩 문구를 대칭 추가하고 footer 문자열을 `ONLINE SAENGKA · v5.3` 로 갱신했습니다.
- **버전·캐시** — `index.html` 자산 쿼리 6종 `?v=5.3` · footer `v5.3` · `sw.js` `CACHE_VERSION = 'saengka-v19'` (`CORE_ASSETS` 6종 `?v=5.3`, network-first 유지) · `firebase-config.js` · `firestore.rules` 변경 없음.

---

## ✨ v5.2 업데이트

1. **기본 카페 이름 `최애 생일카페`** — `기념 카페` → `최애 생일카페` 로 통일했습니다.
   - `<title>`, PWA 매니페스트(`manifest.json`), 외관 간판 기본값 · `DEFAULT_META.title` · `DEFAULT_META.host`(최애 생일카페 준비위원회) · 초대장 제목(`최애 생일카페에 초대합니다!`) · 티켓 · 기념샷 기본 제목까지 반영.
   - 캐릭터 기본값은 `캐릭터 1` / `캐릭터 2`, 부제는 `함께 축하하는 공간` 유지. `i18n.js` 4개 언어(`ko`/`en`/`ja`/`zh`) 대칭 반영.
2. **구버전(v4.x 이하 · v5.0/v5.1) 브라우저 저장 데이터 자동 정리 (`LOCAL_CLEAN_V = 'v52-clean'`)** — `db.js` `SaengkaDB.migrateLegacyData()` + `app.js` 초기화.
   - 예전에 사이트를 방문했던 브라우저의 IndexedDB(`saengka-online`)에 남아 있던 옛 `meta` · 전시 사진 · NPC/등신대 · 방명록 데모 · 굿즈/전프레/럭드/토퍼/포토존 배경을 첫 로드 때 한 번만 자동으로 청소합니다.
   - ① 삭제된 28장 개인 이미지 경로(`assets/…`)를 참조하는 항목은 제거/공란 → 옛 이미지 404 · 깨진 슬롯 0.
   - ② 기본값으로 남아 있던 옛 개인 캐릭터 이름 문구는 `최애 생일카페` / `캐릭터 1` / `캐릭터 2` 로 교체.
   - ③ 주인장이 직접 올린 `data:image` 사진은 절대 지우지 않고 보존하며, 정리가 끝나면 `localCleanV = 'v52-clean'` 마커를 저장해 다시 돌지 않습니다. 이후 v5.2 에서 새로 올린 사진·직접 적은 이름은 새로고침 후에도 그대로 남습니다.
   - 예전 버전 백업 JSON 불러오기·온라인 방의 옛 `meta` 수신 때도 같은 정리를 거칩니다.
3. **버전·캐시** — `index.html` 자산 쿼리 `?v=5.2` · footer `v5.2` · `sw.js` `CACHE_VERSION = 'saengka-v18'` (network-first 유지) · `firebase-config.js` 전용 프로젝트 `saengka-online` 그대로.

---

## ✨ v5.1 업데이트

- **전용 Firebase 프로젝트 `saengka-online` 연결** — 마이룸과의 프로젝트 공유를 끝내고 온라인 생카 전용 무료 Spark 프로젝트로 완전히 분리했습니다. `firebase-config.js` 를 새 프로젝트 값으로 교체하고 `firestore.rules` 도 `saengka/{cafeCode}` + `assets/{assetKey}` 만 남긴 전용본으로 정리했어요. `?v=5.1` · `CACHE_VERSION = 'saengka-v17'`.

---

## ✨ v5.0 업데이트

1. **공개 클린 템플릿** — 개인 이미지 28장을 제거하고 공용 템플릿 에셋만 남겼습니다.
   - 남긴 에셋: `assets/storefront_user.png`(손그림 외관) · `assets/cafe_interior_bg.png`(내부 배경) · `assets/sign_frame.png`(입간판 프레임) · `assets/parts/`(손그림 파츠 13종) · `assets/nekonin/`(피포야 고양이·곰 32종) · `assets/fonts/`(Galmuri 4종).
   - 기본 문구 중립화: 카페 이름 `최애 생일카페`, 부제 `함께 축하하는 공간`, 캐릭터 1/2 `캐릭터 1` / `캐릭터 2`, 작은 입간판 기본 문구 `OPEN`, 유튜브 제목 라벨 `PLAYLIST`, 기본 전시 0장 · 기본 방명록 0장 · 기본 토퍼 0개 · 기본 포토존 배경 공란.
   - 빈 슬롯 UI: 액자(갤러리 모달 + 카페 벽면 5개) · 등신대(카페 무대 + 기념샷) · SD NPC · 컵홀더 · 전프레 · 럭드 · 케이크 토퍼 · 티켓 엠블럼 · 입간판 사진 · 포토존 배경까지 모두 기본값이 공란이어도 오류 없이 점선 프레임 + 안내 문구가 뜹니다. 사진을 올리면 즉시 표시됩니다.
2. **꾹 눌러도 저장·우클릭 저장 방지 (`SaengkaProtect`)** — `styles.css` + `app.js`.
   - 이미지·캔버스: `user-select:none`, `-webkit-touch-callout:none`, `-webkit-user-drag:none` + 모든 `<img draggable="false">`(동적 이미지 포함).
   - `contextmenu`(우클릭/길게 누르기 메뉴)·`dragstart` 차단 — 단, `input` · `textarea` · `contenteditable` 은 예외라 입력은 방해받지 않습니다.
   - 사진 컨테이너(갤러리 액자 · 티켓 미리보기 · 등신대 미리보기 · 포토존) 위에 **투명 보호층 `.img-protect-layer`**(`pointer-events:none` 이 아닌 일반 레이어)을 덮어 `<img>` 직접 터치를 차단합니다.
   - 등신대 미리보기 드래그 · 포토존 사진 드래그 · 카페 캔버스 이동 · 조이스틱 터치는 그대로 동작하며, **저장 버튼(PNG 다운로드)** 기능도 그대로 작동합니다.
3. **무료 Firebase 실시간 온라인 (`online.js` + `firebase-config.js`)** — 온라인 생카 전용 무료 Spark 프로젝트(0원 · v5.1 에서 `saengka-online` 으로 분리).
   - **경로 분리**: 마이룸의 `rooms/{code}` 와 완전히 분리된 **`saengka/{cafeCode}`** 문서 + **`saengka/{cafeCode}/assets/{assetKey}`** 서브컬렉션을 사용합니다. 마이룸 데이터는 절대 건드리지 않습니다.
   - 방 코드 형식 `XXXX-XXXX` (`ABCDEFGHJKMNPQRSTUVWXYZ23456789`), URL 쿼리 **`?cafe=XXXX-XXXX`** 초대 링크 자동 입장.
   - **한 방 최대 10명**(`MAX_PLAYERS = 10`) — 가득 차면 “현재 카페가 가득 찼어요 (최대 10명)” 안내.
   - 익명 로그인(Anonymous Auth) · 동기화 범위: ① 접속자 아바타·닉네임·좌표·방향(부드러운 보간 이동 · 25초 이상 갱신 없는 유령 접속자 자동 정리) ② 방명록 메모 ③ 케이크 토퍼 배치 ④ 카페 설정·문구·테마(주최자 방 생성 시 동기화 · 큰 이미지는 assets 서브컬렉션 · 950KB 안전선).
   - **쓰기 한도 보호(무료 20,000건/일)**: 이동 좌표는 변화할 때만 · 최소 2초 간격 · 멈추면 1회 최종 좌표 전송, 메타 700ms · 방명록 400ms · 토퍼 400ms 디바운스, 동일 값이면 쓰지 않음, `visibilitychange`/`pagehide` 시 presence 정리, heartbeat 12초.
   - **안전장치**: 모든 요청 15초 타임아웃, 오프라인/권한 실패 시 깔끔한 안내 + **로컬 모드 100% 폴백**. 방 코드를 입력하지 않으면 지금처럼 완전 로컬 모드(IndexedDB)입니다.
   - HUD의 **👥 온라인 함께하기** 버튼 → `[ 방 만들기 | 코드로 입장 | 링크 복사 | 나가기 | 현재 인원 N/10 ]` + HUD `N/10` 배지.
4. **카메라(등신대 기념샷) 최대 5명 단체샷** — 등신대 기념샷 모달에 **`👥 단체샷 (최대 5명)`** 옵션 추가.
   - 같은 온라인 방에 접속 중인 친구(본인 + 최대 4명 = 총 5명)를 체크해 함께 촬영·저장. 혼자이거나 오프라인이어도 오류 없이 본인 1명으로 촬영됩니다.
   - 2~5명 각 인원수별로 겹치지 않는 기본 정렬(아치형 · 이름표 pill 포함). 본인은 기존 드래그·크기 슬라이더 편집(`av`) 그대로, 친구 자리가 선택 한도를 넘으면 “최대 5명까지 함께 찍을 수 있어요!” 안내.
5. **버전·캐시** — `index.html` 자산 태그 `?v=5.0`(styles · i18n · db · firebase-config · online · app) · footer `v5.0` · `sw.js` `CACHE_VERSION = 'saengka-v16'` · `CORE_ASSETS` 갱신(삭제 28장 제거 · 새 JS 추가 · network-first 유지) · `i18n.js` 4개 언어(`ko`/`en`/`ja`/`zh`) 신규 문구 대칭 추가 · `exports/saengka-online.zip` 재생성.

---

## 🚀 공개 템플릿 사용법 (내 생카 만들기)

1. 이 저장소를 **Fork**(또는 압축 `saengka-online.zip` 을 풀어 새 저장소에 업로드)합니다.
2. GitHub 저장소 → **Settings → Pages → Branch: `main` / `/ (root)` → Save** 로 GitHub Pages를 켭니다. (`.nojekyll` 유지)
3. 주소(`https://<아이디>.github.io/<저장소>/`)에 접속합니다.
4. **주인장 관리(⚙)** 버튼에서 내 카페를 채웁니다.
   - `☕ 카페 정보`: 카페 제목 · 부제 · 기간 · 주최자 · 초대 문구 · 현수막 문구 · 테마 6종 · 입간판 문구(`OPEN` 기본) · 입간판 사진.
   - `🐰 캐릭터`: 캐릭터 1/2 이름 · 대사 · NPC 이미지 · 등신대 이미지 · 크기 · 1명만/2명 함께.
   - `🎁 굿즈·전프레`: 컵홀더 · 전프레 · 럭드 · 쿠키 이미지 · 케이크 토퍼.
   - `🖼 전시·티켓`: 유튜브 스크린/BGM 링크 · 예절샷 포토존 배경(기본 공란) · 전시 사진(업로드하면 카페 벽면 액자에도 바로 표시) · 기념 티켓 디자인.
   - `💾 데이터`: 방명록 관리 · JSON 백업/복원 · 전체 초기화.
5. 사진은 전부 **직접 준비한 이미지**를 올려서 채웁니다(기본 상태는 모두 빈 슬롯). 업로드 이미지는 WebP 로 자동 압축되고 이 브라우저 IndexedDB 에 저장됩니다.

### 로컬 실행

```bash
cd exports/saengka-online
python3 -m http.server 8080
# 브라우저에서 http://localhost:8080/ 열기
```

---

## 🌐 온라인 방 만들기 · 입장법 (무료 Firebase)

### 1) Firebase 콘솔 준비 (처음 한 번만 · 0원)

1. Firebase 콘솔(https://console.firebase.google.com) → 프로젝트 **`saengka-online`**(온라인 생카 전용 무료 Spark · 마이룸과 완전 분리된 프로젝트)을 엽니다.
2. **Authentication → Sign-in method → 익명(Anonymous)** 을 사용 설정합니다.
3. **Firestore Database → 규칙(Rules)** 탭에서 이 저장소의 **`firestore.rules`** 파일 전체를 그대로 붙여넣고 **[게시(Publish)]** 합니다.
   - 이 파일은 온라인 생카 전용 규칙본으로 **`saengka/{cafeCode}` + `assets/{assetKey}`** 규칙만 들어 있고, 그 밖의 모든 경로는 차단합니다.
   - 규칙을 게시하지 않으면 온라인 방은 `permission-denied` 로 실패하며, 앱은 “실시간 방 권한이 없어요 … 지금은 로컬 모드로 계속 쓸 수 있어요” 안내를 띄우고 로컬 모드로 정상 동작합니다.
4. 앱의 `firebase-config.js` 에는 온라인 생카 전용 프로젝트 **`saengka-online`** 의 공개 웹 설정(`window.SAENGKA_FIREBASE_CONFIG`)이 들어 있습니다. 다른 Firebase 프로젝트를 쓸 경우 이 파일의 값만 바꾸면 됩니다.

### 2) 방 만들기 / 입장 / 초대

1. 카페에 입장한 뒤 HUD 의 **👥(🌐 온라인 함께하기)** 버튼을 누릅니다.
2. **🎉 방 만들기** → 방 코드(`XXXX-XXXX`)가 만들어지고 지금 카페 설정·방명록·토퍼가 방에 올라갑니다. (주최자 = 방을 만든 사람)
3. **🔗 링크 복사** → `https://…/saengka-online/?cafe=XXXX-XXXX` 링크를 친구에게 보내면, 친구가 열자마자 자동으로 그 방에 입장합니다.
4. 또는 친구가 **코드로 입장 (XXXX-XXXX)** 칸에 방 코드를 입력해 입장합니다.
5. 방에는 **최대 10명**까지 함께할 수 있고(가득 차면 안내), 접속자 아바타가 카페 안을 함께 돌아다닙니다.
6. **🚪 나가기** → 내 접속 정보를 지우고 로컬 모드로 돌아갑니다.
7. **단체샷**: 등신대 기념샷 모달에서 `👥 단체샷 켜기` → 함께 접속한 친구를 체크(본인 포함 최대 5명) → `PNG 저장 📸`.

> ⚠️ 무료 Spark 요금제 한도(하루 문서 읽기 5만 · 쓰기 2만)가 있습니다. 이동 좌표는 2초 간격·정지 시 1회만 전송하도록 최적화되어 있지만, 10명이 장시간 계속 돌아다니면 한도에 가까워질 수 있으니 오래 노는 방은 중간에 `나가기` 후 다시 입장하는 것을 권장합니다.
> 실제 기기 2대 동시 접속 테스트는 Firebase 규칙 게시 후 진행해 주세요.

---

## 🎮 기능 요약

- **카페 외관(도트)** → SSR 화이트 플래시 → **초대장** → **캐릭터 아바타 꾸미기**(피포야 고양이·곰 32종) → **풀스크린 카페 탐험**(탭 이동·WASD/방향키·미니 조이스틱·미니맵·좌석 앉기).
- **구역 7곳**: 전시 갤러리(액자) · 주문·특전(음료/하트 쿠키/컵홀더·한 모금·한 입) · 럭키드로우(확률·도감) · 예절샷 포토존(배경·사진 합성·PNG) · 유튜브 스크린/BGM(미니 플레이어) · 케이크 & 방명록(촛불 3개·토퍼·포스트잇) · 등신대 기념샷(+단체샷).
- **주인장 관리(⚙)**: 카페 정보·캐릭터·굿즈·전프레·럭드·토퍼·포토존 배경·전시·티켓 디자인·유튜브·방명록·백업/복원/초기화.
- **테마 6종**(딸기 밀크 · 민트 소다 · 스카이 블루 · 라벤더 밀크 · 레트로 喫茶 · 화이트 갤러리) — 외관·내부·파츠·간판 색이 함께 변화.
- **4개 언어**(한국어 · English · 日本語 · 中文) — `i18n.js`, 브라우저 언어 자동 감지, 첫 화면/내부 🌐 버튼.
- **오프라인 PWA** — `sw.js` (`saengka-v24`) · HTML/JS/CSS/JSON 은 network-first, 이미지·폰트는 cache-first.
- **데이터 저장** — 이 기기 IndexedDB (`saengka-online`) · JSON 백업/복원.

---

## 🗂 파일 구조

```
saengka-online/
├── index.html           화면 마크업 (외관·초대장·아바타·카페·모달·관리·온라인·단체샷)
├── styles.css           스타일 + v5.0 저장 방지 · 빈 슬롯 · 온라인 · 단체샷 UI
├── app.js               카페 로직 전체 + SaengkaProtect(저장 방지) + 단체샷
├── online.js            무료 Firebase 실시간 온라인 (saengka/{code} · 최대 10명 · 디바운스)
├── firebase-config.js   window.SAENGKA_FIREBASE_CONFIG (saengka-online 전용 프로젝트 공개 설정)
├── firestore.rules      Firestore 보안 규칙 전용본 (saengka/{cafeCode} + assets/{assetKey})
├── i18n.js              ko / en / ja / zh 번역 사전 + DOM 자동 번역
├── db.js                IndexedDB 저장소 (storageAdapter) + 구버전 저장 데이터 자동 정리(migrateLegacyData)
├── sw.js                오프라인 PWA 서비스워커 (CACHE_VERSION = 'saengka-v25')
├── manifest.json        PWA 매니페스트
├── assets/
│   ├── storefront_user.png     손그림 카페 외관
│   ├── cafe_interior_bg.png    손그림 카페 내부 배경 (ahihipro 무료 샘플 타일 베이킹)
│   ├── sign_frame.png          손그림 입간판 칠판 프레임
│   ├── parts/                  손그림 파츠 13종
│   ├── nekonin/                피포야 캐릭터 스프라이트 32종 (96×128)
│   └── fonts/                  Galmuri 11/11-Bold/9/7 (OFL)
├── icon-192.png / icon-512.png / apple-touch-icon.png
└── README.md
```

---

## ⚖️ 출처 · 라이선스 표기

- **Character sprites**: [ぴぽや (Pipoya)](https://pipoya.net/) — *PIPOYA FREE RPG Character Sprites NEKONIN* (고양이·곰 32종). 원본 색 그대로 사용하며 재배포하지 않습니다.
- **Background (Free Sample)**: [ahihipro](https://ahihipro.itch.io/) — *Pastel Cozy Cafe, Bakery & Boba Shop Interior Tileset (Free Sample)*. 무료 샘플을 단일 배경(`cafe_interior_bg.png`)으로 베이킹해 포함했습니다.
- **Font**: [Galmuri](https://quiple.dev/galmuri) (OFL) — 픽셀 폰트 4종을 로컬 번들(`assets/fonts/`)로 포함.
- **Firebase**: 무료 Spark 요금제(0원) · Anonymous Auth · Firestore(무료 한도 내).
- 그 외 도트 UI·케이크·아이콘·티켓 등은 모두 이 프로젝트 코드(Canvas)로 그린 것이며, AI 생성 이미지는 사용하지 않았습니다.

---

## 📜 버전 메모

- **v5.9** — 방명록 방별 분리(온라인 방은 그 방 원격 방명록만 — `mergeGuestbookLocalRemote` 제거 · 방 입장/전환 시 로컬 방명록 비우기 · 퇴장/오류 폴백 시 로컬 방명록 복원 · 온라인 작성/삭제는 로컬 IndexedDB 무손상) · 창 전환(탭 숨김) 시 캐릭터 유지(`removePresence` 금지 · `away:true` · `STALE_MS` 120초 · `AWAY_STALE_MS` 10분 · `presenceSeen` · 숨김 하트비트 60초 스로틀 · `onRoom` 훅) · `?v=5.9` · `CACHE_VERSION = 'saengka-v25'`.
- **v5.8** — 럭키드로우 총 뽑기 횟수 100회 상한 해제(`drawCount` · `dex` 합계 · `draws` 최댓값으로 복구 · `draws` `slice(-100)` 용량 보호 유지) · SSR 확률 0.8%(SR 6.5 · R 23 · N 69.7 · 합계 100) · `luckyReset` 시 `drawCount` 초기화 · 주문 모달 전프레 카드 깜빡임 수정(렌더 시그니처 `uiSigHash` — 동일 내용 DOM 무변경 · 실제 주문만 `popIn` · 갱신 재렌더는 `.no-anim`) · `?v=5.8` · `CACHE_VERSION = 'saengka-v24'`.
- **v5.7** — `이미지 다운로드 설정` 카드를 관리 🎁 굿즈·전프레 탭 → 💾 데이터 탭 맨 위로 이동 · 토글 제목·설명 `럭키드로우 · 특전 · 전프레 원본 이미지 저장 허용` · 럭키드로우 결과 카드 PNG는 설정과 무관하게 항상 저장 · 토글은 특전·전프레·럭키드로우 원본 이미지 저장만 제어(`downloadPerkImage` · `downloadLuckyImage` 가드) · 수집 도감에서 해금된 굿즈 클릭 → 상세 모달(큰 이미지 · 등급 배지 · 이름 · `×N 보유`) · i18n 4개 언어 대칭 · `?v=5.7` · `CACHE_VERSION = 'saengka-v23'`.
- **v5.6** — 뒤로 지나가기 Y-sort(발밑 footY) · 럭드 머신 +40px·0.88배 · 케이크 옆 풍선 · 2인석 k(9세트 26석) · 단체샷 체크 친구 개별 드래그/크기 · 예절샷 합성 사진 최대 4장 멀티 레이어 · 럭키드로우·특전 이미지 저장 허용 토글(`allowRewardDownload`) · 특전 상세 모달 · `?v=5.6` · `CACHE_VERSION = 'saengka-v22'`.
- **v5.5** — 실기기 피드백 18종 일괄 개선(좌석 방향·타인 보간/음료/말풍선·NPC 말 걸기·전시 사진 온라인 동기화·룩드 확률·포토존 배경 4장·뷰포트 컬링·방명록 무깜빡임) · `?v=5.5` · `CACHE_VERSION = 'saengka-v21'`.
- **v5.4** — 개인 테마 유지 버그 수정(각자 고른 테마 유지 · 처음엔 주최자 테마 따라감 · `saengka_theme_override_v1`) · `?v=5.4` · `CACHE_VERSION = 'saengka-v20'`.
- **v5.3** — 무료 온라인 한도 초과(`resource-exhausted` · `quota`) 전용 친절 안내 문구 · 상단 칩 `한도 초과 · 로컬 모드` · 로컬 모드 폴백 · 4개 언어 대칭 · `?v=5.3` · `CACHE_VERSION = 'saengka-v19'`.
- **v5.2** — 기본 카페 이름 `최애 생일카페` 변경 · 구버전(v4.x 이하) 브라우저 저장 데이터 자동 정리(`LOCAL_CLEAN_V = 'v52-clean'` · 삭제 28장 경로 제거 · 옛 이름 문구 교체 · data URL 사진 보존) · `?v=5.2` · `CACHE_VERSION = 'saengka-v18'`.
- **v5.1** — 온라인 생카 전용 Firebase 프로젝트 `saengka-online` 연결(마이룸과 완전 분리) · `firebase-config.js` 교체 · `firestore.rules` 전용본(`saengka/{cafeCode}` + `assets/{assetKey}`) · `?v=5.1` · `CACHE_VERSION = 'saengka-v17'`.
- **v5.0** — 공개 클린 템플릿(빈 슬롯 UI · 기본 문구 중립화) · 저장 방지(`SaengkaProtect`) · 무료 Firebase 실시간 온라인(`online.js`, `saengka/{code}`, 최대 10명, 2초 디바운스, 15초 타임아웃, 로컬 폴백) · 최대 5명 단체샷 · `?v=5.0` · `saengka-v16`.
- **v4.x 이하** — 카페 외관·초대장·아바타·풀스크린 카페·전시·주문·럭드·예절샷·케이크·방명록·관리 모드·유튜브 스크린/BGM·테마 6종·다국어(ko/en/ja/zh)의 기반 기능 (v5.0 에 모두 포함).
