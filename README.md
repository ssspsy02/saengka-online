# 🎂 현우 ♡ 나기 온라인 생일 카페 — `saengka-online` v1.0

최애캐 · 자캐 **온라인 생카(생일 카페)** 웹사이트입니다.
순수 HTML / CSS / JS + 로컬 WebP 에셋 + IndexedDB + 오프라인 PWA. 외부 라이브러리·유료 API·외부 폰트 0개(무료 0원).

- **라이브**: https://ssspsy02.github.io/saengka-online/ (2026-12-28 공개 · Playwright 라이브 검증 23/23 PASS)
- **저장소**: https://github.com/ssspsy02/saengka-online (PUBLIC · GitHub Pages `main` / `/ (root)` · `.nojekyll`)
- **로컬 실행**: 아래 [▶️ 실행 방법](#️-실행-방법) 참고 (설치 없이 정적 서버 1줄)
- 모든 경로가 `./` 상대 경로라 루트 배포든 서브경로(`/saengka-online/`) 배포든 그대로 동작합니다.

---

## 📁 파일 구성

```
saengka-online/
├── index.html            # 입구 화면 · 카페 5개 탭 · 티켓/라이트박스/관리 모달
├── styles.css            # 모바일 퍼스트(390px) + PC 넓은 갤러리 + 3종 테마
├── app.js                # 앱 로직 (티켓 캔버스, 갤러리, 주문·특전, 럭드, 예절샷, 케이크, 방명록, 관리)
├── db.js                 # IndexedDB 저장소 + storageAdapter 추상화 (+ 메모리 폴백)
├── manifest.json         # PWA 매니페스트
├── sw.js                 # 서비스 워커 (오프라인 캐시, 상대 경로)
├── icon-192.png / icon-512.png / apple-touch-icon.png
├── assets/               # WebP 이미지 24장 (총 ~187KB)
└── README.md
```

### 이미지 에셋 (`assets/*.webp`, 긴 변 최대 1024px, q=0.85)

| 에셋 | 원본 | 쓰임 |
|---|---|---|
| `poster-mirror.webp` | 1000109085 | 입구 메인 포스터 · 전시 1 · 현수막 배경 |
| `emblem-heart.webp` | 1000109092 | 티켓/입구 엠블럼(손하트 원형) · 컵홀더 디자인 A · 파비콘 |
| `night3d.webp` | 1000109078 | 3D 밤하늘 잠든 투샷 · 1등 경품 · 포토존 배경 |
| `selfie-frame.webp` / `selfie-original.webp` | 1000109086 / 1000109087 | 전시 · 엽서 특전 |
| `sheet-hyunwoo.webp` / `sheet-nagi.webp` | 1000109095 / 1000109096 | 현우·나기 캐릭터 시트 |
| `nagi-uniform.webp` / `hyunwoo-casual.webp` | 1000109093 / 1000109094 | 전신 일러스트 |
| `id-hyunwoo.webp` / `id-nagi.webp` | 1000109102 / 1000109101 | 증명사진 · 포토카드 특전 |
| `kiss-color.webp` / `kiss-bw.webp` | 1000109081 / 1000109082 | 컬러·흑백 키스 일러스트 |
| `photobooth-handheart.webp` | 1000109084 | 인생네컷 손하트 |
| `sd-cat-bunny.webp` | 1000109088 | 냥이&토끼 SD · 컵홀더 디자인 B · 3등 포카 |
| `sd-duo.webp` | 1000109089 | SD 듀오 · 3등 포카 |
| `4cut-a.webp` / `4cut-b.webp` | 1000109090 / 1000109091 | 4컷 키링 · 4등 인생네컷 |
| `doll-nagi.webp` / `doll-hyunwoo.webp` | 1000109079 / 1000109080 | 2등 솜인형 키링 |
| `sd-nagi-apron.webp` / `sd-hyunwoo-600.webp` / `sd-nagi-uniform.webp` | 1000109097 / 1000109098 / 1000109099 | 5등 미니 스티커 3종 |
| `sd-hyunwoo.webp` | 1000109100 | 기본 특전 스티커 |

> ※ `1000109083`(※ 상상 개그 짤)은 공개 생카 톤을 위해 에셋에서도 제외했습니다.

---

## ▶️ 실행 방법

```bash
# 로컬 미리보기 (IndexedDB · Service Worker 는 http(s)에서 동작)
cd saengka-online
python3 -m http.server 8080
# → http://localhost:8080/
```

정적 사이트라 별도 빌드가 없습니다. 아무 정적 호스팅(예: GitHub Pages)에 올리면 끝.

---

## ✨ 기능

### 입구
- 현수막(제목 · 부제 · 한 줄 문구 · 기간 · 메인 포스터) + **입장하기**
- **기념 입장 티켓 발급**: 닉네임 입력 → 고유 번호(`No. 001`~) → 티켓 캔버스 **PNG 저장**(X 인증용)
  - 번호는 `meta.nextTicketNo` 에서 1씩 증가, 발급 기록은 방문객 상태에 보관
  - "티켓 없이 바로 입장", "새 닉네임으로 다시 발급" 지원

### 카페 내부 (하단 고정 5탭)
1. **전시** — 벽면 아크릴 액자 느낌 2열(PC 4열) Masonry 그리드. 탭하면 **라이트박스**(좌/우 버튼 · 스와이프 · 키보드 ←/→/Esc · 캡션 · 카운터). 관리 모드에서 **최대 80장**까지 IndexedDB에 추가 가능.
2. **주문·특전** — 음료 3종(아이스 아메리카노 / 딸기 라떼 / 블루 레몬에이드) 선택 + **컵홀더 디자인 스위치**(손하트 원형 ↔ 냥이&토끼) → 주문 애니메이션 → **기본 특전(전프레) 4종**(컵홀더 · 포토카드 · 엽서 · 스티커) 수령 → **내 특전 보관함**에 누적 저장(×N).
3. **럭드** — 은박 봉투 뜯기 연출 → 가중 확률(1등 5% · 2등 15% · 3등 25% · 4등 30% · 5등 25%) 추첨. 1~2등 **SSR 홀로그램 스윕 + 콘페티**, 경품 10종 **수집 도감**(`N/10 수집 완료` 진행바 · 중복 ×N).
4. **예절샷** — 배경 3종(현수막 / 3D 밤하늘 / 카페 벽면) 위에 내 사진 1장 업로드 → **드래그 · 크기 · 회전 · 투명도** 조절 → 흰 프레임 합성 **PNG(1080×1350) 저장**.
5. **방명록·케이크** — 케이크 촛불 3개를 하나씩/한꺼번에 탭해서 끄면 **콘페티 + 소원 메시지**, 다시 켜기 가능. **포스트잇 방명록**(핑크/블루/크림/민트 4색, 닉네임 + 80자, 살짝 기울어 붙는 벽).

### 주인장 관리 모드 (상단 ⚙ 또는 🎨 테마 버튼)
- **기본 정보 수정**: 제목 · 부제 · 기간 · 주최자 · 환영 멘트 · 현수막 문구 · 테마
- **3종 테마**: 🍓 딸기 밀크(기본 · 핑크×블루) / ☕ 레트로 喫茶(브라운×크림) / 🖼 화이트 갤러리(미니멀) — 상단 🎨로 빠른 순환도 가능
- **전시 사진 관리**: 추가(자동 WebP 압축, 최대 1024px) · 캡션 수정 · 삭제, **현재 저장 사용량 MB** 표시
- **방명록 관리**: 삭제 버튼 → 1차 클릭 시 **`정말 삭제?`** (3.5초 뒤 자동 원복) → 2차 클릭 시 삭제
- **백업/복원**: 전체 데이터(텍스트 + 이미지 dataURL 포함) **JSON 내보내기 / 불러오기**

---

## 💾 저장 구조 (IndexedDB · DB명 `saengka-online` v1)

| 스토어 | 키 | 내용 |
|---|---|---|
| `kv` | `'meta'` | 생카 제목·부제·기간·주최자·환영멘트·테마·nextTicketNo |
| `gallery` | `id` | `{id, src, caption, order, addedAt, custom}` — 기본은 `assets/x.webp`, 추가 사진은 dataURL |
| `guestbook` | `id` | `{id, nickname, message, color, createdAt}` |
| `visitor` | `'default'` | 방문객 로컬 상태 `{nickname, ticketNo, tickets[], orders[], dex{}, draws[]}` |

- `localStorage` 5MB 벽 없음. IndexedDB를 못 쓰는 환경에서는 `db.js`가 자동으로 메모리 어댑터로 폴백합니다.
- `db.js`의 `window.SaengkaDB` 가 `storageAdapter` 인터페이스(`getMeta` · `getGallery` · `addGalleryItem` · `getGuestbook` · `getVisitor` · `exportAll` · `importAll` · `usageBytes` …)를 제공하고, `app.js`는 이 어댑터만 호출합니다.

---

## 🔥 Firebase Firestore 무료 공유 연동 가이드 (향후)

지금은 100% 로컬(IndexedDB)이지만, 여러 방문객이 **같은 전시·방명록을 실시간 공유**하게 만들고 싶을 때는 `app.js`를 고치지 않고 어댑터만 갈아끼우면 됩니다.

1. Firebase 콘솔(Spark 무료 플랜)에서 프로젝트 생성 → Firestore Database 생성 → 웹 앱 등록 → `firebase-config.js` 작성(무료 범위 내).
2. `index.html`에 Firebase v10 CDN 모듈을 추가하고, `db.js`의 인터페이스와 동일한 `createFirestoreAdapter()`를 만듭니다.
   - Firestore 구조 예시: `saengkas/main` (meta 문서), `saengkas/main/gallery/{id}`, `saengkas/main/guestbook/{id}`, `saengkas/main/visitor/{uid}`
   - 이미지 dataURL은 Firestore 문서 1MB 한도를 넘기 쉬우니 `gallery.src`는 Firebase Storage URL 또는 `assets/` 경로로 두는 것을 권장.
3. `onSnapshot` 으로 `gallery` · `guestbook` · `meta` 변경을 구독해 `window.__saengka` 상태 갱신 + 기존 `renderGallery()` / `renderGuestbook()` / `renderEntrance()` 호출.
4. 초기화 시 `SaengkaDB.setAdapter(createFirestoreAdapter(db))` 로 교체 → 이후 `init()` 그대로.
5. 보안 규칙 예시: 읽기 공개, `guestbook`·`gallery` 쓰기는 문서 크기 제한(예: 300자)·필드 검증.

필요한 어댑터 메서드 목록은 `db.js` 상단 주석의 `[storageAdapter 인터페이스]`에 정리되어 있습니다.

---

## 📴 오프라인 PWA
- `sw.js`가 코어 파일(HTML/CSS/JS + WebP 24장 + 아이콘)을 설치 시 캐시합니다.
- 내비게이션은 network-first + 캐시 폴백, 정적 자원은 cache-first.
- 캐시는 `CACHE_NAME` 버전만 올리면 자동 정리됩니다.
