/* ════════════════════════════════════════════════════════════
   🎂 온라인 최애 생일카페 — app.js  (v5.5 · 실기기 피드백 18종 — 좌석 방향·타인 보간/음료/말풍선·NPC 말 걸기·전시 사진 온라인 동기화·룩드 확률·포토존 배경 4장·뷰포트 컬링·방명록 무깜빡임 · 개인 테마 유지 · 무료 온라인 한도 초과 안내 · 저장 방지 · 최대 5명 단체샷)
   순수 바닐라 JS · 외부 라이브러리 0 · 무료 0원
   · 카페 외관(도트) → SSR 화이트 플래시 → 초대장 → 캐릭터 아바타(피포야 고양이·곰 32종)
   · 풀스크린 + 카메라 추적 대형 카페 맵 (1600×1840 = 도트 400×460 @4x)
   · 캐릭터 NPC 2명(이미지 올리기 전엔 빈 슬롯) · 등신대 · 구역 모달 · 관리 모드
   · 기본 이미지·방명록은 공란(점선 빈 슬롯) — 주인장이 직접 올려 채우는 클린 템플릿
   · online.js 와 연동: 방 코드 ?cafe=XXXX-XXXX 실시간 접속자·방명록·토퍼·설정 동기화 (미연결 시 로컬 모드)
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ─────────────────────────────────────────────
     0. 상수 & 기본 데이터
     ───────────────────────────────────────────── */
  var THEMES = ['strawberry', 'mint', 'sky', 'lavender', 'retro', 'gallery'];
  var THEME_LABELS = { strawberry: '딸기 밀크', mint: '민트 소다', sky: '스카이 블루', lavender: '라벤더 밀크', retro: '레트로 喫茶', gallery: '화이트 갤러리' };
  /* v5.4 · 개인 테마 유지 — 사용자가 🎨 로 직접 고른 테마를 기기에 기억해 두고, 온라인 방에서도 주최자 테마로 덮어쓰지 않는다.
     고른 적이 없으면(키 없음) 기존처럼 주최자의 remoteMeta.theme 을 따라간다. */
  var THEME_OVERRIDE_KEY = 'saengka_theme_override_v1';
  function readThemeOverride() {
    try {
      var v = window.localStorage.getItem(THEME_OVERRIDE_KEY);
      return (typeof v === 'string' && THEMES.indexOf(v) >= 0) ? v : null;
    } catch (e) { return null; }
  }
  function saveThemeOverride(t) {
    try { if (THEMES.indexOf(t) >= 0) window.localStorage.setItem(THEME_OVERRIDE_KEY, t); } catch (e) {}
  }
  function clearThemeOverride() {
    try { window.localStorage.removeItem(THEME_OVERRIDE_KEY); } catch (e) {}
  }

  var SANS = '"Pretendard", "Noto Sans KR", "Noto Sans CJK KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  var SERIF = '"Gowun Batang", "Noto Serif KR", "Noto Serif CJK KR", "Nanum Myeongjo", Georgia, serif';
  var PIXF = '"Galmuri11", "Galmuri9", "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", sans-serif';
  var PIXF9 = '"Galmuri9", "Galmuri11", "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", sans-serif';
  var PIXF7 = '"Galmuri7", "Galmuri9", "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", sans-serif';

  /* v5.0 · 공개 클린 템플릿 — 기본 이미지는 공란(빈 슬롯). 주인장이 직접 올리면 바로 표시된다. */
  var NPC_DEFAULT_SRC = { char1: '', char2: '' };
  var STANDEE_SRC = { char1: '', char2: '' };
  /* v3.2 · 등신대 기본 크기(100% · 60~130% 범위) */
  var STANDEE_SCALE_MIN = 60, STANDEE_SCALE_MAX = 130;
  var DEFAULT_STANDEE_SCALE = [100, 100];
  var NPC_WAIT_MIN = 2.0, NPC_WAIT_MAX = 6.2;
  function npcWait() { return NPC_WAIT_MIN + Math.random() * (NPC_WAIT_MAX - NPC_WAIT_MIN); }

  var DEFAULT_NPCS = [
    { id: 'char1', name: '캐릭터 1', img: '', standeeImg: '', standeeScale: 100, lines: [
      '어서 와요! 오늘을 함께 축하해 줘서 고마워요 ♡',
      '와 줘서 고마워요! 오늘 정말 특별한 날이에요',
      '주문한 음료 맛있게 마셔요~ ☕',
      '전프레 꼭 챙겨 가세요 ✦',
      '등신대랑 사진 한 장 찍어요!'
    ] },
    { id: 'char2', name: '캐릭터 2', img: '', standeeImg: '', standeeScale: 100, lines: [
      '어서 와~ 같이 오늘을 축하해 줘! 🎂',
      '케이크 촛불 꺼 봐, 소원 빌어!',
      '럭드에서 대박 나길 바라 ♡',
      '포토존에서 예절샷 남겨 가!',
      '와 줘서 고마워요 ㅎㅎ'
    ] }
  ];

  var LEGACY_NPC_LINES = {};

  function defaultNpcs() {
    return DEFAULT_NPCS.map(function (n) { return { id: n.id, name: n.name, img: '', standeeImg: '', standeeScale: n.standeeScale, lines: n.lines.slice() }; });
  }
  function normalizeNpcs(list) {
    var out = defaultNpcs();
    if (!Array.isArray(list)) return out;
    DEFAULT_NPCS.forEach(function (def, i) {
      var src = null;
      for (var k = 0; k < list.length; k++) {
        if (list[k] && (list[k].id === def.id || (typeof list[k].id === 'undefined' && k === i))) { src = list[k]; break; }
      }
      /* v5.0 · 예전 저장값이 다른 id(임의 문자열)여도 순서대로 1:1 로 읽어 온다 */
      if (!src && list[i] && typeof list[i] === 'object') src = list[i];
      if (!src) return;
      var o = out[i];
      if (typeof src.name === 'string' && src.name.trim()) o.name = src.name.trim().slice(0, 12);
      if (typeof src.img === 'string' && /^data:image\//.test(src.img)) o.img = src.img;
      /* v3.2 · 등신대 전용 이미지(비우면 기본 등신대) · 크기 60~130% */
      if (typeof src.standeeImg === 'string' && /^data:image\//.test(src.standeeImg)) o.standeeImg = src.standeeImg;
      if (typeof src.standeeScale === 'number' && isFinite(src.standeeScale)) {
        o.standeeScale = clamp(Math.round(src.standeeScale), STANDEE_SCALE_MIN, STANDEE_SCALE_MAX);
      } else if (typeof src.standeeScale === 'string' && src.standeeScale !== '' && isFinite(Number(src.standeeScale))) {
        o.standeeScale = clamp(Math.round(Number(src.standeeScale)), STANDEE_SCALE_MIN, STANDEE_SCALE_MAX);
      }
      var raw = Array.isArray(src.lines) ? src.lines : (typeof src.lines === 'string' ? src.lines.split(/\r?\n/) : null);
      if (raw) {
        var lines = raw.map(function (s) { return String(s == null ? '' : s).trim().slice(0, 40); }).filter(Boolean).slice(0, 20);
        /* v3.1: 옛 기본 대사('생일 축하해...')는 최애 생일카페 톤으로 교체 */
        lines = lines.map(function (l) { return LEGACY_NPC_LINES[l] || l; });
        if (lines.length) o.lines = lines;
      }
    });
    return out;
  }

  var DEFAULT_META = {
    title: '최애 생일카페',
    subtitle: '함께 축하하는 공간',
    dates: '2026.12.20 — 2027.01.03',    host: '최애 생일카페 준비위원회',
    welcome: '소중한 날을 함께 축하하러 와 줘서 고마워요! 따뜻한 한 잔과 마음을 가득 담아 드릴게요 ♡',
    bannerLine: '함께 축하해요 ♡',
    theme: 'strawberry',
    nextTicketNo: 1,
    signboardImg: '',
    /* v3.4 · 외관 작은 입간판(칠판 프레임) 문구 — 빈값이면 기본 'HAPPY DAY' */
    signboardText: '',
    /* v4.0 · 카페 한가운데 유튜브 스크린 / BGM — 관리(⚙) → 전시·티켓에서 설정 (빈값이면 대기 화면) */
    youtubeUrl: '',
    youtubeTitle: '',
    youtubeId: '',
    youtubeKind: '',
    /* v5.6 · 럭키드로우 · 특전 이미지 다운로드 허용 여부 (기본 false = 차단 · 주인장이 설정에서 켜고 끔) */
    allowRewardDownload: false
  };
  var SIGN_TEXT_FALLBACK = 'OPEN';
  /* v5.0 · 옛 기본값 마이그레이션 테이블(공개 템플릿에서는 비어 있음) */
  var LEGACY_META_VALUES = {};

  /* v5.0 · 공개 클린 템플릿 — 기본 전시 사진 0장(빈 슬롯 안내), 방명록 0장(빈 슬롯 안내) */
  var DEFAULT_GALLERY = [];
  var DEFAULT_GUESTBOOK = [];

  var DRINKS = [
    { id: 'americano', name: '아이스 아메리카노', price: 4500, emoji: '☕' },
    { id: 'strawberry', name: '딸기 라떼', price: 5500, emoji: '🍓' },
    { id: 'bluelemon', name: '블루 레몬에이드', price: 5500, emoji: '🍋' }
  ];

  /* ── v5.0 · 공개 클린 템플릿 기본 목록: 이미지 공란(빈 슬롯) — 주인장이 관리(⚙)에서 직접 올려 채운다 ── */
  var HOLDERS = [
    { id: 'holder1', name: '컵홀더 1', img: '' },
    { id: 'holder2', name: '컵홀더 2', img: '' }
  ];

  var PERKS = [
    { id: 'cupholder', name: '커스텀 컵홀더', tag: '컵홀더', grade: '기본', dynamic: true, img: '' },
    { id: 'photocard', name: '포토카드', tag: '포토카드', grade: '기본', img: '' },
    { id: 'postcard', name: '엽서', tag: '엽서', grade: '스페셜', img: '' },
    { id: 'sticker', name: '스티커', tag: '스티커', grade: '한정', img: '' }
  ];

  var LUCKY_GRADES = ['SSR', 'SR', 'R', 'N'];
  /* v5.8 · SSR 0.8% 상향 — SSR 0.8% · SR 6.5% · R 23% · N 69.7% (합계 100.0%) */
  var LUCKY_GRADE_PROB = { SSR: 0.8, SR: 6.5, R: 23, N: 69.7 };
  var LUCKY_GRADE_LABELS = { SSR: '스페셜 등급', SR: '레어 등급', R: '레귤러 등급', N: '노멀 등급' };
  var LUCKY_ITEMS = [
    { id: 'p1', name: '럭드 굿즈 1', grade: 'SSR', img: '' },
    { id: 'p2', name: '럭드 굿즈 2', grade: 'SSR', img: '' },
    { id: 'p3', name: '럭드 굿즈 3', grade: 'SR', img: '' },
    { id: 'p4', name: '럭드 굿즈 4', grade: 'SR', img: '' },
    { id: 'p5', name: '럭드 굿즈 5', grade: 'R', img: '' },
    { id: 'p6', name: '럭드 굿즈 6', grade: 'R', img: '' },
    { id: 'p7', name: '럭드 굿즈 7', grade: 'N', img: '' },
    { id: 'p8', name: '럭드 굿즈 8', grade: 'N', img: '' },
    { id: 'p9', name: '럭드 굿즈 9', grade: 'N', img: '' },
    { id: 'p10', name: '럭드 굿즈 10', grade: 'N', img: '' }
  ];

  var DEFAULT_COOKIE_PRICE = 2500;
  /* v5.0 · 기본 토퍼 없음(관리에서 직접 추가) */
  var DEFAULT_CAKE_TOPPERS = [];
  var MAX_CAKE_TOPPERS = 4;

  /* v5.0 · 포토존 배경 기본 공란 — 관리(⚙) → 전시·티켓에서 배경 사진을 추가하면 선택지가 생긴다 */
  var PHOTO_BGS = [];
  /* v5.5 · 예절샷 포토존 배경 최대 4개 (아주 심플하게) */
  var MAX_PHOTO_BGS = 4;
  /* v5.6 · 예절샷 방문자 합성 사진(레이어) 최대 4장 멀티 레이어 */
  var MAX_PHOTO_LAYERS = 4;
  /* v5.5 · 온라인 전시 사진 동기화 안전선 (Firestore 문서 1MB ≒ 문자열 950k · 여유 있게 900k) */
  var GALLERY_SAFE_CHARS = 900000;

  var GUEST_COLORS = ['pink', 'blue', 'cream', 'mint'];
  var GUEST_COLOR_LABELS = { pink: '핑크', blue: '블루', cream: '크림', mint: '민트' };
  /* v3.3 · 포스트잇 방명록 8개 단위 페이지네이션 */
  var GUEST_PER_PAGE = 8;

  /* ── v3 · 동물형 아바타 5종 (도트 스프라이트) ── */
  var AVATAR_SPECIES = [
    { id: 'rabbit', name: '토끼', emoji: '🐰' },
    { id: 'cat', name: '고양이', emoji: '🐱' },
    { id: 'dog', name: '강아지', emoji: '🐶' },
    { id: 'mouse', name: '쥐', emoji: '🐭' },
    { id: 'alien', name: '외계인', emoji: '👽' }
  ];
  var AVATAR_BODY_COLORS = [
    { id: 'ivory', name: '아이보리', color: '#FFF4E6', dark: '#E8CFBA', light: '#FFFFFF' },
    { id: 'blush', name: '블러시 핑크', color: '#FFD9E3', dark: '#EFB1C3', light: '#FFF2F6' },
    { id: 'butter', name: '버터', color: '#FFE8A3', dark: '#E3C46A', light: '#FFF7D9' },
    { id: 'sky', name: '스카이', color: '#CFE4FA', dark: '#9FC3E8', light: '#EEF6FE' },
    { id: 'mint', name: '민트', color: '#C6EFDD', dark: '#8CD0B4', light: '#EBFBF4' },
    { id: 'cocoa', name: '코코아', color: '#E3C3A2', dark: '#C59A72', light: '#F7E6D3' }
  ];
  var AVATAR_POINT_COLORS = [
    { id: 'pink', name: '핑크', color: '#FFA8C2', dark: '#E87C9C', light: '#FFD9E4' },
    { id: 'white', name: '화이트', color: '#FFFFFF', dark: '#E1D3CE', light: '#FFFFFF' },
    { id: 'brown', name: '브라운', color: '#C08A5E', dark: '#9A6A43', light: '#E3BA96' },
    { id: 'sky', name: '스카이', color: '#9CC8F2', dark: '#74A6DB', light: '#CFE5FA' },
    { id: 'mint', name: '민트', color: '#93DABD', dark: '#68B898', light: '#C8F1E1' },
    { id: 'lavender', name: '라벤더', color: '#B9A6E8', dark: '#927CD1', light: '#DFD5F8' }
  ];
  var AVATAR_ACCS = [
    { id: 'none', name: '없음' },
    { id: 'ribbon', name: '작은 리본' },
    { id: 'heartpin', name: '하트 핀' },
    { id: 'flower', name: '꽃' },
    { id: 'glasses', name: '동글 안경' }
  ];

  /* ── v3.7 · PIPOYA NEKONIN 고양이·곰 32종 (32×32 · 4방향 × 3프레임 스프라이트 시트) ──
     출처: ぴぽや (Pipoya) — https://pipoya.net/ · PIPOYA FREE RPG Character Sprites NEKONIN
     시트 구성: 96×128 (3열 × 4행), 행 = down/left/right/up, 열 = 걷기1 / 정지 / 걷기2 */
  var NEKONIN_DIR_ROW = { down: 0, left: 1, right: 2, up: 3 };
  var NEKONIN_SPECIES = [
    { id: 'nekonin001', num: '001', file: 'pipo-nekonin001.png', name: '크림 고양이', kind: 'cat' },
    { id: 'nekonin002', num: '002', file: 'pipo-nekonin002.png', name: '치즈 고양이', kind: 'cat' },
    { id: 'nekonin003', num: '003', file: 'pipo-nekonin003.png', name: '차콜 고양이', kind: 'cat' },
    { id: 'nekonin004', num: '004', file: 'pipo-nekonin004.png', name: '스노우 고양이', kind: 'cat' },
    { id: 'nekonin005', num: '005', file: 'pipo-nekonin005.png', name: '회색 점박이', kind: 'cat' },
    { id: 'nekonin006', num: '006', file: 'pipo-nekonin006.png', name: '삼색 고양이', kind: 'cat' },
    { id: 'nekonin007', num: '007', file: 'pipo-nekonin007.png', name: '브라운 고양이', kind: 'cat' },
    { id: 'nekonin008', num: '008', file: 'pipo-nekonin008.png', name: '미드나잇 고양이', kind: 'cat' },
    { id: 'nekonin009', num: '009', file: 'pipo-nekonin009.png', name: '마법사 고양이', kind: 'cat' },
    { id: 'nekonin010', num: '010', file: 'pipo-nekonin010.png', name: '탐정 고양이', kind: 'cat' },
    { id: 'nekonin011', num: '011', file: 'pipo-nekonin011.png', name: '베이지 고양이', kind: 'cat' },
    { id: 'nekonin012', num: '012', file: 'pipo-nekonin012.png', name: '로봇 고양이', kind: 'cat' },
    { id: 'nekonin013', num: '013', file: 'pipo-nekonin013.png', name: '마녀 고양이', kind: 'cat' },
    { id: 'nekonin014', num: '014', file: 'pipo-nekonin014.png', name: '기사 고양이', kind: 'cat' },
    { id: 'nekonin015', num: '015', file: 'pipo-nekonin015.png', name: '흑염 기사', kind: 'cat' },
    { id: 'nekonin016', num: '016', file: 'pipo-nekonin016.png', name: '갈색 곰', kind: 'bear' },
    { id: 'nekonin017', num: '017', file: 'pipo-nekonin017.png', name: '검은 곰', kind: 'bear' },
    { id: 'nekonin018', num: '018', file: 'pipo-nekonin018.png', name: '판다', kind: 'bear' },
    { id: 'nekonin019', num: '019', file: 'pipo-nekonin019.png', name: '천사 고양이', kind: 'cat' },
    { id: 'nekonin020', num: '020', file: 'pipo-nekonin020.png', name: '박쥐 곰', kind: 'bear' },
    { id: 'nekonin021', num: '021', file: 'pipo-nekonin021.png', name: '호박 고양이', kind: 'cat' },
    { id: 'nekonin022', num: '022', file: 'pipo-nekonin022.png', name: '민트 후드 소녀', kind: 'cat' },
    { id: 'nekonin023', num: '023', file: 'pipo-nekonin023.png', name: '숲의 소녀', kind: 'cat' },
    { id: 'nekonin024', num: '024', file: 'pipo-nekonin024.png', name: '핑크 버니', kind: 'cat' },
    { id: 'nekonin025', num: '025', file: 'pipo-nekonin025.png', name: '리본 고양이', kind: 'cat' },
    { id: 'nekonin026', num: '026', file: 'pipo-nekonin026.png', name: '세라핌 고양이', kind: 'cat' },
    { id: 'nekonin027', num: '027', file: 'pipo-nekonin027.png', name: '악마 고양이', kind: 'cat' },
    { id: 'nekonin028', num: '028', file: 'pipo-nekonin028.png', name: '나뭇잎 고양이', kind: 'cat' },
    { id: 'nekonin029', num: '029', file: 'pipo-nekonin029.png', name: '안전모 고양이', kind: 'cat' },
    { id: 'nekonin030', num: '030', file: 'pipo-nekonin030.png', name: '복숭아 곰', kind: 'bear' },
    { id: 'nekonin031', num: '031', file: 'pipo-nekonin031.png', name: '안경 고양이', kind: 'cat' },
    { id: 'nekonin032', num: '032', file: 'pipo-nekonin032.png', name: '카우보이 고양이', kind: 'cat' }
  ];
  var NEKONIN_MAP = {};
  NEKONIN_SPECIES.forEach(function (n) { n.src = 'assets/nekonin/' + n.file; NEKONIN_MAP[n.id] = n; });
  function isNekoninId(id) { return Object.prototype.hasOwnProperty.call(NEKONIN_MAP, id); }

  /* ── v2 · 기념 티켓 디자인 기본값 ── */
  var TICKET_DESIGN_DEFAULTS = {
    image: '',
    accent: '#E2708F',
    topLabel: 'ONLINE SAENGKA',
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

  /* ─────────────────────────────────────────────
     v3 · 픽셀아트 팔레트 (3종 테마 연동)
     ───────────────────────────────────────────── */
  var PIX = {
    strawberry: {
      out: '#4a3538', out2: '#3a282b', ink: '#4a3538', inkSoft: '#8a6f6c',
      wall: '#FFE3EC', wallStripe: '#FFD3E1', wallTrim: '#F3B4C8', wallHi: '#FFF2F7',
      wainscot: '#FBE6D8', wainscotD: '#EFD0BB', wainscotLine: '#D4A68E',
      floorA: '#F0CFAF', floorB: '#E8C29C', floorLine: '#C99B74', floorHi: '#F9E1C8', floorShade: '#D9AF8A',
      accent: '#E2708F', accentD: '#BF4F72', accentL: '#F6A8C0', accentXL: '#FFD6E2', accentTint: '#FFE9F0',
      blue: '#7FA8E0', blueD: '#5680BC', blueL: '#BFD9F6',
      cream: '#FFF6EA', creamD: '#EFDCC8', white: '#FFFFFF',
      wood: '#C88A5E', woodD: '#99613A', woodL: '#E2AB7D', woodHi: '#F2CBA1',
      leaf: '#7CBE8A', leafD: '#4E9463', leafL: '#A9DFA8',
      pot: '#E39473', potD: '#B96C4E',
      pink: '#F7A8BF', yellow: '#FFD98A', mint: '#9ADBC0', purple: '#C8B4EE', sky: '#BFE4FF', skyD: '#93CCF2',
      glow: '#FFE7A8', glowDeep: '#F9C97C', sun: '#FFF3C4', sunbeam: '#FFEFB0', blush: '#F59AB2',
      sfSkyTop: '#F3A9C6', sfSkyMid: '#FFC9DC', sfSkyLow: '#FFE4EA', sfSkyHorizon: '#FFF4EC',
      sfCloud: '#FFFFFF', sfCloudShade: '#F8D8E6',
      sfHill: '#E9A3BE', sfHillD: '#D487A9', sfHill2: '#F5C0D3',
      sfWalk: '#F3E1D2', sfWalkD: '#E2C6AE', sfWalkL: '#FBF0E6',
      sfBrick: '#F3DDD0', sfRoof: '#B77C54', sfRoofD: '#8F5E3C'
    },
    mint: {
      out: '#35453F', out2: '#26332E', ink: '#2E3D37', inkSoft: '#6C837A',
      wall: '#DDF5EB', wallStripe: '#CDEFE1', wallTrim: '#9DD9C1', wallHi: '#F1FCF7',
      wainscot: '#E7F5EE', wainscotD: '#D2EADD', wainscotLine: '#86BFA8', floorA: '#C9EDDD',
      floorB: '#BDE6D4', floorLine: '#86C4AC', floorHi: '#E4F8F0', floorShade: '#A9DCC8',
      accent: '#5FC49E', accentD: '#2F8E6E', accentL: '#9DE0C6', accentXL: '#D7F4E8',
      accentTint: '#E8FAF3', blue: '#7FA8E0', blueD: '#5680BC', blueL: '#BFD9F6',
      cream: '#FFF6EA', creamD: '#EFDCC8', white: '#FFFFFF', wood: '#C88A5E',
      woodD: '#99613A', woodL: '#E2AB7D', woodHi: '#F2CBA1', leaf: '#7CBE8A',
      leafD: '#4E9463', leafL: '#A9DFA8', pot: '#E39473', potD: '#B96C4E',
      pink: '#A9E2CC', yellow: '#FFD98A', mint: '#9ADBC0', purple: '#C8B4EE',
      sky: '#BFE4FF', skyD: '#93CCF2', glow: '#FFF0C2', glowDeep: '#FBD795',
      sun: '#FFF6D6', sunbeam: '#FFF3C0', blush: '#F59AB2', sfSkyTop: '#B9E9D7',
      sfSkyMid: '#D5F2E6', sfSkyLow: '#ECFAF3', sfSkyHorizon: '#FFFCF6', sfCloud: '#FFFFFF',
      sfCloudShade: '#D3EEE1', sfHill: '#A9DDC8', sfHillD: '#88C7AE', sfHill2: '#C8EEE0',
      sfWalk: '#F2EFE6', sfWalkD: '#DED4C4', sfWalkL: '#FCFAF3', sfBrick: '#E3F4EC',
      sfRoof: '#5FA98E', sfRoofD: '#3F8670'
    },
    sky: {
      out: '#333F4D', out2: '#232D38', ink: '#2B3642', inkSoft: '#697D90',
      wall: '#DDEEFC', wallStripe: '#CCE5F9', wallTrim: '#8FC1EE', wallHi: '#F0F8FE',
      wainscot: '#E8F3FC', wainscotD: '#D2E5F5', wainscotLine: '#8DB6DD', floorA: '#CDE4FA',
      floorB: '#BFDBF7', floorLine: '#83B4E3', floorHi: '#E6F3FE', floorShade: '#A9CFF2',
      accent: '#5FA8E8', accentD: '#2E78BD', accentL: '#9CCBF4', accentXL: '#D6EAFC',
      accentTint: '#E8F4FE', blue: '#7FA8E0', blueD: '#5680BC', blueL: '#BFD9F6',
      cream: '#FFF6EA', creamD: '#EFDCC8', white: '#FFFFFF', wood: '#C88A5E',
      woodD: '#99613A', woodL: '#E2AB7D', woodHi: '#F2CBA1', leaf: '#7CBE8A',
      leafD: '#4E9463', leafL: '#A9DFA8', pot: '#E39473', potD: '#B96C4E',
      pink: '#A9CFF5', yellow: '#FFD98A', mint: '#9ADBC0', purple: '#C8B4EE',
      sky: '#BFE4FF', skyD: '#93CCF2', glow: '#FFE7A8', glowDeep: '#F9C97C',
      sun: '#FFF3C4', sunbeam: '#FFEFB0', blush: '#F59AB2', sfSkyTop: '#B8DCF8',
      sfSkyMid: '#D4E9FB', sfSkyLow: '#ECF6FE', sfSkyHorizon: '#FFFDF8', sfCloud: '#FFFFFF',
      sfCloudShade: '#D2E6F5', sfHill: '#A9CFF2', sfHillD: '#88B6E3', sfHill2: '#C9E2F8',
      sfWalk: '#F2EFE9', sfWalkD: '#DBD2C6', sfWalkL: '#FCFAF5', sfBrick: '#E0EEFB',
      sfRoof: '#5B93C8', sfRoofD: '#3C73A9'
    },
    lavender: {
      out: '#342E46', out2: '#241E36', ink: '#352E44', inkSoft: '#7A7090',
      wall: '#E7DEF9', wallStripe: '#DACEF5', wallTrim: '#B49FE4', wallHi: '#F5F0FE',
      wainscot: '#EFE9FB', wainscotD: '#DDD2F4', wainscotLine: '#A793D6', floorA: '#E1D4F8',
      floorB: '#D6C7F4', floorLine: '#A48CD9', floorHi: '#F2ECFD', floorShade: '#C5B2EE',
      accent: '#9B7FE0', accentD: '#6646B0', accentL: '#C3AFF2', accentXL: '#E8DFFB',
      accentTint: '#F2ECFD', blue: '#7FA8E0', blueD: '#5680BC', blueL: '#BFD9F6',
      cream: '#FFF6EA', creamD: '#EFDCC8', white: '#FFFFFF', wood: '#C88A5E',
      woodD: '#99613A', woodL: '#E2AB7D', woodHi: '#F2CBA1', leaf: '#7CBE8A',
      leafD: '#4E9463', leafL: '#A9DFA8', pot: '#E39473', potD: '#B96C4E',
      pink: '#CBB8F3', yellow: '#FFD98A', mint: '#9ADBC0', purple: '#C8B4EE',
      sky: '#BFE4FF', skyD: '#93CCF2', glow: '#FFE7A8', glowDeep: '#F9C97C',
      sun: '#FFF3C4', sunbeam: '#FFEFB0', blush: '#F59AB2', sfSkyTop: '#D8C9F7',
      sfSkyMid: '#E7DDFB', sfSkyLow: '#F5F0FE', sfSkyHorizon: '#FFFDF8', sfCloud: '#FFFFFF',
      sfCloudShade: '#E2D6F6', sfHill: '#C9B6F0', sfHillD: '#AE97E0', sfHill2: '#E0D3F8',
      sfWalk: '#F3EFEA', sfWalkD: '#DAD0CB', sfWalkL: '#FDFBF8', sfBrick: '#EEE6FC',
      sfRoof: '#8768C4', sfRoofD: '#6448A0'
    },
    retro: {
      out: '#463329', out2: '#33241c', ink: '#3B2A20', inkSoft: '#8A715C',
      wall: '#F1DFC4', wallStripe: '#E9D4B4', wallTrim: '#C9A679', wallHi: '#FBF1E0',
      wainscot: '#E3CBA8', wainscotD: '#D2B590', wainscotLine: '#A9865D',
      floorA: '#D6AB79', floorB: '#CB9D69', floorLine: '#A17448', floorHi: '#E4C095', floorShade: '#B5875A',
      accent: '#9A5E35', accentD: '#7A4826', accentL: '#C58C5E', accentXL: '#EAD3B8', accentTint: '#F5E6D2',
      blue: '#8A9F78', blueD: '#67795A', blueL: '#C9D6BC',
      cream: '#FFF7E8', creamD: '#E8D5B9', white: '#FFFFFF',
      wood: '#B07A50', woodD: '#7F5634', woodL: '#D2A277', woodHi: '#E8C299',
      leaf: '#8CA77A', leafD: '#647F58', leafL: '#B7CBA2',
      pot: '#C98B62', potD: '#A2663F',
      pink: '#E7B37C', yellow: '#F2CE7E', mint: '#AFC9A2', purple: '#C9B79A', sky: '#E9F1E2', skyD: '#C7D6BC',
      glow: '#FFE1A0', glowDeep: '#E8BE74', sun: '#FFF0CC', sunbeam: '#FFEBC0', blush: '#E8A685',
      sfSkyTop: '#D9A97A', sfSkyMid: '#EFCB9F', sfSkyLow: '#FBE4C6', sfSkyHorizon: '#FFF4E0',
      sfCloud: '#FFF6E4', sfCloudShade: '#EED8B8',
      sfHill: '#C89A6B', sfHillD: '#A67A4E', sfHill2: '#DCB489',
      sfWalk: '#E6D2B8', sfWalkD: '#CBB08C', sfWalkL: '#F5E8D2',
      sfBrick: '#EFDCC0', sfRoof: '#8E5E3C', sfRoofD: '#6E4527'
    },
    gallery: {
      out: '#3d4048', out2: '#2c2f36', ink: '#2E3238', inkSoft: '#7A8088',
      wall: '#F4F4F1', wallStripe: '#E9EAE6', wallTrim: '#CFD2D3', wallHi: '#FFFFFF',
      wainscot: '#E7E7E2', wainscotD: '#D9D9D3', wainscotLine: '#B4B7B4',
      floorA: '#EAE3D6', floorB: '#E0D8C9', floorLine: '#BFB5A2', floorHi: '#F5F0E6', floorShade: '#CFC6B5',
      accent: '#5A6675', accentD: '#3E4854', accentL: '#93A0AE', accentXL: '#E3E7EC', accentTint: '#EEF0F3',
      blue: '#8F9BA9', blueD: '#6B7787', blueL: '#D4DAE1',
      cream: '#FFFFFF', creamD: '#E4E4DF', white: '#FFFFFF',
      wood: '#C5B59B', woodD: '#97866D', woodL: '#DCCFB9', woodHi: '#EEE5D5',
      leaf: '#9DBBA5', leafD: '#789A84', leafL: '#C4DACA',
      pot: '#C0C4C9', potD: '#9AA0A6',
      pink: '#E7B9C6', yellow: '#F4DC9A', mint: '#B5DCCB', purple: '#C5BDE4', sky: '#DCEBF7', skyD: '#B8D4EC',
      glow: '#FFF3CC', glowDeep: '#EBD79A', sun: '#FFF9E4', sunbeam: '#FFF6D8', blush: '#EBA8B8',
      sfSkyTop: '#A9BDD1', sfSkyMid: '#C9D8E6', sfSkyLow: '#E8EFF4', sfSkyHorizon: '#F8FAF8',
      sfCloud: '#FFFFFF', sfCloudShade: '#DDE6EC',
      sfHill: '#B6C3CF', sfHillD: '#97A6B5', sfHill2: '#CBD5DE',
      sfWalk: '#E8E6E0', sfWalkD: '#CFCBC2', sfWalkL: '#F7F5F1',
      sfBrick: '#F1F1EC', sfRoof: '#97866D', sfRoofD: '#71614C'
    }
  };
  function pixPalette() {
    var theme = (state.meta && state.meta.theme) || 'strawberry';
    return PIX[theme] || PIX.strawberry;
  }

  /* ════════════════════════════════════════════════════════
     v3.4 · 테마 연동 아트 색 보정 (손그림 외관·벽/바닥·파츠·입간판 프레임)
     · 사용자 캐릭터 누끼 · 업로드 사진(등신대·전시·티켓·쿠키·럭드·전프레·포토존·입간판 사진)과
       아바타 원본 색은 절대 건드리지 않는다.
     · 오직 배경(벽·바닥 타일) · 외관 건물 · 간판 · 입간판 프레임 · 가구/소품 파츠의
       분홍/크림 계열만 테마 색으로 선택 변환 (초록 잎·우드·윤곽선은 보존)
     ════════════════════════════════════════════════════════ */
  var ART_THEME = {
    strawberry: {
      bgmap: null, sf: null, parts: null, frame: null,
      sky: ['#FFE1EE', '#FFE9F1', '#FFF5EC'], sun: '#FFF0B8', sunGlow: 'rgba(255,236,170,0.62)',
      cloudShade: '#FBDDE8', hill: '#F6C6D8', hill2: '#FBDDE8',
      walk: '#F8EADF', walkLine: '#EAD1C0', walkHi: '#FFF6EE',
      winTop: '#FFF7E4', winBottom: '#FFE6C4', winShelf: '#E8B98F', winLamp: '#FFE08A', winGlow: 'rgba(255,236,170,0.50)',
      signCream: '#FFF6EA', signInk: '#6B3A4A', signSub: '#C2507A', signLine: '#F6A8C0', signText: '#FFF7F1',
      woodLeg: '#7A5648', woodLegHi: '#C88A5E',
      signboardBg: '#5B3B45', signboardBorder: '#F7D3DE', signboardTextColor: '#FFF7F1',
      sfPal: null
    },
    mint: {
      bgmap: { '#F8D1C7': '#C9EDDD', '#FFF2DC': '#FFF9EE', '#F3D49B': '#F6E2AE', '#FFFAF1': '#FFFFFF', '#D7E8C9': '#C2EAD9', '#D59B68': '#CDA07A', '#99694E': '#936C52', '#E6B57F': '#DEC09A', '#B67F56': '#AE7F5C', '#E6C5A8': '#D6E9DF', '#785446': '#5E7F72', '#F8E2D0': '#ECF8F2' },
      sf: { to: 152, sig: 20, sat_mul: 0.80, sat_add: 0.02, val_mul: 1.0 },
      parts: { to: 152, sig: 20, sat_mul: 0.80, sat_add: 0.02, val_mul: 1.0 },
      frame: { from: 30, to: 152, sig: 26, sat_mul: 0.95, sat_add: 0.07, val_mul: 1.0, min_sat: 0.08, min_val: 0.45 },
      sky: ['#C9EFDF', '#DDF6EA', '#F1FCF6'], sun: '#FFF3C4', sunGlow: 'rgba(255,242,190,0.62)',
      cloudShade: '#BFE8D6', hill: '#A9DDC8', hill2: '#C8EEE0',
      walk: '#F2EFE6', walkLine: '#DCD2C2', walkHi: '#FDFBF5',
      winTop: '#FFF9E8', winBottom: '#FFEBCD', winShelf: '#BFA586', winLamp: '#FFE08A', winGlow: 'rgba(255,236,170,0.50)',
      signCream: '#FFFBF2', signInk: '#254A3D', signSub: '#2F8E6E', signLine: '#9DE0C6', signText: '#FFFDF8',
      woodLeg: '#7A5648', woodLegHi: '#C88A5E',
      signboardBg: '#35695A', signboardBorder: '#CDEFE1', signboardTextColor: '#F6FFFB',
      sfPal: { deep: '#3B5B51', brick: '#F4FAF8', awning: '#8EDAC1', awningL: '#FFFFFF', trim: '#DDF3EB', wood: '#A69282', shadow: '#B9CBC5' }
    },
    sky: {
      bgmap: { '#F8D1C7': '#CDE4FA', '#FFF2DC': '#FFF9F0', '#F3D49B': '#F6E0A9', '#FFFAF1': '#FFFFFF', '#D7E8C9': '#C9E3F5', '#D59B68': '#CDA07A', '#99694E': '#936C52', '#E6B57F': '#DEC09A', '#B67F56': '#AE7F5C', '#E6C5A8': '#D8E4F0', '#785446': '#5E718A', '#F8E2D0': '#EDF5FC' },
      sf: { to: 206, sig: 20, sat_mul: 0.92, sat_add: 0.02, val_mul: 1.0 },
      parts: { to: 206, sig: 20, sat_mul: 0.92, sat_add: 0.02, val_mul: 1.0 },
      frame: { from: 30, to: 206, sig: 26, sat_mul: 0.95, sat_add: 0.07, val_mul: 1.0, min_sat: 0.08, min_val: 0.45 },
      sky: ['#CDE6FB', '#E0F0FD', '#F3F9FF'], sun: '#FFF2BE', sunGlow: 'rgba(255,242,190,0.62)',
      cloudShade: '#C4DFF6', hill: '#A9CFF2', hill2: '#CFE5FA',
      walk: '#F3EFE9', walkLine: '#DAD0C3', walkHi: '#FCFAF6',
      winTop: '#FFF9EA', winBottom: '#FFEACB', winShelf: '#C4A582', winLamp: '#FFE08A', winGlow: 'rgba(255,236,170,0.50)',
      signCream: '#FFFBF3', signInk: '#1F3A55', signSub: '#2E78BD', signLine: '#9CCBF4', signText: '#FFFDF8',
      woodLeg: '#7A5648', woodLegHi: '#C88A5E',
      signboardBg: '#3A6590', signboardBorder: '#CFE6FA', signboardTextColor: '#F7FCFF',
      sfPal: { deep: '#36536F', brick: '#F2F7FC', awning: '#92C5F0', awningL: '#FFFFFF', trim: '#D6E9FB', wood: '#A08266', shadow: '#B7C4D2' }
    },
    lavender: {
      bgmap: { '#F8D1C7': '#E1D4F8', '#FFF2DC': '#FBF6FF', '#F3D49B': '#F3DAB8', '#FFFAF1': '#FFFFFF', '#D7E8C9': '#DDD5F4', '#D59B68': '#C7A18F', '#99694E': '#8F6E63', '#E6B57F': '#DCC0AB', '#B67F56': '#A9826F', '#E6C5A8': '#DCD0EC', '#785446': '#6E6289', '#F8E2D0': '#F1EBFB' },
      sf: { to: 262, sig: 20, sat_mul: 0.88, sat_add: 0.02, val_mul: 1.0 },
      parts: { to: 262, sig: 20, sat_mul: 0.88, sat_add: 0.02, val_mul: 1.0 },
      frame: { from: 30, to: 262, sig: 26, sat_mul: 0.95, sat_add: 0.07, val_mul: 1.0, min_sat: 0.08, min_val: 0.45 },
      sky: ['#DACBF8', '#E9E0FC', '#F6F1FE'], sun: '#FFF0C8', sunGlow: 'rgba(255,238,200,0.62)',
      cloudShade: '#D2C3F4', hill: '#C9B6F0', hill2: '#E0D3F8',
      walk: '#F3EFEA', walkLine: '#D9CFC8', walkHi: '#FDFBF9',
      winTop: '#FFF8E8', winBottom: '#FFE8C9', winShelf: '#BFA48F', winLamp: '#FFE08A', winGlow: 'rgba(255,236,170,0.50)',
      signCream: '#FFFBF8', signInk: '#3A2B5C', signSub: '#6646B0', signLine: '#C3AFF2', signText: '#FFFDF8',
      woodLeg: '#7A5648', woodLegHi: '#C88A5E',
      signboardBg: '#57488A', signboardBorder: '#E1D6F9', signboardTextColor: '#FBF8FF',
      sfPal: { deep: '#4C3F69', brick: '#F7F3FC', awning: '#C2A6EA', awningL: '#FFFFFF', trim: '#E4D8F8', wood: '#9A8176', shadow: '#C4BCD8' }
    },
    retro: {
      bgmap: { '#F8D1C7': '#EACAA4', '#FFF2DC': '#F9EAD2', '#F3D49B': '#ECC688', '#FFFAF1': '#FFF8EC', '#D7E8C9': '#E3D6B8', '#D59B68': '#BF8A58', '#99694E': '#835B3E', '#E6B57F': '#D4A872', '#B67F56': '#9E6E4A', '#E6C5A8': '#D9B88F', '#785446': '#6B4A35', '#F8E2D0': '#F5E5CF' },
      sf: { to: 28, sig: 22, sat_mul: 0.70, sat_add: 0.0, val_mul: 0.97 },
      parts: { to: 28, sig: 22, sat_mul: 0.70, sat_add: 0.0, val_mul: 0.97 },
      frame: { from: 30, to: 28, sig: 26, sat_mul: 1.15, sat_add: 0.02, val_mul: 0.93, min_sat: 0.08, min_val: 0.45 },
      sky: ['#D9A97A', '#EFCB9F', '#FBE4C6'], sun: '#FFF0CC', sunGlow: 'rgba(255,225,160,0.62)',
      cloudShade: '#E2C4A0', hill: '#C89A6B', hill2: '#DCB489',
      walk: '#E9D6BC', walkLine: '#CBB08C', walkHi: '#F7EBD8',
      winTop: '#FFF0D2', winBottom: '#F7D9A8', winShelf: '#9E7448', winLamp: '#FFD98A', winGlow: 'rgba(255,220,150,0.50)',
      signCream: '#FFF4E2', signInk: '#4A2E1C', signSub: '#8A4F25', signLine: '#D9A066', signText: '#FFF6E8',
      woodLeg: '#5E3E2A', woodLegHi: '#B07A50',
      signboardBg: '#4E3524', signboardBorder: '#E8CBA4', signboardTextColor: '#FFF3DF',
      sfPal: { deep: '#3F2A1C', brick: '#F5E8D0', awning: '#C48B5C', awningL: '#FFF4E0', trim: '#E3C6A4', wood: '#6B4630', shadow: '#C9B49A' }
    },
    gallery: {
      bgmap: { '#F8D1C7': '#E8E6E3', '#FFF2DC': '#FBFBF8', '#F3D49B': '#DEDAD1', '#FFFAF1': '#FFFFFF', '#D7E8C9': '#E3E5E5', '#D59B68': '#BEB8B0', '#99694E': '#8A857E', '#E6B57F': '#CFC9C1', '#B67F56': '#9E9890', '#E6C5A8': '#D5D3D0', '#785446': '#6F6C6A', '#F8E2D0': '#EFEFED' },
      sf: { to: 212, sig: 22, sat_mul: 0.10, sat_add: 0.02, val_mul: 1.02 },
      parts: { to: 212, sig: 22, sat_mul: 0.10, sat_add: 0.02, val_mul: 1.02 },
      frame: { from: 30, to: 212, sig: 26, sat_mul: 0.10, sat_add: 0.03, val_mul: 1.02, min_sat: 0.08, min_val: 0.45 },
      sky: ['#DCE7F0', '#EAF1F6', '#F7FAFB'], sun: '#FFF9E4', sunGlow: 'rgba(255,248,220,0.62)',
      cloudShade: '#D6E0E8', hill: '#B6C3CF', hill2: '#CBD5DE',
      walk: '#EEEDEA', walkLine: '#D6D3CE', walkHi: '#FAF9F7',
      winTop: '#FFF9EE', winBottom: '#FFEBD2', winShelf: '#B9AEA2', winLamp: '#FFE9A8', winGlow: 'rgba(255,236,180,0.45)',
      signCream: '#FFFFFF', signInk: '#2E3238', signSub: '#4C5A69', signLine: '#C4CCD5', signText: '#FFFFFF',
      woodLeg: '#5E5A57', woodLegHi: '#9A948C',
      signboardBg: '#F4F4F2', signboardBorder: '#CCD0D6', signboardTextColor: '#33363D',
      sfPal: { deep: '#4A4B50', brick: '#F6F6F6', awning: '#C4C8D0', awningL: '#FFFFFF', trim: '#E6E8EC', wood: '#86847F', shadow: '#C9C9C9' }
    }
  };
  function themeArt(theme) {
    var t = theme || (state.meta && state.meta.theme) || 'strawberry';
    return ART_THEME[t] || ART_THEME.strawberry;
  }
  function currentTheme() { return (state.meta && state.meta.theme) || 'strawberry'; }

  /* 선택적 HSL 색 변환 — cfg.from(기본 분홍 348°) 부근의 채도 있는 픽셀만 cfg.to(테마 색)로 회전.
     · 초록 잎·우드·윤곽선·저채도/저명도 픽셀은 원본 보존.
     · 캐시용 오프스크린 캔버스를 돌려준다 (원본 이미지는 절대 수정하지 않음). */
  function recolorCanvas(img, cfg) {
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var c2 = cv.getContext('2d', { willReadFrequently: true }); c2.drawImage(img, 0, 0);
    if (!cfg) return cv;
    var im = c2.getImageData(0, 0, w, h); var d = im.data;
    var fromH = cfg.from != null ? cfg.from : 348;
    var sig = cfg.sig || 20, satMul = cfg.sat_mul != null ? cfg.sat_mul : 1;
    var satAdd = cfg.sat_add || 0, valMul = cfg.val_mul != null ? cfg.val_mul : 1;
    var minSat = cfg.min_sat != null ? cfg.min_sat : 0.06, minVal = cfg.min_val != null ? cfg.min_val : 0.35;
    var shift = cfg.to - fromH, invSig2 = 1 / (sig * sig);
    for (var i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 8) continue;
      var r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
      var mx = Math.max(r, g, b), mn = Math.min(r, g, b), df = mx - mn;
      if (df < 1e-5 || mx < minVal) continue;
      var sat = df / mx;
      if (sat < minSat) continue;
      var hh;
      if (mx === r) hh = ((g - b) / df) % 6; else if (mx === g) hh = (b - r) / df + 2; else hh = (r - g) / df + 4;
      hh *= 60; if (hh < 0) hh += 360;
      var dh = Math.abs(((hh - fromH + 540) % 360) - 180);
      var wgt = Math.exp(-(dh * dh) * invSig2) * Math.min(1, Math.max(0, (sat - minSat) / 0.10));
      if (wgt < 0.01) continue;
      var nh = hh + shift * wgt; nh = ((nh % 360) + 360) % 360;
      var ns = sat * (1 - wgt) + wgt * Math.max(0, Math.min(1, sat * satMul + satAdd));
      var nv = mx * (1 - wgt) + wgt * Math.max(0, Math.min(1, mx * valMul));
      var h6 = nh / 60, ii = Math.floor(h6) % 6, f = h6 - Math.floor(h6);
      var p = nv * (1 - ns), q = nv * (1 - ns * f), tt = nv * (1 - ns * (1 - f));
      var R, G, B;
      if (ii === 0) { R = nv; G = tt; B = p; } else if (ii === 1) { R = q; G = nv; B = p; }
      else if (ii === 2) { R = p; G = nv; B = tt; } else if (ii === 3) { R = p; G = q; B = nv; }
      else if (ii === 4) { R = tt; G = p; B = nv; } else { R = nv; G = p; B = q; }
      d[i] = Math.round(R * 255); d[i + 1] = Math.round(G * 255); d[i + 2] = Math.round(B * 255);
    }
    c2.putImageData(im, 0, 0);
    return cv;
  }

  var CUP_LIQUID = {
    americano: ['#8A5A3C', '#5C3826'],
    strawberry: ['#F7A9C0', '#E87FA0'],
    bluelemon: ['#B4D3F2', '#86B4EA']
  };

  /* ─────────────────────────────────────────────
     v3 · 카페 맵 상수 (월드 1600×1120 = 도트 400×280 @4)
     ───────────────────────────────────────────── */
  var ART = 4;
  var CAFE_W = 1600, CAFE_H = 1840;
  var CAFE_AW = CAFE_W / ART, CAFE_AH = CAFE_H / ART;   // 400 × 460 아트픽셀
  var CAFE_BOUNDS = { x0: 20, y0: 298, x1: 1580, y1: 1820 };
  var CAFE_PLAYER_R = 18;
  var CAFE_START = { x: 800, y: 1740 };
  /* v3.4 · 손그림 카페 내부 파츠(13종)에 맞춘 충돌 박스 — 기존 좌석(a~f) 위치·구역 좌표는 그대로 유지 */
  var CAFE_SOLIDS = [
    { x: 44,   y: 330,  w: 486, h: 140, name: 'counter' },          /* CAFE 주문 카운터 */
    /* v5.5 · 럭드 머신 충돌 박스 축소 — 글래스 돔 뒤쪽(위)까지 막던 276px 박스를 아래 받침대 부분에만 맞춤 */
    /* v5.6 · LUCKY 럭드 머신을 +40px 아래로 내리고 0.88배 축소(150×248 · footY 634) — 받침대도 그림에 딱 맞게 134×116 으로 축소 */
    { x: 1376, y: 518,  w: 134, h: 116, name: 'lucky' },            /* LUCKY 럭드 머신 */
    { x: 1308, y: 996,  w: 244, h: 238, name: 'photo' },            /* PHOTO ZONE 아치 */
    /* v3.8 · 케이크 & GUEST BOARD 세트를 왼쪽(기존 g/h 자리)으로 이동 — 파츠 (210,1058,220×203) / (464,1078,190×166), 세트 중심 x=432 */
    { x: 214,  y: 1078, w: 214, h: 182, name: 'cake' },             /* 2단 케이크 (왼쪽) */
    { x: 466,  y: 1082, w: 186, h: 162, name: 'guestbook-board' },  /* GUEST BOARD (케이크 오른쪽 한 세트) */
    /* v5.5 · GUEST BOARD 뒤 balloon_b 풍선 밟기 방지 — 보드 solid와 겹치지 않게 위쪽·오른쪽 모서리만 덮는 두 박스 */
    { x: 598,  y: 1000, w: 74,  h: 82,  name: 'balloon-board' },
    { x: 652,  y: 1082, w: 18,  h: 68,  name: 'balloon-board-r' },
    /* v4.0 · 등신대는 예절샷 포토존 왼쪽 옆으로 이동 · 기존 자리(카페 가운데)엔 유튜브 스크린 TV */
    { x: 988,  y: 1086, w: 224, h: 144, name: 'standee' },
    /* v5.5 · 유튜브 스크린 간판(분홍 라벨 y484~518) 위를 밟고 서지 못하도록 상단 영역까지 충돌 박스 확장 */
    { x: 686,  y: 476,  w: 228, h: 232, name: 'youtube' },
    /* v3.5 · 풍선 스탠드 — 케이크 왼쪽 통로 막던 풍선 제거, 동선을 막지 않는 벽면/코너/포토존 옆으로 이동 */
    { x: 554,  y: 350,  w: 76,  h: 108, name: 'balloon-top-l' },      /* 갤러리 위 왼쪽(카운터 오른쪽 옆) */
    { x: 1178, y: 342,  w: 70,  h: 104, name: 'balloon-top-r' },      /* 갤러리 위 오른쪽(안내 칠판 옆) */
    /* v4.2 · 포토존 옆 풍선(balloon-photo)은 제거 → GUEST BOARD 바로 뒤쪽 오른쪽 모서리로 이동(보드에 가려 보드 solid 안에 들어가므로 별도 solid 없음) */
    { x: 1480, y: 1476, w: 72,  h: 98,  name: 'balloon-right-low' },  /* 포토월 아래 오른쪽 벽면 */
    { x: 106,  y: 1672, w: 70,  h: 102, name: 'balloon-bl' },         /* 아래쪽 왼쪽 코너 */
    { x: 654,  y: 1680, w: 64,  h: 94,  name: 'balloon-bc' },         /* 아래쪽 가운데 왼편 */
    /* v5.6 · 케이크 바로 왼쪽 옆 풍선 — 받침대만 작게 막아 왼쪽·아래 통행 유지 (허리 높이 풍선 알맹이는 통과 가능) */
    { x: 146,  y: 1170, w: 36,  h: 40,  name: 'balloon-cake' },      /* 케이크 왼쪽 옆 풍선 받침대 */
    { x: 1418, y: 1616, w: 66,  h: 100, name: 'balloon-br' },         /* 아래쪽 오른쪽 코너 */
    { x: 24,   y: 1760, w: 64,  h: 48,  name: 'plant-bl' },
    { x: 1516, y: 1760, w: 58,  h: 46,  name: 'plant-br' },
    { x: 18,   y: 732,  w: 56,  h: 56,  name: 'plant-l' },
    { x: 1526, y: 688,  w: 52,  h: 50,  name: 'plant-r' },
    /* v3.1 좌석 (2인석 · 4인석) — v3.4 손그림 테이블 이미지 크기에 맞춤 */
    { x: 112,  y: 754,  w: 156, h: 132, name: 'seat-a' },
    { x: 369,  y: 862,  w: 142, h: 76,  name: 'seat-b' },
    { x: 142,  y: 1434, w: 156, h: 132, name: 'seat-c' },
    { x: 409,  y: 1622, w: 142, h: 76,  name: 'seat-d' },
    /* v5.6 · GUEST BOARD 오른쪽 아래 · 아래 풍선 위 빈자리에 2인석 세트 k 추가 (중심 680,1360) */
    { x: 609,  y: 1322, w: 142, h: 76,  name: 'seat-k' },
    /* v4.1 · e(럭드 머신 아래 2인석 → 4인석 전환) · v4.2 · e를 살짝 오른쪽으로 이동 (테이블 중심 1200,760 → 1290,775) */
    { x: 1212, y: 709,  w: 156, h: 132, name: 'seat-e' },
    /* v4.1 · f 4인석 세트(구 1162,1494,156×132)는 사용자 요청으로 완전히 삭제 */
    /* v4.2 · g 4인석(구 452,1399,156×132)은 사용자 요청으로 완전히 삭제 (GUEST BOARD 아래 자리 비움)
       v4.2 · h 2인석(995,1465) → 4인석으로 전환하고 살짝 오른쪽 아래(1160,1520)로 이동 — 4인석 박스 156×132
       간격: 등신대 하단1230↔seat-h 상단 1454 (224) · seat-h 오른쪽 1238↔balloon-br 1418 (180) · PHOTO ZONE 왼쪽 1308↔seat-h 1238 (70) */
    { x: 1082, y: 1454, w: 156, h: 132, name: 'seat-h' },
    { x: 389,  y: 582,  w: 142, h: 76,  name: 'seat-i' },
    /* v4.2 · j 2인석을 오른쪽 위 빈자리(유튜브 스크린 ~ 럭드 사이, 1120,595)로 이동 — 구 869,902(940,940) */
    { x: 1049, y: 557,  w: 142, h: 76,  name: 'seat-j' }
  ];
  /* v3.1 · 방명록 보드(스탠드 판자) · 좌석(앉기) · 테이블 세트 — v3.8 케이크(210,1058)·GUEST BOARD(464,1078) 왼쪽 이동 */
  var CAFE_CAKE = { x: 210, y: 1058, w: 220, h: 203 };   /* v3.8 케이크 파츠 좌표 (단일 기준) */
  var CAFE_BOARD = { x: 464, y: 1078, w: 190, h: 166 };
  /* v5.5 · 좌석 방향(dir)을 테이블 마주보기로 통일 — 왼쪽 의자→right · 오른쪽 의자→left · 위 의자→down · 아래 의자→up
     (facing ±1 은 구버전 코드 호환용: 왼쪽 의자 1 / 오른쪽 의자 -1) */
  var CAFE_SEATS = [
    { id: 'a1', x: 120, y: 830, dir: 'right', facing: 1, standX: 74, standY: 868 },
    { id: 'a2', x: 260, y: 830, dir: 'left', facing: -1, standX: 304, standY: 830 },
    { id: 'a3', x: 190, y: 781, dir: 'down', facing: 1, standX: 190, standY: 736 },
    { id: 'a4', x: 190, y: 879, dir: 'up', facing: 1, standX: 190, standY: 914 },
    { id: 'b1', x: 386, y: 910, dir: 'right', facing: 1, standX: 346, standY: 910 },
    { id: 'b2', x: 494, y: 910, dir: 'left', facing: -1, standX: 534, standY: 910 },
    { id: 'c1', x: 150, y: 1510, dir: 'right', facing: 1, standX: 102, standY: 1510 },
    { id: 'c2', x: 290, y: 1510, dir: 'left', facing: -1, standX: 336, standY: 1510 },
    { id: 'c3', x: 220, y: 1461, dir: 'down', facing: 1, standX: 220, standY: 1414 },
    { id: 'c4', x: 220, y: 1559, dir: 'up', facing: 1, standX: 220, standY: 1594 },
    { id: 'd1', x: 426, y: 1670, dir: 'right', facing: 1, standX: 386, standY: 1670 },
    { id: 'd2', x: 534, y: 1670, dir: 'left', facing: -1, standX: 574, standY: 1670 },
    /* v4.2 · e 4인석을 살짝 오른쪽으로 이동 (1200,760 → 1290,775) — 좌석 4개·stand 함께 이동 */
    { id: 'e1', x: 1220, y: 785, dir: 'right', facing: 1, standX: 1172, standY: 785 },
    { id: 'e2', x: 1360, y: 785, dir: 'left', facing: -1, standX: 1404, standY: 785 },
    { id: 'e3', x: 1290, y: 736, dir: 'down', facing: 1, standX: 1290, standY: 689 },
    { id: 'e4', x: 1290, y: 834, dir: 'up', facing: 1, standX: 1290, standY: 869 },
    /* v4.1 · f 좌석 f1~f4 4개는 세트(f 1240,1560 4인석)와 함께 삭제 */
    /* v4.2 · g 4인석(530,1465)은 세트와 함께 완전히 삭제 · h 2인석(995,1465) → 4인석으로 전환해 (1160,1520)으로 이동 */
    { id: 'h1', x: 1090, y: 1530, dir: 'right', facing: 1, standX: 1042, standY: 1530 },
    { id: 'h2', x: 1230, y: 1530, dir: 'left', facing: -1, standX: 1276, standY: 1530 },
    { id: 'h3', x: 1160, y: 1481, dir: 'down', facing: 1, standX: 1160, standY: 1434 },
    { id: 'h4', x: 1160, y: 1579, dir: 'up', facing: 1, standX: 1160, standY: 1614 },
    { id: 'i1', x: 406, y: 630, dir: 'right', facing: 1, standX: 366, standY: 620 },
    { id: 'i2', x: 514, y: 630, dir: 'left', facing: -1, standX: 554, standY: 620 },
    /* v4.2 · j 2인석을 오른쪽 위 빈자리(유튜브 스크린 ~ 럭드 사이, 1120,595)로 이동 — 테이블 중심 940,940 → 1120,595 */
    { id: 'j1', x: 1066, y: 605, dir: 'right', facing: 1, standX: 1026, standY: 605 },
    { id: 'j2', x: 1174, y: 605, dir: 'left', facing: -1, standX: 1214, standY: 605 },
    /* v5.6 · k 2인석 (테이블 중심 680,1360) — GUEST BOARD 오른쪽 아래·아래 풍선 위 빈자리 · 왼쪽 의자→right / 오른쪽 의자→left */
    { id: 'k1', x: 626, y: 1370, dir: 'right', facing: 1, standX: 586, standY: 1370 },
    { id: 'k2', x: 734, y: 1370, dir: 'left', facing: -1, standX: 774, standY: 1370 }
  ];
  var CAFE_TABLES = [
    { cx: 190, cy: 820, kind: 4 },
    { cx: 440, cy: 900, kind: 2 },
    { cx: 220, cy: 1500, kind: 4 },
    { cx: 480, cy: 1660, kind: 2 },
    /* v4.2 · 최종 8세트 24석 (4인석 a·c·e·h 4 · 2인석 b·d·i·j 4) — g 삭제 · h 4인석 전환·이동 · e·j 이동 */
    { cx: 1290, cy: 775, kind: 4 },
    { cx: 1160, cy: 1520, kind: 4 },
    { cx: 460, cy: 620, kind: 2 },
    { cx: 1120, cy: 595, kind: 2 },
    /* v5.6 · k 2인석 세트 추가 — 9세트 26석 (4인석 a·c·e·h 4 · 2인석 b·d·i·j·k 5) */
    { cx: 680, cy: 1360, kind: 2 }
  ];
  var CAFE_ZONES = [
    { id: 'order', emoji: '☕', name: '주문 카운터', short: '주문 카운터', label: '주문 · 특전 받기', x: 280, y: 564, r: 100 },
    { id: 'lucky', emoji: '🎁', name: '럭드 머신', short: '럭드 머신', label: '럭드 뽑기', x: 1348, y: 644, r: 100 },   /* v5.6 · 머신 +40px 아래로 내려 구역 표시도 함께 이동 */
    { id: 'gallery', emoji: '🖼️', name: '대형 전시 갤러리', short: '전시 갤러리', label: '벽면 전시 보기', x: 808, y: 360, r: 110 },
    { id: 'yejeol', emoji: '📸', name: '포토월', short: '포토월', label: '예절샷 찍기', x: 1424, y: 1304, r: 100 },
    /* v4.0 · 카페 가운데 유튜브 스크린 (기존 등신대 자리) · 등신대는 예절샷 포토존 바로 옆(왼쪽)으로 이동 */
    { id: 'youtube', emoji: '🎬', name: '유튜브 스크린', short: '유튜브 스크린', label: '영상 보기 · 음악 틀기', x: 800, y: 800, r: 120 },
    { id: 'standee', emoji: '🧍', name: '캐릭터 1 & 캐릭터 2 등신대', short: '등신대 존', label: '등신대랑 사진 찍기', x: 1100, y: 1332, r: 110 },
    { id: 'guestbook', emoji: '🎂', name: '케이크 & 방명록', short: '케이크 · 방명록', label: '촛불 끄기 · 메모 남기기', x: 432, y: 1318, r: 112 }
  ];
  /* v4.0 · 등신대 무대(예절샷 포토존 왼쪽 옆 · solid 988,1086,224×144 와 같은 풋프린트) · 중앙 유튜브 스크린 TV 박스(688,528,224×176) */
  var CAFE_STANDEE = { cx: 1100, baseY: 1230, gap: 112 };
  var CAFE_YT = { x: 688, y: 528, w: 224, h: 176 };

  /* ─────────────────────────────────────────────
     1. 상태 & 유틸리티
     ───────────────────────────────────────────── */
  var storage = null;

  var state = {
    meta: null,
    gallery: [],
    guestbook: [],
    visitor: defaultVisitor(),
    screen: 'entrance',
    tab: 'cafe',
    adminTab: 'info',
    npcTab: 0,
    avatarMode: 'first',
    avatarTab: 'animal',
    entered: false,
    order: { drink: 'strawberry', holder: 'holder1', cookie: true },
    lucky: { drawing: false },
    /* v5.7 · 수집 도감에서 연 럭키드로우 굿즈 상세 모달의 현재 항목 id */
    luckyDetailId: '',
    guestPage: 1,
    /* v5.6 · 예절샷 방문자 합성 사진 — 최대 4장 멀티 레이어 (layers 배열 · activeId = 편집 중인 레이어) */
    photo: { bg: 'banner', layers: [], activeId: '', layerSeq: 0 },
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
  /* v5.0 · 이미지가 있으면 <img>, 없으면 깔끔한 점선 빈 슬롯(＋) HTML */
  function slotImgHtml(src, alt, extraCls) {
    if (src) return '<img src="' + assetUrl(src) + '" alt="' + esc(alt || '') + '" draggable="false"' + (extraCls ? ' class="' + extraCls + '"' : '') + '>';
    return '<span class="slot-empty slot-fill' + (extraCls ? ' ' + extraCls : '') + '" aria-hidden="true">＋</span>';
  }
  function pad3(n) { return String(n).padStart(3, '0'); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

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
  function loadFreshImage(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error('이미지 로드 실패: ' + src)); };
      img.src = src;
    });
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

  function defaultHolders() { return HOLDERS.map(function (h) { return Object.assign({}, h); }); }
  function defaultPerks() { return PERKS.map(function (p) { return Object.assign({}, p); }); }
  function defaultLuckyItems() { return LUCKY_ITEMS.map(function (it) { return Object.assign({}, it); }); }
  function defaultCakeToppers() { return DEFAULT_CAKE_TOPPERS.map(function (t) { return Object.assign({}, t); }); }
  function defaultPhotoBgs() { return PHOTO_BGS.map(function (b) { return Object.assign({}, b); }); }
  /* v5.0 · 이미지 참조는 주인장이 올린 data:image 만 인정 (공개 템플릿엔 기본 이미지 없음) */
  function isImgRef(v) { return typeof v === 'string' && /^data:image\//.test(v); }
  function normImg(v) { return isImgRef(v) ? v : ''; }
  function normText(v, maxLen, fallback) {
    var s = (typeof v === 'string') ? v.trim().slice(0, maxLen) : '';
    return s || fallback;
  }
  function normalizeHolders(list) {
    if (!Array.isArray(list)) return defaultHolders();
    var out = [];
    list.forEach(function (h, i) {
      if (!h || typeof h !== 'object') return;
      var def = HOLDERS.filter(function (d) { return d.id === h.id; })[0];
      out.push({
        id: String(h.id || ('holder-' + i + '-' + Date.now())),
        name: normText(h.name, 16, def ? def.name : '컵홀더 ' + (i + 1)),
        img: normImg(h.img) || (def ? def.img : '')
      });
    });
    return out.length ? out : defaultHolders();
  }
  function normalizePerks(list) {
    if (!Array.isArray(list)) return defaultPerks();
    var out = [];
    list.forEach(function (p, i) {
      if (!p || typeof p !== 'object') return;
      var def = PERKS.filter(function (d) { return d.id === p.id; })[0];
      var dynamic = p.dynamic === true && !normImg(p.img);
      out.push({
        id: String(p.id || ('perk-' + i + '-' + Date.now())),
        name: normText(p.name, 20, def ? def.name : '특전 ' + (i + 1)),
        tag: normText(p.tag, 10, def ? def.tag : '특전'),
        grade: normText(p.grade, 12, def ? def.grade : '기본'),
        dynamic: dynamic,
        img: normImg(p.img) || (dynamic ? '' : (def ? def.img : ''))
      });
    });
    return out.length ? out : defaultPerks();
  }
  function normalizeLuckyItems(list) {
    if (!Array.isArray(list)) return defaultLuckyItems();
    var out = [];
    list.forEach(function (it, i) {
      if (!it || typeof it !== 'object') return;
      var def = LUCKY_ITEMS.filter(function (d) { return d.id === it.id; })[0];
      var grade = (typeof it.grade === 'string' && LUCKY_GRADES.indexOf(it.grade.toUpperCase()) >= 0) ? it.grade.toUpperCase() : (def ? def.grade : 'N');
      out.push({
        id: String(it.id || ('lucky-' + i + '-' + Date.now())),
        name: normText(it.name, 24, def ? def.name : '럭드 굿즈 ' + (i + 1)),
        grade: grade,
        img: normImg(it.img) || (def ? def.img : '')
      });
    });
    return out.length ? out : defaultLuckyItems();
  }
  function normalizeCakeToppers(list) {
    if (!Array.isArray(list)) return defaultCakeToppers();
    var out = [];
    list.forEach(function (t, i) {
      if (!t || typeof t !== 'object') return;
      var img = normImg(t.img);
      if (!img) return;
      out.push({
        id: String(t.id || ('topper-' + i + '-' + Date.now())),
        name: normText(t.name, 12, '토퍼 ' + (i + 1)),
        img: img
      });
    });
    return out.slice(0, MAX_CAKE_TOPPERS);
  }
  function normalizePhotoBgs(list) {
    if (!Array.isArray(list) || !list.length) return defaultPhotoBgs();
    var out = [];
    list.forEach(function (b, i) {
      if (!b || typeof b !== 'object') return;
      var def = PHOTO_BGS.filter(function (d) { return d.id === b.id || d.kind === b.kind; })[0];
      var kind = (b.kind === 'banner' || b.kind === 'night' || b.kind === 'wall') ? b.kind : 'custom';
      if (b.kind !== 'custom' && def && b.id === def.id) kind = def.kind;
      var img = normImg(b.img);
      if (kind === 'custom' && !img) return;
      out.push({
        id: String(b.id || ('pb-' + i + '-' + Date.now())),
        kind: kind,
        name: normText(b.name, 20, def ? def.name : '배경 ' + (i + 1)),
        img: img
      });
    });
    return out.length ? out.slice(0, MAX_PHOTO_BGS) : defaultPhotoBgs();
  }

  function normalizePlacedToppers(list) {
    if (!Array.isArray(list)) return [];
    var out = [];
    list.forEach(function (it) {
      if (!it || typeof it !== 'object') return;
      var id = String(it.topperId || '');
      if (!id) return;
      var x = Number(it.x), y = Number(it.y), sc = Number(it.scale), rt = Number(it.rot);
      out.push({
        topperId: id,
        x: isFinite(x) ? clamp(x, 0.05, 0.95) : 0.5,
        y: isFinite(y) ? clamp(y, 0.06, 1.0) : 0.52,
        scale: isFinite(sc) ? clamp(Math.round(sc), 60, 160) : 100,
        rot: isFinite(rt) ? clamp(rt, -30, 30) : 0
      });
    });
    return out.slice(0, 8);
  }
  function normalizeConsumption(c) {
    var d = { orderId: null, drink: 100, cookie: 100 };
    if (!c || typeof c !== 'object') return d;
    d.orderId = typeof c.orderId === 'string' ? c.orderId : null;
    var dn = Number(c.drink), cn = Number(c.cookie);
    d.drink = isFinite(dn) ? clamp(Math.round(dn), 0, 100) : 100;
    d.cookie = isFinite(cn) ? clamp(Math.round(cn), 0, 100) : 100;
    return d;
  }

  function defaultVisitor() {
    return { nickname: '', ticketNo: null, ticketIssuedAt: null, tickets: [], orders: [], dex: {}, draws: [], drawCount: 0, avatar: defaultAvatar(), cakeToppers: [], consumption: { orderId: null, drink: 100, cookie: 100 } };
  }
  /* v5.8 · 럭키드로우 총 뽑기 횟수(100회 상한 없음) — 안전한 비음수 정수만 인정 */
  function normalizeDrawCount(n) {
    n = Math.floor(Number(n));
    return isFinite(n) && n > 0 ? n : 0;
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
      drawCount: normalizeDrawCount(v.drawCount),
      avatar: normalizeAvatar(v.avatar),
      cakeToppers: normalizePlacedToppers(v.cakeToppers),
      consumption: normalizeConsumption(v.consumption)
    };
  }
  function normalizeMeta(m) {
    var out = Object.assign({}, DEFAULT_META, m || {});
    if (THEMES.indexOf(out.theme) < 0) out.theme = 'strawberry';
    if (typeof out.nextTicketNo !== 'number' || out.nextTicketNo < 1) out.nextTicketNo = 1;
    out.ticketDesign = normalizeTicketDesign(m && m.ticketDesign);
    out.npcs = normalizeNpcs(m && m.npcs);
    /* v3.2 · 캐릭터 1명만 / 2명 함께 · 굿즈 풀커스텀 목록 */
    out.charCount = (m && m.charCount === 1) ? 1 : 2;
    out.holders = normalizeHolders(m && m.holders);
    out.perks = normalizePerks(m && m.perks);
    out.luckyItems = normalizeLuckyItems(m && m.luckyItems);
    out.cookieImg = normImg(m && m.cookieImg);
    out.cakeToppers = normalizeCakeToppers(m && m.cakeToppers);
    out.photoBgs = normalizePhotoBgs(m && m.photoBgs);
    /* v3.3 · 카페 외관 입간판(포스터) 사진 — 비우면 기본 포스터 */
    out.signboardImg = normImg(m && m.signboardImg);
    /* v3.4 · 입간판 문구 (최대 20자 · 공백 정리 · 빈값이면 기본 문구 폴백) */
    out.signboardText = (m && typeof m.signboardText === 'string') ? m.signboardText.replace(/\s+/g, ' ').trim().slice(0, 20) : '';
    /* v4.0 · 유튜브 스크린 설정 — 링크를 자동 파싱해 ID·종류 저장 (빈값/잘못된 링크면 비활성 대기 화면) */
    out.youtubeUrl = (m && typeof m.youtubeUrl === 'string') ? m.youtubeUrl.trim().slice(0, 500) : '';
    out.youtubeTitle = (m && typeof m.youtubeTitle === 'string') ? m.youtubeTitle.replace(/\s+/g, ' ').trim().slice(0, 40) : '';
    var ytP0 = youtubeParse(out.youtubeUrl);
    out.youtubeId = ytP0.ok ? (ytP0.videoId || ytP0.listId) : '';
    out.youtubeKind = ytP0.ok ? ytP0.kind : '';
    /* v5.6 · 럭키드로우·특전 이미지 저장 허용 (기본 차단 · true 일 때만 방문자 저장 버튼 노출) */
    out.allowRewardDownload = !!(m && m.allowRewardDownload === true);
    /* v3.1 마이그레이션: 저장된 문구가 옛 기본값 그대로면 새 '최애 생일카페' 기본값으로 교체 */
    Object.keys(LEGACY_META_VALUES).forEach(function (k) {
      if (out[k] === LEGACY_META_VALUES[k]) out[k] = DEFAULT_META[k];
    });
    return out;
  }

  /* v3.2 · 현재 meta 목록 접근자 ── */
  function charCount() { return (state.meta && state.meta.charCount === 1) ? 1 : 2; }
  /* v5.0 · 입간판(포스터) 사진 — 주인장이 올린 data:image 만. 없으면 '' (빈 슬롯) */
  function signboardSrc() {
    var s = state.meta && state.meta.signboardImg;
    return (typeof s === 'string' && /^data:image\//.test(s)) ? s : '';
  }
  /* v3.4 · 외관 입간판 문구 — 빈값/공백이면 기본 'OPEN' 로 폴백 */
  function signboardTextVal() {
    var t = state.meta && state.meta.signboardText;
    t = (typeof t === 'string') ? t.replace(/\s+/g, ' ').trim().slice(0, 20) : '';
    return t || SIGN_TEXT_FALLBACK;
  }
  function holdersList() { return (state.meta && Array.isArray(state.meta.holders) && state.meta.holders.length) ? state.meta.holders : HOLDERS; }
  function perksList() { return (state.meta && Array.isArray(state.meta.perks) && state.meta.perks.length) ? state.meta.perks : PERKS; }
  function luckyItems() { return (state.meta && Array.isArray(state.meta.luckyItems) && state.meta.luckyItems.length) ? state.meta.luckyItems : LUCKY_ITEMS; }
  function cakeToppers() { return (state.meta && Array.isArray(state.meta.cakeToppers)) ? state.meta.cakeToppers : DEFAULT_CAKE_TOPPERS; }
  function photoBgList() { return (state.meta && Array.isArray(state.meta.photoBgs) && state.meta.photoBgs.length) ? state.meta.photoBgs : PHOTO_BGS; }
  function standeeSrc(i) {
    var npcs = state.meta && state.meta.npcs;
    var d = npcs && npcs[i];
    if (d && d.standeeImg && /^data:image\//.test(d.standeeImg)) return d.standeeImg;
    return i === 0 ? STANDEE_SRC.char1 : STANDEE_SRC.char2;
  }
  function standeeScale(i) {
    var npcs = state.meta && state.meta.npcs;
    var d = npcs && npcs[i];
    var v = d && typeof d.standeeScale === 'number' ? d.standeeScale : DEFAULT_STANDEE_SCALE[i];
    return clamp(Math.round(v), STANDEE_SCALE_MIN, STANDEE_SCALE_MAX);
  }
  /* v5.0 · 실시간 온라인(online.js)에 카페 설정 변화 알림 — 방에 참여 중일 때만 실제로 나간다 */
  function notifyOnlineMeta() {
    try { if (window.SaengkaOnline && window.SaengkaOnline.pushMeta) window.SaengkaOnline.pushMeta(state.meta); } catch (e) {}
  }
  var metaSaveTimer = null;
  function scheduleMetaSave(ms) {
    if (metaSaveTimer) clearTimeout(metaSaveTimer);
    metaSaveTimer = setTimeout(function () {
      metaSaveTimer = null;
      if (storage && state.meta) storage.saveMeta(state.meta).catch(function (e) { console.warn(e); });
      notifyOnlineMeta();
    }, ms || 260);
  }
  function saveMetaNow() {
    if (metaSaveTimer) { clearTimeout(metaSaveTimer); metaSaveTimer = null; }
    notifyOnlineMeta();
    if (storage && state.meta) return storage.saveMeta(state.meta).catch(function (e) { console.warn(e); });
    return Promise.resolve();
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
    return !!document.querySelector('.modal:not(.hidden), .lightbox:not(.hidden)');
  }
  function syncBodyLock() {
    document.body.classList.toggle('modal-open', isModalOpen());
  }

  /* 화면 전환: entrance | invite | avatar | cafe */
  function showScreen(name) {
    if (themePopOpen) closeThemePop();
    /* v4.0 · 카페 화면을 떠나면 유튜브 재생 정리 (모달·미니 플레이어 모두 종료) */
    if (name !== 'cafe' && (yt.mode !== 'closed' || yt.iframe)) youtubeStop(true);
    state.screen = name;
    el('screen-entrance').classList.toggle('hidden', name !== 'entrance');
    el('screen-invite').classList.toggle('hidden', name !== 'invite');
    el('screen-avatar').classList.toggle('hidden', name !== 'avatar');
    el('cafe').classList.toggle('hidden', name !== 'cafe');
    document.body.classList.toggle('in-cafe', name === 'cafe');
    window.scrollTo(0, 0);
    if (name === 'entrance') {
      stopCafeLoop(); stopAvatarPreviewLoop(); stopSfLoop();
      sfReset(); sfEnsureSize(); renderEntrance(); sfBuildStatic(); startSfLoop();
      sfEnsureImages().then(function () { if (state.screen === 'entrance') sfBuildStatic(); });
      ensurePixelFonts();
    } else if (name === 'invite') {
      stopSfLoop(); stopCafeLoop(); stopAvatarPreviewLoop();
      renderInvite();
      var card = el('inviteCard');
      if (card) { card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop'); }
    } else if (name === 'avatar') {
      stopSfLoop(); stopCafeLoop();
      startAvatarPreviewLoop();
    } else if (name === 'cafe') {
      stopSfLoop(); stopAvatarPreviewLoop();
      cafeOnEnter();
    }
  }

  /* ─────────────────────────────────────────────
     2. 캔버스 드로잉 헬퍼 (픽셀 도트)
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

  /* 아트픽셀(정수 좌표) 렉트 그리기 — low-res 캔버스 전용 */
  function R(ctx, x, y, w, h, c) {
    if (w <= 0 || h <= 0) return;
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  /* 픽셀 타원 (행 단위 렉트) */
  function pixBlob(ctx, cx, cy, rx, ry, color) {
    ctx.fillStyle = color;
    for (var dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      var t = 1 - (dy * dy) / (ry * ry + 0.0001);
      if (t <= 0) continue;
      var hw = Math.round(rx * Math.sqrt(t));
      if (hw <= 0) continue;
      ctx.fillRect(Math.round(cx - hw), Math.round(cy + dy), hw * 2, 1);
    }
  }
  function pixRing(ctx, cx, cy, rx, ry, color, dash, phase) {
    ctx.fillStyle = color;
    var N = Math.max(24, Math.round((rx + ry) * 2.2));
    for (var i = 0; i < N; i++) {
      if (dash && (i % dash) >= Math.ceil(dash * 0.6)) continue;
      var a = (i / N) * Math.PI * 2;
      ctx.fillRect(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), 1, 1);
    }
  }
  /* 픽셀 하트 (5×5 그리드, 중심 cx,cy 기준) */
  function pixHeart(ctx, cx, cy, c, big) {
    var map = big
      ? ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000']
      : ['01010', '11111', '11111', '01110', '00100'];
    ctx.fillStyle = c;
    var w = map[0].length, h = map.length;
    var x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      if (map[y][x] === '1') ctx.fillRect(x0 + x, y0 + y, 1, 1);
    }
  }
  /* 픽셀 별 (5×5) */
  function pixStar(ctx, cx, cy, c) {
    var map = ['00100', '01110', '11111', '01110', '01010'];
    ctx.fillStyle = c;
    var x0 = Math.round(cx - 2), y0 = Math.round(cy - 2);
    for (var y = 0; y < 5; y++) for (var x = 0; x < 5; x++) {
      if (map[y][x] === '1') ctx.fillRect(x0 + x, y0 + y, 1, 1);
    }
  }
  /* 픽셀 디더(체커) 타원 — 햇살/빛 웅덩이 */
  function ditherEllipse(ctx, cx, cy, rx, ry, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = color;
    for (var dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      var t = 1 - (dy * dy) / (ry * ry + 0.0001);
      if (t <= 0) continue;
      var hw = Math.round(rx * Math.sqrt(t));
      for (var dx = -hw; dx < hw; dx++) {
        if (((dx + dy) & 1) === 0) ctx.fillRect(Math.round(cx + dx), Math.round(cy + dy), 1, 1);
      }
    }
    ctx.restore();
  }

  function fitText(ctx, text, x, y, maxW, weight, size, minSize, family, align, baseline) {
    var s = size;
    for (;;) {
      ctx.font = weight + ' ' + s + 'px ' + family;
      if (ctx.measureText(text).width <= maxW || s <= minSize) break;
      s -= 1;
    }
    ctx.textAlign = align || 'left';
    ctx.textBaseline = baseline || 'alphabetic';
    ctx.fillText(text, x, y);
    return s;
  }
  /* 아트캔버스용 픽셀 텍스트 (Galmuri) */
  function artText(ctx, text, x, y, size, weight, color, align, family) {
    ctx.save();
    ctx.font = (weight || '400') + ' ' + size + 'px ' + (family || PIXF);
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, Math.round(x), Math.round(y) + 1);
    ctx.restore();
  }
  function artFitText(ctx, text, x, y, maxW, size, minSize, weight, color, align, family) {
    var s = size;
    for (;;) {
      ctx.font = (weight || '700') + ' ' + s + 'px ' + (family || PIXF);
      if (ctx.measureText(text).width <= maxW || s <= minSize) break;
      s -= 1;
    }
    ctx.save();
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, Math.round(x), Math.round(y) + 1);
    ctx.restore();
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
    if (persist) saveThemeOverride(t);   /* v5.4 · 사용자가 직접 고른 테마만 개인 테마로 기억 */
    document.documentElement.dataset.theme = t;
    var tc = document.querySelector('meta[name="theme-color"]');
    if (tc) {
      var bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
      tc.setAttribute('content', bg || '#FFF9F4');
    }
    $$('#themeOptions button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.themeBtn === t);
    });
    if (themePopOpen) renderThemePopList();
    cafeBgTheme = '';
    sfBgTheme = '';
    if (state.screen === 'entrance') { sfBuildStatic(); }
    if (state.screen === 'cafe') { cafeBuildBackground(); }
    if (persist && state.meta) { storage.saveMeta(state.meta); notifyOnlineMeta(); }
  }

  /* ── v3.5 · 테마 목록 팝업 (🎨 한 번 → 6종 스와치+이름+✓ 목록에서 바로 선택 · 외관/카페 공용) ── */
  var THEME_SWATCH = {
    strawberry: ['#FC92B8', '#FBE6DF'],
    mint: ['#8EDAC1', '#F4FAF8'],
    sky: ['#92C5F0', '#F2F7FC'],
    lavender: ['#C2A6EA', '#F7F3FC'],
    retro: ['#C48B5C', '#F5E8D0'],
    gallery: ['#C4C8D0', '#F6F6F6']
  };
  var themePopOpen = false;
  function renderThemePopList() {
    var box = el('themePopList');
    if (!box) return;
    var cur = currentTheme();
    box.textContent = '';
    THEMES.forEach(function (tid) {
      var sw = THEME_SWATCH[tid] || ['#F6A8C0', '#FFF6EA'];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'theme-pop-item' + (tid === cur ? ' active' : '');
      b.setAttribute('role', 'menuitemradio');
      b.setAttribute('aria-checked', tid === cur ? 'true' : 'false');
      b.dataset.themeId = tid;
      b.innerHTML = '<span class="theme-swatch" aria-hidden="true" style="background:linear-gradient(135deg,' + sw[0] + ' 0 50%,' + sw[1] + ' 50% 100%)"></span>' +
        '<span class="theme-pop-name">' + esc(THEME_LABELS[tid] || tid) + '</span>' +
        '<span class="theme-pop-check" aria-hidden="true">' + (tid === cur ? '✓' : '') + '</span>';
      b.addEventListener('click', function () {
        applyTheme(tid, true);
        if (state.tab === 'yejeol') renderPhotoStage();
        renderThemePopList();
        closeThemePop();
        toast('테마를 바꿨어요 · ' + THEME_LABELS[tid]);
      });
      box.appendChild(b);
    });
  }
  function positionThemePop(btn) {
    var pop = el('themePop');
    if (!pop || !btn) return;
    var r = btn.getBoundingClientRect();
    var vw = window.innerWidth || document.documentElement.clientWidth;
    var pw = Math.min(212, vw - 16);
    pop.style.width = pw + 'px';
    var right = Math.max(8, vw - r.right);
    if (vw - right - pw < 8) right = 8;
    pop.style.right = right + 'px';
    pop.style.left = 'auto';
    pop.style.top = Math.round(r.bottom + 6) + 'px';
  }
  function closeThemePop() {
    var pop = el('themePop');
    if (pop) pop.classList.add('hidden');
    themePopOpen = false;
    var a = el('sfThemeBtn'), b = el('themeCycleBtn');
    if (a) a.setAttribute('aria-expanded', 'false');
    if (b) b.setAttribute('aria-expanded', 'false');
  }
  function toggleThemePop(btn) {
    if (themePopOpen) { closeThemePop(); return; }
    var pop = el('themePop');
    if (!pop) return;
    renderThemePopList();
    pop.classList.remove('hidden');
    positionThemePop(btn);
    themePopOpen = true;
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }

  /* ─────────────────────────────────────────────
     4. 입구 — 카페 외관 (정통 도트 픽셀아트)
     ───────────────────────────────────────────── */
  var sf = {
    raf: 0, running: false, lastT: 0, time: 0,
    cssW: 0, cssH: 0, px: 2, artW: 0, artH: 0, dpr: 1,
    art: null,                    /* 외관 준비 완료 플래그 (다른 코드에서 if (sf.art) 사용) */
    doorArt: null, hit: null, sign: null, layout: null,
    door: 0, opening: false, busy: false,
    stars: [], imgs: {}, imgsReady: false, bgTheme: '',
    _bldCache: {}, _frmCache: {}
  };
  var sfBgTheme = '';
  sf.art = null;

  function sfReset() {
    sf.door = 0; sf.opening = false; sf.busy = false;
    var ov = el('flashOverlay');
    if (ov) { ov.classList.remove('run'); ov.dataset.active = '0'; }
  }

  function sfEnsureSize() {
    var c = el('storefrontCanvas');
    if (!c) return;
    var wrap = el('screen-entrance');
    var cssW = wrap.clientWidth || window.innerWidth;
    var cssH = wrap.clientHeight || window.innerHeight;
    if (!cssW || !cssH) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var bw = Math.round(cssW * dpr), bh = Math.round(cssH * dpr);
    if (c.width !== bw || c.height !== bh) { c.width = bw; c.height = bh; }
    var px = clamp(Math.min(cssW / 190, cssH / 320), 2, 6);
    var aw = Math.ceil(cssW / px), ah = Math.ceil(cssH / px);
    if (sf.cssW !== cssW || sf.cssH !== cssH || sf.px !== px) {
      sf.cssW = cssW; sf.cssH = cssH; sf.px = px; sf.dpr = dpr;
      sf.artW = aw; sf.artH = ah;
    }
    sf.artW = aw; sf.artH = ah; sf.dpr = dpr;
  }

  function sfNpcImg(i) {
    var npc = state.meta && state.meta.npcs && state.meta.npcs[i];
    if (npc && npc.img && /^data:image\//.test(npc.img)) return loadImage(npc.img).catch(function () { return null; });
    /* v5.0 · 기본 이미지 공란 — 올린 이미지가 없으면 null (창문이 비어 보임) */
    return Promise.resolve(null);
  }

  /* ════════════════════════════════════════════════════════
     v3.4 · 외관 대문 — 사용자 직접 그린 투명 PNG 핑크 벽돌 외관
     · 외곽/창문 투명 원본 그대로 배치 (후처리 0)
     · 상단 간판(크림×테마) · 창문 안쪽 캐릭터 클리핑 · 입간판(칠판 프레임 파츠 + 사진 + 문구)
     ════════════════════════════════════════════════════════ */
  var SF_IMG = {
    src: 'assets/storefront_user.png',
    w: 779, h: 688,
    /* 크롭(779×688) 좌표: 창문 투명 홈 · 문 프레임 */
    win: { x: 108, y: 219, w: 328, h: 252 },
    door: { x: 497, y: 202, w: 194, h: 468 },
    /* 입간판 칠판 프레임 파츠 (assets/sign_frame.png 154×231) */
    frameW: 154, frameH: 231,
    frameInner: { x: 13, y: 15, w: 128, h: 202 },
    frameSrc: 'assets/sign_frame.png'
  };

  /* 하단 UI(재방문 배너 또는 카페 들어가기 버튼) 위쪽 한계 (css px) */
  function sfSafeTopCss() {
    var enter = el('enterBtn');
    var top = enter ? enter.getBoundingClientRect().top : (sf.cssH ? sf.cssH - 170 : 0);
    var rv = el('entranceRevisit');
    if (rv && !rv.classList.contains('hidden')) {
      var rt = rv.getBoundingClientRect().top;
      if (rt > 0) top = Math.min(top, rt);
    }
    if (!isFinite(top) || top <= 0) top = (sf.cssH || 600) * 0.74;
    return top;
  }
  /* 상단 배지(OPEN 24H · 날짜) 아래쪽 한계 (css px) */
  function sfTopSafeCss() {
    var tb = document.querySelector('.sf-top');
    var b = tb ? tb.getBoundingClientRect().bottom : 0;
    if (!isFinite(b) || b <= 0) b = 40;
    return b + 4;
  }

  /* 외관 레이아웃 (css px) — v3.5: [상단 간판 상단 ~ 건물 바닥] 덩어리를
     상단 배지 하단 ↔ 하단 배너/버튼 상단 사이의 정확한 세로 중앙에 배치 */
  function sfLayout() {
    var W = sf.cssW, H = sf.cssH;
    if (!W || !H) return null;
    var px = sf.px || 2, ah = sf.artH || Math.ceil(H / px);
    var topEdge = sfTopSafeCss();                      /* 상단 배지 아래 +4 */
    var botEdge = sfSafeTopCss() - 4;                  /* 하단 배너/버튼 위 +4 여유 (상단 여유와 동일) */
    if (!isFinite(botEdge) || botEdge <= topEdge + 60) botEdge = Math.max(topEdge + 60, H * 0.70);
    var avail = botEdge - topEdge;
    var vMenu = Math.max(4, Math.min(20, avail * 0.032));
    /* 건물(0.8832 bw) + 상단 간판 돌출(0.1426 bw) = 1.0258 bw */
    var fitW = (avail - vMenu * 2) / 1.0258;
    var maxW = Math.min(W - 14, 760);
    var bw = Math.min(maxW, fitW);
    bw = Math.max(140, bw);
    var bh = bw * SF_IMG.h / SF_IMG.w;
    var signW = bw * 0.72, signH = signW * 0.22;
    var blockH = bh - bh * 0.018 + signH;              /* 상단 간판 상단 ~ 건물 바닥 */
    var center = (topEdge + botEdge) / 2;
    var gy = center + blockH / 2;                      /* 건물이 놓이는 지면선 */
    if (gy > botEdge) gy = botEdge;
    if (gy - blockH < topEdge) gy = topEdge + blockH;
    var bx = (W - bw) / 2;
    var by = gy - bh;
    var win = {
      x: bx + bw * SF_IMG.win.x / SF_IMG.w, y: by + bh * SF_IMG.win.y / SF_IMG.h,
      w: bw * SF_IMG.win.w / SF_IMG.w, h: bh * SF_IMG.win.h / SF_IMG.h
    };
    var door = {
      x: bx + bw * SF_IMG.door.x / SF_IMG.w, y: by + bh * SF_IMG.door.y / SF_IMG.h,
      w: bw * SF_IMG.door.w / SF_IMG.w, h: bh * SF_IMG.door.h / SF_IMG.h
    };
    var sign = { x: bx + (bw - signW) / 2, y: by - signH + bh * 0.018, w: signW, h: signH };
    /* 작은 입간판(A-frame) — 기존 1.95배 크기 유지(건물 폭의 23.4% · 세로 0.667 비율)
       · 하단(재방문 배너/버튼) 위로 절대 넘지 않음 · 건물 바닥보다 8px 아래(보도)에 살짝 내려섬 */
    var safeBottom = Math.min(sfSafeTopCss() - 6, gy + 8 * px);
    var afW = bw * 0.234, afH = afW * SF_IMG.frameH / SF_IMG.frameW, leg = afW * 0.085;
    var afX = Math.max(4, bx - bw * 0.022);
    var af = { x: afX, y: safeBottom - leg - afH, w: afW, h: afH, leg: leg, bottom: safeBottom };
    return { W: W, H: H, px: px, ah: ah, gy: gy, bw: bw, bh: bh, bx: bx, by: by, win: win, door: door, sign: sign, af: af, safeBottom: safeBottom, topEdge: topEdge, botEdge: botEdge, blockH: blockH };
  }

  function sfEnsureImages() {
    if (sf.imgsReady) return Promise.resolve();
    var list = [
      ['building', './' + SF_IMG.src],
      ['frame', './' + SF_IMG.frameSrc]
    ];
    if (signboardSrc()) list.push(['poster', signboardSrc()]);
    var jobs = list.map(function (it) {
      return loadImage(it[1]).then(function (img) { sf.imgs[it[0]] = img; }).catch(function () {});
    });
    jobs.push(sfNpcImg(0).then(function (img) { if (img) sf.imgs['npc0'] = img; }));
    jobs.push(sfNpcImg(1).then(function (img) { if (img) sf.imgs['npc1'] = img; }));
    return Promise.all(jobs).then(function () { sf.imgsReady = true; });
  }
  /* v3.3 · 입간판 사진 · NPC 이미지를 바꿨을 때 외관 이미지 다시 로드 (v3.4: 테마 색 캐시도 비움) */
  function sfReloadImages() {
    sf.imgsReady = false; sf.imgs = {}; sf._bldCache = {}; sf._frmCache = {};
    return sfEnsureImages().then(function () {
      sfBuildStatic();
    });
  }
  /* ════════════════════════════════════════════════════════
     v3.5 · 외관·입간판 테마 팔레트 (HSL 회전 전면 대체 · 영역별 휘도 보존 리컬러)
     · 어닝(테마 색 × 흰 줄) · 벽돌 벽 · 우드 문/창틀/화분 · 윗 트림 · 바닥 그림자/화분
     · 초록 잎/흰 꽃 · 창문 투명 홈 · 따뜻한 램프/유리 불빛 · 업로드 사진은 100% 원본 보존
     ════════════════════════════════════════════════════════ */
  function sfHexRgb(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0];
  }
  function sfRgbToHue(r, g, b, mx, ch) {
    if (ch <= 0) return 0;
    var hh;
    if (mx === r) hh = ((g - b) / ch) % 6;
    else if (mx === g) hh = (b - r) / ch + 2;
    else hh = (r - g) / ch + 4;
    hh *= 60; if (hh < 0) hh += 360;
    return hh;
  }
  function sfRecolorStorefront(img, pal) {
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var c2 = cv.getContext('2d', { willReadFrequently: true }); c2.drawImage(img, 0, 0);
    if (!pal) return cv;
    var im = c2.getImageData(0, 0, w, h); var d = im.data;
    var deep = sfHexRgb(pal.deep), brick = sfHexRgb(pal.brick), awning = sfHexRgb(pal.awning),
        awningL = sfHexRgb(pal.awningL), trim = sfHexRgb(pal.trim), wood = sfHexRgb(pal.wood), shadow = sfHexRgb(pal.shadow);
    function put(i, c, f) {
      d[i] = Math.max(0, Math.min(255, Math.round(c[0] * f)));
      d[i + 1] = Math.max(0, Math.min(255, Math.round(c[1] * f)));
      d[i + 2] = Math.max(0, Math.min(255, Math.round(c[2] * f)));
    }
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var i = (y * w + x) * 4;
        if (d[i + 3] === 0) continue;
        var r = d[i], g = d[i + 1], b = d[i + 2];
        var mx = Math.max(r, g, b), mn = Math.min(r, g, b), ch = mx - mn;
        var lum = 0.299 * r + 0.587 * g + 0.114 * b;
        var sat = mx > 0 ? ch / mx : 0;
        var hue = sfRgbToHue(r, g, b, mx, ch);
        /* 1) 초록 잎·줄기 — 원본 보존 */
        if (hue >= 58 && hue <= 185 && sat >= 0.10 && mx >= 56) continue;
        /* 2) 흰 꽃·흰 하이라이트 — 원본 보존 */
        if (lum >= 235 && sat <= 0.085) continue;
        /* 3) 따뜻한 램프 불빛·문 유리 — 원본 보존 */
        if (hue >= 27 && hue <= 57 && lum >= 182 && sat >= 0.08) continue;
        var warm = (hue <= 46 || hue >= 330);
        /* 4) 어두운 외곽선 → 테마 딥 톤 (휘도차 보존) */
        if (lum < 104 && warm && sat >= 0.08) {
          var fo = lum <= 92 ? Math.max(0.72, lum / 92) : 1 + 0.28 * (lum - 92) / 12;
          put(i, deep, Math.max(0.72, Math.min(1.24, fo)));
          continue;
        }
        /* 5) 우드 — 문(유리 제외)·창틀·화분 상자 */
        var inDoor = (x >= 496 && x <= 689 && y >= 200 && y <= 676);
        var inWin = (x >= 94 && x <= 447 && y >= 204 && y <= 479);
        var inPlanter = (x >= 84 && x <= 464 && y >= 478 && y <= 537);
        if (inDoor || inWin || inPlanter) {
          put(i, wood, Math.max(0.30, Math.min(1.75, lum / 150)));
          continue;
        }
        /* 6) 바닥 그림자·화분(하단 모서리/하단 띠) */
        if (y >= 545 && (x <= 112 || x >= 640 || y >= 626) && lum >= 130 && lum <= 235 && warm &&
            (sat <= 0.26 || (sat <= 0.36 && lum <= 200))) {
          put(i, shadow, Math.max(0.60, Math.min(1.35, lum / 185)));
          continue;
        }
        /* 7) 어닝 밴드 (y < 198) — 윗 트림 / 테마 줄무늬 / 흰 줄 */
        if (y < 198) {
          if (y < 64 && sat <= 0.34) { put(i, trim, Math.max(0.60, Math.min(1.20, lum / 226))); continue; }
          if (hue >= 305 && hue <= 355 && sat >= 0.20) { put(i, awning, Math.max(0.60, Math.min(1.30, lum / 176))); continue; }
          put(i, awningL, Math.max(0.60, Math.min(1.20, lum / 235.6)));
          continue;
        }
        /* 8) 나머지 = 벽돌 벽 (드로잉 음영 유지) */
        put(i, brick, Math.max(0.60, Math.min(1.14, lum / 235)));
      }
    }
    c2.putImageData(im, 0, 0);
    return cv;
  }
  /* 입간판 칠판 프레임(sign_frame.png) 테마 팔레트 — 안쪽 칠판=signboardBg · 프레임=signboardBorder · 외곽선=딥 톤 */
  function sfRecolorFrameCanvas(img, theme) {
    var art = themeArt(theme);
    var pal = art.sfPal || { deep: '#5C4246' };
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var c2 = cv.getContext('2d', { willReadFrequently: true }); c2.drawImage(img, 0, 0);
    var im = c2.getImageData(0, 0, w, h); var d = im.data;
    var deep = sfHexRgb(pal.deep), bg = sfHexRgb(art.signboardBg || '#545058'), border = sfHexRgb(art.signboardBorder || '#E3C8B6');
    function put(i, c, f) {
      d[i] = Math.max(0, Math.min(255, Math.round(c[0] * f)));
      d[i + 1] = Math.max(0, Math.min(255, Math.round(c[1] * f)));
      d[i + 2] = Math.max(0, Math.min(255, Math.round(c[2] * f)));
    }
    for (var i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      var r = d[i], g = d[i + 1], b = d[i + 2];
      var mx = Math.max(r, g, b), mn = Math.min(r, g, b), ch = mx - mn;
      var lum = 0.299 * r + 0.587 * g + 0.114 * b;
      var sat = mx > 0 ? ch / mx : 0;
      if (lum < 62 && ch <= 24) { /* 외곽선 → 딥 톤 */
        put(i, deep, Math.max(0.80, Math.min(1.28, 0.80 + 0.45 * lum / 80)));
      } else if (sat < 0.16 && lum < 112) { /* 칠판 안쪽 → 테마 배경 */
        put(i, bg, 1);
      } else { /* 나무 프레임 + 하이라이트 → 테마 테두리 */
        put(i, border, Math.max(0.80, Math.min(1.14, lum / 218)));
      }
    }
    c2.putImageData(im, 0, 0);
    return cv;
  }
  function sfThemeBuilding(theme) {
    var img = sf.imgs.building; if (!img) return null;
    var art = ART_THEME[theme] || ART_THEME.strawberry;
    if (!art.sfPal) return img; /* 딸기 밀크(기본) = 원본 그대로 */
    if (!sf._bldCache) sf._bldCache = {};
    if (sf._bldCache[theme]) return sf._bldCache[theme];
    var out = sfRecolorStorefront(img, art.sfPal);
    sf._bldCache = {}; sf._bldCache[theme] = out; /* 모바일 메모리 절약: 최근 테마 1개만 캐시 */
    return out;
  }
  function sfThemeFrame(theme) {
    var img = sf.imgs.frame; if (!img) return null;
    if (!sf._frmCache) sf._frmCache = {};
    if (sf._frmCache[theme]) return sf._frmCache[theme];
    var out = sfRecolorFrameCanvas(img, theme);
    sf._frmCache = {}; sf._frmCache[theme] = out; /* 최근 테마 1개만 캐시 */
    return out;
  }

  function sfBuildStatic() {
    var c = el('storefrontCanvas');
    if (!c) return;
    sfEnsureSize();
    var L = sfLayout();
    if (!L) return;
    sf.layout = L;
    sf.art = true;
    sf.bgTheme = currentTheme();
    sfBgTheme = sf.bgTheme;
    sf.hit = { x: L.door.x - 4, y: L.door.y - 4, w: L.door.w + 8, h: L.door.h + 8 };
    sf.doorArt = L.door;
    sf.sign = { x: L.af.x, y: L.af.y, w: L.af.w, h: L.af.h, leg: L.af.leg, bottom: L.af.y + L.af.h + L.af.leg, scale: L.af.w / (L.bw * 0.12) };
    if (state.screen === 'entrance') drawStorefront(performance.now());
  }

  /* ── 구름 (부드러운 원 5개 합성) ── */
  function sfCloud(ctx, cx, cy, s, fill, shade) {
    ctx.save();
    ctx.fillStyle = shade || 'rgba(0,0,0,0.06)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4 * s, 38 * s, 18 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = fill || '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 36 * s, 17 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx - 26 * s, cy + 4 * s, 20 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 27 * s, cy + 5 * s, 22 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 8 * s, cy - 10 * s, 22 * s, 15 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx - 12 * s, cy - 5 * s, 18 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function sfStar4(ctx, x, y, r, color, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      var rad = (i % 2 === 0) ? r : r * 0.34;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* ── 하늘·언덕·보도 ── */
  function drawSfBackdrop(ctx, L, th, t) {
    var W = L.W, H = L.H, gy = L.gy;
    var compact = W < 520;
    var g = ctx.createLinearGradient(0, 0, 0, gy);
    g.addColorStop(0, th.sky[0]); g.addColorStop(0.52, th.sky[1]); g.addColorStop(1, th.sky[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, gy + 3);
    // 해 + 은은한 빛무리
    var sunX = compact ? W - 56 : W - Math.max(96, W * 0.11);
    var sunY = compact ? 86 : Math.max(74, L.by * 0.42);
    var sr = compact ? 25 : 32;
    var rg = ctx.createRadialGradient(sunX, sunY, sr * 0.4, sunX, sunY, sr * 3.1);
    rg.addColorStop(0, th.sunGlow); rg.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(sunX, sunY, sr * 3.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = th.sun; ctx.beginPath(); ctx.arc(sunX, sunY, sr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(sunX - sr * 0.3, sunY - sr * 0.32, sr * 0.34, 0, Math.PI * 2); ctx.fill();
    // 구름
    if (compact) {
      sfCloud(ctx, W * 0.17, 112, 0.62, '#FFFFFF', th.cloudShade);
      sfCloud(ctx, W * 0.80, 172, 0.42, '#FFFFFF', th.cloudShade);
      sfCloud(ctx, W * 0.34, 238, 0.5, '#FFFFFF', th.cloudShade);
    } else {
      sfCloud(ctx, W * 0.08, 68, 0.58, '#FFFFFF', th.cloudShade);
      sfCloud(ctx, W * 0.93, 86, 0.46, '#FFFFFF', th.cloudShade);
      sfCloud(ctx, W * 0.33, 46, 0.34, '#FFFFFF', th.cloudShade);
    }
    // 먼 언덕 (건물 뒤 좌우로 살짝)
    ctx.save();
    ctx.fillStyle = th.hill2;
    ctx.beginPath(); ctx.ellipse(L.bx + L.bw * 0.02, gy + 6, L.bw * 0.40, Math.min(70, L.bh * 0.20), 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(L.bx + L.bw * 1.02, gy + 6, L.bw * 0.40, Math.min(84, L.bh * 0.24), 0, Math.PI, 0); ctx.fill();
    ctx.restore();
    // 보도
    ctx.fillStyle = th.walk; ctx.fillRect(0, gy, W, H - gy);
    ctx.fillStyle = th.walkHi; ctx.fillRect(0, gy, W, 3);
    ctx.strokeStyle = th.walkLine; ctx.lineWidth = 1.3; ctx.globalAlpha = 0.8;
    for (var ry = gy + 26, row = 0; ry < H + 30; ry += 26, row++) {
      ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(W, ry); ctx.stroke();
      for (var rx = (row % 2 ? 0 : 30); rx < W; rx += 60) {
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx, Math.min(H, ry + 26)); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    // 건물 아래 부드러운 그림자
    ctx.save();
    ctx.fillStyle = 'rgba(110,70,75,0.14)';
    ctx.beginPath(); ctx.ellipse(W / 2, gy + 5, L.bw * 0.50, Math.max(6, L.bh * 0.022), 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /* ── 외관 건물 + 간판 + 창문 + 입간판 ── */
  function drawSfBuilding(ctx, L, theme) {
    var img = sfThemeBuilding(theme);
    ctx.save();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    if (img) ctx.drawImage(img, 0, 0, SF_IMG.w, SF_IMG.h, L.bx, L.by, L.bw, L.bh);
    else {
      var P = pixPalette();
      ctx.fillStyle = P.accentXL; rr(ctx, L.bx, L.by, L.bw, L.bh, 14); ctx.fill();
    }
    ctx.restore();
  }

  function drawSfWindow(ctx, L, t, th) {
    var w = L.win;
    if (!w || w.w <= 0) return;
    ctx.save();
    rr(ctx, w.x, w.y, w.w, w.h, Math.max(2, w.h * 0.03)); ctx.clip();
    // 실내 배경 (따뜻한 조명 그라데이션)
    var g = ctx.createLinearGradient(0, w.y, 0, w.y + w.h);
    g.addColorStop(0, th.winTop); g.addColorStop(1, th.winBottom);
    ctx.fillStyle = g; ctx.fillRect(w.x, w.y, w.w, w.h);
    // 하단 벽지 띠 + 선반
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(w.x, w.y + w.h * 0.76, w.w, Math.max(1.5, w.h * 0.02));
    ctx.fillStyle = th.winShelf; ctx.globalAlpha = 0.5;
    ctx.fillRect(w.x, w.y + w.h * 0.80, w.w, Math.max(1.5, w.h * 0.025));
    ctx.globalAlpha = 1;
    // 펜던트 램프 2개
    [0.20, 0.80].forEach(function (u) {
      var lx = w.x + w.w * u, ly = w.y + w.h * 0.13;
      ctx.strokeStyle = th.winShelf; ctx.globalAlpha = 0.65; ctx.lineWidth = Math.max(1, w.h * 0.012);
      ctx.beginPath(); ctx.moveTo(lx, w.y); ctx.lineTo(lx, ly); ctx.stroke();
      ctx.globalAlpha = 1;
      var lg = ctx.createRadialGradient(lx, ly + w.h * 0.05, 1, lx, ly + w.h * 0.05, w.h * 0.24);
      lg.addColorStop(0, th.winGlow); lg.addColorStop(1, 'rgba(255,236,170,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly + w.h * 0.05, w.h * 0.24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = th.winLamp; ctx.beginPath(); ctx.arc(lx, ly + w.h * 0.045, Math.max(2, w.h * 0.042), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = th.winShelf; ctx.beginPath(); ctx.ellipse(lx, ly, Math.max(3, w.h * 0.065), Math.max(1.6, w.h * 0.028), 0, Math.PI, 0); ctx.fill();
    });
    // 반짝임 입자
    ctx.fillStyle = '#FFFFFF';
    for (var i2 = 0; i2 < 4; i2++) {
      var tw = (t * 0.55 + i2 * 0.37) % 1;
      if (tw < 0.5) {
        ctx.globalAlpha = (1 - tw / 0.5) * 0.85;
        var sx = w.x + w.w * [0.12, 0.88, 0.5, 0.66][i2], sy = w.y + w.h * [0.20, 0.32, 0.16, 0.52][i2];
        ctx.beginPath(); ctx.arc(sx, sy, Math.max(1.1, w.h * 0.011), 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    // 창문 속 캐릭터 (창문 유리 안쪽으로 단단히 클립 — 이미지를 올리면 표시, 공란이면 빈 창)
    var onlyOne = charCount() === 1;
    var nh = w.h * (onlyOne ? 0.86 : 0.80);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    function drawOne(img, key, u) {
      if (!img) return;
      var c = getCrop(key, img);
      var nw = nh * (c.sw / c.sh);
      ctx.drawImage(img, c.sx, c.sy, c.sw, c.sh, w.x + w.w * u - nw / 2, w.y + w.h - nh - w.h * 0.01, nw, nh);
    }
    if (onlyOne) drawOne(sf.imgs.npc0, 'sfnpc0', 0.5);
    else { drawOne(sf.imgs.npc0, 'sfnpc0', 0.42); drawOne(sf.imgs.npc1, 'sfnpc1', 0.80); }
    // 유리 반사 하이라이트
    var sg = ctx.createLinearGradient(w.x, w.y, w.x + w.w * 0.75, w.y + w.h);
    sg.addColorStop(0, 'rgba(255,255,255,0.22)'); sg.addColorStop(0.35, 'rgba(255,255,255,0.04)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg; ctx.fillRect(w.x, w.y, w.w, w.h);
    // 창문 안쪽 테두리 음영
    ctx.strokeStyle = 'rgba(96,58,62,0.38)'; ctx.lineWidth = Math.max(2, w.h * 0.02);
    rr(ctx, w.x, w.y, w.w, w.h, Math.max(2, w.h * 0.03)); ctx.stroke();
    ctx.restore();
  }

  function drawSfDoor(ctx, L, t, th) {
    var d = L.door; if (!d) return;
    ctx.save();
    rr(ctx, d.x + d.w * 0.06, d.y + d.h * 0.04, d.w * 0.88, d.h * 0.93, Math.max(4, d.w * 0.10)); ctx.clip();
    // 평상시 작은 반짝임 (문 앞 — 눌러서 들어가요)
    var tw = (t * 0.5) % 1;
    if (tw < 0.4) {
      ctx.globalAlpha = (1 - tw / 0.4) * 0.9;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(d.x + d.w * 0.30, d.y + d.h * 0.20 + tw * 10, Math.max(1.8, d.w * 0.035), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (sf.door > 0.001) {
      var open = easeInOut(sf.door);
      var gg = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
      gg.addColorStop(0, 'rgba(255,250,225,' + (0.15 + 0.85 * open).toFixed(3) + ')');
      gg.addColorStop(1, 'rgba(255,236,180,' + (0.25 + 0.75 * open).toFixed(3) + ')');
      ctx.fillStyle = gg; ctx.fillRect(d.x, d.y, d.w, d.h);
    }
    ctx.restore();
  }

  /* 상단 간판 (크림 판넬 × 테마 색 테두리 · 카페 제목/부제) */
  function drawSfTopSign(ctx, L, th) {
    var meta = state.meta || DEFAULT_META;
    var s = L.sign;
    ctx.save();
    ctx.fillStyle = 'rgba(90,50,60,0.16)';
    rr(ctx, s.x + 3, s.y + 5, s.w, s.h, s.h * 0.26); ctx.fill();
    ctx.fillStyle = th.signLine;
    rr(ctx, s.x - Math.max(2.5, s.h * 0.045), s.y - Math.max(2.5, s.h * 0.045), s.w + Math.max(5, s.h * 0.09), s.h + Math.max(5, s.h * 0.09), s.h * 0.30); ctx.fill();
    ctx.fillStyle = th.signCream;
    rr(ctx, s.x, s.y, s.w, s.h, s.h * 0.25); ctx.fill();
    // 안쪽 점선 장식
    ctx.strokeStyle = th.signLine; ctx.lineWidth = Math.max(1.4, s.h * 0.026);
    ctx.setLineDash([Math.max(4, s.h * 0.13), Math.max(3, s.h * 0.09)]);
    rr(ctx, s.x + s.h * 0.17, s.y + s.h * 0.14, s.w - s.h * 0.34, s.h * 0.72, s.h * 0.18); ctx.stroke();
    ctx.setLineDash([]);
    // 양쪽 하트
    ctx.fillStyle = th.signLine;
    heartPath(ctx, s.x + s.h * 0.44, s.y + s.h * 0.5, s.h * 0.15); ctx.fill();
    heartPath(ctx, s.x + s.w - s.h * 0.44, s.y + s.h * 0.5, s.h * 0.15); ctx.fill();
    // 제목 · 부제
    var title = meta.title || DEFAULT_META.title;
    var sub = meta.subtitle || '';
    var maxW = s.w - s.h * 1.55;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var tsz = Math.max(12, Math.round(s.h * 0.36));
    ctx.font = '800 ' + tsz + 'px ' + PIXF;
    while (ctx.measureText(title).width > maxW && tsz > 8) { tsz -= 1; ctx.font = '800 ' + tsz + 'px ' + PIXF; }
    ctx.fillStyle = th.signInk;
    ctx.fillText(title, s.x + s.w / 2, s.y + s.h * (sub ? 0.39 : 0.52) + 1);
    if (sub) {
      var ssz = Math.max(8, Math.round(s.h * 0.165));
      ctx.font = '700 ' + ssz + 'px ' + PIXF9;
      while (ctx.measureText(sub).width > maxW && ssz > 6) { ssz -= 1; ctx.font = '700 ' + ssz + 'px ' + PIXF9; }
      ctx.fillStyle = th.signSub;
      ctx.fillText(sub, s.x + s.w / 2, s.y + s.h * 0.72 + 0.5);
    }
    ctx.restore();
  }

  /* 입간판 문구 자동 맞춤 — 어절(공백) 줄바꿈 · 최대 줄 수 · 글자 크기 자동 축소 */
  function sfFitSignText(ctx, text, maxW, maxH, maxLines) {
    var best = null;
    var words = String(text || '').trim().split(/\s+/).filter(Boolean);
    var start = Math.max(8, Math.min(72, Math.floor(maxH / 1.12)));
    for (var sz = start; sz >= 7; sz--) {
      ctx.font = '800 ' + sz + 'px ' + PIXF;
      /* 어절(단어) 중간에서 절대 끊지 않는다: 모든 단어가 한 줄 폭 안에 들어와야 후보로 인정 */
      var wordsOk = true;
      for (var wi = 0; wi < words.length; wi++) {
        if (ctx.measureText(words[wi]).width > maxW + 0.01) { wordsOk = false; break; }
      }
      var lines = wordsOk ? wrapWords(ctx, text, maxW, maxLines) : wrapWords(ctx, text, maxW, maxLines);
      var lh = Math.max(sz + 1, Math.round(sz * 1.12));
      var widthOk = wordsOk;
      for (var i = 0; i < lines.length; i++) if (ctx.measureText(lines[i]).width > maxW + 0.01) { widthOk = false; break; }
      var trunc = lines.length > 0 && /…$/.test(lines[lines.length - 1]) && !/…$/.test(text);
      var cand = { sz: sz, lines: lines, lh: lh, h: lines.length * lh, trunc: trunc, wordsOk: wordsOk };
      if (widthOk && !trunc && cand.h <= maxH) return cand;
      best = cand;
    }
    if (best) return best;
    return { sz: 7, lines: [text], lh: 8, h: 8, trunc: false };
  }

  /* 작은 입간판 — 사용자가 직접 그린 칠판 프레임 파츠 + 입간판 사진 + 편집 문구 */
  function drawSfSignboardAF(ctx, L, t, th, theme) {
    var af = L.af; if (!af) return;
    var fw = af.w, fh = af.h;
    ctx.save();
    // 바닥 그림자
    ctx.fillStyle = 'rgba(90,55,60,0.20)';
    ctx.beginPath(); ctx.ellipse(af.x + fw / 2, af.y + fh + af.leg - 0.5, fw * 0.44, Math.max(3, fw * 0.055), 0, 0, Math.PI * 2); ctx.fill();
    // 나무 다리 2개
    var legW = Math.max(2.5, fw * 0.062);
    ctx.fillStyle = th.woodLeg || '#7A5648';
    rr(ctx, af.x + fw * 0.14 - legW / 2, af.y + fh - 2, legW, af.leg + 2, 1.5); ctx.fill();
    rr(ctx, af.x + fw * 0.86 - legW / 2, af.y + fh - 2, legW, af.leg + 2, 1.5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(af.x + fw * 0.14 - legW / 2 + 1, af.y + fh, Math.max(1, legW * 0.32), af.leg);
    ctx.fillRect(af.x + fw * 0.86 - legW / 2 + 1, af.y + fh, Math.max(1, legW * 0.32), af.leg);
    // 판넬 그림자 + 칠판 프레임 파츠 (테마 색으로 은은하게 변환)
    ctx.fillStyle = 'rgba(70,45,55,0.22)';
    rr(ctx, af.x + 2.5, af.y + 3, fw, fh, fw * 0.07); ctx.fill();
    var fimg = sfThemeFrame(theme);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    if (fimg) ctx.drawImage(fimg, 0, 0, SF_IMG.frameW, SF_IMG.frameH, af.x, af.y, fw, fh);
    else {
      ctx.fillStyle = th.signCream; rr(ctx, af.x, af.y, fw, fh, fw * 0.07); ctx.fill();
      ctx.fillStyle = '#545058'; rr(ctx, af.x + fw * 0.085, af.y + fh * 0.065, fw * 0.83, fh * 0.87, 4); ctx.fill();
    }
    // 칠판 안쪽(패딩 안) 영역
    var inr = {
      x: af.x + fw * (SF_IMG.frameInner.x / SF_IMG.frameW),
      y: af.y + fh * (SF_IMG.frameInner.y / SF_IMG.frameH),
      w: fw * (SF_IMG.frameInner.w / SF_IMG.frameW),
      h: fh * (SF_IMG.frameInner.h / SF_IMG.frameH)
    };
    ctx.save();
    rr(ctx, inr.x + 1, inr.y + 1, inr.w - 2, inr.h - 2, Math.max(3, inr.w * 0.05)); ctx.clip();
    var pad = Math.max(3, inr.w * 0.085);
    var cx0 = inr.x + pad, cy0 = inr.y + pad, cw = inr.w - pad * 2, chh = inr.h - pad * 2;
    // ── 포스터 사진 (4:5 · 패딩 안 위쪽 중앙) — 업로드 원본 색 그대로
    var photoW = Math.min(cw, chh * 0.56 * 0.8);
    var photoH = photoW / 0.8;
    var px0 = cx0 + (cw - photoW) / 2, py0 = cy0;
    ctx.fillStyle = th.signCream || '#FFF6EA';
    rr(ctx, px0 - Math.max(1.8, photoW * 0.045), py0 - Math.max(1.8, photoW * 0.045), photoW + Math.max(3.6, photoW * 0.09), photoH + Math.max(3.6, photoW * 0.09), Math.max(2.5, photoW * 0.085)); ctx.fill();
    ctx.save();
    rr(ctx, px0, py0, photoW, photoH, Math.max(2, photoW * 0.05)); ctx.clip();
    if (sf.imgs.poster) {
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      drawCover(ctx, sf.imgs.poster, px0, py0, photoW, photoH);
    } else {
      /* v5.0 · 빈 슬롯 — 깔끔한 점선 프레임 + 안내 문구 (사진 올리면 즉시 표시) */
      ctx.fillStyle = th.signCream || '#FFF6EA'; ctx.fillRect(px0, py0, photoW, photoH);
      ctx.save();
      ctx.strokeStyle = th.signLine || '#F6A8C0'; ctx.lineWidth = Math.max(1, photoW * 0.028);
      ctx.setLineDash([Math.max(2, photoW * 0.07), Math.max(2, photoW * 0.05)]);
      rr(ctx, px0 + photoW * 0.09, py0 + photoH * 0.09, photoW * 0.82, photoH * 0.82, Math.max(2, photoW * 0.05)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = th.signSub || '#C2597B';
      ctx.font = '800 ' + Math.max(4, Math.round(photoW * 0.17)) + 'px ' + PIXF;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('PHOTO', px0 + photoW / 2, py0 + photoH / 2 - photoW * 0.05);
      ctx.font = '700 ' + Math.max(4, Math.round(photoW * 0.12)) + 'px ' + PIXF9;
      ctx.fillText('＋', px0 + photoW / 2, py0 + photoH / 2 + photoW * 0.15);
      ctx.restore();
    }
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = th.signLine || '#F6A8C0'; ctx.lineWidth = Math.max(1, photoW * 0.028);
    rr(ctx, px0, py0, photoW, photoH, Math.max(2, photoW * 0.05)); ctx.stroke();
    ctx.restore();
    // ── 문구 (어절 줄바꿈 · 자동 축소 — 패딩 안, 아래 테두리 절대 넘침 0)
    var gap = chh * 0.035;
    var ty0 = py0 + photoH + gap;
    var tyH = Math.max(8, cy0 + chh - ty0);
    var txt = signboardTextVal();
    var fit = sfFitSignText(ctx, txt, cw, tyH, 3);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 ' + fit.sz + 'px ' + PIXF;
    var blockH = fit.lines.length * fit.lh;
    // 너무 큰 폴백도 tyH 안으로 강제 클램프 (아래 테두리 침범 방지)
    var sy0 = ty0 + Math.max(0, (tyH - blockH) / 2) + fit.lh / 2;
    var maxBottom = ty0 + tyH;
    ctx.save();
    rr(ctx, cx0 - 1, ty0 - 1, cw + 2, tyH + 2, 3); ctx.clip();
    /* v3.5 · 문구 색 = 테마 signboardTextColor (칠판 배경과 대비 확보) · 그림자는 배경 밝기에 따라 */
    var bgRgb = sfHexRgb(th.signboardBg || '#545058');
    var bgLum = 0.299 * bgRgb[0] + 0.587 * bgRgb[1] + 0.114 * bgRgb[2];
    var txtShadow = bgLum > 165 ? 'rgba(60,45,50,0.14)' : 'rgba(255,255,255,0.20)';
    ctx.fillStyle = txtShadow;
    fit.lines.forEach(function (ln, i) {
      var ly = Math.min(sy0 + i * fit.lh, maxBottom - fit.lh / 2);
      ctx.fillText(ln, cx0 + cw / 2 + Math.max(0.6, fit.sz * 0.045), ly + Math.max(0.6, fit.sz * 0.045));
    });
    ctx.fillStyle = th.signboardTextColor || th.signText || '#FFF7F1';
    fit.lines.forEach(function (ln, i) {
      var ly = Math.min(sy0 + i * fit.lh, maxBottom - fit.lh / 2);
      ctx.fillText(ln, cx0 + cw / 2, ly);
    });
    ctx.restore();
    ctx.restore();
    // 칠판 안쪽 얇은 하이라이트 라인
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1;
    rr(ctx, af.x + fw * 0.07, af.y + fh * 0.055, fw * 0.86, fh * 0.89, Math.max(3, fw * 0.05)); ctx.stroke();
    ctx.restore();
  }

  function drawSfSparkles(ctx, L, t, th) {
    var W = L.W, by = L.by;
    var spots = [[0.11, 0.62, 6.5], [0.90, 1.05, 5], [0.26, 1.5, 7.5], [0.74, 0.34, 5.5], [0.55, 1.78, 6]];
    for (var i = 0; i < spots.length; i++) {
      var x = W * spots[i][0], y = 40 + by * spots[i][1];
      if (y > L.by - 4 && y < L.sign.y + L.sign.h) continue;
      var tw = 0.5 + 0.5 * Math.sin(t * 1.9 + i * 1.7);
      if (tw < 0.22) continue;
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.6 * tw;
      sfStar4(ctx, x, y, spots[i][2] * (0.8 + 0.4 * tw), i % 2 ? '#FFFFFF' : (th.signLine || '#F6A8C0'), Math.sin(t * 0.8 + i) * 0.3);
      ctx.restore();
    }
  }

  function sfTick(now) {
    if (!sf.running) return;
    var dt = (now - sf.lastT) / 1000;
    if (!(dt > 0) || dt > 0.1) dt = 0.016;
    sf.lastT = now;
    sf.time += dt;
    if (sf.opening) sf.door = Math.min(1, sf.door + dt / 0.26);
    if (state.screen === 'entrance') drawStorefront(now);
    sf.raf = requestAnimationFrame(sfTick);
  }
  function startSfLoop() {
    if (sf.running) return;
    sf.running = true;
    sf.lastT = performance.now();
    sf.raf = requestAnimationFrame(sfTick);
  }
  function stopSfLoop() {
    sf.running = false;
    if (sf.raf) cancelAnimationFrame(sf.raf);
    sf.raf = 0;
  }

  function drawStorefront(now) {
    var c = el('storefrontCanvas');
    if (!c || !sf.cssW) return;
    var L = sf.layout || sfLayout();
    if (!L) return;
    var ctx = c.getContext('2d');
    var dpr = sf.dpr;
    var t = sf.time;
    var theme = currentTheme();
    var th = themeArt(theme);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, sf.cssW, sf.cssH);
    ctx.save();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    drawSfBackdrop(ctx, L, th, t);
    drawSfBuilding(ctx, L, theme);
    drawSfWindow(ctx, L, t, th);
    drawSfDoor(ctx, L, t, th);
    drawSfTopSign(ctx, L, th);
    // 입간판은 창문 캐릭터보다 나중(위)에 그려 캐릭터가 입간판을 절대 침범하지 않음
    drawSfSignboardAF(ctx, L, t, th, theme);
    drawSfSparkles(ctx, L, t, th);
    ctx.restore();
  }

  /* SSR 화이트 플래시 — 반짝임 파티클 생성 */
  function buildFlashSparkles(fx, fy) {
    var box = el('flashSparkles');
    if (!box) return;
    box.textContent = '';
    var glyphs = ['✦', '✧', '♡', '★', '✦', '✧'];
    var colors = ['#FFFFFF', '#FFE9A8', '#FFC3D8', '#BFE0FF', '#FFF3C4'];
    var vw = window.innerWidth, vh = window.innerHeight;
    var maxR = Math.sqrt(vw * vw + vh * vh) * 0.62;
    for (var i = 0; i < 26; i++) {
      var a = (i / 26) * Math.PI * 2 + (i % 3) * 0.25;
      var dist = maxR * (0.22 + ((i * 37) % 10) / 10 * 0.78);
      var s = document.createElement('span');
      s.className = 'flash-spark';
      s.textContent = glyphs[i % glyphs.length];
      s.style.left = fx + 'px';
      s.style.top = fy + 'px';
      s.style.setProperty('--dx', (Math.cos(a) * dist).toFixed(1) + 'px');
      s.style.setProperty('--dy', (Math.sin(a) * dist).toFixed(1) + 'px');
      s.style.setProperty('--rot', (60 + (i * 47) % 180) + 'deg');
      s.style.setProperty('--sz', (14 + (i * 13) % 24) + 'px');
      s.style.setProperty('--sz2', (1.1 + (i % 5) * 0.25).toFixed(2));
      s.style.setProperty('--d', ((i % 4) * 0.045) + 's');
      s.style.setProperty('--c', colors[i % colors.length]);
      box.appendChild(s);
    }
  }

  function startStorefrontEnter() {
    if (sf.busy) return;
    if (state.screen !== 'entrance') return;
    sf.busy = true;
    sf.opening = true;
    sf.door = 0.0001;
    var ov = el('flashOverlay');
    var hit = sf.hit || { x: sf.cssW / 2 - 20, y: sf.cssH * 0.6, w: 40, h: 80 };
    var fx = hit.x + hit.w / 2, fy = hit.y + hit.h * 0.45;
    ov.style.setProperty('--fx', fx + 'px');
    ov.style.setProperty('--fy', fy + 'px');
    buildFlashSparkles(fx, fy);
    ov.dataset.active = '1';
    setTimeout(function () { if (state.screen === 'entrance') ov.classList.add('run'); }, 150);
    setTimeout(function () {
      if (state.screen === 'entrance') showScreen('invite');
    }, 570);
    setTimeout(function () {
      ov.classList.remove('run');
      ov.dataset.active = '0';
      sf.busy = false; sf.opening = false; sf.door = 0;
      if (state.screen === 'invite') launchConfetti(34);
    }, 1180);
  }

  /* ─────────────────────────────────────────────
     5. 초대장
     ───────────────────────────────────────────── */
  function setStyledTitle(node, text) {
    if (!node) return;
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

  /* v3.1 · 재방문 안내 배너: 구간별 nowrap(어절·♡만 다음 줄로 떨어지지 않음) */
  function setRevisitBanner(node, v, av) {
    if (!node) return;
    if (v.nickname && (av.done || v.ticketNo)) {
      node.textContent = '';
      var parts = [];
      parts.push(v.nickname + '님, 다시 오셨네요!');
      if (v.ticketNo) parts.push('No.' + pad3(v.ticketNo) + ' 티켓 보관 중');
      if (av.done) parts.push('캐릭터 준비 완료 ♡');
      parts.forEach(function (t, i) {
        if (i > 0) node.appendChild(document.createTextNode(' · '));
        var sp = document.createElement('span');
        sp.className = 'rv-part';
        sp.textContent = t;
        node.appendChild(sp);
      });
      node.classList.remove('hidden');
    } else {
      node.classList.add('hidden');
    }
  }

  function renderEntrance() {
    var m = state.meta;
    var title = m.title || DEFAULT_META.title;
    document.title = title + ' · ONLINE SAENGKA';
    var sd = el('sfDates'); if (sd) sd.textContent = m.dates || '';
    var v = state.visitor || {};
    var av = normalizeAvatar(v.avatar);
    setRevisitBanner(el('entranceRevisit'), v, av);
    updateInviteState();
    /* v3.5 · 배너 표시 여부에 따라 외관 세로 중앙 재계산 */
    if (state.screen === 'entrance' && sf.art) sfBuildStatic();
  }

  /* v3.3 · 초대장 상단 작은 아이콘 = 기념 티켓 이미지(meta.ticketDesign.image)와 동기화 · 비었으면 점선 빈 슬롯 */
  function inviteEmblemSrc() {
    var td = normalizeTicketDesign(state.meta && state.meta.ticketDesign);
    return td.image || '';
  }
  function renderInviteEmblem() {
    var img = el('inviteEmblemImg');
    var empty = el('inviteEmblemEmpty');
    var src = inviteEmblemSrc();
    if (img) {
      if (src) { img.src = src; img.classList.remove('hidden'); }
      else { img.removeAttribute('src'); img.classList.add('hidden'); }
    }
    if (empty) empty.classList.toggle('hidden', !!src);
  }

  function renderInvite() {
    var m = state.meta;
    var title = m.title || DEFAULT_META.title;
    renderInviteEmblem();
    drawInviteAvatar();
    /* v3.5 · 다국어: 한국어 외 언어에서는 '에 초대합니다!' 접미어를 번역해 평문으로 (카페 제목은 원문 보존) */
    var itEl = el('inviteTitle');
    var i18nNow = window.SaengkaI18N;
    if (itEl && i18nNow && i18nNow.getLang() !== 'ko') {
      itEl.textContent = i18nNow.translateString(title + '에 초대합니다!');
    } else {
      setStyledTitle(itEl, title + '에 초대합니다!');
    }
    el('inviteSubtitle').textContent = m.subtitle || '';
    el('inviteWelcome').textContent = m.welcome || '';
    el('inviteDates').textContent = m.dates || '';
    el('inviteHost').textContent = '주최 · ' + (m.host || '');
    document.title = title + ' · ONLINE SAENGKA';
    updateInviteState();
  }

  function updateInviteState() {
    var v = state.visitor || {};
    var av = normalizeAvatar(v.avatar);
    var enterBtn = el('inviteEnterBtn');
    var revisit = el('inviteRevisit');
    if (enterBtn) enterBtn.textContent = av.done ? '카페 입장하기 →' : '캐릭터 꾸미고 입장 →';
    setRevisitBanner(revisit, v, av);
  }

  function onInviteEnter() {
    var av = normalizeAvatar(state.visitor.avatar);
    if (av.done) enterCafe();
    else openAvatarScreen('first');
  }

  /* ─────────────────────────────────────────────
     6. 입장 티켓 (캔버스 PNG)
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

    notifyOnlineMeta();
    if (window.SaengkaOnline && window.SaengkaOnline.refreshMe) window.SaengkaOnline.refreshMe();
    Promise.all([storage.saveMeta(state.meta), saveVisitor()])
      .then(function () { return buildTicketCanvas(nick, no); })
      .then(function (canvas) {
        state.ticket.canvas = canvas;
        state.ticket.dataUrl = canvas.toDataURL('image/png');
        showTicketIssued(state.ticket.dataUrl);
        updateAvatarTicketLink();
        renderEntrance();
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
    var topLabel = td.topLabel || meta.subtitle || TICKET_DESIGN_DEFAULTS.topLabel;
    var footer = td.footer || 'ADMIT ONE ♡';
    var prefix = td.numberPrefix || 'No.';

    rr(ctx, 0, 0, W, H, cut);
    ctx.fillStyle = '#FFFBF6';
    ctx.fill();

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

    rr(ctx, 14, 14, W - 28, H - 28, 34);
    ctx.strokeStyle = accentSoft;
    ctx.lineWidth = 3;
    ctx.stroke();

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

    /* v5.0 · 티켓 엠블럼 — 이미지를 올렸으면 그 사진, 없으면 점선 빈 슬롯(♡) */
    var emblemDrawn = false;
    if (td.image) {
      try {
        var emblem = await loadImage(td.image);
        ctx.save();
        ctx.beginPath();
        ctx.arc(126, 128, 64, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        drawCover(ctx, emblem, 62, 64, 128, 128);
        ctx.restore();
        emblemDrawn = true;
      } catch (e) { emblemDrawn = false; }
    }
    if (!emblemDrawn) {
      ctx.save();
      ctx.beginPath(); ctx.arc(126, 128, 64, 0, Math.PI * 2);
      ctx.fillStyle = rgbaStr(accent, 0.08); ctx.fill();
      ctx.setLineDash([9, 7]);
      ctx.strokeStyle = mixHex(accent, '#FFFFFF', 0.25); ctx.lineWidth = 4;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = rgbaStr(accent, 0.55);
      ctx.font = '800 52px ' + SANS;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('♡', 126, 124);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(126, 128, 64, 0, Math.PI * 2);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#3D2E2A';
    fitText(ctx, meta.title || DEFAULT_META.title, 210, 112, 556, '800', 44, 24, SERIF);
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
    ctx.fillText((window.SaengkaI18N && window.SaengkaI18N.t) ? window.SaengkaI18N.t('입장 티켓') : '입장 티켓', cx, 262);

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
    ctx.fillText('ONLINE SAENGKA', cx, 464);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = mixHex(accent, '#FFFFFF', 0.35);
    heartPath(ctx, 716, 96, 12); ctx.fill();
    ctx.fillStyle = '#A9C8EB';
    heartPath(ctx, 746, 84, 8); ctx.fill();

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
    closeAllZoneModals();
    state.tab = 'cafe';
    state.entered = true;
    showScreen('cafe');
    var nick = state.visitor.nickname;
    var cafeTitle = (state.meta && state.meta.title) || DEFAULT_META.title;
    /* v5.0 · 환영 문구는 카페 제목을 따라간다 (클린 템플릿 기본값: 최애 생일카페) */
    if (nick) toast(nick + '님, 어서 오세요! ' + cafeTitle + '에 온 걸 환영해요 ♡');
    else toast('어서 오세요! ' + cafeTitle + '에 온 걸 환영해요 ♡');
  }

  function goHome() {
    closeAllZoneModals();
    if (yt.mode !== 'closed' || yt.iframe) youtubeStop(true);
    closeBubbleBar();
    if (cafe.sit) cafe.sit = null;
    state.tab = 'cafe';
    state.entered = false;
    showScreen('entrance');
  }

  /* ─────────────────────────────────────────────
     7. 구역 모달 (하단 탭 제거 → 맵 안에서만 상호작용)
     ───────────────────────────────────────────── */
  var ZONE_MODAL_IDS = ['galleryModal', 'orderModal', 'luckyModal', 'yejeolModal', 'guestbookModal'];

  function closeAllZoneModals() {
    ZONE_MODAL_IDS.forEach(function (id) { var m = el(id); if (m) m.classList.add('hidden'); });
  }

  function openZoneModal(name) {
    if (!state.entered) return;
    if (name === 'standee') { openStandeePhoto(); return; }
    if (name === 'youtube') { openYoutubeModal(); return; }
    var id = name + 'Modal';
    var modal = el(id);
    if (!modal) return;
    closeAllZoneModals();
    state.tab = name;
    modal.classList.remove('hidden');
    syncBodyLock();
    cafe.keys = {}; cafe.joy.x = 0; cafe.joy.y = 0; cafe.path = []; cafe.pathGoal = null;
    if (name === 'gallery') renderGallery();
    if (name === 'order') { resetOrderPreview(); renderDrinks(); renderHolders(); renderCup(); renderShelf(); renderCookieOption(); updateOrderCta(); renderOrderPreview(); }
    if (name === 'lucky') { renderProbList(); renderDex(); }
    if (name === 'yejeol') { normalizePhotoSelection(); renderPhotoLayerDom(); renderBgOptions().then(function () { renderPhotoStage(); }); }
    if (name === 'guestbook') { renderGuestbook(); updateCakeUi(); renderCakeToppers(); }
    var sheet = modal.querySelector('.modal-sheet');
    if (sheet) sheet.scrollTop = 0;
  }

  function closeZoneModal() {
    closeAllZoneModals();
    state.tab = 'cafe';
    syncBodyLock();
    if (cafe.pendingDrinkBubble) {
      cafe.pendingDrinkBubble = false;
      if (currentHeldDrink()) setPlayerBubble('꿀꺽~ 맛있다! ♡', 3.2);
    }
    updateCafeHeader();
    if (state.screen === 'cafe' && state.entered) {
      cafe.lastT = performance.now();
      cafeEnsureSize();
      cafe._uiKey = '';
      cafeSyncZoneUi();
      drawCafe();
      drawMinimap();
    }
  }

  function bindZoneModals() {
    ZONE_MODAL_IDS.forEach(function (id) {
      var m = el(id);
      if (!m) return;
      m.addEventListener('click', function (e) { if (e.target === m) closeZoneModal(); });
      $$('[data-close-modal="' + id + '"]', m).forEach(function (b) {
        b.addEventListener('click', closeZoneModal);
      });
    });
  }

  /* ─────────────────────────────────────────────
     8. 전시 갤러리 + 라이트박스
     ───────────────────────────────────────────── */
  function renderGallery() {
    var grid = el('galleryGrid');
    if (!grid) return;
    grid.textContent = '';
    /* v5.0 · 공개 템플릿 기본 전시 0장 — 깔끔한 점선 빈 슬롯 안내 */
    if (!state.gallery.length) {
      var empty = document.createElement('div');
      empty.className = 'gallery-empty';
      empty.innerHTML = '<span class="slot-empty gallery-empty-frame" aria-hidden="true">🖼</span>' +
        '<p class="gallery-empty-title">아직 전시 사진이 없어요</p>' +
        '<p class="gallery-empty-desc">주인장 관리(⚙) → 전시·티켓에서 사진을 추가하면 여기와 카페 벽면 액자에 바로 걸려요 ♡</p>';
      grid.appendChild(empty);
    }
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
      img.draggable = false;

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
    /* v5.0 · 꾹 눌러 저장 방지 — 사진 컨테이너 위에 투명 보호층 + draggable=false */
    if (window.SaengkaProtect && window.SaengkaProtect.scan) window.SaengkaProtect.scan(grid);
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
     9. 주문 · 특전
     ───────────────────────────────────────────── */
  function renderDrinks() {
    var grid = el('drinkGrid');
    if (!grid) return;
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
        /* v3.5 · 선택된 음료를 다시 누르면 해제 — 쿠키만 단독 주문 가능 */
        state.order.drink = (state.order.drink === d.id) ? null : d.id;
        renderDrinks();
        renderCup();
        renderCookieOption();
        renderOrderPreview();
      });
      grid.appendChild(b);
    });
  }

  function renderHolders() {
    var box = el('holderOptions');
    if (!box) return;
    var list = holdersList();
    if (!list.some(function (h) { return h.id === state.order.holder; })) state.order.holder = list[0].id;
    box.textContent = '';
    list.forEach(function (h) {
      var b = document.createElement('button');
      b.type = 'button';
      var on = state.order.holder === h.id;
      b.className = 'holder-opt' + (on ? ' active' : '');
      b.dataset.holder = h.id;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.innerHTML = (h.img ? '<img src="' + assetUrl(h.img) + '" alt="" draggable="false">' : '<span class="holder-opt-empty slot-empty" aria-hidden="true">＋</span>') +
        '<span>' + esc(h.name) + '</span>';
      b.addEventListener('click', function () {
        state.order.holder = h.id;
        renderHolders();
        renderCup();
        renderOrderPreview();   /* v3.6 · 컵홀더 옵션 변경도 구매 전/후 잠금 판정에 반영 */
      });
      box.appendChild(b);
    });
  }

  function currentHolder() {
    var list = holdersList();
    for (var i = 0; i < list.length; i++) if (list[i].id === state.order.holder) return list[i];
    return list[0] || { id: 'holder1', name: '컵홀더', img: '' };
  }

  function renderCup() {
    var cup = el('cupPreview');
    if (!cup) return;
    cup.dataset.drink = state.order.drink || '';
    var holder = currentHolder();
    var sleeve = el('cupSleeve');
    if (sleeve) {
      var has = !!(holder && holder.img);
      sleeve.style.backgroundImage = has ? 'url("' + assetUrl(holder.img) + '")' : 'none';
      sleeve.classList.toggle('empty-slot', !has);
      sleeve.textContent = has ? '' : '컵홀더';
    }
  }

  /* ── v3.2 · 쿠키 옵션 (기본: 하트 쿠키 / 주최자 이미지 meta.cookieImg) ── */
  function renderCookieOption() {
    var btn = el('cookieOptBtn');
    if (!btn) return;
    var on = state.order.cookie !== false;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    paintCookieCanvas(el('cookieOptCanvas'), state.meta && state.meta.cookieImg, 0);
    var chip = document.querySelector('#orderModal .zone-head-right .count-chip');
    if (chip) chip.textContent = '전프레 ' + perksList().length + '종';
    updateOrderCta();
    renderOrderPreview();
  }

  /* ── v3.6 · 주문 미리보기 — 구매(주문 완료) 전에는 잠금 안내만, 주문 후에는 도크와 같은 consumption 양을 공유해 한 모금/한 입씩 감소 ──
     · 현재 선택(음료·컵홀더·쿠키)이 마지막으로 주문 완료한 세트와 같을 때만 '구매 후' → 미리보기 클릭 = 실제 한 모금/한 입
     · 새 옵션으로 선택을 바꾸거나 다시 주문하기 전에는 100% 잠금 상태 + 안내 문구(토스트 + 인라인 힌트) ── */
  var orderPreview = { drink: 100, cookie: 100 };
  var PREVIEW_LOCK_MSG = '주문하고 나면 한 입씩 먹을 수 있어요 ♡';
  function resetOrderPreview() { orderPreview.drink = 100; orderPreview.cookie = 100; }
  function previewPurchased() {
    var last = lastOrder();
    if (!last) return false;
    var hasDrink = !!state.order.drink;
    var hasCookie = state.order.cookie !== false;
    if (!!last.drink !== hasDrink) return false;
    if (!!last.cookie !== hasCookie) return false;
    if (hasDrink && (last.drink !== state.order.drink || (last.holder || 'holder1') !== state.order.holder)) return false;
    return true;
  }
  function updateOrderCta() {
    var hasDrink = !!state.order.drink;
    var hasCookie = state.order.cookie !== false;
    var none = !hasDrink && !hasCookie;
    var btn = el('orderBtn');
    if (btn) {
      btn.disabled = none;
      btn.textContent = none ? '음료 또는 쿠키를 선택해 주세요' : (hasDrink ? '주문하고 특전 받기 ☕' : '주문하고 특전 받기 🍪');
    }
    var hint = el('orderHint');
    if (hint) hint.classList.toggle('hidden', !none);
  }
  function renderOrderPreview(tapped) {
    var stage = el('cupStage');
    if (!stage) return;
    var hasDrink = !!state.order.drink;
    var hasCookie = state.order.cookie !== false;
    var purchased = previewPurchased();
    var cons = syncConsumption();
    /* 구매 전 = 항상 100% 잠금 / 구매 후 = 도크와 같은 consumption 값에 연동 */
    orderPreview.drink = purchased ? clamp(cons.drink, 0, 100) : 100;
    orderPreview.cookie = purchased ? clamp(cons.cookie, 0, 100) : 100;
    stage.classList.toggle('only-drink', hasDrink && !hasCookie);
    stage.classList.toggle('only-cookie', !hasDrink && hasCookie);
    stage.classList.toggle('both', hasDrink && hasCookie);
    stage.classList.toggle('empty-sel', !hasDrink && !hasCookie);
    stage.classList.toggle('locked', !purchased);
    var dBtn = el('cupPreviewBtn'), cBtn = el('cookiePreviewBtn');
    if (dBtn) {
      dBtn.classList.toggle('hidden', !hasDrink);
      dBtn.classList.toggle('locked', !purchased);
      dBtn.classList.toggle('empty', purchased && orderPreview.drink <= 0);
      dBtn.dataset.locked = purchased ? '0' : '1';
    }
    if (cBtn) {
      cBtn.classList.toggle('hidden', !hasCookie);
      cBtn.classList.toggle('locked', !purchased);
      cBtn.classList.toggle('empty', purchased && orderPreview.cookie <= 0);
      cBtn.dataset.locked = purchased ? '0' : '1';
    }
    if (hasDrink) {
      var cup = el('cupPreview');
      var lv = clamp(orderPreview.drink, 0, 100);
      if (cup) {
        cup.dataset.drink = state.order.drink;
        cup.dataset.level = String(lv);
        cup.classList.toggle('empty', lv <= 0);
        var holder = currentHolder();
        var sl = el('cupSleeve');
        if (sl) {
          var hasH = !!(holder && holder.img);
          sl.style.backgroundImage = hasH ? 'url("' + assetUrl(holder.img) + '")' : 'none';
          sl.classList.toggle('empty-slot', !hasH);
          sl.textContent = hasH ? '' : '컵홀더';
        }
        var dl = el('cupDrinkLiquid');
        if (dl) dl.style.top = (18 + 146 * (1 - lv / 100)) + 'px';
      }
      var tag = el('cupPreviewTag');
      if (tag) tag.textContent = lv > 0 ? ('한 모금 · ' + lv + '%') : '다 마셨어요! 클릭해 복원 ↻';
    }
    if (hasCookie) {
      var cLv = clamp(orderPreview.cookie, 0, 100);
      var bites = Math.round((100 - cLv) / 25);
      paintCookieCanvas(el('cookiePreviewCanvas'), state.meta && state.meta.cookieImg, bites);
      var ctag = el('cookiePreviewTag');
      if (ctag) ctag.textContent = cLv > 0 ? ('한 입 · ' + cLv + '%') : '다 먹었어요! 클릭해 복원 ↻';
    }
    var lockHint = el('previewLockHint');
    if (lockHint) lockHint.classList.toggle('hidden', purchased || (!hasDrink && !hasCookie));
    if (tapped) {
      var target = tapped === 'cookie' ? cBtn : dBtn;
      if (target) { target.classList.remove('tapped'); void target.offsetWidth; target.classList.add('tapped'); }
    }
  }
  function previewLockNotice(kind) {
    toast(PREVIEW_LOCK_MSG);
    var hint = el('previewLockHint');
    if (hint) hint.classList.remove('hidden');
    var target = kind === 'cookie' ? el('cookiePreviewBtn') : el('cupPreviewBtn');
    if (target) { target.classList.remove('tapped'); void target.offsetWidth; target.classList.add('tapped'); }
  }
  function onPreviewDrinkTap() {
    if (!state.order.drink) return;
    if (!previewPurchased()) { previewLockNotice('drink'); return; }
    var cons = syncConsumption();
    if (cons.drink <= 0) cons.drink = 100;
    else cons.drink = Math.max(0, cons.drink - 25);
    saveVisitor().catch(function (e) { console.warn(e); });
    notifyOnlinePresence();
    renderSnackDock();
    renderOrderPreview('drink');
    if (state.screen === 'cafe' && state.entered) drawCafe();
  }
  function onPreviewCookieTap() {
    if (state.order.cookie === false) return;
    if (!previewPurchased()) { previewLockNotice('cookie'); return; }
    var cons = syncConsumption();
    if (cons.cookie <= 0) cons.cookie = 100;
    else cons.cookie = Math.max(0, cons.cookie - 25);
    saveVisitor().catch(function (e) { console.warn(e); });
    notifyOnlinePresence();
    renderSnackDock();
    renderOrderPreview('cookie');
    if (state.screen === 'cafe' && state.entered) drawCafe();
  }

  function placeOrder() {
    /* v3.5 · 음료 없이 쿠키만 단독 주문 가능 (둘 다 해제 시에만 주문 불가) */
    var hasDrink = !!state.order.drink;
    var withCookie = state.order.cookie !== false;
    if (!hasDrink && !withCookie) {
      toast('음료 또는 하트 쿠키 중 하나 이상 선택해 주세요 ♡');
      updateOrderCta();
      return;
    }
    var drink = hasDrink ? (DRINKS.filter(function (d) { return d.id === state.order.drink; })[0] || DRINKS[1]) : null;
    var holder = currentHolder();
    var now = Date.now();
    var order = { id: 'o-' + now, drink: drink ? drink.id : null, holder: hasDrink ? holder.id : null, cookie: withCookie, at: now };
    state.visitor.orders = (state.visitor.orders || []).concat([order]).slice(-30);
    /* v3.6 · 새 주문(구매 완료) = 100% 새로 채움 → 이제 미리보기·도크 양쪽에서 먹을 수 있음 */
    state.visitor.consumption = { orderId: order.id, drink: hasDrink ? 100 : 0, cookie: withCookie ? 100 : 0 };
    saveVisitor().catch(function (e) { console.warn(e); });
    notifyOnlinePresence();

    var cup = el('cupPreview');
    if (cup && hasDrink) { cup.classList.remove('served'); void cup.offsetWidth; cup.classList.add('served'); }
    resetOrderPreview();
    renderOrderPreview(withCookie && !hasDrink ? 'cookie' : (hasDrink ? 'drink' : ''));

    /* v5.8 · 실제 주문 직후에만 팝인 애니메이션 재생 */
    renderPerkTray(drink, holder, { anim: true });
    renderShelf();
    cafe.pendingDrinkBubble = hasDrink;
    updateCafeHeader();
    renderSnackDock();
    var cc = el('cafeCanvas');
    if (cc) cc.dataset.holdingDrink = hasDrink ? drink.id : '';
    var orderName = (drink ? drink.name : '') + (drink && withCookie ? ' + ' : '') + (withCookie ? '하트 쿠키' : '');
    toast(orderName + ' 주문 완료! 전프레 ' + perksList().length + '종을 받았어요 ♡');
  }

  /* v5.8 · 렌더 시그니처 해시 — 내용이 그대로면 DOM 을 다시 만들지 않아 재팝인·이미지 재로드 깜빡임 0 */
  function uiSigHash(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36) + ':' + str.length;
  }

  function renderPerkTray(drink, holder, opts) {
    var tray = el('perkTray');
    if (!tray) return;
    var holderNow = holder || currentHolder();
    var canDl = rewardDownloadAllowed();
    var list = perksList();
    /* v5.8 · 실제 주문(placeOrder)일 때만 popIn 재생 — 온라인 meta 수신·토글 갱신 재렌더는 no-anim */
    var anim = !!(opts && opts.anim);
    var sig = uiSigHash(list.map(function (p, i) {
      return [i, p.id, p.name || '', p.grade || '', canDl ? '1' : '0', p.dynamic ? ((holderNow && holderNow.img) || '') : (p.img || '')].join('\u0001');
    }).join('\u0002'));
    /* v5.8 · 내용(전프레 id·이름·이미지·허용 상태)이 그대로면 DOM 무변경 → 깜빡임 원천 차단 */
    if (!anim && tray.dataset.perkTraySig === sig) return;
    tray.dataset.perkTraySig = sig;
    tray.textContent = '';
    list.forEach(function (p, i) {
      var imgSrc = p.dynamic ? holderNow.img : p.img;
      var card = document.createElement('div');
      card.className = 'perk-card' + (anim ? '' : ' no-anim');
      card.dataset.perkId = p.id;
      if (anim) card.style.animationDelay = (i * 110) + 'ms';
      card.innerHTML = '<span class="perk-tag">전프레 · ' + esc(p.grade || '기본') + '</span>' +
        '<div class="perk-thumb">' + slotImgHtml(imgSrc, p.name) + '</div>' +
        '<p class="perk-name">' + esc(p.name) + '</p>';
      /* v5.6 · 주인장이 이미지 다운로드를 허용했을 때만 저장 버튼 노출 · 카드를 누르면 특전 상세 보기 */
      if (canDl) card.appendChild(perkSaveButton(p.id, imgSrc));
      card.style.cursor = 'pointer';
      card.addEventListener('click', function () { openPerkDetail(p.id); });
      tray.appendChild(card);
    });
  }

  function renderShelf() {
    var orders = state.visitor.orders || [];
    var grid = el('shelfGrid');
    if (!grid) return;
    var has = orders.length > 0;
    var hList = holdersList();
    var lastOrderRow = has ? orders[orders.length - 1] : null;
    var lastHolder = has ? (hList.filter(function (h) { return h.id === lastOrderRow.holder; })[0] || hList[0]) : hList[0];
    var canDl = rewardDownloadAllowed();
    var list = perksList();
    var sig = uiSigHash([orders.length, lastOrderRow ? lastOrderRow.id : '', canDl ? '1' : '0'].concat(list.map(function (p, i) {
      return [i, p.id, p.name || '', p.grade || '', p.dynamic ? ((lastHolder && lastHolder.img) || '') : (p.img || '')].join('\u0001');
    })).join('\u0002'));
    /* v5.8 · 내용이 그대로면 재렌더 스킵(이미지 깜빡임 방지) — 언어 전환은 i18n 이 텍스트 노드를 제자리에서 번역 */
    if (grid.dataset.shelfSig === sig) return;
    grid.dataset.shelfSig = sig;
    grid.textContent = '';
    list.forEach(function (p) {
      var item = document.createElement('div');
      item.className = 'shelf-item' + (has ? '' : ' locked');
      item.dataset.perkId = p.id;
      var imgSrc = p.dynamic ? lastHolder.img : p.img;
      item.innerHTML = (has ? '<span class="shelf-count-badge">×' + orders.length + '</span>' : '') +
        '<div class="perk-thumb">' + slotImgHtml(imgSrc, p.name) + '</div>' +
        '<p class="perk-name">' + esc(p.name) + ' <small style="color:var(--ink-soft);font-weight:700">· ' + esc(p.grade || '기본') + '</small></p>';
      /* v5.6 · 허용 + 주문해서 특전을 받은 상태일 때만 보관함 특전 저장 버튼 노출 · 누르면 특전 상세 보기 */
      if (canDl && has) item.appendChild(perkSaveButton(p.id, imgSrc));
      if (has) { item.style.cursor = 'pointer'; item.addEventListener('click', function () { openPerkDetail(p.id); }); }
      grid.appendChild(item);
    });
    el('shelfCount').textContent = orders.length + '세트';
  }

  /* ════════════════════════════════════════════════════════════
     v5.6 · 럭키드로우 · 특전 이미지 다운로드 허용 (meta.allowRewardDownload)
     · 기본 false(차단) — 전프레 타래·보관함·특전 상세 어디에도 원본 이미지 저장 버튼이 생기지 않음
     · true(허용) — 특전 · 전프레 · 럭키드로우 원본 이미지를 PNG로 저장하는 버튼 노출
     · 직접 호출(downloadPerkImage · downloadLuckyImage)도 허용 여부를 먼저 검사해 차단
     v5.7 · 럭키드로우 결과 카드(프레임 합성 720×960) 저장(saveLuckyResultPng)은 이 토글과 무관하게 항상 허용
     ════════════════════════════════════════════════════════════ */
  function rewardDownloadAllowed() {
    return !!(state.meta && state.meta.allowRewardDownload === true);
  }
  function rewardDlFileName(prefix, name, fallback) {
    var base = String(name || fallback || 'image').replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 24) || 'image';
    return 'saengka-' + prefix + '-' + base + '.png';
  }
  function perkSaveButton(perkId, imgSrc) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'mini-btn perk-save-btn';
    b.dataset.perkSave = perkId;
    b.textContent = '⬇ 이미지 저장';
    b.setAttribute('aria-label', '특전 이미지 저장');
    b.disabled = !imgSrc;
    b.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); downloadPerkImage(perkId); });
    return b;
  }
  function perkImageSrc(p) {
    if (!p) return '';
    var src = '';
    if (p.dynamic) {
      var hList = holdersList();
      var lo = lastOrder();
      var h = (lo && hList.filter(function (x) { return x.id === lo.holder; })[0]) || currentHolder() || hList[0];
      src = h ? h.img : '';
    } else src = p.img;
    return isImgRef(src) ? src : '';
  }
  /* v5.7 · 원본 이미지(data URL · 에셋)를 최대 1400px PNG로 저장하는 공용 헤엘퍼 (특전 · 전프레 · 럭키드로우 원본) */
  async function downloadImageRefPng(src, prefix, name, fallbackId, okMsg) {
    var img = await loadFreshImage(assetUrl(src));
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    var maxDim = 1400;
    var k = Math.min(1, maxDim / Math.max(iw, ih));
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(iw * k)); c.height = Math.max(1, Math.round(ih * k));
    var ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, c.width, c.height);
    await downloadCanvas(c, rewardDlFileName(prefix, name, fallbackId));
    toast(okMsg);
    return true;
  }
  /* v5.7 · 허용(true)일 때만 — 특전 · 전프레 원본 이미지 저장 */
  async function downloadPerkImage(perkId) {
    if (!rewardDownloadAllowed()) { toast('주인장이 이미지 저장을 꺼 두었어요.'); return false; }
    var list = perksList();
    var p = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === perkId) p = list[i];
    if (!p) return false;
    var src = perkImageSrc(p);
    if (!src) { toast('저장할 이미지가 없어요.'); return false; }
    try {
      return await downloadImageRefPng(src, 'perk', p.name, perkId, '특전 이미지를 PNG로 저장했어요! ♡');
    } catch (err) {
      console.warn('[saengka] 특전 이미지 저장 실패', err);
      toast('이미지를 저장하지 못했어요. 다시 시도해 주세요.');
      return false;
    }
  }
  /* v5.7 · 허용(true)일 때만 — 럭키드로우 원본 이미지 저장 (결과 카드 PNG는 토글과 무관하게 항상 저장) */
  async function downloadLuckyImage(itemId) {
    if (!rewardDownloadAllowed()) { toast('주인장이 이미지 저장을 꺼 두었어요.'); return false; }
    var list = luckyItems();
    var it = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === itemId) it = list[i];
    if (!it) return false;
    if (!isImgRef(it.img)) { toast('저장할 이미지가 없어요.'); return false; }
    try {
      return await downloadImageRefPng(it.img, 'lucky-orig', it.name, itemId, '럭키드로우 원본 이미지를 PNG로 저장했어요! ♡');
    } catch (err) {
      console.warn('[saengka] 럭키드로우 원본 이미지 저장 실패', err);
      toast('이미지를 저장하지 못했어요. 다시 시도해 주세요.');
      return false;
    }
  }
  /* 럭키드로우 결과 카드(720×960) — 등급 색 배경 + 경품 이미지 + 이름 + ONLINE SAENGKA */
  async function buildLuckyCardCanvas(item) {
    await ensurePixelFonts();
    var W = 720, H = 960;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    var grade = (item && item.grade) || 'N';
    var P = pixPalette();
    ctx.save();
    var g = ctx.createLinearGradient(0, 0, W, H);
    if (grade === 'SSR') { g.addColorStop(0, '#FFD3E8'); g.addColorStop(0.35, '#FFF3B8'); g.addColorStop(0.7, '#C9F0FF'); g.addColorStop(1, '#E4D4FF'); }
    else if (grade === 'SR') { g.addColorStop(0, '#E7D6FF'); g.addColorStop(1, '#FFE9F8'); }
    else if (grade === 'R') { g.addColorStop(0, '#D3E8FF'); g.addColorStop(1, '#F2F9FF'); }
    else { g.addColorStop(0, '#FFF1E4'); g.addColorStop(1, '#FFFFFF'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    /* 장식 점 */
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (var yy = 36; yy < H; yy += 44) for (var xx = (Math.round(yy / 44) % 2 ? 22 : 44); xx < W; xx += 44) { ctx.beginPath(); ctx.arc(xx, yy, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    /* 프레임 */
    ctx.save();
    ctx.strokeStyle = P.out; ctx.lineWidth = 14; ctx.strokeRect(7, 7, W - 14, H - 14);
    ctx.strokeStyle = P.accentL; ctx.lineWidth = 4; ctx.strokeRect(24, 24, W - 48, H - 48);
    ctx.restore();
    /* 상단 등급 배지 + 라벨 */
    ctx.save();
    ctx.textBaseline = 'middle';
    var meta = state.meta || DEFAULT_META;
    ctx.fillStyle = P.accentD; ctx.textAlign = 'left';
    ctx.font = '800 26px ' + PIXF9;
    ctx.fillText('LUCKY DRAW', 52, 68);
    var gLabel = grade;
    ctx.font = '800 34px ' + PIXF;
    var gw = Math.ceil(ctx.measureText(gLabel).width) + 44;
    hdRound(ctx, W - 52 - gw, 42, gw, 52, 26, P.out, null);
    hdRound(ctx, W - 52 - gw + 4, 46, gw - 8, 44, 22, grade === 'SSR' ? '#FFE08A' : grade === 'SR' ? '#E3C6FF' : grade === 'R' ? '#BFDDFF' : P.cream, null);
    ctx.fillStyle = P.ink; ctx.textAlign = 'center';
    ctx.fillText(gLabel, W - 52 - gw / 2, 68);
    /* 카페 제목 */
    ctx.font = '700 24px ' + PIXF9; ctx.fillStyle = P.inkSoft; ctx.textAlign = 'center';
    var title = String(meta.title || DEFAULT_META.title).slice(0, 30);
    ctx.fillText(title, W / 2, 116);
    ctx.restore();
    /* 경품 이미지 카드 */
    var bx = 84, by = 156, bw = W - 168, bh = 520;
    ctx.save();
    ctx.fillStyle = 'rgba(74,53,56,0.16)'; rr(ctx, bx + 8, by + 10, bw, bh, 26); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; rr(ctx, bx, by, bw, bh, 26); ctx.fill();
    ctx.strokeStyle = P.out; ctx.lineWidth = 8; rr(ctx, bx, by, bw, bh, 26); ctx.stroke();
    ctx.restore();
    var img = null;
    if (item && isImgRef(item.img)) { try { img = await loadFreshImage(assetUrl(item.img)); } catch (e) { img = null; } }
    ctx.save();
    rr(ctx, bx + 18, by + 18, bw - 36, bh - 36, 18); ctx.clip();
    if (img) {
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      drawCover(ctx, img, bx + 18, by + 18, bw - 36, bh - 36);
    } else {
      ctx.fillStyle = P.accentXL; ctx.fillRect(bx + 18, by + 18, bw - 36, bh - 36);
      ctx.fillStyle = P.accentD; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '800 120px ' + SANS;
      ctx.fillText('＋', W / 2, by + bh * 0.44);
      ctx.font = '700 30px ' + PIXF9;
      ctx.fillText('럭드 굿즈', W / 2, by + bh * 0.64);
    }
    ctx.restore();
    /* 이름 + 등급 설명 */
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var nameTxt = String((item && item.name) || '럭드 굿즈').slice(0, 24);
    var nsz = 54;
    ctx.font = '800 ' + nsz + 'px ' + PIXF;
    while (ctx.measureText(nameTxt).width > W - 120 && nsz > 26) { nsz -= 2; ctx.font = '800 ' + nsz + 'px ' + PIXF; }
    ctx.fillStyle = P.ink;
    ctx.fillText(nameTxt, W / 2, 740);
    ctx.font = '700 30px ' + PIXF9; ctx.fillStyle = P.accentD;
    ctx.fillText((window.SaengkaI18N && window.SaengkaI18N.t ? window.SaengkaI18N.t(LUCKY_GRADE_LABELS[grade] || '럭키드로우 경품') : (LUCKY_GRADE_LABELS[grade] || '럭키드로우 경품')), W / 2, 796);
    ctx.font = '700 24px ' + PIXF9; ctx.fillStyle = P.inkSoft;
    ctx.fillText('ONLINE SAENGKA · ' + fmtToday(), W / 2, 896);
    ctx.restore();
    return c;
  }
  /* v5.7 · 럭키드로우 결과 카드(프레임 합성 720×960)는 meta.allowRewardDownload 설정과 상관없이 항상 저장 가능 */
  async function saveLuckyResultPng(itemId) {
    var list = luckyItems();
    var it = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === itemId) it = list[i];
    if (!it) return false;
    try {
      var c = await buildLuckyCardCanvas(it);
      await downloadCanvas(c, rewardDlFileName('lucky', it.name, it.id));
      toast('럭키드로우 카드를 PNG로 저장했어요! ♡');
      return true;
    } catch (err) {
      console.warn('[saengka] 럭키드로우 카드 저장 실패', err);
      toast('이미지를 저장하지 못했어요. 다시 시도해 주세요.');
      return false;
    }
  }
  /* 허용 여부가 바뀌면(주인장 토글 · 온라인 meta 수신) 이미 열려 있는 방문자 화면을 즉시 갱신 */
  function refreshRewardDownloadUi() {
    var tray = el('perkTray');
    /* v5.8 · 온라인 meta 수신 · 토글 갱신 시에는 깜빡임 없는 갱신(동일 내용이면 DOM 무변경, 바뀌면 no-anim 재렌더) */
    if (tray && tray.childElementCount > 0) renderPerkTray(null, currentHolder(), { silent: true });
    renderShelf();
    /* v5.8 · 결과 카드의 저장 버튼은 토글과 무관하게 항상 노출 → 재렌더하지 않음(온라인 meta 수신마다 cardPop 이 다시 돌아 깜빡이던 문제 방지) */
    var dlg = el('perkDetailModal');
    if (dlg && !dlg.classList.contains('hidden') && state.perkDetailId) {
      var pp = findPerk(state.perkDetailId);
      if (pp) {
        var pAllowed = rewardDownloadAllowed();
        var pKey = uiSigHash([pp.id, pp.name || '', pp.grade || '', pp.tag || '', pAllowed ? '1' : '0', perkImageSrc(pp) || ''].join('\u0001'));
        if (state.perkDetailKey !== pKey) renderPerkDetail(state.perkDetailId);
      }
    }
    /* v5.7 · 수집 도감 상세 모달이 열려 있으면 거기의 원본 저장 버튼도 즉시 갱신 (v5.8 · 내용이 같으면 재렌더 스킵) */
    var ldlg = el('luckyDetailModal');
    if (ldlg && !ldlg.classList.contains('hidden') && state.luckyDetailId) {
      var lit = findLuckyItem(state.luckyDetailId);
      if (lit) {
        var lAllowed = rewardDownloadAllowed();
        var lKey = uiSigHash([lit.id, lit.name || '', lit.grade || 'N', lAllowed ? '1' : '0', lit.img || '', luckyOwnedCount(lit.id)].join('\u0001'));
        if (state.luckyDetailKey !== lKey) renderLuckyDetail(state.luckyDetailId);
      }
    }
  }
  /* v5.7 · 관리 → 💾 데이터 탭 맨 위: 럭키드로우 · 특전 · 전프레 이미지 저장 허용 토글 (v5.6 의 🎁 굿즈·전프레 탭에서 이동) */
  function renderAdminRewardDl() {
    var cb = el('fAllowRewardDownload');
    if (!cb) return;
    cb.checked = rewardDownloadAllowed();
    var row = cb.closest('.switch-row');
    if (row) row.classList.toggle('on', cb.checked);
  }
  function onRewardDownloadToggle() {
    var cb = el('fAllowRewardDownload');
    if (!cb) return;
    state.meta.allowRewardDownload = !!cb.checked;
    saveMetaNow();
    renderAdminRewardDl();
    refreshRewardDownloadUi();
    toast(state.meta.allowRewardDownload ? '럭키드로우·특전 이미지 저장을 허용했어요!' : '럭키드로우·특전 이미지 저장을 꺼 두었어요.');
  }
  /* v5.6 · 특전 상세 보기 모달 — 허용(true)일 때만 여기에도 저장 버튼을 넣는다 */
  function findPerk(perkId) {
    var list = perksList();
    for (var i = 0; i < list.length; i++) if (list[i].id === perkId) return list[i];
    return null;
  }
  function renderPerkDetail(perkId) {
    var p = findPerk(perkId);
    if (!p) return;
    state.perkDetailId = p.id;
    var imgSrc = perkImageSrc(p);
    var imgBox = el('perkDetailImg');
    if (imgBox) imgBox.innerHTML = imgSrc ? '<img src="' + assetUrl(imgSrc) + '" alt="' + esc(p.name || '') + '" draggable="false">' : '<span class="slot-empty slot-fill" aria-hidden="true">＋</span>';
    var nm = el('perkDetailName'); if (nm) nm.textContent = p.name || '';
    var mt = el('perkDetailMeta'); if (mt) mt.textContent = '전프레 · ' + (p.grade || '기본') + ' · ' + (p.tag || '특전');
    var actions = el('perkDetailActions');
    if (actions) actions.textContent = '';
    var allowed = rewardDownloadAllowed();
    var note = el('perkDetailLockNote');
    if (note) note.classList.toggle('hidden', allowed);
    if (actions && allowed) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-primary small perk-detail-save';
      b.id = 'perkDetailSaveBtn';
      b.textContent = '⬇ 이미지 저장';
      b.setAttribute('aria-label', '특전 이미지 저장');
      b.disabled = !imgSrc;
      b.addEventListener('click', function () { downloadPerkImage(p.id); });
      actions.appendChild(b);
    }
    state.perkDetailKey = uiSigHash([p.id, p.name || '', p.grade || '', p.tag || '', allowed ? '1' : '0', imgSrc || ''].join('\u0001'));
  }
  function openPerkDetail(perkId) {
    var p = findPerk(perkId);
    if (!p) return;
    var m = el('perkDetailModal');
    if (!m) return;
    renderPerkDetail(p.id);
    openModal(m);
    if (window.SaengkaProtect && window.SaengkaProtect.scan) window.SaengkaProtect.scan(m);
  }
  function closePerkDetail() {
    var m = el('perkDetailModal');
    if (!m) return;
    closeModal(m);
    state.perkDetailId = '';
  }

  /* ════════════════════════════════════════════════════════════
     v5.7 · 럭키드로우 수집 도감 상세 모달 — 이미 뽑은(해금) 굿즈를 클릭하면 크게 보기
     · 큰 이미지 + 등급 배지(+등급 이름) + 이름 + 보유 수량(×N)
     · ⬇ 결과 카드 PNG 저장 — meta.allowRewardDownload 와 상관없이 항상 사용 가능
     · ⬇ 원본 이미지 저장 — 허용(true)일 때만 노출 · 직접 호출(downloadLuckyImage)도 가드
     · 미보유(자물쇠) 항목은 열리지 않고 안내 토스트만
     ════════════════════════════════════════════════════════════ */
  function findLuckyItem(itemId) {
    var list = luckyItems();
    for (var i = 0; i < list.length; i++) if (list[i].id === itemId) return list[i];
    return null;
  }
  function luckyOwnedCount(itemId) {
    return ((state.visitor && state.visitor.dex) || {})[itemId] || 0;
  }
  function renderLuckyDetail(itemId) {
    var it = findLuckyItem(itemId);
    if (!it) return;
    var count = luckyOwnedCount(it.id);
    if (count <= 0) return;
    state.luckyDetailId = it.id;
    var grade = it.grade || 'N';
    var imgBox = el('luckyDetailImg');
    if (imgBox) imgBox.innerHTML = isImgRef(it.img) ? '<img src="' + esc(assetUrl(it.img)) + '" alt="' + esc(it.name || '') + '" draggable="false">' : '<span class="slot-empty slot-fill" aria-hidden="true">＋</span>';
    var rk = el('luckyDetailRank');
    if (rk) { rk.textContent = grade; rk.className = 'lucky-detail-rank rarity-' + String(grade).toLowerCase(); }
    var tr = el('luckyDetailTier'); if (tr) tr.textContent = LUCKY_GRADE_LABELS[grade] || '럭키드로우 경품';
    var ct = el('luckyDetailCount'); if (ct) ct.textContent = '×' + count + ' 보유';
    var nm = el('luckyDetailName'); if (nm) nm.textContent = it.name || '';
    var actions = el('luckyDetailActions');
    if (actions) actions.textContent = '';
    /* 결과 카드 PNG — 토글과 무관하게 항상 */
    var cb = document.createElement('button');
    cb.type = 'button';
    cb.className = 'btn btn-secondary small lucky-detail-card';
    cb.id = 'luckyDetailCardBtn';
    cb.textContent = '⬇ 결과 카드 PNG 저장';
    cb.setAttribute('aria-label', '럭키드로우 결과 카드 저장');
    cb.addEventListener('click', function () { saveLuckyResultPng(it.id); });
    if (actions) actions.appendChild(cb);
    /* 원본 이미지 — 허용(true)일 때만 */
    var allowed = rewardDownloadAllowed();
    var note = el('luckyDetailLockNote');
    if (note) note.classList.toggle('hidden', allowed);
    if (allowed && actions) {
      var ob = document.createElement('button');
      ob.type = 'button';
      ob.className = 'btn btn-primary small lucky-detail-orig';
      ob.id = 'luckyDetailOrigBtn';
      ob.textContent = '⬇ 원본 이미지 저장';
      ob.setAttribute('aria-label', '럭키드로우 원본 이미지 저장');
      ob.disabled = !isImgRef(it.img);
      ob.addEventListener('click', function () { downloadLuckyImage(it.id); });
      actions.appendChild(ob);
    }
    state.luckyDetailKey = uiSigHash([it.id, it.name || '', grade, allowed ? '1' : '0', it.img || '', count].join('\u0001'));
  }
  function openLuckyDetail(itemId) {
    var it = findLuckyItem(itemId);
    if (!it) return;
    if (luckyOwnedCount(it.id) <= 0) { toast('아직 뽑지 못한 굿즈예요! 봉투를 뜯어 모아 보세요 ♡'); return; }
    var m = el('luckyDetailModal');
    if (!m) return;
    renderLuckyDetail(it.id);
    openModal(m);
    if (window.SaengkaProtect && window.SaengkaProtect.scan) window.SaengkaProtect.scan(m);
  }
  function closeLuckyDetail() {
    var m = el('luckyDetailModal');
    if (!m) return;
    closeModal(m);
    state.luckyDetailId = '';
  }

  /* ─────────────────────────────────────────────
     10. 럭키드로우
     ───────────────────────────────────────────── */
  function renderProbList() {
    var ul = el('probList');
    if (!ul) return;
    ul.textContent = '';
    var items = luckyItems();
    var totalP = 0;
    LUCKY_GRADES.forEach(function (g) { if (items.some(function (it) { return it.grade === g; })) totalP += LUCKY_GRADE_PROB[g]; });
    LUCKY_GRADES.forEach(function (g) {
      var group = items.filter(function (it) { return it.grade === g; });
      if (!group.length) return;
      var li = document.createElement('li');
      var pct = totalP ? Math.round((LUCKY_GRADE_PROB[g] / totalP * 100) * 10) / 10 : 0;
      li.innerHTML = '<span><span class="p-rank">' + g + '</span>' + LUCKY_GRADE_LABELS[g] +
        ' <small style="color:var(--ink-soft);font-weight:600">(' + group.length + '종)</small></span>' +
        '<span class="p-prob">' + pct + '%</span>';
      ul.appendChild(li);
    });
  }

  /* v5.8 · 도감(dex) 항목별 누적 횟수 합계 — 100회 상한 없이 쌓이는 실제 뽑기 수 */
  function sumDexValues(dex) {
    var sum = 0;
    if (!dex || typeof dex !== 'object') return 0;
    Object.keys(dex).forEach(function (k) {
      var n = Math.floor(Number(dex[k]));
      if (isFinite(n) && n > 0) sum += n;
    });
    return sum;
  }
  /* v5.8 · 총 뽑기 횟수 = max(drawCount, dex 합계, draws.length) — 기존 방문자(100회 이상 뽑음)도 즉시 실제 횟수로 복구 */
  function luckyDrawTotal(v) {
    v = v || {};
    return Math.max(normalizeDrawCount(v.drawCount), sumDexValues(v.dex), Array.isArray(v.draws) ? v.draws.length : 0);
  }

  function renderDex() {
    var dex = state.visitor.dex || {};
    var grid = el('dexGrid');
    if (!grid) return;
    grid.textContent = '';
    var items = luckyItems();
    var collected = 0;
    items.forEach(function (it) {
      var count = dex[it.id] || 0;
      var got = count > 0;
      if (got) collected += 1;
      var d = document.createElement('div');
      d.className = 'dex-item' + (got ? ' got' : ' locked');
      d.dataset.itemId = String(it.id || '');
      d.setAttribute('role', 'button');
      d.setAttribute('tabindex', '0');
      d.setAttribute('aria-label', it.name + ' 크게 보기');
      if (!got) d.setAttribute('aria-disabled', 'true');
      d.innerHTML = '<span class="dex-rank">' + esc(it.grade) + '</span>' +
        (count > 1 ? '<span class="dex-count">×' + count + '</span>' : '') +
        '<div class="dex-thumb">' + slotImgHtml(it.img, it.name) + '</div>' +
        '<p class="dex-name">' + esc(it.name) + '</p>';
      /* v5.7 · 이미 뽑은(해금) 굿즈만 상세 모달로 열림 · 미보유(자물쇠)는 가벼운 안내 토스트만 */
      d.addEventListener('click', function () { openLuckyDetail(it.id); });
      d.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLuckyDetail(it.id); }
      });
      grid.appendChild(d);
    });
    el('dexChip').textContent = collected + ' / ' + items.length + ' 수집 완료';
    el('dexBarFill').style.width = (items.length ? Math.round((collected / items.length) * 100) : 0) + '%';
    el('drawCountChip').textContent = luckyDrawTotal(state.visitor) + '회 뽑음';
  }

  function showLuckyResult(item) {
    var grade = item.grade || 'N';
    var rc = el('resultCard');
    rc.className = 'result-card rarity-' + String(grade).toLowerCase();
    rc.dataset.itemId = String(item.id || '');
    rc.innerHTML = '<div class="result-holo" aria-hidden="true"></div>' +
      '<span class="rarity-tag">' + esc(grade) + '</span>' +
      '<span class="rank-badge">LUCKY · ' + esc(grade) + '</span>' +
      '<div class="result-img-wrap">' + slotImgHtml(item.img, item.name) + '</div>' +
      '<p class="result-name">' + esc(item.name) + '</p>' +
      '<p class="result-tier">' + esc(LUCKY_GRADE_LABELS[grade] || '럭키드로우 경품') + '</p>';
    /* v5.7 · 결과 카드(프레임 합성 720×960) 저장 버튼은 주인장 설정(allowRewardDownload)과 상관없이 항상 노출 */
    var sb = document.createElement('button');
    sb.type = 'button';
    sb.className = 'btn btn-secondary small lucky-save-btn';
    sb.id = 'luckySaveBtn';
    sb.textContent = '⬇ 결과 카드 PNG 저장';
    sb.setAttribute('aria-label', '럭키드로우 결과 카드 저장');
    sb.addEventListener('click', function (e) { e.stopPropagation(); saveLuckyResultPng(item.id); });
    rc.appendChild(sb);
  }

  function drawLucky() {
    if (state.lucky.drawing) return;
    var items = luckyItems();
    if (!items.length) { toast('럭드 굿즈가 없어요. 관리에서 굿즈를 추가해 주세요!'); return; }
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

      var byGrade = {};
      LUCKY_GRADES.forEach(function (g) {
        var gItems = items.filter(function (it) { return it.grade === g; });
        if (gItems.length) byGrade[g] = gItems;
      });
      var grades = LUCKY_GRADES.filter(function (g) { return !!byGrade[g]; });
      var totalP = 0;
      grades.forEach(function (g) { totalP += LUCKY_GRADE_PROB[g]; });
      var roll = Math.random() * totalP;
      var acc = 0;
      var grade = grades[0];
      for (var i = 0; i < grades.length; i++) {
        acc += LUCKY_GRADE_PROB[grades[i]];
        if (roll < acc) { grade = grades[i]; break; }
      }
      var group = byGrade[grade];
      var item = group[Math.floor(Math.random() * group.length)];

      var prevDrawsTotal = luckyDrawTotal(state.visitor);
      state.visitor.dex = state.visitor.dex || {};
      state.visitor.dex[item.id] = (state.visitor.dex[item.id] || 0) + 1;
      state.visitor.draws = (state.visitor.draws || []).concat([{ itemId: item.id, grade: grade, at: Date.now() }]).slice(-100);
      state.visitor.drawCount = prevDrawsTotal + 1;
      saveVisitor().catch(function (e) { console.warn(e); });

      renderDex();
      env.classList.add('gone');
      showLuckyResult(item);

      state.lucky.drawing = false;
      btn.disabled = false;
      btn.textContent = '한 번 더 뽑기 ✨';

      if (grade === 'SSR' || grade === 'SR') {
        launchConfetti(70);
        toast(grade + ' 대박!! ' + item.name + ' 당첨!');
      } else {
        toast(grade + ' · ' + item.name + ' 획득!');
      }
    }, 700);
  }

  /* ─────────────────────────────────────────────
     11. 예절샷 (포토존)
     ───────────────────────────────────────────── */
  function drawBannerBg(ctx, W, H) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#FFD9E5');
    g.addColorStop(0.5, '#FFF4EF');
    g.addColorStop(1, '#FFE3EC');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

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
    ctx.fillText('HAPPY DAY', W / 2, H * 0.205);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = '#3D2E2A';
    var title = (state.meta && state.meta.title) || DEFAULT_META.title;
    fitText(ctx, title, W / 2, H * 0.325, W * 0.86, '900', Math.round(W * 0.118), Math.round(W * 0.06), SERIF, 'center');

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
    ctx.fillText('ONLINE SAENGKA', W / 2, H * 0.955);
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

    /* v3.2 · 작은 노란 액자(HAPPY DAY)는 진한 곰갈색 글씨로 또렷하게 */
    ctx.fillStyle = small ? '#7A4A12' : 'rgba(255,255,255,0.94)';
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

    drawWallFrame(ctx, W * 0.06, H * 0.07, W * 0.38, H * 0.24, '#F9D2DE', 'CHAR 1', -2.5, false);
    drawWallFrame(ctx, W * 0.56, H * 0.07, W * 0.38, H * 0.24, '#CFE2F7', 'CHAR 2', 2.5, false);
    drawWallFrame(ctx, W * 0.30, H * 0.36, W * 0.40, H * 0.19, '#FFF3D2', 'HAPPY DAY', 0, true);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(61,46,42,0.55)';
    ctx.font = '800 ' + Math.round(W * 0.03) + 'px ' + SANS;
    ctx.letterSpacing = Math.round(W * 0.006) + 'px';
    ctx.fillText('ONLINE SAENGKA · CAFE WALL', W / 2, H * 0.955);
    ctx.letterSpacing = '0px';
  }

  /* v3.2 · 예절샷 포토존 배경 목록 (meta.photoBgs) ── v5.0: 기본 공란(빈 슬롯) 안전 처리 */
  function findPhotoBg(id) {
    var list = photoBgList();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0] || null;
  }
  function normalizePhotoSelection() {
    var list = photoBgList();
    if (!list.length) { state.photo.bg = ''; return ''; }
    if (!list.some(function (b) { return b.id === state.photo.bg; })) state.photo.bg = list[0].id;
    return state.photo.bg;
  }

  /* v5.0 · 빈 슬롯 포토존 배경 — 깔끔한 점선 프레임 + 안내 문구 (배경을 추가하면 즉시 사진이 표시된다) */
  function drawEmptyPhotoBg(ctx, W, H) {
    ctx.fillStyle = '#FFF9F4';
    ctx.fillRect(0, 0, W, H);
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, 'rgba(246,168,192,0.10)'); g.addColorStop(1, 'rgba(169,200,235,0.12)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    var m = Math.round(W * 0.055);
    var lw = Math.max(2, Math.round(W * 0.008));
    ctx.save();
    ctx.strokeStyle = '#D9B3C2';
    ctx.lineWidth = lw;
    ctx.setLineDash([Math.max(6, W * 0.03), Math.max(5, W * 0.022)]);
    rr(ctx, m, m, W - m * 2, H - m * 2, Math.round(W * 0.045));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(194,89,123,0.55)';
    ctx.font = '800 ' + Math.round(W * 0.13) + 'px ' + SANS;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🖼', W / 2, H * 0.44);
    ctx.fillStyle = '#8A756E';
    ctx.font = '800 ' + Math.round(W * 0.042) + 'px ' + PIXF9;
    ctx.fillText('포토존 배경 준비 중', W / 2, H * 0.545);
    ctx.fillStyle = '#A08C86';
    ctx.font = '700 ' + Math.round(W * 0.026) + 'px ' + PIXF9;
    ctx.fillText('관리(⚙) → 전시·티켓에서 배경을 추가해 보세요', W / 2, H * 0.595);
    ctx.restore();
  }

  async function drawPhotoBg(ctx, W, H, bgOrId) {
    var bg = (bgOrId && typeof bgOrId === 'object') ? bgOrId : findPhotoBg(bgOrId);
    ctx.save();
    if (!bg) {
      drawEmptyPhotoBg(ctx, W, H);
    } else if (bg.img) {
      try {
        var custom = await loadImage(bg.img);
        drawCover(ctx, custom, 0, 0, W, H);
      } catch (e) {
        drawEmptyPhotoBg(ctx, W, H);
      }
    } else if (bg.kind === 'night') {
      /* 절차적 밤하늘(코드 드로잉 · 사진 불필요) */
      var ng = ctx.createLinearGradient(0, 0, 0, H);
      ng.addColorStop(0, '#2A1E3D'); ng.addColorStop(0.6, '#4B3A6B'); ng.addColorStop(1, '#2A1E3D');
      ctx.fillStyle = ng; ctx.fillRect(0, 0, W, H);
      var seed = 7;
      for (var si = 0; si < 46; si++) {
        seed = (seed * 9301 + 49297) % 233280;
        var sx = (seed / 233280) * W;
        seed = (seed * 9301 + 49297) % 233280;
        var sy = (seed / 233280) * H * 0.8;
        var sr = Math.max(1, W * (0.002 + (si % 4) * 0.0018));
        ctx.fillStyle = si % 5 === 0 ? '#FFF2B8' : 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      }
    } else if (bg.kind === 'wall') {
      drawCafeWall(ctx, W, H);
    } else if (bg.kind === 'banner') {
      drawBannerBg(ctx, W, H);
    } else {
      drawEmptyPhotoBg(ctx, W, H);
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
    ctx.fillText('ONLINE SAENGKA', W / 2, H - (bottom + border) / 2 + 1);
    ctx.letterSpacing = '0px';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  async function renderBgOptions() {
    var box = el('bgOptions');
    if (!box) return;
    var list = photoBgList();
    normalizePhotoSelection();
    box.textContent = '';
    /* v5.0 · 배경이 공란이면 깔끔한 빈 슬롯 안내 (오류 없이) */
    if (!list.length) {
      var emp = document.createElement('div');
      emp.className = 'bg-opt bg-opt-empty';
      emp.innerHTML = '<span class="slot-empty bg-empty-frame" aria-hidden="true">＋</span><span>배경 없음</span>';
      box.appendChild(emp);
      var hint = el('photoBgEmptyHint');
      if (hint) hint.classList.remove('hidden');
      return;
    }
    var h2 = el('photoBgEmptyHint');
    if (h2) h2.classList.add('hidden');
    for (var i = 0; i < list.length; i++) {
      var bg = list[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      var on = state.photo.bg === bg.id;
      btn.className = 'bg-opt' + (on ? ' active' : '');
      btn.dataset.bg = bg.id;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', on ? 'true' : 'false');

      var c = document.createElement('canvas');
      c.width = 120; c.height = 150;
      try { await drawPhotoBg(c.getContext('2d'), 120, 150, bg); } catch (e) {}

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

  /* ════════════════════════════════════════════════════════════
     v5.6 · 예절샷 방문자 합성 사진 — 최대 4장 멀티 레이어
     · state.photo.layers = [ { id, src, img, name, cx, cy, scale, rot, opacity } ]  (index 0 = 맨 뒤 · 뒤에 추가한 사진이 위)
     · state.photo.activeId = 지금 편집 중인 레이어 id
     · 드래그 · 크기 · 회전 · 투명도는 선택된 레이어에만 적용되고, PNG 저장에는 모든 레이어가 순서대로 합성된다.
     ════════════════════════════════════════════════════════════ */
  function photoLayers() {
    var p = state.photo;
    if (!Array.isArray(p.layers)) p.layers = [];
    return p.layers;
  }
  function findPhotoLayer(id) {
    var list = photoLayers();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function photoActiveLayer() {
    var list = photoLayers();
    var ly = findPhotoLayer(state.photo.activeId);
    if (!ly) { ly = list[0] || null; if (ly) state.photo.activeId = ly.id; }
    return ly;
  }
  function photoLayerIndex(id) {
    var list = photoLayers();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return i;
    return -1;
  }
  function defaultPhotoLayerItem(src, img, name) {
    return { id: '', src: src || '', img: img || null, name: String(name || '').slice(0, 40), cx: 0.5, cy: 0.60, scale: 100, rot: 0, opacity: 100 };
  }

  /* 레이어 img DOM 을 layers 배열과 1:1 로 다시 구성 (최대 4장) + 썸네일 바 갱신 */
  function renderPhotoLayerDom() {
    var box = el('photoLayers');
    if (!box) return;
    var list = photoLayers();
    box.textContent = '';
    list.forEach(function (ly, i) {
      var img = document.createElement('img');
      img.className = 'photo-user-img';
      img.id = 'photoLayerImg-' + i;
      img.dataset.layerId = ly.id;
      img.setAttribute('alt', '내가 올린 사진');
      img.setAttribute('draggable', 'false');
      img.draggable = false;
      img.src = ly.src;
      box.appendChild(img);
      ly.el = img;
    });
    renderPhotoLayerBar();
    applyPhotoTransform();
  }

  /* 썸네일 선택 바 — 각 썸네일 클릭 = 편집 대상 선택 · × = 해당 레이어만 삭제 */
  function renderPhotoLayerBar() {
    var bar = el('photoLayerBar');
    if (!bar) return;
    var p = state.photo;
    var list = photoLayers();
    bar.textContent = '';
    bar.classList.toggle('hidden', !list.length);
    list.forEach(function (ly, i) {
      var wrap = document.createElement('div');
      wrap.className = 'photo-layer-thumb' + (ly.id === p.activeId ? ' active' : '');
      wrap.dataset.layerId = ly.id;
      var pick = document.createElement('button');
      pick.type = 'button';
      pick.className = 'photo-layer-pick';
      pick.dataset.pickLayer = ly.id;
      pick.setAttribute('role', 'option');
      pick.setAttribute('aria-selected', ly.id === p.activeId ? 'true' : 'false');
      pick.setAttribute('aria-label', '합성 사진 선택');
      pick.title = '합성 사진 선택';
      var im = document.createElement('img');
      im.src = ly.src; im.alt = ''; im.draggable = false; im.setAttribute('draggable', 'false');
      var no = document.createElement('span'); no.className = 'photo-layer-no'; no.textContent = String(i + 1); no.setAttribute('aria-hidden', 'true');
      pick.append(im, no);
      pick.addEventListener('click', function () { selectPhotoLayer(ly.id); });
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'photo-layer-del';
      del.dataset.delLayer = ly.id;
      del.setAttribute('aria-label', '이 사진 삭제');
      del.title = '삭제';
      del.textContent = '×';
      del.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); deletePhotoLayer(ly.id); });
      wrap.append(pick, del);
      bar.appendChild(wrap);
    });
  }

  function selectPhotoLayer(id) {
    if (!findPhotoLayer(id)) return;
    state.photo.activeId = id;
    applyPhotoTransform();
  }

  async function renderPhotoStage() {
    var stage = el('photoStage');
    if (!stage) return;
    var w = stage.clientWidth || 340;
    var h = stage.clientHeight || Math.round(w * 1.25);
    if (!w || !h) return;
    var canvas = el('photoBgCanvas');
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    try { await drawPhotoBg(ctx, w, h, state.photo.bg); } catch (e) { console.warn(e); }
    applyPhotoTransform();
  }

  /* 모든 레이어의 위치·크기·회전·투명도를 layers 상태에서 화면에 반영 + 슬라이더·썸네일 활성 상태·업로드 라벨 갱신 */
  function applyPhotoTransform() {
    var stage = el('photoStage');
    if (!stage) return;
    var p = state.photo;
    var list = photoLayers();
    var w = stage.clientWidth || 340;
    var hint = el('photoHint');
    if (hint) hint.classList.toggle('hidden', list.length > 0);
    list.forEach(function (ly, i) {
      var img = ly.el || document.getElementById('photoLayerImg-' + i);
      if (!img) return;
      ly.el = img;
      img.classList.toggle('active-layer', ly.id === p.activeId);
      img.style.width = (w * 0.62 * (ly.scale / 100)) + 'px';
      img.style.left = (ly.cx * 100) + '%';
      img.style.top = (ly.cy * 100) + '%';
      img.style.opacity = String(ly.opacity / 100);
      img.style.transform = 'translate(-50%, -50%) rotate(' + ly.rot + 'deg)';
    });
    $$('#photoLayerBar .photo-layer-thumb').forEach(function (t) {
      var on = t.dataset.layerId === p.activeId;
      t.classList.toggle('active', on);
      var pk = t.querySelector('.photo-layer-pick');
      if (pk) pk.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    /* 업로드 버튼 라벨: 0장 → '📤 사진 올리기' / 1장 이상 → '＋ 사진 추가' */
    var lab = el('photoUploadLabel');
    if (lab) {
      var mode = list.length ? 'add' : 'empty';
      if (lab.dataset.mode !== mode) {
        lab.dataset.mode = mode;
        lab.textContent = list.length ? '＋ 사진 추가' : '📤 사진 올리기';
      }
    }
    var cnt = el('photoLayerCount');
    if (cnt) cnt.textContent = list.length + ' / ' + MAX_PHOTO_LAYERS + '장';
    syncPhotoSliders();
  }

  function syncPhotoSliders() {
    var ly = photoActiveLayer();
    var sc = ly ? ly.scale : 100, rt = ly ? ly.rot : 0, op = ly ? ly.opacity : 100;
    el('photoScale').value = sc;
    el('photoScaleOut').textContent = sc + '%';
    el('photoRotate').value = rt;
    el('photoRotateOut').textContent = rt + '°';
    el('photoOpacity').value = op;
    el('photoOpacityOut').textContent = op + '%';
    var dis = !ly;
    ['photoScale', 'photoRotate', 'photoOpacity'].forEach(function (id) { var inp = el(id); if (inp) inp.disabled = dis; });
    var sl = el('photoSliders');
    if (sl) sl.classList.toggle('disabled', dis);
  }

  /* 파일 1장 → { src(dataURL), img(HTMLImageElement), name } */
  function readPhotoLayerFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type || '')) { reject(new Error('not-image')); return; }
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () { resolve({ src: reader.result, img: img, name: String(file.name || '').slice(0, 40) }); };
        img.onerror = function () { reject(new Error('load')); };
        img.src = reader.result;
      };
      reader.onerror = function () { reject(new Error('read')); };
      reader.readAsDataURL(file);
    });
  }

  async function onPhotoUpload(ev) {
    var files = Array.prototype.slice.call((ev.target && ev.target.files) || []);
    if (ev.target) ev.target.value = '';
    if (!files.length) return;
    var p = state.photo;
    var list = photoLayers();
    if (list.length >= MAX_PHOTO_LAYERS) { toast('합성 사진은 최대 ' + MAX_PHOTO_LAYERS + '장까지 올릴 수 있어요!'); return; }
    var imgs = files.filter(function (f) { return /^image\//.test(f.type || ''); });
    if (!imgs.length) { toast('이미지 파일만 올릴 수 있어요!'); return; }
    var room = MAX_PHOTO_LAYERS - list.length;
    var overflow = imgs.length > room;
    if (overflow) imgs = imgs.slice(0, room);
    var added = [];
    for (var i = 0; i < imgs.length; i++) {
      try {
        var r = await readPhotoLayerFile(imgs[i]);
        p.layerSeq = (p.layerSeq || 0) + 1;
        var ly = defaultPhotoLayerItem(r.src, r.img, r.name);
        ly.id = 'pl-' + Date.now() + '-' + p.layerSeq;
        list.push(ly);
        added.push(ly);
      } catch (e) { /* 건너뜀 */ }
    }
    if (!added.length) { toast('사진을 불러오지 못했어요.'); return; }
    p.activeId = added[added.length - 1].id;
    renderPhotoLayerDom();
    if (overflow) toast('합성 사진은 최대 ' + MAX_PHOTO_LAYERS + '장까지 올릴 수 있어요!');
    else toast('사진을 추가했어요! 썸네일을 눌러 편집할 사진을 고르세요 ♡');
  }

  function deletePhotoLayer(id) {
    var p = state.photo;
    var list = photoLayers();
    var idx = photoLayerIndex(id);
    if (idx < 0) return;
    list.splice(idx, 1);
    if (p.activeId === id) p.activeId = list.length ? list[Math.min(idx, list.length - 1)].id : '';
    renderPhotoLayerDom();
    toast('선택한 사진을 삭제했어요.');
  }

  /* 초기화 = 올린 합성 사진(레이어) 전체 비우기 — 선택 안내 토스트 */
  function resetPhoto() {
    var p = state.photo;
    var n = photoLayers().length;
    p.layers = [];
    p.activeId = '';
    renderPhotoLayerDom();
    if (n > 0) toast('사진을 모두 지웠어요. 다시 올려 보세요!');
    else toast('올린 사진이 없어요. 아래 버튼으로 사진을 올려 보세요 ♡');
  }

  /* 레이어 이미지 드래그 — 잡은 레이어가 자동 선택되고 그 레이어만 움직임 */
  function bindPhotoDrag() {
    var box = el('photoLayers');
    var stage = el('photoStage');
    if (!box || !stage) return;
    var dragging = false, lastX = 0, lastY = 0, pid = null, target = null;

    box.addEventListener('pointerdown', function (e) {
      var img = (e.target && e.target.closest) ? e.target.closest('.photo-user-img') : null;
      if (!img) return;
      var id = img.dataset.layerId;
      var ly = findPhotoLayer(id);
      if (!ly) return;
      if (state.photo.activeId !== id) selectPhotoLayer(id);
      dragging = true;
      target = img;
      pid = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      try { img.setPointerCapture(pid); } catch (err) {}
      img.classList.add('dragging');
      e.preventDefault();
    });
    box.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var ly = photoActiveLayer();
      if (!ly) return;
      var rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      ly.cx = clamp(ly.cx + dx / rect.width, -0.1, 1.1);
      ly.cy = clamp(ly.cy + dy / rect.height, -0.1, 1.1);
      applyPhotoTransform();
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      if (target) target.classList.remove('dragging');
      try { if (pid != null && target) target.releasePointerCapture(pid); } catch (err) {}
      pid = null;
      target = null;
    }
    box.addEventListener('pointerup', endDrag);
    box.addEventListener('pointercancel', endDrag);
  }

  /* PNG 저장용 합성 캔버스 (1080×1350) — 배경 → 레이어 0..N 순서대로 → 폴라로이드 프레임 */
  async function buildYejeolShotCanvas() {
    var W = 1080, H = 1350;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    await drawPhotoBg(ctx, W, H, state.photo.bg);
    var list = photoLayers();
    for (var i = 0; i < list.length; i++) {
      var ly = list[i];
      var img = ly.img;
      if (!img && ly.src) { try { img = await loadImage(ly.src); } catch (e) { img = null; } }
      if (!img) continue;
      var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      if (!iw || !ih) continue;
      var bw = W * 0.62 * (ly.scale / 100);
      var bh = bw * (ih / iw);
      ctx.save();
      ctx.globalAlpha = ly.opacity / 100;
      ctx.translate(ly.cx * W, ly.cy * H);
      ctx.rotate(ly.rot * Math.PI / 180);
      ctx.shadowColor = 'rgba(0,0,0,.22)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      ctx.drawImage(img, -bw / 2, -bh / 2, bw, bh);
      ctx.restore();
    }
    drawPolaroidFrame(ctx, W, H);
    return c;
  }

  async function saveYejeolShot() {
    try {
      var c = await buildYejeolShotCanvas();
      await downloadCanvas(c, 'saengka-yejeolshot-' + stamp() + '.png');
      toast('예절샷 PNG를 저장했어요! X에 자랑해 주세요 ♡');
    } catch (err) {
      console.warn('[saengka] 예절샷 저장 실패', err);
      toast('예절샷을 저장하지 못했어요. 다시 시도해 주세요.');
    }
  }

  /* ─────────────────────────────────────────────
     12. 케이크 촛불 + 콘페티 + 방명록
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
      el('cakeSub').textContent = '소원을 빌었나요? 함께 축하해요 ♡!';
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

  function renderColorPicks() {
    var box = el('colorPicks');
    if (!box) return;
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
    return ((Math.abs(h) % 7) - 3) * 0.95;
  }

  function guestPageCount() {
    return Math.max(1, Math.ceil((state.guestbook || []).length / GUEST_PER_PAGE));
  }
  /* v5.5 · 방명록 데이터 시그니처 — 같으면 DOM 재생성(깜빡임)을 건너뛴다 */
  function guestbookSigOf(list, page) {
    var str = 'p' + (page || 1) + '|';
    (Array.isArray(list) ? list : []).forEach(function (g) {
      str += (g && g.id || '') + '\u0001' + (g && g.createdAt || 0) + '\u0001' + (g && g.nickname || '') + '\u0001' + (g && g.message || '') + '\u0001' + (g && g.color || '') + '\u0002';
    });
    var h = 0;
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return 'gb' + (h >>> 0) + ':' + (Array.isArray(list) ? list.length : 0);
  }
  function renderGuestbook() {
    var wall = el('postitWall');
    if (!wall) return;
    var all = state.guestbook || [];
    var pages = guestPageCount();
    if (!(state.guestPage >= 1)) state.guestPage = 1;
    if (state.guestPage > pages) state.guestPage = pages;
    /* v3.3 · 최신순 정렬 후 8개씩 한 페이지 */
    var sorted = all.slice().sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
    var start = (state.guestPage - 1) * GUEST_PER_PAGE;
    var pageItems = sorted.slice(start, start + GUEST_PER_PAGE);
    /* v5.5 · 동일 데이터면 기존 DOM 유지 (모달 열기·applyOnlineGuestbook 깜빡임 제거) */
    var pageSig = guestbookSigOf(pageItems, state.guestPage) + ':' + pages;
    if (wall.dataset.saengkaSig === pageSig && wall.childElementCount === pageItems.length) return;
    wall.dataset.saengkaSig = pageSig;
    wall.textContent = '';
    pageItems.forEach(function (en) {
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
    el('guestCountChip').textContent = all.length + '장';
    /* 페이지 컨트롤 [ ◀ ] 1 / N [ ▶ ] — 1페이지 이하면 숨김 */
    var pager = el('guestPager');
    if (pager) pager.classList.toggle('hidden', pages <= 1);
    var label = el('guestPageLabel');
    if (label) label.textContent = state.guestPage + ' / ' + pages;
    var prev = el('guestPrevBtn'), next = el('guestNextBtn');
    if (prev) prev.disabled = state.guestPage <= 1;
    if (next) next.disabled = state.guestPage >= pages;
    wall.dataset.page = String(state.guestPage);
    wall.dataset.pages = String(pages);
    wall.dataset.shown = String(pageItems.length);
  }
  function stepGuestPage(delta) {
    var pages = guestPageCount();
    var next = clamp((state.guestPage || 1) + delta, 1, pages);
    if (next === state.guestPage) return;
    state.guestPage = next;
    renderGuestbook();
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
      /* v5.9 · 온라인 방에서는 현재 방(state.guestbook)과 원격에만 반영 — 로컬 IndexedDB guestbook 을 오염시키지 않는다 */
      if (!onlineRoomJoined()) await storage.addGuestbook(entry);
      state.guestbook.push(entry);
      /* v3.3 · 새 글은 최신순 1페이지 맨 앞에 바로 보이게 */
      state.guestPage = 1;
      renderGuestbook();
      renderAdminGuest();
      pushOnlineGuestbook();
      msgEl.value = '';
      el('guestMsgCount').textContent = '0';
      toast('포스트잇을 방명록 벽에 붙였어요 ♡');
    } catch (err) {
      console.warn('[saengka] 방명록 저장 실패', err);
      toast('방명록을 저장하지 못했어요. 다시 시도해 주세요.');
    }
  }

  /* ─────────────────────────────────────────────
     12.5 v3.2 · 케이크 토퍼(픽) & 쿠키 그리기
     ───────────────────────────────────────────── */
  var topperSprites = new Map();   /* src -> { canvas, url, w, h } */
  var topperJobs = new Map();      /* src -> Promise */
  var cakeSel = -1;                /* 선택된 토퍼 index (visitor.cakeToppers 기준) */
  var topperDrag = null;
  var topperUiToken = 0;

  function alphaBBox(canvas) {
    var w = canvas.width, h = canvas.height;
    if (!w || !h) return null;
    var d = canvas.getContext('2d').getImageData(0, 0, w, h).data;
    var x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 24) {
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < 0) return null;
    return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }

  /* 토퍼 이미지 → 흰 배경 자동 투명화 → 두꺼운 흰 칼선(다이컷) + 연한 그림자 + 우드 막대기 스프라이트 */
  async function buildTopperSprite(src) {
    var img = await loadFreshImage(assetUrl(src));
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    if (!iw || !ih) throw new Error('empty image');
    var MAX = 260;
    var sc = Math.min(1, MAX / Math.max(iw, ih));
    var cw = Math.max(1, Math.round(iw * sc)), ch = Math.max(1, Math.round(ih * sc));
    var c = document.createElement('canvas'); c.width = cw; c.height = ch;
    var cx = c.getContext('2d', { willReadFrequently: true });
    cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high';
    cx.drawImage(img, 0, 0, cw, ch);
    try { autoCutoutCanvas(c); } catch (e) {}
    var bbox = alphaBBox(c) || { x: 0, y: 0, w: cw, h: ch };
    var cutW = Math.max(8, bbox.w), cutH = Math.max(8, bbox.h);
    var cut = document.createElement('canvas'); cut.width = cutW; cut.height = cutH;
    cut.getContext('2d').drawImage(c, bbox.x, bbox.y, cutW, cutH, 0, 0, cutW, cutH);

    var r = Math.max(5, Math.round(Math.min(cutW, cutH) * 0.075));   /* 두꺼운 흰 칼선 두께 */
    var stickW = Math.max(7, Math.round(Math.min(cutW, cutH) * 0.085));
    var stickLen = Math.round(Math.max(34, cutH * 0.32));
    var pad = 10;
    var SW = cutW + r * 2 + pad * 2;
    var SH = cutH + r * 2 + pad * 2 + stickLen;
    var out = document.createElement('canvas'); out.width = SW; out.height = SH;
    var octx = out.getContext('2d');
    octx.imageSmoothingEnabled = true; octx.imageSmoothingQuality = 'high';
    var baseX = pad + r, baseY = pad + r;

    /* 1) 실루엣 확장(다이컷) → 흰색 실루엣 캔버스 */
    var sil = document.createElement('canvas'); sil.width = SW; sil.height = SH;
    var sctx = sil.getContext('2d');
    var N = 28;
    for (var i = 0; i < N; i++) {
      var a = (i / N) * Math.PI * 2;
      sctx.drawImage(cut, baseX + Math.cos(a) * r, baseY + Math.sin(a) * r);
    }
    sctx.drawImage(cut, baseX, baseY);
    sctx.globalCompositeOperation = 'source-in';
    sctx.fillStyle = '#FFFFFF';
    sctx.fillRect(0, 0, SW, SH);
    sctx.globalCompositeOperation = 'source-over';

    /* 2) 연한 그림자 */
    octx.save();
    octx.shadowColor = 'rgba(74,53,56,0.30)';
    octx.shadowBlur = 7;
    octx.shadowOffsetY = 4;
    octx.drawImage(sil, 0, 0);
    octx.restore();

    /* 3) 우드 막대기 (흰 칼선 뒤쪽으로 내려 꽂힘) */
    var stX = SW / 2 - stickW / 2;
    var stY = baseY + cutH - r * 1.25;
    var stH = SH - pad - stY;
    rr(octx, stX - 1.5, stY, stickW + 3, stH + 1, stickW * 0.4);
    octx.fillStyle = '#8E5B31'; octx.fill();
    rr(octx, stX, stY, stickW, stH, stickW * 0.35);
    var sg = octx.createLinearGradient(stX, 0, stX + stickW, 0);
    sg.addColorStop(0, '#F4D2A4'); sg.addColorStop(0.45, '#E4B77E'); sg.addColorStop(1, '#C58F58');
    octx.fillStyle = sg; octx.fill();
    octx.fillStyle = 'rgba(255,255,255,0.5)';
    octx.fillRect(stX + stickW * 0.2, stY + 4, Math.max(1, stickW * 0.22), stH - 8);

    /* 4) 흰 칼선 + 원본 이미지 */
    octx.drawImage(sil, 0, 0);
    octx.drawImage(cut, baseX, baseY);

    return { canvas: out, url: out.toDataURL('image/png'), w: SW, h: SH };
  }

  function getTopperSprite(src) {
    if (!src) return Promise.resolve(null);
    var s = topperSprites.get(src);
    if (s) return Promise.resolve(s);
    if (topperJobs.has(src)) return topperJobs.get(src);
    var job = buildTopperSprite(src).then(function (spr) {
      topperSprites.set(src, spr);
      topperJobs.delete(src);
      return spr;
    }).catch(function (e) {
      topperJobs.delete(src);
      console.warn('[saengka] 토퍼 준비 실패', e);
      return null;
    });
    topperJobs.set(src, job);
    return job;
  }
  function preloadCakeToppers() {
    cakeToppers().forEach(function (t) { getTopperSprite(t.img); });
    if (state.visitor && state.visitor.cakeToppers) {
      state.visitor.cakeToppers.forEach(function (p) {
        var t = topperById(p.topperId);
        if (t) getTopperSprite(t.img);
      });
    }
  }
  function topperById(id) {
    var list = cakeToppers();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function placedToppers() { return normalizePlacedToppers(state.visitor.cakeToppers); }
  function savePlacedToppers(list) {
    state.visitor.cakeToppers = normalizePlacedToppers(list);
    scheduleVisitorSave(120);
    /* v5.0 · 온라인 방에 있으면 케이크 토퍼 배치를 함께 공유 */
    if (window.SaengkaOnline && window.SaengkaOnline.getStatus && window.SaengkaOnline.getStatus().joined) window.SaengkaOnline.pushToppers(state.visitor.cakeToppers);
  }
  function defaultTopperSpot(index) {
    var spots = [[0.27, 0.55, -7], [0.73, 0.55, 7], [0.20, 0.66, -4], [0.80, 0.66, 4], [0.5, 0.58, 0]];
    var s = spots[index % spots.length];
    return { x: s[0], y: s[1], rot: s[2] };
  }

  function updateTopperControls() {
    var ctl = el('topperControls');
    if (!ctl) return;
    var placed = placedToppers();
    var sel = placed[cakeSel];
    var has = !!sel;
    ctl.classList.toggle('disabled', !has);
    var sc = el('topperScale'), rt = el('topperRot');
    if (sc) { sc.disabled = !has; sc.value = has ? sel.scale : 100; }
    if (rt) { rt.disabled = !has; rt.value = has ? sel.rot : 0; }
    el('topperScaleOut').textContent = (has ? sel.scale : 100) + '%';
    el('topperRotOut').textContent = (has ? sel.rot : 0) + '°';
    el('topperRemoveBtn').disabled = !has;
    el('topperResetBtn').disabled = placed.length === 0;
    var hint = el('topperHint');
    if (hint) hint.textContent = has ? '드래그해서 원하는 위치로 옮기고, 슬라이더로 크기 · 기울기를 조절해 보세요!' : '토퍼를 누르면 케이크에 꽂혀요! 꽂힌 토퍼는 드래그로 옮길 수 있어요.';
  }

  function markTopperSelection() {
    $$('#topperLayer .topper-item').forEach(function (n) {
      n.classList.toggle('selected', Number(n.dataset.index) === cakeSel);
    });
    $$('#topperTray .topper-chip').forEach(function (c) {
      var id = c.dataset.topper;
      var placed = placedToppers();
      var idx = -1;
      for (var i = 0; i < placed.length; i++) if (placed[i].topperId === id) { idx = i; break; }
      c.classList.toggle('selected', idx >= 0 && idx === cakeSel);
    });
    updateTopperControls();
  }
  function selectTopper(i) {
    cakeSel = i;
    markTopperSelection();
  }

  function renderCakeToppers() {
    var layer = el('topperLayer'), tray = el('topperTray');
    if (!layer || !tray) return;
    var token = ++topperUiToken;
    var list = cakeToppers();
    var placed = placedToppers();
    /* 삭제된 토퍼의 배치는 정리 */
    var valid = placed.filter(function (p) { return !!topperById(p.topperId); });
    if (valid.length !== placed.length) {
      placed = valid;
      state.visitor.cakeToppers = valid;
      scheduleVisitorSave(120);
    }
    if (cakeSel >= placed.length) cakeSel = placed.length - 1;
    if (cakeSel < 0 && placed.length) cakeSel = placed.length - 1;

    /* 트레이 */
    tray.textContent = '';
    if (!list.length) {
      var e = document.createElement('div');
      e.className = 'topper-chip empty-chip';
      e.textContent = '토퍼가 없어요 · 관리에서 추가';
      tray.appendChild(e);
    }
    list.forEach(function (t) {
      var idx = -1;
      for (var i = 0; i < placed.length; i++) if (placed[i].topperId === t.id) { idx = i; break; }
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'topper-chip' + (idx >= 0 ? ' placed' : '') + (idx >= 0 && idx === cakeSel ? ' selected' : '');
      chip.dataset.topper = t.id;
      chip.setAttribute('aria-label', t.name + (idx >= 0 ? ' 토퍼 선택' : ' 토퍼 꽂기'));
      var img = document.createElement('img');
      img.alt = t.name;
      chip.appendChild(img);
      var lab = document.createElement('span');
      lab.textContent = (idx >= 0 ? '꽂힘 · ' : '+ ') + t.name;
      chip.appendChild(lab);
      chip.addEventListener('click', function () { onTopperChipClick(t.id); });
      tray.appendChild(chip);
      getTopperSprite(t.img).then(function (spr) { if (token === topperUiToken && spr) img.src = spr.url; });
    });

    /* 케이크 위 토퍼 레이어 */
    layer.textContent = '';
    var stage = el('cakeStage');
    var sh = stage && stage.clientHeight ? stage.clientHeight : 240;
    placed.forEach(function (p, i) {
      var t = topperById(p.topperId);
      if (!t) return;
      var node = document.createElement('button');
      node.type = 'button';
      node.className = 'topper-item' + (i === cakeSel ? ' selected' : '');
      node.dataset.index = String(i);
      node.dataset.topper = t.id;
      node.style.left = (p.x * 100) + '%';
      node.style.top = (p.y * 100) + '%';
      node.style.height = Math.round(sh * 0.54 * p.scale / 100) + 'px';
      node.style.transform = 'translate(-50%, -100%) rotate(' + p.rot + 'deg)';
      node.setAttribute('aria-label', t.name + ' 토퍼 — 드래그해서 위치 이동');
      var img = document.createElement('img');
      img.alt = t.name; img.draggable = false;
      node.appendChild(img);
      node.addEventListener('pointerdown', function (e) { onTopperPointerDown(e, i, node); });
      node.addEventListener('pointermove', function (e) { onTopperPointerMove(e, i, node); });
      node.addEventListener('pointerup', endTopperDrag);
      node.addEventListener('pointercancel', endTopperDrag);
      node.addEventListener('click', function (e) {
        if (node.dataset.dragged === '1') { node.dataset.dragged = ''; e.preventDefault(); return; }
        selectTopper(i);
      });
      layer.appendChild(node);
      getTopperSprite(t.img).then(function (spr) { if (token === topperUiToken && spr) img.src = spr.url; });
    });
    updateTopperControls();
  }

  function onTopperChipClick(id) {
    var placed = placedToppers();
    var idx = -1;
    for (var i = 0; i < placed.length; i++) if (placed[i].topperId === id) { idx = i; break; }
    if (idx >= 0) { selectTopper(idx); return; }
    var t = topperById(id);
    if (!t) return;
    if (placed.length >= 8) { toast('토퍼는 최대 8개까지 꽂을 수 있어요!'); return; }
    var spot = defaultTopperSpot(placed.length);
    placed.push({ topperId: id, x: spot.x, y: spot.y, scale: 100, rot: spot.rot });
    savePlacedToppers(placed);
    cakeSel = placed.length - 1;
    renderCakeToppers();
    toast(t.name + ' 토퍼를 꽂았어요! 드래그해서 원하는 위치로 옮겨 보세요 ♡');
  }

  function onTopperPointerDown(e, i, node) {
    if (e.button && e.button !== 0) return;
    var stage = el('cakeStage');
    if (!stage) return;
    var placed = placedToppers();
    if (!placed[i]) return;
    var rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    topperDrag = {
      i: i, node: node, pid: e.pointerId, moved: false,
      startX: e.clientX, startY: e.clientY,
      x: placed[i].x, y: placed[i].y, w: rect.width, h: rect.height
    };
    try { node.setPointerCapture(e.pointerId); } catch (err) {}
    selectTopper(i);
  }
  function onTopperPointerMove(e, i, node) {
    if (!topperDrag || topperDrag.node !== node || e.pointerId !== topperDrag.pid) return;
    var dx = e.clientX - topperDrag.startX, dy = e.clientY - topperDrag.startY;
    if (!topperDrag.moved && Math.sqrt(dx * dx + dy * dy) < 4) return;
    topperDrag.moved = true;
    var placed = placedToppers();
    if (!placed[i]) return;
    var nx = clamp(topperDrag.x + dx / topperDrag.w, 0.06, 0.94);
    var ny = clamp(topperDrag.y + dy / topperDrag.h, 0.08, 1.0);
    placed[i].x = Math.round(nx * 1000) / 1000;
    placed[i].y = Math.round(ny * 1000) / 1000;
    state.visitor.cakeToppers = placed;
    node.style.left = (placed[i].x * 100) + '%';
    node.style.top = (placed[i].y * 100) + '%';
    node.dataset.dragged = '1';
  }
  function endTopperDrag(e) {
    if (!topperDrag) return;
    if (e && e.pointerId != null && e.pointerId !== topperDrag.pid) return;
    var d = topperDrag;
    try { d.node.releasePointerCapture(d.pid); } catch (err) {}
    topperDrag = null;
    if (d.moved) savePlacedToppers(state.visitor.cakeToppers);
  }

  function updateSelectedTopper(patch) {
    var placed = placedToppers();
    var sel = placed[cakeSel];
    if (!sel) return;
    Object.assign(sel, patch);
    state.visitor.cakeToppers = placed;
    var node = document.querySelector('#topperLayer .topper-item[data-index="' + cakeSel + '"]');
    if (node) {
      node.style.transform = 'translate(-50%, -100%) rotate(' + sel.rot + 'deg)';
      var stage = el('cakeStage');
      var sh = stage && stage.clientHeight ? stage.clientHeight : 240;
      node.style.height = Math.round(sh * 0.54 * sel.scale / 100) + 'px';
    }
    el('topperScaleOut').textContent = sel.scale + '%';
    el('topperRotOut').textContent = sel.rot + '°';
    var sc = el('topperScale'), rt = el('topperRot');
    if (sc && document.activeElement !== sc) sc.value = sel.scale;
    if (rt && document.activeElement !== rt) rt.value = sel.rot;
    scheduleVisitorSave(160);
  }
  function removeSelectedTopper() {
    var placed = placedToppers();
    if (!placed[cakeSel]) return;
    var t = topperById(placed[cakeSel].topperId);
    placed.splice(cakeSel, 1);
    state.visitor.cakeToppers = placed;
    savePlacedToppers(placed);
    cakeSel = Math.min(cakeSel, placed.length - 1);
    renderCakeToppers();
    toast((t ? t.name + ' ' : '') + '토퍼를 뺐어요.');
  }
  function resetCakeToppers() {
    state.visitor.cakeToppers = [];
    cakeSel = -1;
    savePlacedToppers([]);
    renderCakeToppers();
    toast('케이크 토퍼를 모두 초기화했어요.');
  }

  /* 카페 맵 미니 케이크 위에도 토퍼를 미니로 반영 (drawCakeHD 마지막에 호출) */
  function drawCakeToppersMini(ctx, P) {
    var placed = (state.visitor && state.visitor.cakeToppers) || [];
    if (!placed.length) return;
    placed.forEach(function (p) {
      var t = topperById(p.topperId);
      if (!t) return;
      var spr = topperSprites.get(t.img);
      if (!spr || !spr.canvas) { getTopperSprite(t.img); return; }
      /* v3.6 · 손그림 2단 케이크 파츠(CAFE_CAKE · 220×203) 중심/상단 티어 표면 기준 — 중앙 이동에 자동 동기화 */
      var wx = (CAFE_CAKE.x + CAFE_CAKE.w / 2) + ((p.x * 320) - 160) * 0.62;
      var wy = (CAFE_CAKE.y + 66) + ((p.y * 264) - 132) * 0.40;
      var h = 74 * (p.scale / 100);
      var w = h * (spr.w / spr.h);
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(p.rot * Math.PI / 180);
      ctx.drawImage(spr.canvas, -w / 2, -h, w, h);
      ctx.restore();
    });
  }

  /* ── v3.2 · 쿠키 그리기 (기본 하트 쿠키 / 주최자 이미지 + 베어 먹은 bite) ── */
  var cookieImgCache = new Map();
  var cookieImgJobs = new Map();
  /* v3.9 · 한입 마스크 — 캔버스/이미지 여백과 무관하게 '실제 불투명 영역(bbox)'을 기준으로
     위→아래로 단계별(75%=위 25% · 50%=위 50% · 25%=위 75% · 0%=빈 칸) 물결(치아) 경계를 잘라낸다.
     세로로 좁은 커스텀 쿠키 이미지에서 50%·25%가 빈 여백만 잘려 똑같아 보이던 문제 수정. */
  function cookieAlphaBBox(ctx, S) {
    var data;
    try { data = ctx.getImageData(0, 0, S, S).data; } catch (e) { return null; }
    var x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (var y = 0; y < S; y++) {
      var row = y * S * 4;
      for (var x = 0; x < S; x++) {
        if (data[row + x * 4 + 3] > 16) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < 0) return null;
    return { x0: x0, y0: y0, x1: x1 + 1, y1: y1 + 1 };
  }
  function cookieBiteCutY(xN, base, amp, tilt, cycles) {
    /* 물결(치아) 경계 — 기본 높이 base ± amp, 첫 한입(n=1)은 오른쪽이 더 먹히도록 tilt */
    var w = Math.sin(2 * Math.PI * cycles * xN + 0.65) * 0.62 + Math.sin(2 * Math.PI * cycles * 2.15 * xN + 2.1) * 0.38;
    return base + amp * w + tilt * (xN - 0.5) * 2;
  }
  function applyCookieBiteMask(ctx, S, bbox, bites) {
    var n = clamp(bites || 0, 0, 4);
    if (!n || !bbox) return;
    if (n >= 4) { ctx.clearRect(0, 0, S, S); return; }
    var bw = bbox.x1 - bbox.x0, bh = bbox.y1 - bbox.y0;
    var frac = n * 0.25;                                  /* 1→25% · 2→50% · 3→75% (위에서부터 먹은 비율) */
    var base = bbox.y0 + bh * frac;
    var amp = Math.min(bh * 0.042, S * 0.03, bw * 0.05);  /* 물결 진폭 */
    var tilt = n === 1 ? bh * 0.085 : 0;                  /* 75% 첫 한입은 상단·오른쪽부터 */
    var cycles = Math.max(2.5, Math.min(6, (bw / Math.max(1, bh)) * 2.2));
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.moveTo(bbox.x0 - 2, bbox.y0 - 2);
    ctx.lineTo(bbox.x0 - 2, cookieBiteCutY(0, base, amp, tilt, cycles));
    var steps = Math.max(24, Math.ceil(bw / 2));
    for (var i = 1; i <= steps; i++) {
      var xn = i / steps;
      ctx.lineTo(bbox.x0 + bw * xn, cookieBiteCutY(xn, base, amp, tilt, cycles));
    }
    ctx.lineTo(bbox.x1 + 2, cookieBiteCutY(1, base, amp, tilt, cycles));
    ctx.lineTo(bbox.x1 + 2, bbox.y0 - 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  function drawContainSquare(ctx, img, x, y, w, h) {
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    var k = Math.min(w / iw, h / ih);
    var dw = iw * k, dh = ih * k;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }
  function drawDefaultCookieArt(ctx, S) {
    var r = S * 0.34;
    ctx.save();
    ctx.translate(S / 2, S / 2 + S * 0.02);
    ctx.fillStyle = '#B97A3E';
    heartPath(ctx, 0, 0, r * 1.16); ctx.fill();
    ctx.fillStyle = '#E8B272';
    heartPath(ctx, 0, -1, r * 1.0); ctx.fill();
    ctx.fillStyle = '#F3C98F';
    heartPath(ctx, -r * 0.06, -r * 0.10, r * 0.80); ctx.fill();
    var chips = [[-0.46, -0.30, 0.085], [0.38, -0.26, 0.08], [0.06, 0.20, 0.085], [-0.28, 0.36, 0.075], [0.42, 0.34, 0.07], [-0.12, -0.56, 0.06], [0.20, -0.50, 0.055]];
    chips.forEach(function (c) {
      ctx.fillStyle = '#6B4226';
      ctx.beginPath(); ctx.arc(c[0] * r, c[1] * r, c[2] * r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(c[0] * r - c[2] * r * 0.3, c[1] * r - c[2] * r * 0.3, c[2] * r * 0.32, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#5A3A24';
    ctx.beginPath(); ctx.arc(-r * 0.24, -r * 0.02, r * 0.075, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.24, -r * 0.02, r * 0.075, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(-r * 0.24 - r * 0.025, -r * 0.045, r * 0.028, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.24 - r * 0.025, -r * 0.045, r * 0.028, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5A3A24'; ctx.lineWidth = Math.max(1.5, S * 0.02); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, r * 0.08, r * 0.16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = 'rgba(240,130,150,0.45)';
    ctx.beginPath(); ctx.ellipse(-r * 0.44, r * 0.14, r * 0.11, r * 0.07, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r * 0.44, r * 0.14, r * 0.11, r * 0.07, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function paintCookieCanvas(canvas, imgSrc, bites) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d', { willReadFrequently: true });
    var S = canvas.width;
    ctx.clearRect(0, 0, S, S);
    if (imgSrc) {
      var cached = cookieImgCache.get(imgSrc);
      if (cached && cached.complete) {
        drawContainSquare(ctx, cached, S * 0.10, S * 0.10, S * 0.80, S * 0.80);
      } else if (!cookieImgJobs.has(imgSrc)) {
        cookieImgJobs.set(imgSrc, true);
        loadFreshImage(assetUrl(imgSrc)).then(function (im) {
          cookieImgCache.set(imgSrc, im);
          if (state.meta && state.meta.cookieImg === imgSrc) {
            paintCookieCanvas(el('cookieOptCanvas'), imgSrc, 0);
            paintCookieCanvas(el('cookieAdminPreview'), imgSrc, 0);
            renderSnackDock();
            var cb = el('cookiePreviewBtn');
            if (cb && !cb.classList.contains('hidden')) renderOrderPreview();
          }
        }).catch(function () {});
      }
    } else {
      drawDefaultCookieArt(ctx, S);
    }
    /* v3.9 · 실제 불투명 영역(bbox) 기준 위→아래 물결 한입 마스크 (100%는 그대로 · 0%는 빈 칸) */
    var bbox = cookieAlphaBBox(ctx, S);
    applyCookieBiteMask(ctx, S, bbox, bites);
  }

  /* ─────────────────────────────────────────────
     13. 주인장 관리 모드 (+ v3 NPC 캐릭터 · 대사)
     ───────────────────────────────────────────── */
  function switchAdminTab(name) {
    state.adminTab = name;
    $$('#adminModal .admin-tab').forEach(function (b) {
      var on = b.dataset.adminTab === name;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('#adminModal .admin-pane').forEach(function (p) {
      p.classList.toggle('hidden', p.dataset.adminPane !== name);
    });
    var sheet = document.querySelector('#adminModal .modal-sheet');
    if (sheet) sheet.scrollTop = 0;
  }
  function switchNpcSub(i) {
    if (charCount() === 1) i = 0;
    state.npcTab = i;
    $$('#adminModal .admin-subtab').forEach(function (b) {
      var on = Number(b.dataset.npcSub) === i;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      if (Number(b.dataset.npcSub) === 1) b.classList.toggle('hidden', charCount() === 1);
    });
    var st = el('adminNpcSubtabs');
    if (st) st.classList.toggle('single', charCount() === 1);
    $$('#adminModal .npc-admin-card').forEach(function (c) {
      c.classList.toggle('hidden', Number(c.dataset.npcCard) !== i);
    });
  }
  /* v5.5 · 온라인 방에 초대되어 들어온 게스트(connected && !owner)에게는 관리(방 설정) 버튼을 숨기고 진입도 막는다 */
  function onlineGuestLocked() {
    try {
      var O = window.SaengkaOnline;
      if (!O) return false;
      var connected = O.isConnected ? O.isConnected() : !!(O.getStatus && O.getStatus().joined);
      if (!connected) return false;
      var owner = O.isOwner ? O.isOwner() : true;
      return !owner;
    } catch (e) { return false; }
  }
  function syncAdminAccess() {
    var locked = onlineGuestLocked();
    var b = el('adminBtn');
    if (b) {
      b.classList.toggle('hidden', locked);
      b.setAttribute('aria-hidden', locked ? 'true' : 'false');
    }
    if (locked) {
      var am = el('adminModal');
      if (am && !am.classList.contains('hidden')) closeAdmin();
    }
  }
  function openAdmin() {
    if (onlineGuestLocked()) {
      toast('관리(방 설정)는 방장만 열 수 있어요 ♡');
      return;
    }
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
    renderAdminNpc();
    renderAdminSignboard();
    renderAdminGoods();
    renderAdminPhotoBgs();
    updateUsage();
    renderTicketDesignForm();
    renderAdminYoutube();
    switchAdminTab(state.adminTab || 'info');
    switchNpcSub(state.npcTab || 0);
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
    var stx = el('fSignboardText');
    if (stx) m.signboardText = String(stx.value || '').replace(/\s+/g, ' ').trim().slice(0, 20);
    try {
      await storage.saveMeta(m);
      notifyOnlineMeta();
      renderEntrance();
      renderInvite();
      if (sf.art) sfBuildStatic();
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
    if (!box) return;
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
          notifyOnlineGallery();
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
          cafeBuildBackground();
          cafeReloadGalleryImages().then(function () { if (state.screen === 'cafe' && state.entered) drawCafe(); });
          notifyOnlineGallery();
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

  /* v5.5 · data URL 이 안전선(기본 900k 문자)을 넘으면 더 작은 해상도/품질로 다시 압축 (온라인 1MB 문서 보호) */
  function shrinkDataUrlToMaxChars(dataUrl, maxChars) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        var steps = [[960, 0.8], [800, 0.72], [640, 0.62], [520, 0.55], [420, 0.5], [320, 0.45]];
        var si = 0;
        function next() {
          if (si >= steps.length) { resolve(null); return; }
          var st = steps[si++];
          try {
            var w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
            var sc = Math.min(1, st[0] / Math.max(w0, h0));
            var c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(w0 * sc)); c.height = Math.max(1, Math.round(h0 * sc));
            var cx = c.getContext('2d'); cx.imageSmoothingQuality = 'high';
            cx.drawImage(img, 0, 0, c.width, c.height);
            var out = c.toDataURL('image/webp', st[1]);
            if (out.indexOf('data:image/webp') !== 0) out = c.toDataURL('image/jpeg', st[1]);
            if (out.length <= maxChars) resolve(out); else next();
          } catch (e) { resolve(null); }
        }
        next();
      };
      img.onerror = function () { resolve(null); };
      img.src = dataUrl;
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
        /* v5.5 · 온라인 1MB 문서 보호 — 안전선을 넘으면 클라이언트에서 축소 압축 */
        if (dataUrl.length > GALLERY_SAFE_CHARS) {
          var shrunk = await shrinkDataUrlToMaxChars(dataUrl, GALLERY_SAFE_CHARS);
          if (!shrunk) { console.warn('[saengka] 전시 사진 용량 초과 — 건너뜀', file && file.name); continue; }
          dataUrl = shrunk;
        }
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
    cafeBuildBackground();
    await cafeReloadGalleryImages();
    if (state.screen === 'cafe' && state.entered) drawCafe();
    if (added) notifyOnlineGallery();
    if (added) toast('사진 ' + added + '장을 전시 벽에 추가했어요! (IndexedDB 저장 완료)');
    else toast('사진을 추가하지 못했어요. 이미지 파일인지 확인해 주세요.');
  }

  async function updateUsage() {
    try {
      var bytes = await storage.usageBytes();
      var mb = bytes / (1024 * 1024);
      var txt = mb < 0.1 ? mb.toFixed(3) : mb.toFixed(2);
      var line = '현재 저장 사용량: ' + txt + ' MB · 전시 사진 ' + state.gallery.length + '장';
      var u1 = el('usageLine'); if (u1) u1.textContent = line;
      var u2 = el('usageLine2'); if (u2) u2.textContent = line;
      var sk = el('storageKindNote');
      if (sk) {
        sk.textContent = (storage && storage.kind === 'indexeddb')
          ? '이 브라우저의 IndexedDB에 저장돼요. 카페 정보 · 전시 사진 · 방명록이 이 기기에 저장되고 JSON 백업으로 옮길 수 있어요.'
          : '지금은 임시(메모리) 저장소로 동작해요 — 새로고침하면 사라져요.';
      }
    } catch (e) {
      var u3 = el('usageLine'); if (u3) u3.textContent = '사용량을 계산하지 못했어요';
    }
  }

  /* v3.1 · 전체 데이터 초기화 (두 번 눌러 확인) */
  var resetTimer = null;
  function onResetAllClick() {
    var btn = el('resetAllBtn');
    if (!btn) return;
    if (btn.dataset.confirm === '1') {
      if (resetTimer) clearTimeout(resetTimer);
      btn.dataset.confirm = '';
      btn.textContent = '전체 데이터 초기화';
      resetAllData();
      return;
    }
    btn.dataset.confirm = '1';
    btn.textContent = '정말 초기화할까요? 한 번 더 누르세요';
    resetTimer = setTimeout(function () {
      btn.dataset.confirm = '';
      btn.textContent = '전체 데이터 초기화';
    }, 4000);
  }
  async function resetAllData() {
    try {
      clearThemeOverride();   /* v5.4 · 전체 초기화는 직접 고른 개인 테마도 함께 되돌린다 */
      var meta = Object.assign({}, DEFAULT_META);
      meta.npcs = defaultNpcs();
      meta.ticketDesign = defaultTicketDesign();
      meta = normalizeMeta(meta);
      meta.localCleanV = SaengkaDB.LOCAL_CLEAN_V;
      await storage.saveMeta(meta);
      notifyOnlineMeta();
      var now = Date.now();
      await storage.replaceGallery(DEFAULT_GALLERY.map(function (g, i) {
        return Object.assign({ addedAt: now - (DEFAULT_GALLERY.length - i) * 60000, custom: false }, g);
      }));
      await storage.replaceGuestbook(DEFAULT_GUESTBOOK.map(function (g) { return Object.assign({}, g); }));
      await reloadState();
      /* v5.9 · 온라인 방에 있는 동안에는 로컬로 다시 읽은 방명록을 방에 올리지 않고 현재 방의 원격 방명록을 유지 */
      restoreOnlineGuestbookFromRoom();
      applyTheme(state.meta.theme, false);
      buildNpcs();
      applyCharLabels();
      preloadCakeToppers();
      renderAll();
      await cafeReloadNpcImages();
      await cafeReloadStandeeImages();
      await cafeReloadGalleryImages();
      cafeBuildBackground();
      renderAdminNpc();
      renderAdminGoods();
      renderAdminPhotoBgs();
      renderAdminGallery();
      renderAdminGuest();
      renderAdminSignboard();
      renderTicketDesignForm();
      renderCookieOption();
      updateUsage();
      sfReloadImages();
      pushOnlineGuestbook(); pushOnlineToppers(); notifyOnlineGallery();
      toast('카페 데이터를 기본 상태로 초기화했어요.');
    } catch (err) {
      console.warn('[saengka] 초기화 실패', err);
      toast('초기화하지 못했어요. 다시 시도해 주세요.');
    }
  }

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
    var box = el('adminGuest');
    if (!box) return;
    /* v5.5 · 동일 데이터면 재렌더 생략 (깜빡임·버튼 포커스 이탈 방지) */
    var adminGbSig = guestbookSigOf(state.guestbook || [], 0);
    if (box.dataset.saengkaSig === adminGbSig && box.childElementCount > 0) return;
    resetPendingDelete();
    box.dataset.saengkaSig = adminGbSig;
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
      /* v5.9 · 온라인 방에서는 원격 방명록에서만 삭제 — 로컬 IndexedDB guestbook 무손상 */
      if (!onlineRoomJoined()) await storage.deleteGuestbook(id);
      state.guestbook = state.guestbook.filter(function (g) { return g.id !== id; });
      renderGuestbook();
      renderAdminGuest();
      pushOnlineGuestbook();
      toast('방명록을 삭제했어요.');
    } catch (err) {
      console.warn(err);
      toast('삭제하지 못했어요. 다시 시도해 주세요.');
    }
  }

  async function exportBackup() {
    try {
      var data = await storage.exportAll();
      /* v3.2 · 저장소 원본이 아닌 정규화된 현재 meta·visitor 도 함께 담아 신규 필드 누락 방지 */
      data.meta = JSON.parse(JSON.stringify(state.meta));
      data.visitor = JSON.parse(JSON.stringify(state.visitor));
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
      /* v5.2 · 예전 버전 백업 JSON 을 불러와도 옛 문구·삭제 이미지가 살아나지 않게 자동 정리 */
      if (SaengkaDB.migrateLegacyData && !(data.meta && data.meta.localCleanV === SaengkaDB.LOCAL_CLEAN_V)) {
        var rb = await storage.exportAll();
        var cb = SaengkaDB.migrateLegacyData(rb);
        if (cb.changed) {
          await storage.saveMeta(cb.meta);
          await storage.replaceGallery(cb.gallery);
          await storage.replaceGuestbook(cb.guestbook);
          if (cb.visitor) await storage.saveVisitor(cb.visitor);
        }
      }
      await reloadState();
      /* v5.9 · 온라인 방에 있는 동안에는 로컬로 다시 읽은 방명록을 방에 올리지 않고 현재 방의 원격 방명록을 유지 */
      restoreOnlineGuestbookFromRoom();
      applyTheme(state.meta.theme, false);
      buildNpcs();
      applyCharLabels();
      preloadCakeToppers();
      renderAll();
      await cafeReloadNpcImages();
      await cafeReloadStandeeImages();
      await cafeReloadGalleryImages();
      cafeBuildBackground();
      renderAdminNpc();
      renderAdminGoods();
      renderAdminPhotoBgs();
      renderAdminSignboard();
      renderTicketDesignForm();
      sfReloadImages();
      if (state.screen === 'cafe' && state.entered) drawCafe();
      pushOnlineGuestbook(); pushOnlineToppers(); notifyOnlineGallery();
      toast('백업을 불러왔어요! (사진 ' + state.gallery.length + '장 · 방명록 ' + state.guestbook.length + '장)');
    } catch (err) {
      console.warn('[saengka] 백업 불러오기 실패', err);
      toast('백업 파일을 읽지 못했어요: ' + (err && err.message ? err.message : '형식 오류'));
    }
  }

  /* ── v3 · NPC 캐릭터 · 대사 관리 ── */
  function npcSrc(i) {
    var npcs = state.meta && state.meta.npcs;
    var d = npcs && npcs[i];
    if (d && d.img && /^data:image\//.test(d.img)) return d.img;
    return i === 0 ? NPC_DEFAULT_SRC.char1 : NPC_DEFAULT_SRC.char2;
  }
  /* v5.0 · 빈 슬롯 미리보기 토글 — 이미지가 있으면 img, 없으면 점선 ＋ 빈 슬롯 */
  function setSlotPreview(imgEl, src, emptyEl) {
    if (!imgEl) return;
    if (src) { imgEl.src = assetUrl(src); imgEl.classList.remove('hidden'); if (emptyEl) emptyEl.classList.add('hidden'); }
    else { imgEl.removeAttribute('src'); imgEl.classList.add('hidden'); if (emptyEl) emptyEl.classList.remove('hidden'); }
  }

  function renderAdminNpc() {
    var npcs = (state.meta && state.meta.npcs) || defaultNpcs();
    for (var i = 0; i < 2; i++) {
      var d = npcs[i] || DEFAULT_NPCS[i];
      var nameEl = el('npcName' + i), linesEl = el('npcLines' + i), pv = el('npcPreview' + i);
      if (nameEl) nameEl.value = d.name || '';
      if (linesEl) linesEl.value = (d.lines || []).join('\n');
      setSlotPreview(pv, npcSrc(i), el('npcPreviewEmpty' + i));
      var subBtn = document.querySelector('#adminModal .admin-subtab[data-npc-sub="' + i + '"]');
      if (subBtn) subBtn.textContent = '캐릭터 ' + (i + 1) + ' · ' + (d.name || DEFAULT_NPCS[i].name);
      /* v3.2 · 등신대 전용 이미지 · 크기 슬라이더 */
      var spv = el('standeePreview' + i);
      setSlotPreview(spv, standeeSrc(i), el('standeePreviewEmpty' + i));
      var ssc = el('standeeScale' + i), sso = el('standeeScaleOut' + i);
      var sv = standeeScale(i);
      if (ssc) ssc.value = sv;
      if (sso) sso.textContent = sv + '%';
    }
    var cnt = charCount();
    $$('#adminCharModeSec .char-mode-btn').forEach(function (b) {
      var on = Number(b.dataset.charCount) === cnt;
      b.classList.toggle('active', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    var sub1 = document.querySelector('#adminModal .admin-subtab[data-npc-sub="1"]');
    if (sub1) sub1.classList.toggle('hidden', cnt === 1);
    var st = el('adminNpcSubtabs');
    if (st) st.classList.toggle('single', cnt === 1);
    var cmn = el('charModeNote');
    if (cmn) cmn.textContent = cnt === 1
      ? '지금은 1명만 모드예요. 카페 맵 NPC · 외관 창문 · 등신대 무대 · 기념샷에 캐릭터 1만 나와요. 캐릭터 2 데이터는 보관 중이에요.'
      : '지금은 2명 함께 모드예요. 카페 맵 NPC · 외관 창문 · 등신대 무대 · 기념샷에 두 캐릭터가 함께 나와요.';
  }

  /* 흰 배경 이미지를 테두리 플러드필로 자동 투명 처리 (이미 투명하면 그대로 유지) */
  function autoCutoutCanvas(canvas) {
    var ctx = canvas.getContext('2d');
    var w = canvas.width, h = canvas.height;
    if (!w || !h) return false;
    var id = ctx.getImageData(0, 0, w, h);
    var d = id.data;
    var hasAlpha = false;
    for (var ai = 3; ai < d.length; ai += 4 * 23) { if (d[ai] < 235) { hasAlpha = true; break; } }
    if (hasAlpha) return false;
    var mask = new Uint8Array(w * h);
    var queue = new Int32Array(w * h);
    var qh = 0, qt = 0;
    function isBg(idx) {
      var p = idx * 4, r = d[p], g = d[p + 1], b = d[p + 2];
      var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      return (r + g + b) / 3 >= 232 && (mx - mn) <= 30;
    }
    function push(x, y) {
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      var idx = y * w + x;
      if (mask[idx] || !isBg(idx)) return;
      mask[idx] = 1; queue[qt++] = idx;
    }
    for (var x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
    for (var y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
    while (qh < qt) {
      var cur = queue[qh++];
      var cx = cur % w, cy = (cur - cx) / w;
      push(cx - 1, cy); push(cx + 1, cy); push(cx, cy - 1); push(cx, cy + 1);
    }
    var removed = 0;
    for (var mi = 0; mi < w * h; mi++) {
      if (mask[mi]) { d[mi * 4 + 3] = 0; removed++; }
    }
    if (removed < w * h * 0.02) return false;
    for (var yy = 1; yy < h - 1; yy++) {
      for (var xx = 1; xx < w - 1; xx++) {
        var idx2 = yy * w + xx;
        if (mask[idx2]) continue;
        if (mask[idx2 - 1] || mask[idx2 + 1] || mask[idx2 - w] || mask[idx2 + w]) {
          var p2 = idx2 * 4;
          var lum = (d[p2] + d[p2 + 1] + d[p2 + 2]) / 3;
          var mx2 = Math.max(d[p2], d[p2 + 1], d[p2 + 2]), mn2 = Math.min(d[p2], d[p2 + 1], d[p2 + 2]);
          if (lum > 190 && (mx2 - mn2) <= 45) {
            d[p2 + 3] = Math.round(Math.max(0.08, Math.min(1, (255 - lum) / 65)) * 230);
          }
        }
      }
    }
    ctx.putImageData(id, 0, 0);
    return true;
  }

  async function onNpcImageUpload(ev, i) {
    var file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('이미지 파일만 올릴 수 있어요!'); return; }
    try {
      toast('이미지를 준비하는 중…');
      var url = URL.createObjectURL(file);
      var img;
      try { img = await loadFreshImage(url); } catch (e) { img = await loadFreshImage(url); }
      URL.revokeObjectURL(url);
      var w = img.naturalWidth, h = img.naturalHeight;
      var s = Math.min(1, 512 / Math.max(w, h));
      var c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
      var cx = c.getContext('2d', { willReadFrequently: true });
      cx.imageSmoothingQuality = 'high';
      cx.drawImage(img, 0, 0, c.width, c.height);
      autoCutoutCanvas(c);
      var out = c.toDataURL('image/webp', 0.9);
      if (out.indexOf('data:image/webp') !== 0) out = c.toDataURL('image/png');
      var npcs = state.meta.npcs = state.meta.npcs || defaultNpcs();
      npcs[i].img = out;
      await storage.saveMeta(state.meta);
      notifyOnlineMeta();
      renderAdminNpc();
      await cafeReloadNpcImages(i);
      sf.imgsReady = false; sf.imgs = {}; sfEnsureImages().then(function () { if (sf.art) sfBuildStatic(); });
      toast('이미지를 올렸어요! (배경 투명 자동 정리 · WebP)');
    } catch (err) {
      console.warn('[saengka] NPC 이미지 업로드 실패', err);
      toast('이미지를 올리지 못했어요. 다시 시도해 주세요.');
    }
  }

  async function resetNpcImage(i) {
    var npcs = state.meta.npcs = state.meta.npcs || defaultNpcs();
    npcs[i].img = '';
    await storage.saveMeta(state.meta);
    notifyOnlineMeta();
    renderAdminNpc();
    await cafeReloadNpcImages(i);
    sf.imgsReady = false; sf.imgs = {}; sfEnsureImages().then(function () { if (sf.art) sfBuildStatic(); });
    toast('빈 슬롯으로 되돌렸어요.');
  }

  async function saveNpcFromForm(i) {
    var npcs = state.meta.npcs = state.meta.npcs || defaultNpcs();
    var name = (el('npcName' + i).value || '').trim().slice(0, 12) || DEFAULT_NPCS[i].name;
    var lines = (el('npcLines' + i).value || '').split(/\r?\n/).map(function (s) { return s.trim().slice(0, 40); }).filter(Boolean).slice(0, 20);
    npcs[i].name = name;
    npcs[i].lines = lines.length ? lines : DEFAULT_NPCS[i].lines.slice();
    try {
      await storage.saveMeta(state.meta);
      notifyOnlineMeta();
      if (cafe.npcs[i]) {
        cafe.npcs[i].name = name;
        cafe.npcs[i].bubble = { text: npcs[i].lines[0], until: cafe.time + 6 };
      }
      renderAdminNpc();
      applyCharLabels();
      if (state.screen === 'cafe' && state.entered) { cafeSyncZoneUi(); drawCafe(); }
      toast('캐릭터 ' + (i + 1) + ' 저장 완료! 카페 맵에 바로 반영됐어요 ♡');
    } catch (err) {
      console.warn(err);
      toast('저장하지 못했어요. 다시 시도해 주세요.');
    }
  }

  /* ─────────────────────────────────────────────
     13.5 v3.2 · 관리(⚙) 확장 — 캐릭터 1명/2명 · 등신대 · 굿즈·전프레 풀커스텀 · 포토존 배경
     ───────────────────────────────────────────── */
  function applyCharLabels() {
    var cnt = charCount();
    var n0 = npcDisplayName(0), n1 = npcDisplayName(1);
    CAFE_ZONES.forEach(function (z) {
      if (z.id === 'standee') {
        z.name = cnt === 1 ? n0 + ' 등신대' : n0 + ' & ' + n1 + ' 등신대';
        z.short = '등신대 존';
        z.label = '등신대랑 사진 찍기';
      }
    });
    var t = el('standeeTitle');
    /* v5.5 · 이름(원문 보존) + 뒤 문구만 번역 (i18n TPL 이 '· 등신대 기념샷'을 언어별로 번역) */
    if (t) t.textContent = cnt === 1 ? n0 + ' 등신대 기념샷' : n0 + ' & ' + n1 + ' 등신대 기념샷';
    var note = el('standeeNote');
    if (note) note.textContent = cnt === 1
      ? n0 + ' 등신대 이미지 + 내 캐릭터(음료 포함!) + 최애 생일카페 프레임·날짜·닉네임이 담긴 1080×1080 기념샷이에요 ♡'
      : '등신대 이미지 + 내 캐릭터(음료 포함!) + 최애 생일카페 프레임·날짜·닉네임이 담긴 1080×1080 기념샷이에요 ♡';
  }

  function applyCharMode() {
    buildNpcs();
    applyCharLabels();
    if (sf.art) sfBuildStatic();
    if (state.screen === 'entrance') drawStorefront(performance.now());
    cafe._uiKey = '';
    if (state.screen === 'cafe' && state.entered) { cafeSyncZoneUi(); drawCafe(); drawMinimap(); }
    if (!el('standeeModal').classList.contains('hidden')) shotStandeePhoto();
    updateCafeHeader();
  }

  async function setCharCount(n) {
    var v = n === 1 ? 1 : 2;
    if (state.meta.charCount === v) return;
    state.meta.charCount = v;
    await storage.saveMeta(state.meta);
    notifyOnlineMeta();
    applyCharMode();
    renderAdminNpc();
    switchNpcSub(state.npcTab === 1 && v === 2 ? 1 : 0);
    toast(v === 1 ? '1명만 모드예요! ' + npcDisplayName(0) + ' 한 명이 카페를 꾸며요 ♡' : '2명 함께 모드로 돌아왔어요! ' + npcDisplayName(0) + ' & ' + npcDisplayName(1) + ' ♡');
  }

  /* ── 등신대 이미지 · 크기 ── */
  async function onStandeeImageUpload(ev, i) {
    var file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('이미지 파일만 올릴 수 있어요!'); return; }
    try {
      toast('등신대 이미지를 준비하는 중…');
      var url = URL.createObjectURL(file);
      var img = await loadFreshImage(url);
      URL.revokeObjectURL(url);
      var w = img.naturalWidth, h = img.naturalHeight;
      var s = Math.min(1, 768 / Math.max(w, h));
      var c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
      var cx = c.getContext('2d', { willReadFrequently: true });
      cx.imageSmoothingQuality = 'high';
      cx.drawImage(img, 0, 0, c.width, c.height);
      autoCutoutCanvas(c);
      var out = c.toDataURL('image/webp', 0.9);
      if (out.indexOf('data:image/webp') !== 0) out = c.toDataURL('image/png');
      state.meta.npcs[i].standeeImg = out;
      await storage.saveMeta(state.meta);
      notifyOnlineMeta();
      renderAdminNpc();
      await cafeReloadStandeeImages(i);
      if (state.screen === 'cafe' && state.entered) drawCafe();
      if (!el('standeeModal').classList.contains('hidden')) shotStandeePhoto();
      toast('등신대 이미지를 올렸어요! 카페 등신대 무대와 기념샷에 바로 반영돼요 ♡');
    } catch (err) {
      console.warn('[saengka] 등신대 이미지 업로드 실패', err);
      toast('등신대 이미지를 올리지 못했어요. 다시 시도해 주세요.');
    }
  }

  async function resetStandeeImage(i) {
    state.meta.npcs[i].standeeImg = '';
    await storage.saveMeta(state.meta);
    notifyOnlineMeta();
    renderAdminNpc();
    await cafeReloadStandeeImages(i);
    if (state.screen === 'cafe' && state.entered) drawCafe();
    if (!el('standeeModal').classList.contains('hidden')) shotStandeePhoto();
    toast('등신대를 빈 슬롯으로 되돌렸어요.');
  }

  function onStandeeScaleInput(i) {
    var inp = el('standeeScale' + i);
    if (!inp) return;
    var v = clamp(Math.round(Number(inp.value)), STANDEE_SCALE_MIN, STANDEE_SCALE_MAX);
    state.meta.npcs[i].standeeScale = v;
    var out = el('standeeScaleOut' + i);
    if (out) out.textContent = v + '%';
    scheduleMetaSave(180);
    if (state.screen === 'cafe' && state.entered) drawCafe();
  }
  function onStandeeScaleChange(i) {
    var inp = el('standeeScale' + i);
    if (inp) {
      var v = clamp(Math.round(Number(inp.value)), STANDEE_SCALE_MIN, STANDEE_SCALE_MAX);
      state.meta.npcs[i].standeeScale = v;
      var out = el('standeeScaleOut' + i);
      if (out) out.textContent = v + '%';
    }
    saveMetaNow();
    if (!el('standeeModal').classList.contains('hidden')) shotStandeePhoto();
  }

  /* ── 굿즈 · 전프레 · 럭드 · 쿠키 · 토퍼 관리 UI ── */
  var photoBgToken = 0;
  var adminTopperToken = 0;

  function miniBtn(label, cls, onClick) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'mini-btn' + (cls ? ' ' + cls : '');
    b.textContent = label;
    if (onClick) b.addEventListener('click', onClick);
    return b;
  }
  function uploadMini(label, onFile) {
    var lab = document.createElement('label');
    lab.className = 'mini-btn upload';
    lab.textContent = label;
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*'; inp.hidden = true;
    inp.addEventListener('change', onFile);
    lab.appendChild(inp);
    return lab;
  }
  function goodsThumb(src, cls) {
    if (!src) {
      var sp = document.createElement('span');
      sp.className = 'goods-thumb slot-empty' + (cls ? ' ' + cls : '');
      sp.setAttribute('aria-hidden', 'true');
      sp.textContent = '＋';
      return sp;
    }
    var img = document.createElement('img');
    img.className = 'goods-thumb' + (cls ? ' ' + cls : '');
    img.alt = '';
    img.draggable = false;
    img.src = assetUrl(src);
    return img;
  }
  function goodsNameInput(value, maxLen, placeholder, onCommit) {
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'caption-input goods-name';
    inp.value = value || '';
    inp.maxLength = maxLen || 20;
    inp.placeholder = placeholder || '이름';
    inp.addEventListener('change', function () { onCommit(inp.value, inp); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
    return inp;
  }

  function afterGoodsChange() {
    renderAdminGoods();
    renderHolders();
    renderCup();
    renderShelf();
    renderCookieOption();
    renderProbList();
    renderDex();
    preloadCakeToppers();
    renderSnackDock();
    var chip = document.querySelector('#orderModal .zone-head-right .count-chip');
    if (chip) chip.textContent = '전프레 ' + perksList().length + '종';
    if (state.screen === 'cafe' && state.entered) drawCafe();
    updateUsage();
  }

  async function onGoodsImage(ev, kind, id) {
    var file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('이미지 파일만 올릴 수 있어요!'); return; }
    try {
      toast('이미지를 압축하는 중…');
      var dataUrl = await compressImageFile(file, 512, 0.86);
      if (kind === 'holder') {
        var h = holdersList().filter(function (x) { return x.id === id; })[0];
        if (!h) return;
        h.img = dataUrl;
      } else if (kind === 'perk') {
        var p = perksList().filter(function (x) { return x.id === id; })[0];
        if (!p) return;
        p.img = dataUrl; p.dynamic = false;
      } else if (kind === 'lucky') {
        var it = luckyItems().filter(function (x) { return x.id === id; })[0];
        if (!it) return;
        it.img = dataUrl;
      } else if (kind === 'topper') {
        var t = topperById(id);
        if (!t) return;
        var oldSrc = t.img;
        t.img = dataUrl;
        topperSprites.delete(oldSrc);
      }
      await saveMetaNow();
      afterGoodsChange();
      toast('이미지를 올렸어요! 바로 반영됐어요 ♡');
    } catch (err) {
      console.warn('[saengka] 굿즈 이미지 업로드 실패', err);
      toast('이미지를 올리지 못했어요. 다시 시도해 주세요.');
    }
  }

  function renderAdminHolders() {
    var box = el('adminHolders');
    if (!box) return;
    var list = holdersList();
    box.textContent = '';
    if (state.order.holder && !list.some(function (h) { return h.id === state.order.holder; })) state.order.holder = list[0].id;
    list.forEach(function (h) {
      var row = document.createElement('div');
      row.className = 'goods-row'; row.dataset.id = h.id;
      row.appendChild(goodsThumb(h.img));
      var main = document.createElement('div'); main.className = 'goods-main';
      main.appendChild(goodsNameInput(h.name, 16, '컵홀더 이름', function (val) {
        h.name = normText(val, 16, h.name);
        saveMetaNow(); afterGoodsChange();
      }));
      var acts = document.createElement('div'); acts.className = 'goods-actions';
      acts.appendChild(uploadMini('🖼 이미지', function (ev) { onGoodsImage(ev, 'holder', h.id); }));
      var def = HOLDERS.filter(function (d) { return d.id === h.id; })[0];
      if (def) acts.appendChild(miniBtn('기본값', '', function () {
        h.name = def.name; h.img = def.img;
        saveMetaNow(); afterGoodsChange();
        toast('컵홀더를 기본값으로 되돌렸어요.');
      }));
      var del = miniBtn('삭제', 'danger', function () {
        if (holdersList().length <= 1) { toast('컵홀더는 최소 1개는 남겨 주세요!'); return; }
        state.meta.holders = holdersList().filter(function (x) { return x.id !== h.id; });
        if (state.order.holder === h.id) state.order.holder = state.meta.holders[0].id;
        saveMetaNow(); afterGoodsChange();
        toast('컵홀더를 삭제했어요.');
      });
      if (list.length <= 1) { del.disabled = true; del.title = '컵홀더는 최소 1개 필요해요'; }
      acts.appendChild(del);
      main.appendChild(acts);
      row.appendChild(main);
      box.appendChild(row);
    });
  }

  function renderAdminPerks() {
    var box = el('adminPerks');
    if (!box) return;
    var list = perksList();
    box.textContent = '';
    list.forEach(function (p) {
      var row = document.createElement('div');
      row.className = 'goods-row'; row.dataset.id = p.id;
      row.appendChild(goodsThumb(p.dynamic ? (currentHolder().img || '') : p.img));
      var main = document.createElement('div'); main.className = 'goods-main';
      var line = document.createElement('div'); line.className = 'goods-line';
      line.appendChild(goodsNameInput(p.name, 20, '전프레 이름', function (val) {
        p.name = normText(val, 20, p.name);
        saveMetaNow(); afterGoodsChange();
      }));
      var g = document.createElement('input');
      g.type = 'text'; g.className = 'caption-input goods-grade'; g.maxLength = 12;
      g.value = p.grade || '기본'; g.placeholder = '등급'; g.setAttribute('aria-label', '전프레 등급');
      g.title = '등급 (예: 기본 / 스페셜 / 한정)';
      g.addEventListener('change', function () {
        p.grade = normText(g.value, 12, '기본'); g.value = p.grade;
        saveMetaNow(); afterGoodsChange();
      });
      line.appendChild(g);
      main.appendChild(line);
      var acts = document.createElement('div'); acts.className = 'goods-actions';
      acts.appendChild(uploadMini('🖼 이미지', function (ev) { onGoodsImage(ev, 'perk', p.id); }));
      var def = PERKS.filter(function (d) { return d.id === p.id; })[0];
      if (def) acts.appendChild(miniBtn('기본값', '', function () {
        p.name = def.name; p.tag = def.tag; p.grade = def.grade; p.dynamic = def.dynamic; p.img = def.img;
        saveMetaNow(); afterGoodsChange();
        toast('전프레를 기본값으로 되돌렸어요.');
      }));
      var del = miniBtn('삭제', 'danger', function () {
        if (perksList().length <= 1) { toast('전프레는 최소 1개는 남겨 주세요!'); return; }
        state.meta.perks = perksList().filter(function (x) { return x.id !== p.id; });
        saveMetaNow(); afterGoodsChange();
        toast('전프레를 삭제했어요.');
      });
      if (list.length <= 1) { del.disabled = true; del.title = '전프레는 최소 1개 필요해요'; }
      acts.appendChild(del);
      main.appendChild(acts);
      row.appendChild(main);
      box.appendChild(row);
    });
  }

  function renderAdminLucky() {
    var box = el('adminLucky');
    if (!box) return;
    var list = luckyItems();
    box.textContent = '';
    list.forEach(function (it) {
      var row = document.createElement('div');
      row.className = 'goods-row'; row.dataset.id = it.id;
      row.appendChild(goodsThumb(it.img));
      var main = document.createElement('div'); main.className = 'goods-main';
      var line = document.createElement('div'); line.className = 'goods-line';
      line.appendChild(goodsNameInput(it.name, 24, '럭드 굿즈 이름', function (val) {
        it.name = normText(val, 24, it.name);
        saveMetaNow(); afterGoodsChange();
      }));
      var sel = document.createElement('select');
      sel.className = 'goods-grade';
      sel.setAttribute('aria-label', '럭드 등급');
      LUCKY_GRADES.forEach(function (g) {
        var o = document.createElement('option');
        o.value = g; o.textContent = g;
        if (it.grade === g) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', function () {
        it.grade = LUCKY_GRADES.indexOf(sel.value) >= 0 ? sel.value : 'N';
        saveMetaNow(); afterGoodsChange();
        toast(it.name + ' 등급을 ' + it.grade + '(으)로 바꿨어요.');
      });
      line.appendChild(sel);
      main.appendChild(line);
      var acts = document.createElement('div'); acts.className = 'goods-actions';
      acts.appendChild(uploadMini('🖼 이미지', function (ev) { onGoodsImage(ev, 'lucky', it.id); }));
      var def = LUCKY_ITEMS.filter(function (d) { return d.id === it.id; })[0];
      if (def) acts.appendChild(miniBtn('기본값', '', function () {
        it.name = def.name; it.grade = def.grade; it.img = def.img;
        saveMetaNow(); afterGoodsChange();
        toast('럭드 굿즈를 기본값으로 되돌렸어요.');
      }));
      var del = miniBtn('삭제', 'danger', function () {
        if (luckyItems().length <= 1) { toast('럭드 굿즈는 최소 1개는 남겨 주세요!'); return; }
        state.meta.luckyItems = luckyItems().filter(function (x) { return x.id !== it.id; });
        saveMetaNow(); afterGoodsChange();
        toast('럭드 굿즈를 삭제했어요.');
      });
      if (list.length <= 1) { del.disabled = true; del.title = '럭드 굿즈는 최소 1개 필요해요'; }
      acts.appendChild(del);
      main.appendChild(acts);
      row.appendChild(main);
      box.appendChild(row);
    });
  }

  function renderAdminCookie() {
    paintCookieCanvas(el('cookieAdminPreview'), state.meta && state.meta.cookieImg, 0);
  }

  async function onCookieImgUpload(ev) {
    var file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('이미지 파일만 올릴 수 있어요!'); return; }
    try {
      toast('쿠키 이미지를 압축하는 중…');
      var dataUrl = await compressImageFile(file, 400, 0.86);
      state.meta.cookieImg = dataUrl;
      await saveMetaNow();
      try { cookieImgCache.set(dataUrl, await loadFreshImage(dataUrl)); } catch (e) {}
      afterGoodsChange();
      renderCookieOption();
      renderSnackDock();
      toast('쿠키 이미지를 올렸어요! 주문 · 특전과 카페 도크에 바로 반영돼요 ♡');
    } catch (err) {
      console.warn('[saengka] 쿠키 이미지 업로드 실패', err);
      toast('쿠키 이미지를 올리지 못했어요. 다시 시도해 주세요.');
    }
  }

  function renderAdminToppers() {
    var box = el('adminToppers');
    if (!box) return;
    var list = cakeToppers();
    var cntEl = el('topperCount');
    if (cntEl) cntEl.textContent = list.length + ' / ' + MAX_CAKE_TOPPERS;
    var addInp = el('topperUpload');
    if (addInp) addInp.disabled = list.length >= MAX_CAKE_TOPPERS;
    var addLab = addInp && addInp.closest('label');
    if (addLab) addLab.style.opacity = list.length >= MAX_CAKE_TOPPERS ? '.45' : '';
    box.textContent = '';
    if (!list.length) {
      var e = document.createElement('p');
      e.className = 'empty-admin';
      e.textContent = '토퍼가 없어요. 기본값 복원을 누르거나 새 토퍼를 추가해 보세요!';
      box.appendChild(e);
      return;
    }
    var token = ++adminTopperToken;
    list.forEach(function (t) {
      var row = document.createElement('div');
      row.className = 'goods-row'; row.dataset.id = t.id;
      var img = document.createElement('img');
      img.className = 'goods-thumb'; img.alt = t.name + ' 토퍼 미리보기';
      row.appendChild(img);
      getTopperSprite(t.img).then(function (spr) { if (spr && token === adminTopperToken) img.src = spr.url; });
      var main = document.createElement('div'); main.className = 'goods-main';
      main.appendChild(goodsNameInput(t.name, 12, '토퍼 이름', function (val) {
        t.name = normText(val, 12, t.name);
        saveMetaNow(); afterGoodsChange();
      }));
      var acts = document.createElement('div'); acts.className = 'goods-actions';
      acts.appendChild(uploadMini('🖼 이미지 교체', function (ev) { onGoodsImage(ev, 'topper', t.id); }));
      acts.appendChild(miniBtn('삭제', 'danger', function () {
        state.meta.cakeToppers = cakeToppers().filter(function (x) { return x.id !== t.id; });
        saveMetaNow(); afterGoodsChange();
        if (!el('guestbookModal').classList.contains('hidden')) renderCakeToppers();
        toast('토퍼를 삭제했어요.');
      }));
      main.appendChild(acts);
      row.appendChild(main);
      box.appendChild(row);
    });
  }

  function renderAdminGoods() {
    renderAdminHolders();
    renderAdminPerks();
    renderAdminLucky();
    renderAdminCookie();
    renderAdminToppers();
    renderAdminRewardDl();
  }

  async function onTopperUploadFile(ev) {
    var file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('이미지 파일만 올릴 수 있어요!'); return; }
    if (cakeToppers().length >= MAX_CAKE_TOPPERS) { toast('케이크 토퍼는 최대 ' + MAX_CAKE_TOPPERS + '장까지예요!'); return; }
    try {
      toast('토퍼 이미지를 준비하는 중…');
      var dataUrl = await compressImageFile(file, 512, 0.86);
      var t = {
        id: 'topper-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        name: String(file.name || '토퍼').replace(/\.[^.]+$/, '').slice(0, 12) || '토퍼',
        img: dataUrl
      };
      state.meta.cakeToppers = cakeToppers().concat([t]);
      await saveMetaNow();
      await getTopperSprite(t.img);
      afterGoodsChange();
      toast('케이크 토퍼를 추가했어요! (최대 ' + MAX_CAKE_TOPPERS + '장)');
    } catch (err) {
      console.warn('[saengka] 토퍼 업로드 실패', err);
      toast('토퍼를 추가하지 못했어요. 다시 시도해 주세요.');
    }
  }

  function resetToppersAll() {
    state.meta.cakeToppers = defaultCakeToppers();
    saveMetaNow();
    preloadCakeToppers();
    afterGoodsChange();
    toast('케이크 토퍼를 기본값(빈 슬롯)으로 되돌렸어요.');
  }

  /* ── 예절샷 포토존 배경 관리 (meta.photoBgs) ── */
  function afterPhotoBgChange() {
    normalizePhotoSelection();
    renderAdminPhotoBgs();
    renderBgOptions();
    if (!el('yejeolModal').classList.contains('hidden') || state.tab === 'yejeol') renderPhotoStage();
    updateUsage();
  }

  function renderAdminPhotoBgs() {
    var box = el('adminPhotoBgs');
    if (!box) return;
    var list = photoBgList();
    var token = ++photoBgToken;
    box.textContent = '';
    if (!list.length) {
      var emp = document.createElement('p');
      emp.className = 'empty-admin';
      emp.textContent = '포토존 배경이 없어요(기본 공란). 아래 ＋ 배경 추가로 사진을 올려 보세요!';
      box.appendChild(emp);
    }
    list.forEach(function (bg) {
      var row = document.createElement('div');
      row.className = 'goods-row'; row.dataset.id = bg.id;
      var cv = document.createElement('canvas');
      cv.width = 120; cv.height = 150; cv.className = 'goods-thumb tall';
      cv.setAttribute('aria-label', bg.name + ' 배경 미리보기');
      row.appendChild(cv);
      drawPhotoBg(cv.getContext('2d'), 120, 150, bg).catch(function () {});
      var main = document.createElement('div'); main.className = 'goods-main';
      main.appendChild(goodsNameInput(bg.name, 20, '배경 이름', function (val) {
        bg.name = normText(val, 20, bg.name);
        saveMetaNow();
        normalizePhotoSelection();
        renderBgOptions();
        if (state.tab === 'yejeol') renderPhotoStage();
        toast('배경 이름을 바꿨어요.');
      }));
      var acts = document.createElement('div'); acts.className = 'goods-actions';
      acts.appendChild(uploadMini('🖼 이미지 교체', function (ev) { onPhotoBgImage(ev, bg.id); }));
      var def = bg.kind !== 'custom' ? PHOTO_BGS.filter(function (d) { return d.kind === bg.kind; })[0] : null;
      if (def) acts.appendChild(miniBtn('기본값', '', function () {
        bg.name = def.name; bg.img = '';
        saveMetaNow(); afterPhotoBgChange();
        toast('배경을 기본 디자인으로 되돌렸어요.');
      }));
      acts.appendChild(miniBtn('삭제', 'danger', function () { deletePhotoBg(bg.id); }));
      main.appendChild(acts);
      row.appendChild(main);
      box.appendChild(row);
    });
  }

  async function onPhotoBgImage(ev, id) {
    var file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('이미지 파일만 올릴 수 있어요!'); return; }
    var bg = photoBgList().filter(function (b) { return b.id === id; })[0];
    if (!bg) return;
    try {
      toast('배경 이미지를 압축하는 중…');
      bg.img = await compressImageFile(file, 960, 0.86);
      await saveMetaNow();
      afterPhotoBgChange();
      toast('배경 이미지를 바꿨어요! 예절샷에 바로 반영돼요 ♡');
    } catch (err) {
      console.warn('[saengka] 포토존 배경 업로드 실패', err);
      toast('배경 이미지를 올리지 못했어요. 다시 시도해 주세요.');
    }
  }

  async function onPhotoBgAdd(ev) {
    var files = Array.prototype.slice.call(ev.target.files || []);
    ev.target.value = '';
    if (!files.length) return;
    var list = photoBgList();
    if (list.length >= MAX_PHOTO_BGS) {
      toast('배경은 최대 ' + MAX_PHOTO_BGS + '개까지 추가할 수 있어요.');
      return;
    }
    var room = MAX_PHOTO_BGS - list.length;
    if (files.length > room) {
      toast('배경은 최대 ' + MAX_PHOTO_BGS + '개까지 추가할 수 있어요.');
      files = files.slice(0, room);
    }
    try {
      toast('새 배경을 준비하는 중…');
      var addedNames = [];
      var next = list.slice();
      for (var i = 0; i < files.length; i++) {
        var file = files[i];
        if (!file || !/^image\//.test(file.type)) continue;
        var dataUrl = await compressImageFile(file, 960, 0.86);
        var nm = String(file.name || '새 배경').replace(/\.[^.]+$/, '').trim().slice(0, 20) || '새 배경';
        next.push({ id: 'pb-' + Date.now() + '-' + i + '-' + Math.floor(Math.random() * 1000), kind: 'custom', name: nm, img: dataUrl });
        addedNames.push(nm);
      }
      if (!addedNames.length) { toast('이미지 파일만 올릴 수 있어요!'); return; }
      state.meta.photoBgs = next.slice(0, MAX_PHOTO_BGS);
      await saveMetaNow();
      afterPhotoBgChange();
      if (addedNames.length === 1) toast('새 배경 「' + addedNames[0] + '」을 추가했어요! 예절샷 배경으로 고를 수 있어요 ♡');
      else toast('배경 ' + addedNames.length + '장을 추가했어요! (최대 ' + MAX_PHOTO_BGS + '장)');
    } catch (err) {
      console.warn('[saengka] 포토존 배경 추가 실패', err);
      toast('배경을 추가하지 못했어요. 다시 시도해 주세요.');
    }
  }

  function deletePhotoBg(id) {
    var list = photoBgList();
    var next = list.filter(function (b) { return b.id !== id; });
    if (!next.length) {
      state.meta.photoBgs = [];
      saveMetaNow(); afterPhotoBgChange();
      toast('배경을 모두 지웠어요. 기본값은 빈 슬롯이에요.');
      return;
    }
    state.meta.photoBgs = next;
    saveMetaNow(); afterPhotoBgChange();
    toast('배경을 삭제했어요.');
  }

  function resetPhotoBgsAll() {
    state.meta.photoBgs = defaultPhotoBgs();
    saveMetaNow(); afterPhotoBgChange();
    toast('포토존 배경을 기본값(빈 슬롯)으로 되돌렸어요.');
  }

  /* ─────────────────────────────────────────────
     14. 캐릭터 아바타 (v3.8 · PIPOYA NEKONIN 고양이·곰 32종 단일 — 기본 동물 5종 제거, 구버전 값 자동 이행)
     ───────────────────────────────────────────── */
  var AV_W = 32, AV_H = 36;
  var NK_W = 32, NK_H = 32;
  var OFFSET_ANIM = 0;

  /* v3.8 · 기본 아바타 = 피포야 크림 고양이(nekonin001) — 기본 동물 5종 제거 후 단일 기준 */
  var DEFAULT_AVATAR_SPECIES = 'nekonin001';
  function defaultAvatar() {
    return { species: DEFAULT_AVATAR_SPECIES, bodyColor: 'ivory', pointColor: 'pink', acc: 'none', done: false };
  }
  function avatarFrameSize(av) {
    var sp = (av && av.species) || '';
    return isNekoninId(sp) ? { w: NK_W, h: NK_H } : { w: AV_W, h: AV_H };
  }
  /* v3.8 · 피포야 32종 외의 값(구버전 동물 rabbit/cat/dog/mouse/alien · v2 사람형 · 잘못된 값)은
     오류 없이 기본 크림 고양이(nekonin001)로 자동 이행한다. 색/악세사리 필드는 호환을 위해 정규화만 유지. */
  function normalizeAvatar(a) {
    var d = defaultAvatar();
    if (!a || typeof a !== 'object') return d;
    if (typeof a.species === 'string' && isNekoninId(a.species)) d.species = a.species;
    if (AVATAR_BODY_COLORS.some(function (c) { return c.id === a.bodyColor; })) d.bodyColor = a.bodyColor;
    if (AVATAR_POINT_COLORS.some(function (c) { return c.id === a.pointColor; })) d.pointColor = a.pointColor;
    if (AVATAR_ACCS.some(function (c) { return c.id === a.acc; })) d.acc = a.acc;
    d.done = !!a.done;
    return d;
  }
  function bodyColorOf(a) {
    return AVATAR_BODY_COLORS.filter(function (c) { return c.id === a.bodyColor; })[0] || AVATAR_BODY_COLORS[0];
  }
  function pointColorOf(a) {
    return AVATAR_POINT_COLORS.filter(function (c) { return c.id === a.pointColor; })[0] || AVATAR_POINT_COLORS[0];
  }

  /* 32×36 저해상도 도트 스프라이트 — 외곽선은 따뜻한 브라운(#4a3538) */
  function drawAnimalSprite(ctx, a, o) {
    o = o || {};
    var OUT = '#4a3538', OUT2 = '#3b2a2d';
    var EYEC = '#3a2a2e', W = '#FFFFFF', BLUSH = '#F59AB2';
    var bc = bodyColorOf(a), pc = pointColorOf(a);
    var B = bc.color, BD = bc.dark, BL = bc.light;
    var P = pc.color, PD = pc.dark, PL = pc.light;
    var sp = a.species;
    var frame = o.frame ? 1 : 0;
    var ear = o.ear ? 1 : 0;
    var tail = o.tail ? 1 : 0;
    var blink = !!o.blink;
    function Q(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

    /* ── 1. 꼬리 (몸 뒤) ── */
    if (sp === 'cat') {
      Q(23, 28, 4, 2, OUT); Q(26, 25 + (tail ? 0 : 1), 2, 4, OUT); Q(24, 29, 2, 1, B); Q(26, 26 + (tail ? 0 : 1), 1, 3, B);
    } else if (sp === 'dog') {
      Q(23, 28 + (tail ? 0 : 1), 5, 2, OUT); Q(24, 29 + (tail ? 0 : 1), 3, 1, BD);
    } else if (sp === 'mouse') {
      Q(23, 29 - (tail ? 1 : 0), 6, 1, OUT); Q(28, 28 - (tail ? 1 : 0), 1, 2, OUT); Q(24, 29 - (tail ? 1 : 0), 4, 1, P);
    } else if (sp === 'rabbit') {
      pixBlob(ctx, 6, 28, 2.6, 2.6, OUT); pixBlob(ctx, 6, 28, 1.6, 1.6, PL);
    }

    /* ── 2. 머리 뒤쪽 귀 / 더듬이 ── */
    function RabbitEar(x0, shift) {
      // outline
      Q(x0 + 1 + shift, 0, 4, 1, OUT);
      Q(x0 + shift, 1, 6, 7, OUT);
      Q(x0 + 1 + shift, 8, 4, 1, OUT);
      // fill
      Q(x0 + 1 + shift, 1, 4, 7, B);
      Q(x0 + 1 + shift, 1, 1, 2, BL);
      // inner point
      Q(x0 + 2 + shift, 2, 2, 5, P);
      Q(x0 + 2 + shift, 2, 1, 2, PL);
    }
    if (sp === 'rabbit') {
      RabbitEar(7, 0);
      RabbitEar(19, ear ? -1 : 0);
    } else if (sp === 'cat') {
      // 왼쪽 삼각귀
      Q(10, 1, 2, 1, OUT); Q(9, 2, 4, 1, OUT); Q(8, 3, 6, 1, OUT); Q(7, 4, 8, 1, OUT); Q(6, 5, 10, 2, OUT);
      Q(10, 2, 2, 1, B); Q(9, 3, 4, 1, B); Q(8, 4, 6, 1, B); Q(7, 5, 8, 1, B);
      Q(10, 3, 2, 1, P); Q(9, 4, 4, 1, P);
      // 오른쪽 삼각귀 (좌우 반전: x' = 31 - x)
      var mx = function (x, w2) { return 32 - x - w2; };
      Q(mx(10, 2), 1, 2, 1, OUT); Q(mx(9, 4), 2, 4, 1, OUT); Q(mx(8, 6), 3, 6, 1, OUT); Q(mx(7, 8), 4, 8, 1, OUT); Q(mx(6, 10), 5, 10, 2, OUT);
      Q(mx(10, 2), 2, 2, 1, B); Q(mx(9, 4), 3, 4, 1, B); Q(mx(8, 6), 4, 6, 1, B); Q(mx(7, 8), 5, 8, 1, B);
      Q(mx(10, 2), 3, 2, 1, P); Q(mx(9, 4), 4, 4, 1, P);
      if (ear) { Q(mx(10, 2) - 1, 1, 2, 1, OUT); }
    } else if (sp === 'mouse') {
      pixBlob(ctx, 7, 8, 4.4, 4.4, OUT); pixBlob(ctx, 7, 8, 3.3, 3.3, B); pixBlob(ctx, 7, 8, 2.2, 2.2, P); pixBlob(ctx, 7, 8, 1.1, 1.1, PL);
      pixBlob(ctx, 24, 8, 4.4, 4.4, OUT); pixBlob(ctx, 24, 8, 3.3, 3.3, B); pixBlob(ctx, 24, 8, 2.2, 2.2, P); pixBlob(ctx, 24, 8, 1.1, 1.1, PL);
    } else if (sp === 'alien') {
      // 더듬이 2개
      Q(11, 2, 1, 5, OUT); Q(11, 2, 1, 1, P);
      pixBlob(ctx, 11, 2, 2.4, 2.4, OUT); pixBlob(ctx, 11, 2, 1.5, 1.5, P); Q(10, 1, 1, 1, W);
      Q(20 + (ear ? -1 : 0), 2, 1, 5, OUT);
      pixBlob(ctx, 20 + (ear ? -1 : 0), 2, 2.4, 2.4, OUT); pixBlob(ctx, 20 + (ear ? -1 : 0), 2, 1.5, 1.5, P); Q(19 + (ear ? -1 : 0), 1, 1, 1, W);
      Q(20 + (ear ? -1 : 0), 2, 1, 1, PD);
    }

    /* ── 3. 몸통 ── */
    // 발 (2프레임 걷기: 좌우 번갈아)
    var lfY = 32 - (frame === 1 ? 1 : 0), rfY = 32 - (frame === 0 ? 1 : 0);
    Q(9, lfY, 6, 4, OUT); Q(10, lfY + 1, 4, 3, B); Q(10, lfY + 3, 4, 1, BD); Q(10, lfY, 2, 1, BL);
    Q(18, rfY, 6, 4, OUT); Q(19, rfY + 1, 4, 3, B); Q(19, rfY + 3, 4, 1, BD); Q(19, rfY, 2, 1, BL);

    // 몸통 (라운드 박스 8..23 x 20..33)
    Q(9, 20, 14, 1, OUT); Q(8, 21, 16, 11, OUT); Q(9, 32, 14, 1, OUT);
    Q(9, 21, 14, 11, B);
    Q(9, 21, 4, 1, BL);
    Q(21, 22, 2, 10, BD);
    Q(10, 30, 12, 2, BD);
    // 배 패치 (포인트 색 · 둥근 모서리)
    Q(14, 22, 4, 1, P); Q(13, 23, 6, 1, P); Q(12, 24, 8, 5, P); Q(13, 29, 6, 1, P); Q(14, 30, 4, 1, P);
    Q(14, 23, 2, 1, PL); Q(13, 24, 2, 2, PL);

    // 팔
    var drinking = !!o.drink;
    Q(5, 23, 4, 7, OUT); Q(6, 24, 2, 5, B); Q(6, 28, 2, 1, BD);
    if (drinking) {
      Q(23, 18, 5, 6, OUT); Q(24, 19, 3, 4, B); Q(25, 17, 2, 2, B);
    } else {
      Q(23, 23, 4, 7, OUT); Q(24, 24, 2, 5, B); Q(24, 28, 2, 1, BD);
    }

    /* ── 4. 머리 (4..27 × 5..22) ── */
    Q(7, 5, 18, 1, OUT); Q(5, 6, 22, 1, OUT); Q(4, 7, 24, 14, OUT); Q(5, 21, 22, 1, OUT); Q(7, 22, 18, 1, OUT);
    Q(7, 6, 18, 1, B); Q(5, 7, 22, 14, B); Q(6, 21, 20, 1, B);
    Q(8, 6, 9, 1, BL); Q(6, 7, 4, 1, BL); Q(6, 8, 1, 3, BL);
    Q(6, 20, 20, 1, BD); Q(25, 9, 2, 11, BD); Q(24, 21, 2, 1, BD);

    // 멍멍이 늘어진 귀 (머리 위에)
    if (sp === 'dog') {
      Q(2, 8, 3, 1, OUT); Q(1, 9, 4, 9, OUT); Q(2, 18, 3, 1, OUT);
      Q(2, 9, 2, 9, BD); Q(2, 9, 1, 3, B); Q(2, 15, 1, 2, P);
      Q(26, 8, 3, 1, OUT); Q(26, 9, 4, 9, OUT); Q(26, 18, 3, 1, OUT);
      Q(27, 9, 2, 9, BD); Q(27, 9, 1, 3, B); Q(28, 15, 1, 2, P);
    }

    /* ── 5. 얼굴 ── */
    if (sp === 'alien') {
      if (blink) {
        Q(8, 14, 4, 1, EYEC); Q(20, 14, 4, 1, EYEC);
      } else {
        Q(8, 12, 4, 4, EYEC); Q(9, 11, 2, 1, EYEC); Q(20, 12, 4, 4, EYEC); Q(21, 11, 2, 1, EYEC);
        Q(9, 13, 1, 1, W); Q(11, 15, 1, 1, W); Q(21, 13, 1, 1, W); Q(23, 15, 1, 1, W);
        Q(10, 15, 1, 1, P); Q(22, 15, 1, 1, P);
      }
      Q(15, 18, 2, 1, OUT); Q(14, 19, 4, 1, OUT); Q(13, 18, 1, 1, OUT); Q(18, 18, 1, 1, OUT);
    } else {
      if (blink) {
        Q(10, 14, 3, 1, EYEC); Q(19, 14, 3, 1, EYEC);
      } else {
        Q(10, 12, 3, 4, EYEC); Q(19, 12, 3, 4, EYEC);
        Q(10, 12, 1, 1, W); Q(19, 12, 1, 1, W);
        Q(12, 15, 1, 1, '#6b4a50'); Q(21, 15, 1, 1, '#6b4a50');
      }
      // 볼터치
      Q(5, 16, 3, 2, BLUSH); Q(24, 16, 3, 2, BLUSH);
      if (sp === 'rabbit') {
        Q(15, 16, 2, 1, '#C97C86');
        Q(14, 18, 1, 1, OUT); Q(17, 18, 1, 1, OUT); Q(15, 19, 2, 1, OUT);
      } else if (sp === 'cat') {
        Q(15, 16, 2, 1, '#C97C86');
        Q(14, 18, 1, 1, OUT); Q(15, 19, 2, 1, OUT); Q(17, 18, 1, 1, OUT);
        Q(2, 15, 2, 1, '#C9A6AA'); Q(2, 18, 2, 1, '#C9A6AA'); Q(28, 15, 2, 1, '#C9A6AA'); Q(28, 18, 2, 1, '#C9A6AA');
      } else if (sp === 'dog') {
        Q(14, 16, 4, 2, OUT2); Q(15, 19, 2, 1, OUT); Q(15, 20, 2, 1, '#F28BA8');
      } else if (sp === 'mouse') {
        Q(15, 16, 2, 2, '#C97C86');
        Q(14, 19, 1, 1, OUT); Q(17, 19, 1, 1, OUT);
        Q(2, 15, 2, 1, '#C9A6AA'); Q(2, 18, 2, 1, '#C9A6AA'); Q(28, 15, 2, 1, '#C9A6AA'); Q(28, 18, 2, 1, '#C9A6AA');
      }
    }

    /* ── 6. 악세사리 ── */
    if (a.acc === 'ribbon') {
      Q(20, 3, 4, 5, OUT); Q(21, 4, 2, 3, '#F26D92'); Q(21, 4, 1, 1, '#FFD0DD');
      Q(25, 3, 4, 5, OUT); Q(26, 4, 2, 3, '#F26D92'); Q(26, 4, 1, 1, '#FFD0DD');
      Q(23, 5, 3, 3, OUT); Q(24, 6, 1, 1, '#FFE3EC');
      Q(22, 9, 1, 2, '#F26D92'); Q(25, 9, 1, 2, '#F26D92');
    } else if (a.acc === 'heartpin') {
      Q(24, 10, 1, 1, '#FF5F86'); Q(26, 10, 1, 1, '#FF5F86');
      Q(23, 11, 5, 2, '#FF5F86'); Q(24, 13, 3, 1, '#FF5F86'); Q(25, 14, 1, 1, '#FF5F86');
      Q(24, 11, 1, 1, '#FFE3EC'); Q(26, 12, 1, 1, '#FFD0DD');
    } else if (a.acc === 'flower') {
      // 꽃 (분홍 꽃잎 5장 + 노란 꽃술 + 따뜻한 외곽선)
      Q(24, 1, 3, 3, OUT); Q(27, 4, 3, 3, OUT); Q(24, 7, 3, 3, OUT); Q(21, 4, 3, 3, OUT); Q(23, 4, 5, 4, OUT);
      Q(25, 2, 1, 1, '#FF9DBB'); Q(28, 5, 1, 1, '#FF9DBB'); Q(25, 8, 1, 1, '#FF9DBB'); Q(22, 5, 1, 1, '#FF9DBB');
      Q(24, 4, 3, 3, '#FFD0DE');
      pixBlob(ctx, 25, 5, 1.6, 1.6, '#FFC64D'); Q(25, 5, 1, 1, '#FFF0BE');
    } else if (a.acc === 'glasses') {
      Q(9, 11, 5, 1, OUT); Q(9, 16, 5, 1, OUT); Q(8, 12, 1, 4, OUT); Q(14, 12, 1, 4, OUT); Q(8, 11, 1, 1, OUT); Q(15, 11, 1, 1, OUT); Q(8, 16, 1, 1, OUT); Q(15, 16, 1, 1, OUT);
      Q(19, 11, 5, 1, OUT); Q(19, 16, 5, 1, OUT); Q(18, 12, 1, 4, OUT); Q(24, 12, 1, 4, OUT); Q(18, 11, 1, 1, OUT); Q(25, 11, 1, 1, OUT); Q(18, 16, 1, 1, OUT); Q(25, 16, 1, 1, OUT);
      Q(14, 13, 4, 1, OUT);
      Q(9, 13, 1, 1, 'rgba(255,255,255,0.7)'); Q(19, 13, 1, 1, 'rgba(255,255,255,0.7)');
    }

    /* ── 7. 손에 든 음료 (컵홀더) ── */
    if (drinking) drawHeldCup(ctx, o, B, BD);
  }

  /* 손에 든 음료 컵 (v3.7 · 기존 동물 아바타와 피포야 아바타가 함께 사용) */
  function drawHeldCup(ctx, o, handColor, handDark) {
    var OUT = '#4a3538', W = '#FFFFFF';
    function Q(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    var liq = CUP_LIQUID[o.drink] || CUP_LIQUID.strawberry;
    // 빨대
    Q(28, 6, 1, 4, '#F26D92');
    // 뚜껑
    Q(23, 10, 8, 1, OUT); Q(24, 11, 6, 1, W);
    // 컵 몸통 (v3.2 · 마신 만큼 컵 안 음료가 줄어듦)
    Q(23, 12, 8, 10, OUT);
    var lv = (typeof o.level === 'number') ? Math.max(0, Math.min(100, o.level)) : 100;
    var fillH = Math.round(8 * lv / 100);
    if (fillH > 0) { Q(24, 21 - fillH, 6, fillH, liq[0]); Q(28, 21 - fillH, 2, fillH, liq[1]); }
    // 컵홀더 슬리브
    Q(24, 15, 6, 3, W); Q(24, 17, 6, 1, '#EFE0D8');
    if (o.holder === 'sd') { Q(25, 15, 1, 2, '#7FA8E0'); Q(28, 15, 1, 2, '#F6A8C0'); }
    else { Q(26, 16, 1, 1, '#E2708F'); Q(25, 16, 1, 1, '#F6A8C0'); Q(27, 16, 1, 1, '#F6A8C0'); }
    // 손
    Q(24, 20, 3, 2, handColor); Q(24, 21, 3, 1, handDark);
  }

  /* ── v3.7 · PIPOYA NEKONIN 시트 이미지 로딩 ── */
  var nekoninImages = {};
  var nekoninLoadPromise = null;
  function loadNekoninImage(info) {
    if (nekoninImages[info.id]) return nekoninImages[info.id];
    var img = new Image();
    img._nkReady = false; img._nkFailed = false;
    img.onload = function () {
      img._nkReady = true;
      avatarSpriteCache.clear();
      drawTopAvatar(); drawInviteAvatar(); drawNekoninThumbs();
    };
    img.onerror = function () { img._nkFailed = true; };
    img.src = './' + info.src;
    nekoninImages[info.id] = img;
    return img;
  }
  function nekoninImageReady(info) {
    var img = nekoninImages[info.id] || loadNekoninImage(info);
    return !!(img && img._nkReady && img.complete && img.naturalWidth === 96 && img.naturalHeight === 128);
  }
  function preloadNekonin() {
    if (nekoninLoadPromise) return nekoninLoadPromise;
    var jobs = NEKONIN_SPECIES.map(function (info) {
      var img = nekoninImages[info.id] || loadNekoninImage(info);
      if (img._nkReady || img._nkFailed) return Promise.resolve();
      return new Promise(function (resolve) {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
      });
    });
    nekoninLoadPromise = Promise.all(jobs).then(function () { avatarSpriteCache.clear(); });
    return nekoninLoadPromise;
  }

  var avatarSpriteCache = new Map();
  function avatarSpriteKey(a, o) {
    return [a.species, a.bodyColor, a.pointColor, a.acc,
      o.frame ? 1 : 0, o.blink ? 1 : 0, o.ear ? 1 : 0, o.tail ? 1 : 0,
      o.drink || '-', o.holder || '-', (o.level == null ? 100 : o.level)].join('|');
  }
  function getAvatarSprite(av, opts) {
    var a = normalizeAvatar(av);
    opts = opts || {};
    if (isNekoninId(a.species)) {
      var info = NEKONIN_MAP[a.species];
      var img = nekoninImages[info.id] || loadNekoninImage(info);
      var dir = Object.prototype.hasOwnProperty.call(NEKONIN_DIR_ROW, opts.dir) ? opts.dir : 'down';
      var col = (opts.col === 0 || opts.col === 1 || opts.col === 2) ? opts.col : 1;
      var ready = nekoninImageReady(info);
      var nkey = 'nk|' + info.id + '|' + dir + '|' + col + '|' + (opts.drink || '-') + '|' + (opts.holder || '-') + '|' + (opts.level == null ? 100 : opts.level) + '|' + (ready ? 1 : 0);
      var nhit = avatarSpriteCache.get(nkey);
      if (nhit) return nhit;
      if (avatarSpriteCache.size > 480) avatarSpriteCache.clear();
      var nc = document.createElement('canvas');
      nc.width = NK_W; nc.height = NK_H;
      var nctx = nc.getContext('2d');
      nctx.imageSmoothingEnabled = false;
      if (ready) {
        nctx.drawImage(img, col * NK_W, NEKONIN_DIR_ROW[dir] * NK_H, NK_W, NK_H, 0, 0, NK_W, NK_H);
        if (opts.drink) drawHeldCup(nctx, opts, '#F5D9BD', '#D6B48E');
      }
      avatarSpriteCache.set(nkey, nc);
      return nc;
    }
    var key = avatarSpriteKey(a, opts);
    var hit = avatarSpriteCache.get(key);
    if (hit) return hit;
    if (avatarSpriteCache.size > 480) avatarSpriteCache.clear();
    var c = document.createElement('canvas');
    c.width = AV_W; c.height = AV_H;
    var ctx = c.getContext('2d');
    drawAnimalSprite(ctx, a, opts);
    avatarSpriteCache.set(key, c);
    return c;
  }
  /* ctx: 임의 캔버스, (cx, feetY) 발밑 중앙, hPx: 스프라이트 높이(픽셀), pixelated 정수배 */
  function drawAvatarAt(ctx, av, opts, cx, feetY, hPx) {
    var spr = getAvatarSprite(av, opts);
    var na = normalizeAvatar(av);
    var dim = avatarFrameSize(na);
    var w = hPx * dim.w / dim.h;
    var prev = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(spr, Math.round(cx - w / 2), Math.round(feetY - hPx), Math.round(w), Math.round(hPx));
    ctx.imageSmoothingEnabled = prev;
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
    var t = nowMs / 1000;
    var nk = isNekoninId(av.species);
    // 그림자
    ctx.fillStyle = 'rgba(74,53,56,0.16)';
    ctx.beginPath(); ctx.ellipse(c.width / 2, 562, nk ? 116 : 104, 16, 0, 0, Math.PI * 2); ctx.fill();
    if (nk) {
      /* v3.7 · 피포야 캐릭터: 4방향을 돌아가며 걷기 3프레임([걷기1·정지·걷기2·정지]) 미리보기 */
      var dirs = ['down', 'right', 'up', 'left'];
      var dir = dirs[Math.floor(t / 1.5) % dirs.length];
      var col = [0, 1, 2, 1][Math.floor(t * 6.5) % 4];
      drawAvatarAt(ctx, av, { dir: dir, col: col }, c.width / 2, 560, 420);
      c.dataset.avatarDir = dir; c.dataset.avatarFrame = String(col);
    } else {
      var blink = (nowMs % 3600) > 3400;
      var ear = (Math.floor(t * 2.4) % 2) === 1;
      var tail = (Math.floor(t * 3.4) % 2) === 1;
      var hop = (Math.floor(t * 2.4) % 2) === 1 ? -6 : 0;
      drawAvatarAt(ctx, av, { blink: blink, ear: ear, tail: tail }, c.width / 2, 560 + hop, 420);
      delete c.dataset.avatarDir; delete c.dataset.avatarFrame;
    }
    c.dataset.avatarSpecies = av.species;
    c.dataset.avatarBody = av.bodyColor;
    c.dataset.avatarPoint = av.pointColor;
    c.dataset.avatarAcc = av.acc;
  }
  function startAvatarPreviewLoop() {
    if (avatarPreviewRaf) return;
    var tick = function (now) {
      if (state.screen !== 'avatar') { avatarPreviewRaf = 0; return; }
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
    drawAvatarAt(ctx, state.visitor.avatar, { dir: 'down', col: 1 }, c.width / 2, 92, 86);
    c.dataset.avatarSpecies = normalizeAvatar(state.visitor.avatar).species;
  }
  /* v3.7 · 초대 카드에 내 캐릭터 아이콘 표시 (아바타를 꾸민 뒤 다시 방문했을 때) */
  function drawInviteAvatar() {
    var wrap = el('inviteAvatar'); if (!wrap) return;
    var av = normalizeAvatar(state.visitor && state.visitor.avatar);
    if (!av.done) { wrap.classList.add('hidden'); return; }
    wrap.classList.remove('hidden');
    var c = el('inviteAvatarCanvas'); if (!c) return;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    drawAvatarAt(ctx, av, { dir: 'down', col: 1 }, c.width / 2, c.height - 4, c.height - 12);
    c.dataset.avatarSpecies = av.species;
  }
  /* v3.7 · 피포야 캐릭터 그리드 썸네일(시트에서 정면 정지 프레임만 보여 주는 <img>) 로드 상태 표시 */
  function drawNekoninThumbs() {
    var imgs = document.querySelectorAll('#optNekonin img.nekonin-thumb');
    Array.prototype.forEach.call(imgs, function (img) {
      if (img.complete && img.naturalWidth) img.classList.add('is-loaded');
    });
  }
  function renderAvatarOptions() {
    var av = normalizeAvatar(state.visitor.avatar);
    state.visitor.avatar = av;
    /* v3.8 · 피포야 고양이·곰 32종 단일 그리드 (탭 · 기존 동물 5종 · 색/악세사리 그룹 제거) */
    var nkBox = el('optNekonin');
    if (nkBox) {
      nkBox.textContent = '';
      NEKONIN_SPECIES.forEach(function (n) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'nekonin-btn' + (av.species === n.id ? ' active' : '');
        b.dataset.group = 'species'; b.dataset.val = n.id;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', av.species === n.id ? 'true' : 'false');
        b.setAttribute('aria-label', n.name);
        b.title = n.name;
        var wrap = document.createElement('span');
        wrap.className = 'nekonin-thumb-wrap';
        var img = document.createElement('img');
        img.className = 'nekonin-thumb';
        img.src = './' + n.src;
        img.alt = '';
        img.width = 144; img.height = 192;
        img.draggable = false;
        img.dataset.nek = n.id;
        wrap.appendChild(img);
        var nm = document.createElement('span');
        nm.className = 'nekonin-name';
        nm.textContent = n.name;
        b.appendChild(wrap); b.appendChild(nm);
        b.addEventListener('click', function () { setAvatarField('species', n.id); });
        nkBox.appendChild(b);
      });
      drawNekoninThumbs();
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
  function openAvatarScreen(mode) {
    state.avatarMode = mode || (state.entered ? 'edit' : 'first');
    normalizeAvatar(state.visitor.avatar);
    el('avatarNick').value = state.visitor.nickname || '';
    el('avatarBackBtn').textContent = state.avatarMode === 'edit' ? '← 카페로' : '← 초대장으로';
    el('avatarEnterBtn').textContent = state.avatarMode === 'edit' ? '꾸미고 카페로 돌아가기 →' : '카페 입장하기 →';
    updateAvatarTicketLink();
    renderAvatarOptions();
    showScreen('avatar');
    drawAvatarPreview(performance.now());
  }
  function backFromAvatar() {
    if (state.avatarMode === 'edit' && state.entered) {
      showScreen('cafe');
    } else {
      showScreen('invite');
    }
  }
  function confirmAvatar() {
    var nick = (el('avatarNick').value || '').trim().slice(0, 12);
    if (nick) state.visitor.nickname = nick;
    var av = normalizeAvatar(state.visitor.avatar);
    av.done = true;
    state.visitor.avatar = av;
    saveVisitor().catch(function (e) { console.warn(e); });
    if (window.SaengkaOnline && window.SaengkaOnline.refreshMe) window.SaengkaOnline.refreshMe();
    var wasEdit = state.avatarMode === 'edit' && state.entered;
    if (wasEdit) {
      showScreen('cafe');
      updateCafeHeader();
      toast('캐릭터를 저장했어요! 다시 카페로 출발 ♡');
    } else {
      enterCafe();
    }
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

  /* ─────────────────────────────────────────────
     15. 카페 맵 엔진 (풀스크린 + 카메라 추적 + 도트 배경 + 미니맵)
     ───────────────────────────────────────────── */
  var cropCache = {};
  function getCrop(key, img) {
    if (cropCache[key]) return cropCache[key];
    if (!img) return { sx: 0, sy: 0, sw: 1, sh: 1 };
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    var full = { sx: 0, sy: 0, sw: iw, sh: ih };
    try {
      var sc = Math.min(1, 256 / Math.max(iw, ih));
      var cw = Math.max(1, Math.round(iw * sc)), ch = Math.max(1, Math.round(ih * sc));
      var c = document.createElement('canvas'); c.width = cw; c.height = ch;
      var cx = c.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0, cw, ch);
      var d = cx.getImageData(0, 0, cw, ch).data;
      var x0 = cw, y0 = ch, x1 = 0, y1 = 0, found = false;
      for (var y = 0; y < ch; y++) {
        for (var x = 0; x < cw; x++) {
          if (d[(y * cw + x) * 4 + 3] > 24) {
            found = true;
            if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
        }
      }
      if (!found) throw new Error('empty');
      var pad = 2;
      x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
      x1 = Math.min(cw - 1, x1 + pad); y1 = Math.min(ch - 1, y1 + pad);
      var out = { sx: x0 / sc, sy: y0 / sc, sw: (x1 - x0 + 1) / sc, sh: (y1 - y0 + 1) / sc };
      cropCache[key] = out;
      return out;
    } catch (e) {
      cropCache[key] = full;
      return full;
    }
  }
  /* 현재 변환(평행이동/스케일) 기준으로 (0,0)이 발밑 중앙이 되도록 컷아웃 이미지 그리기 */
  function paintCutout(ctx, img, key, hPx) {
    if (!img) return 0;
    var cr = getCrop(key, img);
    var w = hPx * (cr.sw / cr.sh);
    ctx.drawImage(img, cr.sx, cr.sy, cr.sw, cr.sh, -w / 2, -hPx, w, hPx);
    return w;
  }

  var cafe = {
    raf: 0, running: false, lastT: 0, time: 0,
    player: { x: CAFE_START.x, y: CAFE_START.y, facing: 1, dir: 'down', walk: 0, moving: false, bubble: null, stuckT: 0, step: 0 },
    path: [],
    pathGoal: null,
    joy: { x: 0, y: 0 },
    keys: {},
    zone: null,
    dust: [], dustT: 0,
    cam: { x: CAFE_START.x, y: CAFE_START.y, zoom: 1, w: 0, h: 0, ready: false },
    npcs: [],
    labels: [], bubbles: [],
    bubbleAt: 1.2,
    pendingDrinkBubble: false,
    images: {}, srcs: {}, imagesReady: false,
    bg: null, bgReady: false,
    minimapCollapsed: false,
    miniRaf: 0,
    sit: null, nearSeat: null, lastBubble: '', _uiKey: ''
  };
  var cafeBgTheme = '';

  function npcLines(i) {
    var d = state.meta && state.meta.npcs && state.meta.npcs[i];
    if (d && d.lines && d.lines.length) return d.lines;
    return DEFAULT_NPCS[i] ? DEFAULT_NPCS[i].lines : ['와 줘서 진짜 고마워! ♡'];
  }
  function npcDisplayName(i) {
    var d = state.meta && state.meta.npcs && state.meta.npcs[i];
    return (d && d.name) || (DEFAULT_NPCS[i] ? DEFAULT_NPCS[i].name : 'NPC');
  }

  /* v4.2 · 충돌 박스 안(또는 경계에 걸친) 좌표를 가장 가까운 빈 자리로 빼내는 안전장치 — NPC·스폰이 solid와 겹쳐 얼어붙지 않게 */
  function cafeNearestFree(x, y, r) {
    if (!cafeHits(x, y, r)) return { x: x, y: y };
    for (var rad = 8; rad <= 240; rad += 8) {
      for (var a = 0; a < 16; a++) {
        var ang = a * Math.PI / 8;
        var nx = x + Math.cos(ang) * rad, ny = y + Math.sin(ang) * rad;
        if (nx < CAFE_BOUNDS.x0 + r || nx > CAFE_BOUNDS.x1 - r || ny < CAFE_BOUNDS.y0 + r || ny > CAFE_BOUNDS.y1 - r) continue;
        if (!cafeHits(nx, ny, r)) return { x: nx, y: ny };
      }
    }
    return { x: x, y: y };
  }

  function buildNpcs() {
    var starts = [
      /* v5.0 · 캐릭터 1 스폰(1010,900)은 solid(869..1011,902..978)+r22 안에 들어가 멈춰 있던 자리 — j가 (1120,595)로 빠져 다시 자유. 그래도 만일을 대비해 스폰 시 cafeNearestFree로 빈 자리를 보장 */
      { x: 1010, y: 900, facing: -1, phase: 0, speed: 56, wait: 2.2 },
      { x: 610, y: 860, facing: 1, phase: 2.1, speed: 50, wait: 3.1 }
    ];
    var cnt = charCount();
    cafe.npcs = [];
    for (var i = 0; i < cnt; i++) {
      var st = starts[i];
      var sp = cafeNearestFree(st.x, st.y, 30);
      var npc = {
        idx: i, id: DEFAULT_NPCS[i].id, name: npcDisplayName(i),
        x: sp.x, y: sp.y, tx: sp.x, ty: sp.y, wait: npcWait(), phase: st.phase, speed: st.speed,
        facing: st.facing, bubble: null, stuck: 0, walk: 0, moving: false, _justPicked: false
      };
      cafe.npcs.push(npc);
      cafePickNpcTarget(npc);   /* 첫 대기 후 바로 걸어갈 목적지 */
    }
  }

  /* v5.5 · 온라인 meta 수신용 — 이미 있는 NPC의 좌표·방향·목표(target)는 보존하고 이름·대사(참조)·이미지만 갱신 */
  function syncNpcsFromMeta() {
    var starts = [
      { x: 1010, y: 900, facing: -1, phase: 0, speed: 56, wait: 2.2 },
      { x: 610, y: 860, facing: 1, phase: 2.1, speed: 50, wait: 3.1 }
    ];
    var cnt = charCount();
    var next = [];
    for (var i = 0; i < cnt; i++) {
      var cur = cafe.npcs[i];
      if (cur) {
        cur.idx = i;
        cur.id = DEFAULT_NPCS[i].id;
        cur.name = npcDisplayName(i);
        next.push(cur);
      } else {
        var st = starts[i];
        var sp = cafeNearestFree(st.x, st.y, 30);
        var npc = {
          idx: i, id: DEFAULT_NPCS[i].id, name: npcDisplayName(i),
          x: sp.x, y: sp.y, tx: sp.x, ty: sp.y, wait: npcWait(), phase: st.phase, speed: st.speed,
          facing: st.facing, bubble: null, stuck: 0, walk: 0, moving: false, _justPicked: false
        };
        cafe.npcs.push(npc);
        cafePickNpcTarget(npc);
        next.push(npc);
      }
    }
    cafe.npcs = next;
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
  var CAFE_GRID = 32;
  function cafeCellWalkable(cx, cy) {
    var wx = cx * CAFE_GRID + CAFE_GRID / 2;
    var wy = cy * CAFE_GRID + CAFE_GRID / 2;
    return !cafeHits(wx, wy, CAFE_PLAYER_R + 1);
  }
  function cafeLineClear(x1, y1, x2, y2) {
    var dx = x2 - x1, dy = y2 - y1;
    var d = Math.sqrt(dx * dx + dy * dy);
    var steps = Math.max(1, Math.ceil(d / 8));
    for (var i = 1; i < steps; i++) {
      var t = i / steps;
      if (cafeHits(x1 + dx * t, y1 + dy * t, CAFE_PLAYER_R)) return false;
    }
    return true;
  }
  /* 탭한 지점까지 장애물을 피해가는 BFS 경로 (격자 32px + 시야 단순화) */
  function cafeFindPath(sx, sy, tx, ty) {
    var cols = Math.floor(CAFE_W / CAFE_GRID), rows = Math.floor(CAFE_H / CAFE_GRID);
    function toCell(x, y) {
      return { cx: clamp(Math.floor(x / CAFE_GRID), 0, cols - 1), cy: clamp(Math.floor(y / CAFE_GRID), 0, rows - 1) };
    }
    function nearestWalkable(cx, cy) {
      if (cafeCellWalkable(cx, cy)) return { cx: cx, cy: cy };
      for (var r = 1; r < 12; r++) {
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

  /* ── v3.2 · 주문한 음료 · 쿠키를 한 모금 / 한 입씩 ── */
  function lastOrder() {
    var orders = (state.visitor && state.visitor.orders) || [];
    return orders.length ? orders[orders.length - 1] : null;
  }
  function syncConsumption() {
    var cons = state.visitor.consumption;
    if (!cons || typeof cons !== 'object') cons = state.visitor.consumption = { orderId: null, drink: 100, cookie: 100 };
    var last = lastOrder();
    if (!last) { cons.orderId = null; return cons; }
    if (last.id !== cons.orderId) {
      cons.orderId = last.id;
      cons.drink = last.drink ? 100 : 0;
      cons.cookie = last.cookie ? 100 : 0;
    }
    return cons;
  }
  function currentHeldDrink() {
    var last = lastOrder();
    if (!last || !last.drink) return null;
    var cons = syncConsumption();
    if (cons.drink <= 0) return null;
    return { drink: last.drink, holder: last.holder || 'holder1' };
  }
  function heldDrinkLevel() {
    var last = lastOrder();
    if (!last) return 100;
    return syncConsumption().drink;
  }
  function snackDrinkName(id) {
    var d = DRINKS.filter(function (x) { return x.id === id; })[0];
    return d ? d.name : '음료';
  }
  var snackPopTimer = {};
  function popSnack(btnId, text) {
    var btn = el(btnId), pop = el(btnId === 'snackDrinkBtn' ? 'snackDrinkPop' : 'snackCookiePop');
    if (!btn || !pop) return;
    if (text) pop.textContent = text;
    btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
    if (snackPopTimer[btnId]) clearTimeout(snackPopTimer[btnId]);
    snackPopTimer[btnId] = setTimeout(function () { btn.classList.remove('pop'); }, 880);
  }
  function renderSnackDock() {
    var dock = el('snackDock');
    if (!dock) return;
    var last = lastOrder();
    if (!last || (!last.drink && !last.cookie)) { dock.classList.add('hidden'); return; }
    var cons = syncConsumption();
    dock.classList.remove('hidden');
    var dBtn = el('snackDrinkBtn'), dLiq = el('snackDrinkLiquid'), dLabel = el('snackDrinkLabel'), dPct = el('snackDrinkPct');
    var hasDrink = !!last.drink;
    /* v3.5 · 주문에 포함된 것만 도크에 표시 (쿠키만 주문 = 쿠키 도크만 / 음료만 = 음료만) */
    dBtn.classList.toggle('hidden', !hasDrink);
    if (hasDrink) {
      var lv = clamp(cons.drink, 0, 100);
      dBtn.dataset.drink = last.drink || '';
      dBtn.dataset.level = String(lv);
      dBtn.classList.toggle('empty', lv <= 0);
      if (dLiq) dLiq.style.height = lv + '%';
      if (dLabel) dLabel.textContent = lv > 0 ? snackDrinkName(last.drink) : '다 마셨어요!';
      if (dPct) dPct.textContent = lv > 0 ? lv + '%' : '다시 주문 ↻';
    }
    var cBtn = el('snackCookieBtn');
    var hasCookie = !!last.cookie;
    if (cBtn) {
      cBtn.classList.toggle('hidden', !hasCookie);
      if (hasCookie) {
        var cl = clamp(cons.cookie, 0, 100);
        cBtn.dataset.level = String(cl);
        cBtn.classList.toggle('empty', cl <= 0);
        var cLabel = el('snackCookieLabel'), cPct = el('snackCookiePct');
        if (cLabel) cLabel.textContent = cl > 0 ? '하트 쿠키' : '다 먹었어요!';
        if (cPct) cPct.textContent = cl > 0 ? cl + '%' : '다시 주문 ↻';
        var bites = Math.round((100 - cl) / 25);
        paintCookieCanvas(el('snackCookieCanvas'), state.meta && state.meta.cookieImg, bites);
      }
    }
  }
  function onSnackDrink() {
    var last = lastOrder();
    if (!last || !last.drink) return;
    var cons = syncConsumption();
    if (cons.drink <= 0) {
      /* v5.5 · '다시 주문 ↻' → 이전 주문 자동 복원(100%) 없이 선택 초기화된 빈 상태로 주문 모달 열기 */
      state.order.drink = null;
      state.order.cookie = false;
      resetOrderPreview();
      openZoneModal('order');
      return;
    }
    cons.drink = Math.max(0, cons.drink - 25);
    saveVisitor().catch(function (e) { console.warn(e); });
    renderSnackDock();
    renderOrderPreview();   /* v3.6 · 주문 화면 미리보기와 남은 양 연동 */
    var step = Math.min(3, Math.floor((100 - cons.drink) / 25) - 1);
    var lines = ['홀짝~ 달콤해! ♡', '꿀꺽! 시원하다~', '벌컥벌컥…', '쏙— 다 마셨어요!']; 
    popSnack('snackDrinkBtn', cons.drink > 0 ? ['꿀꺽!', '홀짝!', '벌컥!'][Math.max(0, step)] : '다 마셨어요!');
    if (cafe.player) setPlayerBubble(lines[Math.max(0, Math.min(3, step))], 3.0);
    notifyOnlinePresence();
    if (cons.drink <= 0) {
      toast('다 마셨어요! 주문 카운터에서 다시 주문해 보세요 ♡');
      updateCafeHeader();
    }
    if (state.screen === 'cafe' && state.entered) drawCafe();
  }
  function onSnackCookie() {
    var last = lastOrder();
    if (!last || !last.cookie) return;
    var cons = syncConsumption();
    if (cons.cookie <= 0) {
      /* v5.5 · '다시 주문 ↻' → 이전 주문 자동 복원(100%) 없이 선택 초기화된 빈 상태로 주문 모달 열기 */
      state.order.drink = null;
      state.order.cookie = false;
      resetOrderPreview();
      openZoneModal('order');
      return;
    }
    cons.cookie = Math.max(0, cons.cookie - 25);
    saveVisitor().catch(function (e) { console.warn(e); });
    renderSnackDock();
    renderOrderPreview();   /* v3.6 · 주문 화면 미리보기와 남은 양 연동 */
    var step = Math.min(3, Math.floor((100 - cons.cookie) / 25) - 1);
    var lines = ['냠! 바삭해 ♡', '한 입 더 냠!', '오독오독…', '다 먹었어요!'];
    popSnack('snackCookieBtn', cons.cookie > 0 ? ['냠!', '오독!', '냠냠!'][Math.max(0, step)] : '다 먹었어요!');
    if (cafe.player) setPlayerBubble(lines[Math.max(0, Math.min(3, step))], 3.0);
    notifyOnlinePresence();
    if (cons.cookie <= 0) toast('다 먹었어요! 주문 카운터에서 다시 주문해 보세요 ♡');
    if (state.screen === 'cafe' && state.entered) drawCafe();
  }
  function updateCafeHeader() {
    var chip = el('cafeNickChip');
    if (chip) chip.textContent = (state.visitor.nickname || '손님') + ' ♡';
    var cc = el('cafeCanvas');
    if (cc) {
      var held = currentHeldDrink();
      cc.dataset.holdingDrink = held ? held.drink : '';
    }
    renderSnackDock();
  }

  function computeZoom(w, h) {
    if (w >= 820 || w > h) return Math.max(w / 1600, h / 1200);
    return Math.max(w / 640, h / 1360);
  }
  function cafeEnsureSize() {
    var c = el('cafeCanvas'); if (!c) return;
    var w = c.clientWidth || window.innerWidth;
    var h = c.clientHeight || window.innerHeight;
    if (!w || !h) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var bw = Math.round(w * dpr), bh = Math.round(h * dpr);
    if (c.width !== bw || c.height !== bh) { c.width = bw; c.height = bh; }
    var cam = cafe.cam;
    if (cam.w !== w || cam.h !== h) {
      cam.w = w; cam.h = h;
      cam.zoom = computeZoom(w, h);
      cam.ready = false;
    }
  }

  /* v3.1 · 지금 누를 수 있는 행동(구역 상호작용 · 앉기 · 앉아서 한마디) 결정 */
  function cafeActionState() {
    if (cafe.sit) return { type: 'bubble', label: '💬 한마디 띄우기' };
    if (cafe.zone) return { type: 'zone', zone: cafe.zone, label: cafe.zone.emoji + ' ' + youtubeI18n(cafe.zone.label) };
    if (cafe.nearSeat) return { type: 'sit', label: '🪑 여기 앉기' };
    return null;
  }
  function cafeSyncZoneUi() {
    var btn = el('cafeActionBtn'), tag = el('cafeZoneTag'), hint = el('cafeHint');
    if (!btn) return;
    var act = cafeActionState();
    var key = act ? (act.type + '|' + (act.zone ? act.zone.id : '') + '|' + (cafe.sit ? cafe.sit.id : '') + '|' + (cafe.nearSeat ? cafe.nearSeat.id : '')) : '';
    if (key === cafe._uiKey) return;
    cafe._uiKey = key;
    if (act) {
      btn.textContent = act.label;
      btn.dataset.zone = act.type === 'zone' ? act.zone.id : '';
      btn.dataset.action = act.type;
      btn.classList.remove('hidden');
      btn.style.animation = 'none'; void btn.offsetWidth; btn.style.animation = '';
      if (tag) {
        if (cafe.sit) { tag.textContent = '🪑 앉는 중 — 방향키나 바닥을 누르면 일어나요'; tag.classList.remove('hidden'); }
        else if (act.type === 'zone') { tag.textContent = act.zone.emoji + ' ' + youtubeI18n(act.zone.name) + ' 앞'; tag.classList.remove('hidden'); }
        else { tag.textContent = '🪑 빈 좌석'; tag.classList.remove('hidden'); }
      }
      if (hint) hint.classList.add('hidden');
    } else {
      btn.classList.add('hidden');
      btn.dataset.zone = '';
      btn.dataset.action = '';
      if (tag) tag.classList.add('hidden');
    }
  }
  function cafeInteract() {
    if (!state.entered || state.tab !== 'cafe') return;
    if (cafe.sit) { openBubbleBar(); return; }
    if (cafe.zone) { openZoneModal(cafe.zone.id); return; }
    if (cafe.nearSeat) sitDownOnSeat(cafe.nearSeat);
  }

  /* v5.5 · 좌석 방향 헬퍼 — 모든 캐릭터(본인·타인·NPC)가 좌석에서 테이블을 마주보게 */
  function seatDirOf(seat) {
    if (!seat) return 'down';
    if (seat.dir) return seat.dir;
    if (seat.facing === -1) return 'left';
    if (seat.facing === 1) return 'right';
    return 'down';
  }
  function seatFacingOf(seat) {
    var d = seatDirOf(seat);
    return d === 'left' ? -1 : 1;
  }
  /* v5.5 · 내 말풍선 설정(공통) — 온라인 presence bubble/bubbleAt 용 실제 시각도 함께 기록 */
  function setPlayerBubble(text, dur) {
    if (!cafe.player) return;
    var txt = String(text == null ? '' : text).slice(0, 60);
    cafe.player.bubble = { text: txt, until: cafe.time + (dur || 3.2), bubbleAt: Date.now() };
    notifyOnlinePresence();
  }
  function notifyOnlinePresence() {
    try { if (window.SaengkaOnline && window.SaengkaOnline.refreshMe) window.SaengkaOnline.refreshMe(); } catch (e) {}
  }

  /* v3.1 · 좌석 앉기 / 일어서기 */
  function sitDownOnSeat(seat) {
    if (!seat || cafe.sit) return;
    var p = cafe.player;
    cafe.sit = seat;
    cafe.path = []; cafe.pathGoal = null;
    p.x = seat.x; p.y = seat.y;
    /* v5.5 · 앉을 때 항상 테이블을 마주보는 방향으로 고정 (왼쪽→right · 오른쪽→left · 위→down · 아래→up) */
    p.dir = seatDirOf(seat);
    p.facing = seatFacingOf(seat);
    p.moving = false; p.stuckT = 0;
    cafe.joy.x = 0; cafe.joy.y = 0;
    cafe._uiKey = '';
    cafeSyncZoneUi();
    notifyOnlinePresence();
    if (state.screen === 'cafe' && state.entered) drawCafe();
  }
  function standUpFromSeat() {
    if (!cafe.sit) return;
    var seat = cafe.sit;
    var p = cafe.player;
    var sx = seat.standX, sy = seat.standY;
    if (!cafeHits(sx, sy, CAFE_PLAYER_R)) { p.x = sx; p.y = sy; }
    cafe.sit = null;
    cafe._uiKey = '';
    cafeSyncZoneUi();
  }
  function cafeBoardHit(x, y) {
    var B = CAFE_BOARD;
    return x >= B.x - 16 && x <= B.x + B.w + 16 && y >= B.y - 16 && y <= B.y + B.h + 26;
  }
  function openBubbleBar() {
    var bar = el('bubbleBar');
    if (!bar) return;
    bar.classList.remove('hidden');
    var inp = el('bubbleInput');
    if (inp) {
      inp.value = cafe.lastBubble || '';
      setTimeout(function () { try { inp.focus(); inp.select(); } catch (e) {} }, 40);
    }
  }
  function closeBubbleBar() {
    var bar = el('bubbleBar');
    if (bar) bar.classList.add('hidden');
    var btn = el('bubbleBtn'); if (btn) btn.classList.remove('active');
  }
  function sendBubble() {
    var inp = el('bubbleInput');
    var txt = ((inp && inp.value) || '').trim().replace(/\s+/g, ' ').slice(0, 30);
    if (!txt) { toast('한마디를 입력해 주세요!'); return; }
    cafe.lastBubble = txt;
    setPlayerBubble(txt, 4.6);
    closeBubbleBar();
    if (state.screen === 'cafe' && state.entered) drawCafe();
  }

  function npcCanWalkStraight(x1, y1, x2, y2) {
    var dx = x2 - x1, dy = y2 - y1;
    var d = Math.sqrt(dx * dx + dy * dy);
    var steps = Math.max(1, Math.ceil(d / 8));
    for (var i = 1; i <= steps; i++) {
      var t = i / steps;
      if (cafeHits(x1 + dx * t, y1 + dy * t, 22.5)) return false;
    }
    return true;
  }
  function cafePickNpcTarget(n) {
    /* v3.2 · 직선으로 막힘 없이 걸어갈 수 있는 목적지만 고름 → 한 자리에서 오래 막히지 않음 */
    for (var i = 0; i < 80; i++) {
      var x = 90 + Math.random() * 1420;
      var y = 340 + Math.random() * 1380;
      if (cafeHits(x, y, 30)) continue;
      var ddx = x - n.x, ddy = y - n.y;
      if (ddx * ddx + ddy * ddy < 140 * 140) continue;
      if (Math.abs(x - cafe.player.x) < 70 && Math.abs(y - cafe.player.y) < 70) continue;
      if (Math.sqrt((x - cafe.player.x) * (x - cafe.player.x) + (y - cafe.player.y) * (y - cafe.player.y)) < 90) continue;
      if (!npcCanWalkStraight(n.x, n.y, x, y)) continue;
      n.tx = x; n.ty = y;
      return;
    }
    for (var k = 0; k < 240; k++) {
      var x2 = n.x + (Math.random() - 0.5) * 600, y2 = n.y + (Math.random() - 0.5) * 600;
      if (cafeHits(x2, y2, 30)) continue;
      var ex = x2 - n.x, ey = y2 - n.y;
      if (ex * ex + ey * ey < 90 * 90) continue;
      if (!npcCanWalkStraight(n.x, n.y, x2, y2)) continue;
      n.tx = x2; n.ty = y2;
      return;
    }
    n.tx = n.x; n.ty = n.y;
  }

  /* v5.5 · NPC 말 걸기 — NPC를 탭/클릭하면 등록된 대사 목록에서 랜덤/순차로 말풍선 + 가벼운 반응 모션 */
  function npcTalk(n) {
    if (!n) return;
    var lines = npcLines(n.idx);
    if (!lines || !lines.length) return;
    var idx;
    if (typeof n.talkNext !== 'number') idx = Math.floor(Math.random() * lines.length);
    else idx = (n.talkNext + 1) % lines.length;
    n.talkNext = idx;
    n.bubble = { text: String(lines[idx]).slice(0, 60), until: cafe.time + 4.2 };
    n.reactUntil = cafe.time + 0.7;
    if (state.screen === 'cafe' && state.entered) drawCafe();
  }
  function cafeNpcAt(x, y) {
    for (var i = 0; i < cafe.npcs.length; i++) {
      var n = cafe.npcs[i];
      if (x >= n.x - 42 && x <= n.x + 42 && y >= n.y - 128 && y <= n.y + 8) return n;
    }
    return null;
  }

  function cafeUpdateCamera(dt) {
    var cam = cafe.cam;
    var visW = cam.w / cam.zoom, visH = cam.h / cam.zoom;
    var tx = cafe.player.x, ty = cafe.player.y;
    if (visW >= CAFE_W) tx = CAFE_W / 2; else tx = clamp(tx, visW / 2, CAFE_W - visW / 2);
    if (visH >= CAFE_H) ty = CAFE_H / 2; else ty = clamp(ty, visH / 2, CAFE_H - visH / 2);
    if (!cam.ready) { cam.x = tx; cam.y = ty; cam.ready = true; return; }
    var k = 1 - Math.exp(-dt * 7.5);
    cam.x += (tx - cam.x) * k;
    cam.y += (ty - cam.y) * k;
  }

  function cafeUpdate(dt) {
    var p = cafe.player;
    cafe.time += dt;

    var ix = 0, iy = 0;
    var k = cafe.keys;
    if (k.left) ix -= 1;
    if (k.right) ix += 1;
    if (k.up) iy -= 1;
    if (k.down) iy += 1;
    if (cafe.joy.x || cafe.joy.y) { ix = cafe.joy.x; iy = cafe.joy.y; }
    if (ix || iy) {
      if (cafe.sit) standUpFromSeat();   /* v3.1: 앉은 상태에서 방향키·조이스틱 → 일어나서 이동 */
      cafe.path = [];
      cafe.pathGoal = null;
      p.stuckT = 0;
    } else if (cafe.sit) {
      cafe.path = []; cafe.pathGoal = null;
    } else if (cafe.path && cafe.path.length) {
      var wp = cafe.path[0];
      var tx = wp.x - p.x, ty = wp.y - p.y;
      var dist = Math.sqrt(tx * tx + ty * ty);
      if (dist < 8) {
        cafe.path.shift();
        if (!cafe.path.length) cafe.pathGoal = null;
      } else {
        ix = tx / dist; iy = ty / dist;
      }
    }
    var len = Math.sqrt(ix * ix + iy * iy);
    if (len > 1) { ix /= len; iy /= len; len = 1; }
    if (len > 0.01 && !el('bubbleBar').classList.contains('hidden')) closeBubbleBar();
    var moving = false;
    if (len > 0.01) {
      var speed = 240;   /* v5.5 · 190 → 240 (+26%) 살짝 뛰는 듯 경쾌하게, 너무 빠르지 않게 */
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
      /* v3.7 · 피포야 4방향 스프라이트용 이동 방향 (세로 이동이 우세하면 up/down) */
      if (Math.abs(ix) > 0.12 || Math.abs(iy) > 0.12) {
        if (Math.abs(iy) >= Math.abs(ix) * 1.05) p.dir = iy > 0 ? 'down' : 'up';
        else p.dir = ix > 0 ? 'right' : 'left';
      }
    }
    p.moving = moving;
    if (moving) {
      p.walk += dt * 9.5;
      cafe.dustT += dt;
      if (cafe.dustT > 0.12) {
        cafe.dustT = 0;
        cafe.dust.push({
          x: p.x + (Math.random() - 0.5) * 14, y: p.y + 1,
          r: 3 + Math.random() * 3, life: 0.45, max: 0.45, dx: (Math.random() - 0.5) * 14
        });
      }
    }
    for (var di = cafe.dust.length - 1; di >= 0; di--) {
      var dd = cafe.dust[di];
      dd.life -= dt; dd.y -= dt * 16; dd.x += dd.dx * dt;
      if (dd.life <= 0) cafe.dust.splice(di, 1);
    }

    // v3.1 · NPC는 덜덜 떨림 없이 스르륵 미끄러지듯 부드럽게만 이동
    cafe.npcs.forEach(function (n) {
      /* v4.1 · 부드러운 걷기 모션: 이동 중에만 아주 느린 사인파(gait += dt*4.2)로 미세한 좌우 흔들림(±0.04rad · 발밑 피벗) — 정지 시 sway를 0으로 부드럽게 감쇠(진동·떨림 0) */
      n.gait = n.gait || 0; n.sway = n.sway || 0;
      var npcSwayRest = function () { n.moving = false; n.sway = Math.max(0, n.sway - dt * 5.0); };
      if (n.wait > 0) { n.wait -= dt; npcSwayRest(); return; }
      var nx = n.tx - n.x, ny = n.ty - n.y;
      var nd = Math.sqrt(nx * nx + ny * ny);
      if (nd < 4) {
        npcSwayRest();
        if (!n._justPicked) {
          /* 도착 → 2.0~6.2초 대기 후 다음 목적지로 (7초 이상 정지 없음) */
          n.wait = npcWait();
          n._justPicked = true;
          cafePickNpcTarget(n);
          return;
        }
        /* 목적지가 너무 가까우면 대기 없이 다시 고름 */
        cafePickNpcTarget(n);
        return;
      }
      n._justPicked = false;
      var step = Math.min(nd, n.speed * dt);
      var mvx = (nx / nd) * step, mvy = (ny / nd) * step;
      var nmoved = false;
      if (Math.abs(mvx) > 0.0001 && !cafeHits(n.x + mvx, n.y, 22)) { n.x += mvx; nmoved = true; }
      if (Math.abs(mvy) > 0.0001 && !cafeHits(n.x, n.y + mvy, 22)) { n.y += mvy; nmoved = true; }
      if (mvx > 0.05) n.facing = 1; else if (mvx < -0.05) n.facing = -1;
      n.moving = nmoved;
      if (nmoved) {
        n.gait += dt * 4.2;                       /* 느린 보폭 주기 (~1.5초/왕복) */
        n.sway = Math.min(1, n.sway + dt * 4.0);  /* 걷기 시작 → 약 0.25초에 걸쳐 부드럽게 상승 */
      } else {
        n.sway = Math.max(0, n.sway - dt * 5.0);  /* 멈추면 0으로 부드럽게 감쇠 */
      }
      if (!nmoved) {
        n.stuck += dt;
        if (n.stuck > 0.25) {
          n.stuck = 0;
          /* v4.2 · 충돌 박스 안에 갇혀 한 발짝도 못 옮기면 가장 가까운 빈 자리로 빼낸 뒤 목적지를 다시 고름 (구: 목적지만 다시 골라 영구 정지) */
          if (cafeHits(n.x, n.y, 22)) { var fr = cafeNearestFree(n.x, n.y, 22); n.x = fr.x; n.y = fr.y; }
          n._justPicked = true; cafePickNpcTarget(n);
        }
      } else {
        n.stuck = 0;
      }
    });

    // NPC 말풍선 스케줄 (관리 모드 대사 사용)
    if (cafe.time >= cafe.bubbleAt) {
      cafe.bubbleAt = cafe.time + 3.2 + Math.random() * 2.2;
      var speaker = cafe.npcs[Math.floor(Math.random() * cafe.npcs.length)];
      if (speaker && (!speaker.bubble || speaker.bubble.until <= cafe.time)) {
        var lines = npcLines(speaker.idx);
        speaker.bubble = { text: lines[Math.floor(Math.random() * lines.length)], until: cafe.time + 3.4 };
      }
    }
    // 내 말풍선 만료
    if (p.bubble && p.bubble.until <= cafe.time) { p.bubble = null; notifyOnlinePresence(); }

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
    }

    // v3.1 · 가까운 빈 좌석 판정 + 행동 버튼 갱신
    cafe.nearSeat = null;
    if (!cafe.sit) {
      var nearest = null, nearestD = 86;
      for (var s2 = 0; s2 < CAFE_SEATS.length; s2++) {
        var seat = CAFE_SEATS[s2];
        var sdx2 = p.x - seat.x, sdy2 = p.y - seat.y;
        var sd2 = Math.sqrt(sdx2 * sdx2 + sdy2 * sdy2);
        if (sd2 < nearestD) { nearestD = sd2; nearest = seat; }
      }
      cafe.nearSeat = nearest;
    }
    /* v5.0 · 온라인 친구 아바타 보간 이동 + 내 좌표 전송(2초 디바운스는 online.js) */
    updatePeerViews(dt);
    pushOnlinePos();
    cafeSyncZoneUi();
  }

  /* ── 이미지 로드 ── */
  function cafeLoadImages() {
    if (cafe.imagesReady) return Promise.resolve();
    var list = [
      /* v3.4 · 타일 베이킹 카페 배경 + 사용자 손그림 파츠 13종 + 입간판 칠판 프레임(안내판) */
      ['bg', './assets/cafe_interior_bg.png'],
      ['part_sign_frame', './assets/sign_frame.png'],
      ['part_menu_board', './assets/parts/menu_board.png'],
      ['part_window', './assets/parts/window.png'],
      ['part_counter', './assets/parts/counter.png'],
      ['part_lucky_machine', './assets/parts/lucky_machine.png'],
      ['part_photo_zone', './assets/parts/photo_zone.png'],
      ['part_cake', './assets/parts/cake.png'],
      ['part_guest_board', './assets/parts/guest_board.png'],
      ['part_balloon_a', './assets/parts/balloon_a.png'],
      ['part_balloon_b', './assets/parts/balloon_b.png'],
      ['part_plant_a', './assets/parts/plant_a.png'],
      ['part_plant_b', './assets/parts/plant_b.png'],
      ['part_table_4', './assets/parts/table_4.png'],
      ['part_table_2', './assets/parts/table_2.png']
    ];
    var jobs = list.map(function (it) {
      return loadImage(it[1]).then(function (img) { cafe.images[it[0]] = img; cafe.srcs[it[0]] = it[1]; }).catch(function () {});
    });
    jobs.push(cafeReloadNpcImages());
    jobs.push(cafeReloadStandeeImages());
    jobs.push(cafeReloadGalleryImages());
    return Promise.all(jobs).then(function () {
      cafe.imagesReady = true;
      cafeBgTheme = ''; /* v3.4: 배경 준비 완료 → 다음 cafeBuildBackground()에서 캐시 생성 */
    });
  }
  /* v5.0 · 카페 벽면 액자 5개 — 주인장이 올린 전시 사진(state.gallery) 앞 5장을 벽에 걸고, 없으면 빈 슬롯 */
  function cafeReloadGalleryImages() {
    var list = (state.gallery || []).slice(0, 5);
    var jobs = [];
    for (var i = 0; i < 5; i++) {
      var src = list[i] ? list[i].src : '';
      if (!src) { delete cafe.images['gal' + i]; delete cafe.srcs['gal' + i]; continue; }
      (function (idx, s) {
        var url = assetUrl(s);
        jobs.push(loadFreshImage(url).then(function (img) {
          cafe.images['gal' + idx] = img; cafe.srcs['gal' + idx] = url;
        }).catch(function () { delete cafe.images['gal' + idx]; delete cafe.srcs['gal' + idx]; }));
      })(i, src);
    }
    return Promise.all(jobs);
  }
  /* v3.2 · 등신대 전용 이미지 (NPC SD 이미지와 분리 · meta.npcs[i].standeeImg) */
  function cafeReloadStandeeImages(only) {
    var idxs = typeof only === 'number' ? [only] : [0, 1];
    return Promise.all(idxs.map(function (i) {
      var src = standeeSrc(i);
      var url = assetUrl(src);
      if (!src) { delete cafe.images['standee' + i]; delete cafe.srcs['standee' + i]; return Promise.resolve(); }
      return loadFreshImage(url).then(function (img) {
        cafe.images['standee' + i] = img;
        cafe.srcs['standee' + i] = src;
        delete cropCache[src];
        getCrop(src, img);
      }).catch(function () { delete cafe.images['standee' + i]; delete cafe.srcs['standee' + i]; });
    }));
  }
  function cafeReloadNpcImages(only) {
    var idxs = typeof only === 'number' ? [only] : [0, 1];
    return Promise.all(idxs.map(function (i) {
      var src = npcSrc(i);
      var url = assetUrl(src);
      if (!src) { delete cafe.images['npc' + i]; delete cafe.srcs['npc' + i]; return Promise.resolve(); }
      return loadFreshImage(url).then(function (img) {
        cafe.images['npc' + i] = img;
        cafe.srcs['npc' + i] = src;
        delete cropCache[src];
        getCrop(src, img);
      }).catch(function () { delete cafe.images['npc' + i]; delete cafe.srcs['npc' + i]; });
    }));
  }

  /* ── 카페 내부 도트 배경 (400×280 아트픽셀) ── */
  /* 구역 바닥 안내 타일 (텍스트 대신 작은 픽셀 아이콘) */
  function drawZoneIcon(ctx, id, cx, cy, P) {
    // 11×11 아이콘, (cx,cy) 중심
    var x = Math.round(cx - 5), y = Math.round(cy - 5);
    if (id === 'order') {
      R(ctx, x + 1, y + 2, 8, 1, P.out); R(ctx, x + 1, y + 3, 8, 5, P.out);
      R(ctx, x + 2, y + 3, 6, 4, P.cream); R(ctx, x + 2, y + 5, 6, 1, P.woodD); R(ctx, x + 2, y + 3, 6, 1, '#8A5A3C');
      R(ctx, x + 3, y + 8, 4, 1, P.out); R(ctx, x + 9, y + 4, 2, 3, P.out); R(ctx, x + 9, y + 5, 1, 1, P.cream);
      R(ctx, x + 4, y, 1, 2, P.accentL); R(ctx, x + 6, y + 1, 1, 1, P.accentL);
    } else if (id === 'lucky') {
      R(ctx, x, y + 3, 11, 7, P.out); R(ctx, x + 1, y + 4, 9, 5, P.accent);
      R(ctx, x, y + 1, 11, 3, P.out); R(ctx, x + 1, y + 2, 9, 2, P.accentL);
      R(ctx, x + 5, y + 1, 1, 9, P.out); R(ctx, x + 4, y, 3, 2, P.out); R(ctx, x + 5, y + 1, 1, 1, P.yellow);
      R(ctx, x + 2, y + 7, 2, 2, P.yellow);
    } else if (id === 'gallery') {
      R(ctx, x, y, 11, 10, P.out); R(ctx, x + 1, y + 1, 9, 8, P.woodHi);
      R(ctx, x + 2, y + 2, 7, 5, P.blueL); R(ctx, x + 2, y + 4, 7, 1, P.blue); R(ctx, x + 4, y + 2, 2, 2, P.yellow);
      pixHeart(ctx, x + 5.5, y + 8.5, P.accent, false);
    } else if (id === 'yejeol') {
      R(ctx, x + 1, y + 2, 9, 7, P.out); R(ctx, x + 2, y + 3, 7, 5, P.blueL);
      R(ctx, x + 2, y + 1, 3, 2, P.out); pixBlob(ctx, x + 5.5, y + 5.5, 2, 2, P.out); pixBlob(ctx, x + 5.5, y + 5.5, 1, 1, P.white);
      R(ctx, x + 8, y + 3, 1, 1, P.yellow);
    } else if (id === 'standee') {
      pixBlob(ctx, x + 5.5, y + 2.5, 2.2, 2.2, P.out); pixBlob(ctx, x + 5.5, y + 2.5, 1.2, 1.2, P.cream);
      R(ctx, x + 3, y + 5, 5, 5, P.out); R(ctx, x + 4, y + 6, 3, 3, P.accentL);
      R(ctx, x + 3, y + 10, 2, 1, P.out); R(ctx, x + 6, y + 10, 2, 1, P.out);
    } else if (id === 'youtube') {
      R(ctx, x, y + 1, 11, 8, P.out); R(ctx, x + 1, y + 2, 9, 6, P.blueL);
      R(ctx, x + 4, y + 3, 3, 4, P.accent); R(ctx, x + 4, y + 5, 3, 1, P.white);
      R(ctx, x + 2, y + 9, 2, 2, P.out); R(ctx, x + 7, y + 9, 2, 2, P.out);
    } else {
      // cake
      R(ctx, x + 1, y + 5, 9, 5, P.out); R(ctx, x + 2, y + 6, 7, 3, P.accentL);
      R(ctx, x + 2, y + 6, 7, 1, P.white); R(ctx, x + 3, y + 3, 5, 2, P.out); R(ctx, x + 4, y + 3, 3, 1, P.cream);
      R(ctx, x + 5, y, 1, 3, P.blue); R(ctx, x + 5, y - 1, 1, 1, P.yellow);
      R(ctx, x + 3, y + 8, 1, 1, P.accent); R(ctx, x + 7, y + 8, 1, 1, P.accent);
    }
  }
  function drawZoneTile(ctx, x, y, id, P) {
    var bx = Math.round(x - 8), by = Math.round(y - 8);
    R(ctx, bx + 1, by, 14, 16, P.out); R(ctx, bx, by + 1, 16, 14, P.out);
    R(ctx, bx + 1, by + 1, 14, 14, P.white);
    R(ctx, bx + 1, by + 1, 14, 1, P.accentXL); R(ctx, bx + 1, by + 14, 14, 1, P.accentL);
    drawZoneIcon(ctx, id, x, y, P);
  }

  /* ════════════════════════════════════════════════════════
     v3.4 · 손그림 카페 내부 (월드 1600×1840)
     · 배경: 무료 샘플 타일(strawberry_stripe + mint_wainscot 하단 + rose_checker 전체 바닥)을
       단일 1600×1840 이미지 assets/cafe_interior_bg.png 로 베이킹 (원본 타일은 미업로드 · 라이선스 준수)
     · 파츠: 사용자 투명 PNG 13종 (assets/parts/*.png)
     · 테마: 배경은 타일 팔레트 스왑, 파츠는 분홍 계열만 선택 색 변환 — 업로드 사진·캐릭터 색은 원본 보존
     ════════════════════════════════════════════════════════ */
  var CAFE_BG_W = 1600, CAFE_BG_H = 1840;
  /* 벽면 배치 (world 1600×1840 · wall y 0..280) */
  var CAFE_WALL = {
    menu:   { name: 'menu_board', x: 32,   y: 62,  w: 380, h: 184 },   /* 476×230 */
    window: { name: 'window',     x: 1224, y: 64,  w: 336, h: 149 },   /* 305×135 */
    chalk:  { name: 'sign_frame', x: 1084, y: 66,  w: 117, h: 176 },   /* 154×231 — 안내 칠판 */
    title:  { x: 463, y: 20,  w: 590, h: 84 },                          /* 카페 이름 간판 (프로그램 드로잉) */
    frames: { x0: 462, y: 118, w: 104, h: 110, gap: 18 }               /* 전시 액자 5개 */
  };
  /* 바닥 파츠 배치 (world) */
  /* v5.6 · 바닥 파츠는 발밑(footY) 기준 Y-sort 로 캐릭터·NPC·등신대와 함께 그린다.
     → 플레이어가 오브젝트 뒤(player.y < footY)로 지나가면 오브젝트가 캐릭터보다 나중에(앞에) 그려져 자연스럽게 가려지고,
       앞(player.y >= footY)에서는 캐릭터가 앞에 그려진다. (테이블은 좌석에 둘러싸여 있어 제외 · 기존처럼 배경 레이어) */
  var CAFE_FLOOR_PARTS = [
    { name: 'counter',       x: 38,   y: 318,  w: 500, h: 154, sort: true },
    /* v5.6 · LUCKY 뽑기 기계를 +40px 아래로 + 0.88배(170×282 → 150×248) 축소 — 뒤쪽 바닥 통행 여유 확보 · 자리도 덜 차지함 (footY 634) */
    { name: 'lucky_machine', x: 1362, y: 386,  w: 150, h: 248, sort: true, footY: 634 },
    { name: 'photo_zone',    x: 1304, y: 982,  w: 252, h: 258, sort: true },
    /* v3.8 · 케이크 & GUEST BOARD 세트 — 왼쪽(기존 g/h 자리 · 세트 중심 x=432)으로 이동 */
    { name: 'cake',          x: 210,  y: 1058, w: 220, h: 203, sort: true },
    /* v5.6 · 케이크 바로 왼쪽 옆에 풍선 1개 추가 (사용자 요청 — 수박 캐릭터가 서 있던 자리) */
    { name: 'balloon_a',     x: 124,  y: 1064, w: 80,  h: 146, sort: true },
    /* v4.2 · 포토존 옆 풍선을 GUEST BOARD 바로 뒤쪽 오른쪽 모서리로 이동 — 보다 먼저 그려 보드에 가려진 채 풍선 3개만 보드 위로 빼꼼 올라옴 */
    { name: 'balloon_b',     x: 598,  y: 1004, w: 72,  h: 144, sort: true },
    { name: 'guest_board',   x: 464,  y: 1078, w: 190, h: 166, sort: true },
    /* v3.5 · 풍선 스탠드 7개 — 케이크 왼쪽 통로를 완전히 뚫고, 벽면/코너/포토존 옆 등 동선을 막지 않는 곳에 배치 (v4.2: 한 곳은 보드 뒤로) */
    /* v5.6 · 풍선 위치는 v5.5 그대로 유지 (사용자 지시: 풍선은 윗부분을 밟지 않으니 이동하지 않음) · Y-sort 만 적용 */
    { name: 'balloon_a',     x: 552,  y: 312,  w: 80,  h: 146, sort: true },   /* v5.5 · 주문대 오른쪽 풍선 +50px 아래로 */
    { name: 'balloon_b',     x: 1176, y: 298,  w: 74,  h: 148, sort: true },   /* v5.5 · OPEN 아래 풍선 +42px 아래로 */
    { name: 'balloon_a',     x: 1478, y: 1440, w: 76,  h: 139, sort: true },
    { name: 'balloon_a',     x: 104,  y: 1636, w: 74,  h: 135, sort: true },
    { name: 'balloon_b',     x: 652,  y: 1646, w: 68,  h: 136, sort: true },
    { name: 'balloon_b',     x: 1416, y: 1580, w: 70,  h: 140, sort: true },
    { name: 'plant_a',       x: 22,   y: 1700, w: 66,  h: 108, sort: true },
    { name: 'plant_a',       x: 18,   y: 690,  w: 58,  h: 95,  sort: true },
    { name: 'plant_b',       x: 1516, y: 1716, w: 58,  h: 80,  sort: true },
    { name: 'plant_b',       x: 1526, y: 650,  w: 52,  h: 72,  sort: true }
  ];
  /* v5.6 · 풍선·식물처럼 캐릭터가 뒤로 지나갈 수 있는 파츠는 전부 Y-sort 대상 (footY = 파츠 발밑 = y + h) */
  CAFE_FLOOR_PARTS.forEach(function (p) {
    if (p.sort && p.footY == null) p.footY = p.y + p.h;
  });

  function cafeBuildBackground() {
    var theme = currentTheme();
    cafeBgTheme = theme;
    cafe.bgTheme = theme;
    cafe.bgReady = !!cafe.images.bg;
    if (cafe.bgReady) themeBgCanvas(theme);
  }

  /* 테마별 배경 캔버스 캐시 — 타일 12색 팔레트 스왑 (정확 일치 픽셀만 변환 · NEAREST 선명도 유지) */
  function themeBgCanvas(theme) {
    if (!cafe._bgCache) cafe._bgCache = {};
    if (cafe._bgCache[theme]) return cafe._bgCache[theme];
    var img = cafe.images.bg; if (!img) return null;
    var art = ART_THEME[theme] || ART_THEME.strawberry;
    if (!art.bgmap) { cafe._bgCache[theme] = img; return img; }
    var cv = document.createElement('canvas'); cv.width = CAFE_BG_W; cv.height = CAFE_BG_H;
    var c2 = cv.getContext('2d', { willReadFrequently: true }); c2.drawImage(img, 0, 0, CAFE_BG_W, CAFE_BG_H);
    var im = c2.getImageData(0, 0, CAFE_BG_W, CAFE_BG_H); var d = im.data;
    var map = {};
    Object.keys(art.bgmap).forEach(function (k) {
      map[parseInt(k.slice(1), 16)] = parseInt(art.bgmap[k].slice(1), 16);
    });
    for (var i = 0; i < d.length; i += 4) {
      var key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
      var v = map[key];
      if (v !== undefined) { d[i] = (v >> 16) & 255; d[i + 1] = (v >> 8) & 255; d[i + 2] = v & 255; }
    }
    c2.putImageData(im, 0, 0);
    cafe._bgCache = {}; cafe._bgCache[theme] = cv; /* 모바일 메모리 절약: 최근 테마 1개만 캐시 (1600×1840) */
    return cv;
  }

  /* 파츠 이미지 (테마 색 변환 캐시) — 원본 파일은 절대 수정하지 않음 */
  function partImage(name, theme) {
    var img = cafe.images['part_' + name];
    if (!img) return null;
    /* v3.5 · 안내 칠판(sign_frame.png)은 외관 입간판과 같은 테마 팔레트로 (칠판Bg/테두리/딥톤) */
    if (name === 'sign_frame') {
      if (!cafe._chalkTint) cafe._chalkTint = {};
      if (!cafe._chalkTint[theme]) cafe._chalkTint[theme] = sfRecolorFrameCanvas(img, theme);
      return cafe._chalkTint[theme];
    }
    var art = ART_THEME[theme] || ART_THEME.strawberry;
    if (!art.parts) return img;
    if (!cafe._partTint) cafe._partTint = {};
    var key = theme + '|' + name;
    if (!cafe._partTint[key]) cafe._partTint[key] = recolorCanvas(img, art.parts);
    return cafe._partTint[key];
  }
  function drawPart(ctx, name, x, y, w, h, theme, opts) {
    opts = opts || {};
    if (!opts.noShadow) {
      ctx.save();
      ctx.fillStyle = 'rgba(105,70,75,0.15)';
      ctx.beginPath(); ctx.ellipse(x + w / 2, y + h - Math.max(3, h * 0.035), w * 0.40, Math.max(4, h * 0.06), 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    var img = partImage(name, theme);
    if (!img) return;
    ctx.save();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, img.naturalWidth || img.width, img.naturalHeight || img.height, x, y, w, h);
    ctx.restore();
  }
  /* v3.1 HD 헬퍼 (v3.4에서도 등신대 1080×1080 기념샷 캔버스가 사용) */
  function hdRect(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function hdRound(ctx, x, y, w, h, r, fill, stroke, lw) {
    rr(ctx, x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); }
  }
  function drawHeartHD(ctx, x, y, s, c) { ctx.save(); ctx.fillStyle = c; heartPath(ctx, x, y, s); ctx.fill(); ctx.restore(); }

  function drawStar4World(ctx, x, y, r, color, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      var rad = (i % 2 === 0) ? r : r * 0.34;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* 구역 바닥 점선 링 (은은한 인터랙션 표시) */
  function drawCafeZoneRings(ctx, P, t) {
    ctx.save();
    for (var i = 0; i < CAFE_ZONES.length; i++) {
      var z = CAFE_ZONES[i];
      var on = cafe.zone && cafe.zone.id === z.id;
      ctx.save();
      ctx.strokeStyle = on ? P.accent : P.accentL;
      ctx.globalAlpha = on ? 0.9 : 0.6;
      ctx.lineWidth = on ? 4 : 3;
      ctx.setLineDash(on ? [] : [12, 9]);
      ctx.lineDashOffset = -t * 14;
      ctx.beginPath(); ctx.ellipse(z.x, z.y, z.r * 0.82, z.r * 0.46, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  /* 벽면: 카페 이름 간판 (크림 판넬 × 테마 테두리) */
  function drawCafeTitleSign(ctx, P, theme) {
    var meta = state.meta || DEFAULT_META;
    var art = ART_THEME[theme] || ART_THEME.strawberry;
    var s = CAFE_WALL.title;
    ctx.save();
    ctx.fillStyle = 'rgba(74,53,56,0.18)';
    rr(ctx, s.x + 5, s.y + 6, s.w, s.h, 16); ctx.fill();
    ctx.fillStyle = P.woodD; rr(ctx, s.x - 5, s.y - 5, s.w + 10, s.h + 10, 16); ctx.fill();
    ctx.fillStyle = P.wood; rr(ctx, s.x - 2, s.y - 2, s.w + 4, s.h + 4, 13); ctx.fill();
    ctx.fillStyle = P.woodHi; rr(ctx, s.x + 2, s.y + 2, s.w - 4, s.h - 4, 10); ctx.fill();
    ctx.fillStyle = art.signCream || P.cream; rr(ctx, s.x + 8, s.y + 8, s.w - 16, s.h - 16, 8); ctx.fill();
    ctx.strokeStyle = art.signLine || P.accentL; ctx.lineWidth = 2.5;
    rr(ctx, s.x + 14, s.y + 13, s.w - 28, s.h - 26, 6); ctx.stroke();
    ctx.fillStyle = art.signLine || P.accentL;
    heartPath(ctx, s.x + 44, s.y + s.h / 2, 11); ctx.fill();
    heartPath(ctx, s.x + s.w - 44, s.y + s.h / 2, 11); ctx.fill();
    var title = meta.title || DEFAULT_META.title;
    var sub = meta.subtitle || '';
    var maxW = s.w - 130;
    var tsz = 40;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 ' + tsz + 'px ' + PIXF;
    while (ctx.measureText(title).width > maxW && tsz > 14) { tsz -= 1; ctx.font = '800 ' + tsz + 'px ' + PIXF; }
    ctx.fillStyle = P.ink;
    ctx.fillText(title, s.x + s.w / 2, s.y + s.h * (sub ? 0.40 : 0.52) + 1);
    if (sub) {
      var ssz = 18;
      ctx.font = '700 ' + ssz + 'px ' + PIXF9;
      while (ctx.measureText(sub).width > maxW && ssz > 8) { ssz -= 1; ctx.font = '700 ' + ssz + 'px ' + PIXF9; }
      ctx.fillStyle = art.signSub || P.accentD;
      ctx.fillText(sub, s.x + s.w / 2, s.y + s.h * 0.73 + 1);
    }
    ctx.restore();
  }

  /* 벽면: 전시 액자 5개 — v5.0: 주인장이 올린 전시 사진(앞 5장)을 순서대로 걸고, 사진이 없으면 깔끔한 빈 액자 */
  function drawCafeGalleryFrames(ctx, P, theme) {
    var im = cafe.images;
    var gImgs = [im.gal0, im.gal1, im.gal2, im.gal3, im.gal4];
    var f = CAFE_WALL.frames;
    for (var i = 0; i < 5; i++) {
      var x = f.x0 + i * (f.w + f.gap), y = f.y, w = f.w, h = f.h;
      ctx.save();
      ctx.fillStyle = 'rgba(74,53,56,0.16)'; rr(ctx, x + 3, y + 4, w, h, 8); ctx.fill();
      ctx.fillStyle = P.out; rr(ctx, x - 3, y - 3, w + 6, h + 6, 10); ctx.fill();
      ctx.fillStyle = P.wood; rr(ctx, x, y, w, h, 8); ctx.fill();
      ctx.fillStyle = P.woodHi; rr(ctx, x + 2, y + 2, w - 4, 4, 3); ctx.fill();
      ctx.fillStyle = P.cream; rr(ctx, x + 7, y + 7, w - 14, h - 14, 4); ctx.fill();
      var ix = x + 12, iy = y + 12, iw = w - 24, ih = h - 36;
      ctx.save();
      rr(ctx, ix, iy, iw, ih, 3); ctx.clip();
      if (gImgs[i]) {
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        drawCover(ctx, gImgs[i], ix, iy, iw, ih);
      } else {
        /* v5.0 · 빈 액자(빈 슬롯) — 점선 테두리 + 사진 안내 */
        ctx.fillStyle = P.accentXL; ctx.fillRect(ix, iy, iw, ih);
        ctx.strokeStyle = P.accent; ctx.globalAlpha = 0.65; ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        rr(ctx, ix + 5, iy + 5, iw - 10, ih - 10, 3); ctx.stroke();
        ctx.setLineDash([]); ctx.globalAlpha = 1;
        ctx.fillStyle = P.accentD; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '800 ' + Math.max(7, Math.round(iw * 0.22)) + 'px ' + PIXF9;
        ctx.fillText('＋', ix + iw / 2, iy + ih / 2 - 4);
        ctx.font = '700 ' + Math.max(6, Math.round(iw * 0.14)) + 'px ' + PIXF9;
        ctx.fillStyle = P.inkSoft;
        ctx.fillText('PHOTO', ix + iw / 2, iy + ih / 2 + ih * 0.20);
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      }
      ctx.restore();
      ctx.fillStyle = i % 2 ? P.accent : P.blue;
      heartPath(ctx, x + w / 2, y + h - 13, 5.5); ctx.fill();
      ctx.fillStyle = P.out; ctx.beginPath(); ctx.arc(x + w / 2, y - 3, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = i % 2 ? P.accentL : P.yellow; ctx.beginPath(); ctx.arc(x + w / 2, y - 3, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  /* 벽면 안내 칠판 (sign_frame 파츠 안쪽) — 입간판 문구(signboardTextVal)를 분필 글씨로 */
  function drawNoticeChalkText(ctx, P, theme) {
    var c = CAFE_WALL.chalk, w = c.w, h = c.h;
    var ix = c.x + w * (13 / 154), iy = c.y + h * (15 / 231), iw = w * (128 / 154), ih = h * (202 / 231);
    var art = ART_THEME[theme] || ART_THEME.strawberry;
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var sz = Math.max(9, Math.round(iw * 0.235));
    var chalkTxt = art.signboardTextColor || '#FFF7F1';
    var cRgb = sfHexRgb(chalkTxt), cBg = sfHexRgb(art.signboardBg || '#545058');
    var cBgLum = 0.299 * cBg[0] + 0.587 * cBg[1] + 0.114 * cBg[2];
    var cA = cBgLum > 165 ? '0.86' : '0.92';
    ctx.font = '800 ' + sz + 'px ' + PIXF;
    ctx.fillStyle = 'rgba(' + cRgb[0] + ',' + cRgb[1] + ',' + cRgb[2] + ',' + cA + ')';
    var txt = signboardTextVal();
    var lines = wrapWords(ctx, txt, iw * 0.86, 2);
    var lh = Math.round(sz * 1.05);
    var ty0 = iy + ih * 0.42 - (lines.length - 1) * lh / 2;
    lines.forEach(function (ln, li) { ctx.fillText(ln, ix + iw / 2, ty0 + li * lh); });
    ctx.fillStyle = cBgLum > 165 ? (art.signLine || '#F6A8C0') : (art.signboardBorder || art.signLine || '#F6A8C0');
    heartPath(ctx, ix + iw / 2, iy + ih * (lines.length > 1 ? 0.72 : 0.67), sz * 0.42); ctx.fill();
    ctx.strokeStyle = 'rgba(' + cRgb[0] + ',' + cRgb[1] + ',' + cRgb[2] + ',0.5)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(ix + iw * 0.2, iy + ih * 0.80); ctx.lineTo(ix + iw * 0.8, iy + ih * 0.80); ctx.stroke();
    ctx.restore();
  }

  /* 포토존 아치 안쪽(원본 PNG 투명 개구부) 배경 — 테마 파스텔 + 도트 */
  function drawPhotoZoneBackdrop(ctx, P, t, theme) {
    var x0 = 1304, y0 = 982, w0 = 252, h0 = 258;
    var sx = w0 / 217, sy = h0 / 222;
    var o = { x: x0 + 54 * sx, y: y0 + 48 * sy, w: 109 * sx, h: 144 * sy };
    ctx.save();
    ctx.beginPath(); ctx.rect(o.x, o.y, o.w, o.h); ctx.clip();
    var g = ctx.createLinearGradient(0, o.y, 0, o.y + o.h);
    g.addColorStop(0, P.accentTint); g.addColorStop(0.6, P.cream); g.addColorStop(1, P.accentXL);
    ctx.fillStyle = g; ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    var row = 0;
    for (var yy = o.y + 10; yy < o.y + o.h; yy += 18, row++) {
      for (var xx = o.x + (row % 2 ? 7 : 16); xx < o.x + o.w; xx += 22) {
        ctx.beginPath(); ctx.arc(xx, yy, 2.1, 0, Math.PI * 2); ctx.fill();
      }
    }
    for (var k = 0; k < 4; k++) {
      var tw = 0.5 + 0.5 * Math.sin(t * 2.4 + k * 1.9);
      ctx.globalAlpha = 0.4 + 0.55 * tw;
      drawStar4World(ctx, o.x + o.w * [0.2, 0.8, 0.32, 0.72][k], o.y + o.h * [0.2, 0.28, 0.68, 0.80][k], 5 + tw * 2, P.accent, k * 0.4);
    }
    ctx.restore();
  }

  /* 케이크 위 초가 꺼졌을 때: 그려진 불꽃 위로 은은한 연기 퍼프 */
  function drawCakeSmokeHD(ctx, P, t) {
    var x0 = CAFE_CAKE.x, y0 = CAFE_CAKE.y, w0 = CAFE_CAKE.w, h0 = CAFE_CAKE.h;
    var flames = [[0.377, 0.099], [0.5, 0.057], [0.623, 0.099]];
    var blown = state.cakeBlown || [false, false, false];
    for (var c = 0; c < 3; c++) {
      if (!blown[c]) continue;
      var fx = x0 + w0 * flames[c][0], fy = y0 + h0 * flames[c][1];
      var ph = (t * 0.6 + c * 0.33) % 1;
      ctx.save();
      for (var i = 0; i < 4; i++) {
        ctx.fillStyle = 'rgba(226,220,230,' + (0.86 - i * 0.17).toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(fx + Math.sin(t * 2 + i + c) * 3, fy - i * 6 - ph * 12, 9 - i * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#3E3A42';
      ctx.beginPath(); ctx.ellipse(fx, fy + 3, 3.0, 5.0, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  /* GUEST BOARD 파츠 위 실제 방명록 메모지 오버레이 (3×2 = 최대 6장 · 방명록 연동) */
  function drawGuestbookOverlay(ctx, P, theme) {
    var g = CAFE_BOARD;
    var sx = g.w / 199, sy = g.h / 174;
    var px = g.x + 18 * sx, py = g.y + 54 * sy, pw = 162 * sx, ph = 93 * sy;
    ctx.save();
    rr(ctx, px, py, pw, ph, 4); ctx.clip();
    ctx.fillStyle = '#EDDECF';
    ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = 'rgba(153,97,58,0.14)';
    for (var d = 0; d < 26; d++) {
      var dx = px + ((d * 37) % Math.max(1, pw - 9)) + 4, dy = py + ((d * 53) % Math.max(1, ph - 7)) + 3;
      ctx.fillRect(dx, dy, 3, 2);
    }
    var list = state.guestbook || [];
    var N = 6, cols = 3, rows = 2;
    var gx0 = px + 5, gy0 = py + 5;
    var cellW = (pw - 10 - 4 * (cols - 1)) / cols, cellH = (ph - 10 - 4 * (rows - 1)) / rows;
    var noteCols = ['#FFE9A8', '#FFC9D8', '#BFE8D6', '#C4DDF7', '#FFD1E0', '#D9CBF5'];
    var noteInk = ['#8A6A2E', '#B0506A', '#3F7E66', '#3F6A9E', '#B0506A', '#6A56A0'];
    for (var i = 0; i < N; i++) {
      var col = i % cols, row = Math.floor(i / cols);
      var nx = gx0 + col * (cellW + 4) + cellW / 2, ny = gy0 + row * (cellH + 4) + cellH / 2;
      var rot = (((i * 7) % 5) - 2) * 0.022;
      ctx.save();
      ctx.translate(nx, ny); ctx.rotate(rot);
      ctx.fillStyle = 'rgba(74,53,56,0.28)'; ctx.fillRect(-cellW / 2 + 2, -cellH / 2 + 2.5, cellW, cellH);
      ctx.fillStyle = '#3D3438'; ctx.fillRect(-cellW / 2, -cellH / 2, cellW, cellH);
      ctx.fillStyle = noteCols[i % noteCols.length]; ctx.fillRect(-cellW / 2 + 1.5, -cellH / 2 + 1.5, cellW - 3, cellH - 3);
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-cellW / 2 + 1.5, -cellH / 2 + 1.5, cellW - 3, 4);
      var gb = list[i];
      if (gb) {
        ctx.fillStyle = noteInk[i % noteInk.length];
        ctx.font = '700 11px ' + PIXF9; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        var nick = String(gb.nickname || '손님').slice(0, 5);
        while (ctx.measureText(nick).width > cellW - 8 && nick.length > 1) nick = nick.slice(0, -1);
        ctx.fillText(nick, 0, 0);
        ctx.fillStyle = 'rgba(74,53,56,0.25)'; ctx.fillRect(-cellW / 2 + 8, cellH / 2 - 7, cellW - 16, 1.6);
      } else {
        ctx.fillStyle = 'rgba(74,53,56,0.20)';
        ctx.fillRect(-cellW / 2 + 6, -4, cellW - 14, 2.4); ctx.fillRect(-cellW / 2 + 6, 2, cellW - 20, 2.4);
      }
      ctx.fillStyle = '#3D3438'; ctx.beginPath(); ctx.arc(0, -cellH / 2 + 4, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E25470'; ctx.beginPath(); ctx.arc(0, -cellH / 2 + 4, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  /* 컵 커피 증기 (손그림 카운터 컵 위치) */
  function drawCoffeeSteamHD(ctx, t) {
    ctx.save();
    for (var i = 0; i < 3; i++) {
      var life = ((t * 0.55 + i * 0.33) % 1);
      var sx = 310 + Math.sin(t * 2 + i * 2) * 4 + (i - 1) * 5;
      var sy = 350 - life * 34;
      var a = Math.max(0, 0.75 * (1 - life));
      ctx.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(sx, sy, 4 + life * 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /* v4.0 · 등신대 무대 타원 스테이지 (예절샷 포토존 왼쪽 옆) — 기존 중앙 스테이지와 같은 모양 */
  function drawStandeeStage(ctx, P, cx, baseY) {
    ctx.save();
    ctx.fillStyle = 'rgba(74,53,56,0.18)'; ctx.beginPath(); ctx.ellipse(cx, baseY + 8, 124, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.out; ctx.beginPath(); ctx.ellipse(cx, baseY, 116, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.white; ctx.beginPath(); ctx.ellipse(cx, baseY - 2, 112, 27, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.accentXL; ctx.beginPath(); ctx.ellipse(cx, baseY - 2, 94, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.accentL; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.ellipse(cx, baseY - 2, 102, 23, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  /* v4.0 · 카페 한가운데 유튜브 스크린(도트 감성 미니 시어터 TV)
     · CAFE_YT (688,528,224×176) 충돌 박스와 같은 풋프린트 · 색은 현재 테마 팔레트(P)
     · 링크가 등록되면 켜진 화면(커튼·재생 버튼·별), 재생 중이면 이퀄라이저가 살아남 · 빈값이면 STANDBY */
  function drawYoutubeScreen(ctx, P, t, theme) {
    var info = youtubeInfo();
    var active = !!info;
    var playing = active && yt.mode !== 'closed';
    var X = CAFE_YT.x, Y = CAFE_YT.y, W = CAFE_YT.w, H = CAFE_YT.h;
    var cx = X + W / 2;
    ctx.save();
    /* 바닥 그림자 + 러그 */
    ctx.fillStyle = 'rgba(74,53,56,0.18)'; ctx.beginPath(); ctx.ellipse(cx, Y + H - 3, 120, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.out; ctx.beginPath(); ctx.ellipse(cx, Y + H - 5, 114, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.accentXL; ctx.beginPath(); ctx.ellipse(cx, Y + H - 5, 107, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.accentL; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.ellipse(cx, Y + H - 5, 96, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    /* 나무 받침 (다리 2개 + 발판) */
    ctx.fillStyle = P.out;
    rr(ctx, 720, 660, 38, 34, 7); ctx.fill();
    rr(ctx, 842, 660, 38, 34, 7); ctx.fill();
    rr(ctx, 700, 688, 200, 17, 7); ctx.fill();
    ctx.fillStyle = P.wood; rr(ctx, 724, 664, 30, 26, 4); ctx.fill(); rr(ctx, 846, 664, 30, 26, 4); ctx.fill();
    ctx.fillStyle = P.woodHi; rr(ctx, 705, 692, 190, 4, 2); ctx.fill();
    ctx.fillStyle = P.woodD; rr(ctx, 705, 699, 190, 3, 1.5); ctx.fill();
    /* TV 몸체 */
    ctx.fillStyle = P.out; rr(ctx, X - 2, Y - 2, W + 4, 144, 16); ctx.fill();
    ctx.fillStyle = P.cream; rr(ctx, X + 2, Y + 2, W - 4, 136, 11); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; rr(ctx, X + 10, Y + 6, W - 20, 3.5, 2); ctx.fill();
    /* 화면 테두리(베젤) + 스크린 */
    ctx.fillStyle = '#3A2E35'; rr(ctx, X + 12, Y + 12, 200, 112, 8); ctx.fill();
    var sx0 = X + 16, sy0 = Y + 16, sw = 192, sh = 104;
    ctx.save();
    rr(ctx, sx0, sy0, sw, sh, 4); ctx.clip();
    var g = ctx.createLinearGradient(sx0, sy0, sx0 + sw, sy0 + sh);
    if (active) {
      g.addColorStop(0, P.blueL); g.addColorStop(0.55, P.accentTint); g.addColorStop(1, P.accentL);
    } else {
      g.addColorStop(0, '#3F3646'); g.addColorStop(1, '#5C4F64');
    }
    ctx.fillStyle = g; ctx.fillRect(sx0, sy0, sw, sh);
    /* 스캔라인 */
    ctx.fillStyle = active ? 'rgba(74,53,56,0.06)' : 'rgba(255,255,255,0.05)';
    for (var ly = sy0 + 3; ly < sy0 + sh; ly += 6) ctx.fillRect(sx0, ly, sw, 2);
    if (active) {
      /* 무대 커튼 (양쪽) */
      for (var side = 0; side < 2; side++) {
        var cw = 24, cxx = side ? sx0 + sw - cw : sx0;
        ctx.fillStyle = P.accent; ctx.fillRect(cxx, sy0, cw, sh);
        ctx.fillStyle = P.accentD;
        for (var f = 0; f < 3; f++) ctx.fillRect(cxx + 4 + f * 8, sy0, 2.5, sh);
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(cxx, sy0, cw, 5);
        ctx.fillStyle = P.accentD; ctx.fillRect(side ? cxx - 3 : cxx + cw - 1, sy0 + 8, 4, sh - 8);
      }
      /* 반짝 별 */
      for (var k = 0; k < 5; k++) {
        var tw = 0.5 + 0.5 * Math.sin(t * 2.6 + k * 1.7);
        drawStar4World(ctx, sx0 + 36 + ((k * 31) % (sw - 72)), sy0 + 16 + ((k * 23) % 26), 3 + tw * 2.4, P.yellow, k * 0.5);
      }
    }
    /* 가운데 재생 버튼 (활성: 또렷 · 대기: 흐리게) */
    var pcx = cx, pcy = sy0 + sh / 2 - 2, pr = 21;
    ctx.globalAlpha = active ? 1 : 0.5;
    ctx.fillStyle = 'rgba(255,255,255,0.93)'; ctx.beginPath(); ctx.arc(pcx, pcy, pr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = active ? P.accent : '#FFFFFF'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(pcx, pcy, pr, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = active ? P.accentD : '#FFFFFF';
    ctx.beginPath(); ctx.moveTo(pcx - 6, pcy - 10); ctx.lineTo(pcx + 12, pcy); ctx.lineTo(pcx - 6, pcy + 10); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    /* 화면 아래: 재생 중이면 이퀄라이저 · 링크 없으면 STANDBY */
    if (playing) {
      for (var e = 0; e < 4; e++) {
        var bh = 5 + Math.abs(Math.sin(t * 5.2 + e * 1.1)) * 11;
        ctx.fillStyle = P.accentD; ctx.fillRect(pcx - 24 + e * 13, sy0 + sh - 7 - bh, 7, bh);
      }
    } else if (!active) {
      ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.font = '800 11px ' + PIXF9; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('STANDBY', pcx, sy0 + sh - 12);
    }
    /* 유리 반사 */
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.lineTo(sx0 + 66, sy0); ctx.lineTo(sx0 + 22, sy0 + sh); ctx.lineTo(sx0, sy0 + sh); ctx.closePath(); ctx.fill();
    ctx.restore();
    /* 베젤 아래 장식: 스피커 점 · 하트 · 다이얼 · 전원 LED */
    ctx.fillStyle = P.accentD;
    for (var d = 0; d < 5; d++) { ctx.beginPath(); ctx.arc(716 + d * 8, 657, 2.2, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = P.accent; heartPath(ctx, cx, 657, 6); ctx.fill();
    ctx.fillStyle = P.out; ctx.beginPath(); ctx.arc(866, 657, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.blueL; ctx.beginPath(); ctx.arc(866, 657, 3, 0, Math.PI * 2); ctx.fill();
    var ledOn = !active ? (0.35 + 0.35 * Math.sin(t * 2.2)) : (playing ? (0.65 + 0.35 * Math.sin(t * 5)) : 0.85);
    ctx.fillStyle = active ? (playing ? '#7DE08F' : '#FFE38A') : '#B9A9B4';
    ctx.globalAlpha = Math.max(0.25, ledOn);
    ctx.beginPath(); ctx.arc(884, 657, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    /* 마퀴(제목 라벨) 판 — TV 위 작은 시어터 간판 */
    var mqW = 208, mqH = 34, mqX = cx - mqW / 2, mqY = Y - 44;
    ctx.fillStyle = 'rgba(74,53,56,0.20)'; rr(ctx, mqX + 4, mqY + 5, mqW, mqH, 10); ctx.fill();
    ctx.fillStyle = P.out; rr(ctx, mqX - 3, mqY - 3, mqW + 6, mqH + 6, 12); ctx.fill();
    ctx.fillStyle = active ? P.accent : P.inkSoft; rr(ctx, mqX, mqY, mqW, mqH, 9); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; rr(ctx, mqX + 4, mqY + 3, mqW - 8, 4, 2); ctx.fill();
    for (var bi = 0; bi < 3; bi++) {
      var glow = 0.55 + 0.45 * Math.sin(t * 4 + bi * 1.3);
      ctx.fillStyle = 'rgba(255,233,168,' + (active ? (0.5 + 0.5 * glow).toFixed(2) : '0.42') + ')';
      ctx.beginPath(); ctx.arc(mqX + 10 + bi * 6.5, mqY + mqH / 2, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(mqX + mqW - 10 - bi * 6.5, mqY + mqH / 2, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    var title = youtubeTitleText();
    var maxW = mqW - 56;
    var tsz = 19;
    ctx.font = '800 ' + tsz + 'px ' + PIXF; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    while (tsz > 8 && ctx.measureText(title).width > maxW) { tsz -= 1; ctx.font = '800 ' + tsz + 'px ' + PIXF; }
    if (ctx.measureText(title).width > maxW) {
      var tt = title;
      while (tt.length > 1 && ctx.measureText(tt + '…').width > maxW) tt = tt.slice(0, -1);
      title = tt + '…';
    }
    ctx.fillStyle = active ? '#FFFFFF' : '#FFF3E4';
    ctx.fillText(title, cx, mqY + mqH / 2 + 1);
    /* 간판을 TV 위에 고정하는 짧은 기둥 2개 */
    ctx.fillStyle = P.out; ctx.fillRect(724, mqY + mqH - 2, 8, 14); ctx.fillRect(868, mqY + mqH - 2, 8, 14);
    ctx.restore();
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }

  /* 엔티티 아래: 손그림 배경·벽면·바닥 파츠·오버레이 */
  function drawCafeHandScene(ctx, P, t) {
    var theme = currentTheme();
    ctx.save();
    drawCafeZoneRings(ctx, P, t);
    // ── 벽면
    drawCafeTitleSign(ctx, P, theme);
    drawCafeGalleryFrames(ctx, P, theme);
    drawPart(ctx, CAFE_WALL.menu.name, CAFE_WALL.menu.x, CAFE_WALL.menu.y, CAFE_WALL.menu.w, CAFE_WALL.menu.h, theme, { noShadow: true });
    drawPart(ctx, CAFE_WALL.window.name, CAFE_WALL.window.x, CAFE_WALL.window.y, CAFE_WALL.window.w, CAFE_WALL.window.h, theme, { noShadow: true });
    drawPart(ctx, CAFE_WALL.chalk.name, CAFE_WALL.chalk.x, CAFE_WALL.chalk.y, CAFE_WALL.chalk.w, CAFE_WALL.chalk.h, theme, { noShadow: true });
    drawNoticeChalkText(ctx, P, theme);
    // ── v4.0 · 중앙 유튜브 스크린(기존 등신대 자리) + 예절샷 포토존 옆 등신대 무대
    drawStandeeStage(ctx, P, CAFE_STANDEE.cx, CAFE_STANDEE.baseY);
    drawYoutubeScreen(ctx, P, t, theme);
    // ── 포토존 아치 안쪽 배경 (파츠보다 먼저 — 투명 개구부로 보임)
    drawPhotoZoneBackdrop(ctx, P, t, theme);
    // ── 바닥 파츠 — v5.6: sort(발밑 footY Y-sort) 파츠는 drawCafe 의 엔티티 정렬에 함께 들어가 캐릭터와 앞뒤를 올바르게 그린다
    for (var i = 0; i < CAFE_FLOOR_PARTS.length; i++) {
      var p = CAFE_FLOOR_PARTS[i];
      if (p.sort) continue;
      drawFloorPartLive(ctx, p, theme, t, P);
    }
    // ── 테이블 세트 (v4.2 · 4인석 4 · 2인석 4 = 8세트 · 24석) — 좌석에 둘러싸여 있어 배경 레이어 유지
    for (var ti = 0; ti < CAFE_TABLES.length; ti++) {
      var tb = CAFE_TABLES[ti];
      if (tb.kind === 4) drawPart(ctx, 'table_4', tb.cx - 82, tb.cy - 70, 164, 140, theme);
      else drawPart(ctx, 'table_2', tb.cx - 75, tb.cy - 41.5, 150, 83, theme);
    }
    ctx.restore();
  }

  /* v5.6 · 바닥 파츠 1개(+ 거기 붙는 오버레이: 커피 증기 · 촛불 연기 · 토퍼 · 방명록)를 그린다.
     Y-sort 패스에서도 같은 함수를 써서 배경 패스와 그림 순서가 1:1로 같다. */
  function drawFloorPartLive(ctx, p, theme, t, P) {
    drawPart(ctx, p.name, p.x, p.y, p.w, p.h, theme);
    if (p.name === 'counter') drawCoffeeSteamHD(ctx, t);
    if (p.name === 'cake') { drawCakeSmokeHD(ctx, P, t); drawCakeToppersMini(ctx, P); }
    if (p.name === 'guest_board') drawGuestbookOverlay(ctx, P, theme);
  }

  /* ── 도트 레이어: 엔티티 아래 (구역 반짝임, 커피 증기, 촛불) ── */
  function drawCafeArtBelow(ctx, t, P) {
    /* v3.4: 커피 증기는 손그림 파츠 레이어(drawCoffeeSteamHD), 촛불 불꽃은 파츠(cake.png) + 연기 오버레이에서 그림 */
    // 내가 들어간 구역 반짝임 (바닥 점선 링 위 반짝 별)
    if (cafe.zone) {
      var z = cafe.zone;
      var zx = z.x / ART, zy = z.y / ART;
      var pulse = 0.5 + Math.sin(t * 4) * 0.5;
      ctx.globalAlpha = 0.5 + pulse * 0.4;
      pixRing(ctx, zx, zy, z.r / ART * 0.7, z.r / ART * 0.34, P.accent, 0);
      pixRing(ctx, zx, zy, z.r / ART * 0.7 - 1, z.r / ART * 0.34 - 1, P.yellow, 3);
      ctx.globalAlpha = 1;
      for (var si = 0; si < 4; si++) {
        var ang = t * 1.8 + si * (Math.PI / 2);
        var spx = Math.round(zx + Math.cos(ang) * z.r / ART * 0.56);
        var spy = Math.round(zy - 1 + Math.sin(ang) * z.r / ART * 0.26);
        if (Math.sin(t * 6 + si * 1.4) > -0.2) pixStar(ctx, spx, spy, si % 2 ? P.white : P.accent);
      }
    }
  }

  /* ── 엔티티 드로잉 ── */
  function drawCafeStandeeEntity(ctx, cx, baseY, idx, P, im, single) {
    var img = im['standee' + idx];
    var src = (cafe.srcs && cafe.srcs['standee' + idx]) || standeeSrc(idx);
    var col = idx === 0 ? P.blue : P.accent;
    var name = npcDisplayName(idx);
    /* v3.2 · 등신대 전용 이미지 + 크기(60~130%) · 1명 모드면 중앙에 크게 */
    var sc = standeeScale(idx) / 100;
    var h = (single ? 196 : 178) * sc;
    var pr = Math.max(0.55, Math.min(1.3, sc));
    ctx.save();
    // 발밑 타원 그림자 + 얇은 아크릴 발판 (네모 박스 없음)
    ctx.fillStyle = 'rgba(60,40,30,0.20)';
    ctx.beginPath(); ctx.ellipse(cx, baseY + 2, 33 * pr, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath(); ctx.ellipse(cx, baseY - 1, 31 * pr, 8.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, baseY - 1, 31 * pr, 8.5, 0, 0, Math.PI * 2); ctx.stroke();
    if (img) {
      ctx.save();
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.shadowColor = 'rgba(60,40,30,0.25)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
      ctx.translate(cx, baseY);
      paintCutout(ctx, img, src, h);
      ctx.restore();
    } else {
      /* v5.0 · 빈 슬롯 등신대 — 점선 실루엣 프레임 + 안내 문구 */
      var bw0 = h * 0.52, bh0 = h * 0.92;
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      rr(ctx, cx - bw0 / 2, baseY - bh0 - 2, bw0, bh0, 14); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.setLineDash([9, 7]);
      rr(ctx, cx - bw0 / 2, baseY - bh0 - 2, bw0, bh0, 14); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '800 ' + Math.round(bw0 * 0.42) + 'px ' + SANS;
      ctx.fillText('＋', cx, baseY - bh0 * 0.56);
      ctx.font = '700 ' + Math.round(bw0 * 0.19) + 'px ' + PIXF9;
      ctx.fillStyle = P.inkSoft;
      ctx.fillText('등신대', cx, baseY - bh0 * 0.31);
      ctx.restore();
    }
    // 이름표
    ctx.fillStyle = col;
    rr(ctx, cx - 27, baseY + 3, 54, 22, 11); ctx.fill();
    ctx.strokeStyle = P.out; ctx.lineWidth = 2; rr(ctx, cx - 27, baseY + 3, 54, 22, 11); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 13px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(name, cx, baseY + 14.5);
    ctx.restore();
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }

  /* v5.5 · 카메라 뷰포트 컬링 — 몸통이 시야 밖이면 이름표·말풍선도 그리지 않는다 */
  function cafeInViewport(cx, feetY, w, h) {
    var cam = cafe.cam;
    if (!cam || !cam.zoom || !cam.w || !cam.h) return true;
    var vw = cam.w / cam.zoom, vh = cam.h / cam.zoom;
    var x0 = cam.x - vw / 2, x1 = cam.x + vw / 2, y0 = cam.y - vh / 2, y1 = cam.y + vh / 2;
    var pad = 6;
    return (cx + w / 2 + pad >= x0) && (cx - w / 2 - pad <= x1) && (feetY + pad >= y0) && (feetY - h - pad <= y1);
  }

  function drawCafeNpc(ctx, n, im, t, P) {
    var key = 'npc' + n.idx;
    var img = im[key];
    var src = cafe.srcs[key] || npcSrc(n.idx);
    var h = 106;
    var cr = img ? getCrop(src, img) : { sx: 0, sy: 0, sw: 1, sh: 1 };
    var w = h * (cr.sw / cr.sh);
    /* v3.1: bob(둥실)·sq(찌그러짐) 완전 제거 → 정지 시 고정, 이동 시 스르륵만 */
    ctx.save();
    ctx.fillStyle = 'rgba(60,40,30,0.22)';
    ctx.beginPath(); ctx.ellipse(n.x, n.y + 1, Math.max(18, w * 0.34), 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (!img) {
      /* v5.0 · 빈 슬롯 NPC — 점선 원형 자리표시 (이미지를 올리면 바로 캐릭터로 바뀜) */
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.60)';
      ctx.beginPath(); ctx.arc(n.x, n.y - 46, 36, 0, Math.PI * 2); ctx.fill();
      var ncol = n.idx === 0 ? P.blue : P.accent;
      ctx.strokeStyle = ncol; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(n.x, n.y - 46, 36, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = ncol; ctx.font = '800 34px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('＋', n.x, n.y - 48);
      ctx.restore();
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    }
    if (img) {
      ctx.save();
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      /* v5.5 · 말 걸기 반응 모션 — 0.7초 동안 살짝 깡충(hop) + 잔잔한 기울기 */
      var reactHop = 0, reactRot = 0;
      if (n.reactUntil && n.reactUntil > cafe.time) {
        var rp = clamp(1 - (n.reactUntil - cafe.time) / 0.7, 0, 1);
        reactHop = Math.sin(rp * Math.PI) * 8;
        reactRot = Math.sin(rp * Math.PI * 2) * 0.07;
      }
      ctx.translate(n.x, n.y - reactHop);
      /* v4.1 · 부드러운 걷기 모션 — 이동 중에만 sway(0→1 감쇠) × sin(gait) × ±0.04rad, 발밑(bottom-center) 피벗 회전. 찌그러짐/진동 없음 */
      var npcSwayRot = (n.sway || 0) * Math.sin(n.gait || 0) * 0.04 + reactRot;
      if (npcSwayRot) ctx.rotate(npcSwayRot);
      /* v3.3 · 돌아다니는 NPC 좌우 반전 제거 — 비대칭 머리·가르마·악세사리·눈썹이 뒤집히지 않도록 항상 정방향 */
      ctx.scale(1, 1);
      ctx.drawImage(img, cr.sx, cr.sy, cr.sw, cr.sh, -w / 2, -h, w, h);
      ctx.restore();
    }
    var headTop = n.y - h;
    /* v5.5 · 몸통이 카메라 시야 밖이면 이름표·말풍선 컬링 */
    if (!cafeInViewport(n.x, n.y, Math.max(w, 54), h)) return;
    var nameTxt = (state.meta.npcs && state.meta.npcs[n.idx] && state.meta.npcs[n.idx].name) || n.name;
    /* 이름표: 발밑 위 sprite 머리 위에 붙임 (v4.1 · pill 높이 28) */
    cafe.labels.push({ x: n.x, y: headTop - 8, text: nameTxt, color: P.accent });
    /* 말풍선: 이름표(pill)와 겹치지 않게 그 위로 (pill 위 14px + 꼬리 12px) */
    if (n.bubble && n.bubble.until > cafe.time) {
      cafe.bubbles.push({ x: n.x, y: headTop - 8 - 28 - 14, text: n.bubble.text, isMe: false });
    }
  }

  function drawCafePlayer(ctx, t, P, im) {
    var p = cafe.player;
    var held = currentHeldDrink();
    var seated = !!cafe.sit;
    var av = normalizeAvatar(state.visitor.avatar);
    var nk = isNekoninId(av.species);
    var dim = avatarFrameSize(av);
    // 발밑 그림자
    ctx.save();
    ctx.fillStyle = 'rgba(60,40,30,0.22)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 1, seated ? 30 : 34, seated ? 8 : 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (nk) {
      /* v3.7 · 피포야 4방향 걷기 3프레임 (행 down/left/right/up · 열 걷기1/정지/걷기2) */
      var dir = 'down', col = 1;
      if (seated) {
        /* v5.5 · 앉을 때도 NPC/타인과 같은 비율(1:1) · 좌석 방향(테이블 마주보기) 그대로 정지 프레임 */
        dir = p.dir || seatDirOf(cafe.sit);
        col = 1;
      } else {
        dir = p.dir || (p.facing === -1 ? 'left' : 'down');
        if (p.moving) col = [0, 1, 2, 1][Math.floor(p.walk * 0.7) % 4];
      }
      var nkSpr = getAvatarSprite(av, {
        dir: dir, col: col,
        drink: held ? held.drink : '', holder: held ? held.holder : '', level: held ? heldDrinkLevel() : 0
      });
      var nhPx = 108, nwPx = nhPx * dim.w / dim.h;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(p.x, p.y);
      ctx.drawImage(nkSpr, -nwPx / 2, -nhPx, nwPx, nhPx);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      p._drawnDir = dir; p._drawnCol = col;
      if (p.bubble && p.bubble.until > cafe.time) {
        cafe.bubbles.push({ x: p.x, y: p.y - 108 - 14, text: p.bubble.text, isMe: true });
      }
      return;
    }
    var blink = (t % 3.9) > 3.65;
    var frame = (p.moving && !seated) ? (Math.floor(p.walk * 1.1) % 2) : 0;
    var hop = (p.moving && !seated) ? (frame === 1 ? 3 : 0) : 0;
    var spr = getAvatarSprite(av, {
      frame: frame, blink: blink && !p.moving, ear: (Math.floor(t * 2.2) % 2) === 1,
      drink: held ? held.drink : '', holder: held ? held.holder : '', level: held ? heldDrinkLevel() : 0
    });
    var hPx = 108, wPx = 108 * dim.w / dim.h;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(p.x, p.y - hop);
    ctx.scale(p.facing === -1 ? -1 : 1, 1);
    ctx.drawImage(spr, -wPx / 2, -hPx, wPx, hPx);
    ctx.restore();
    ctx.imageSmoothingEnabled = true;
    if (p.bubble && p.bubble.until > cafe.time) {
      cafe.bubbles.push({ x: p.x, y: p.y - 108 - 14, text: p.bubble.text, isMe: true });
    }
  }

  /* ── v3.1 · 어절(공백) 단위 줄바꿈 — 단어 중간에서 절대 끊지 않음 ── */
  function wrapWords(ctx, text, maxW, maxLines) {
    var out = [];
    var paras = String(text == null ? '' : text).split('\n');
    for (var p = 0; p < paras.length; p++) {
      var words = paras[p].trim().split(/\s+/).filter(Boolean);
      if (!words.length) { if (out.length) out.push(''); continue; }
      var cur = '';
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        var trial = cur ? cur + ' ' + w : w;
        if (ctx.measureText(trial).width <= maxW) { cur = trial; continue; }
        if (cur) { out.push(cur); cur = ''; }
        if (ctx.measureText(w).width > maxW) {
          /* 한 어절 자체가 maxW 보다 길 때만 예외적으로 글자 단위 분할 */
          var chunk = '';
          for (var c = 0; c < w.length; c++) {
            if (ctx.measureText(chunk + w[c]).width > maxW && chunk) { out.push(chunk); chunk = ''; }
            chunk += w[c];
          }
          cur = chunk;
        } else {
          cur = w;
        }
      }
      if (cur) out.push(cur);
    }
    var lim = maxLines || 4;
    if (out.length > lim) {
      out = out.slice(0, lim);
      out[lim - 1] = out[lim - 1].replace(/.$/, '…');
    }
    return out;
  }

  /* v3.1 · 고해상도 말풍선 (월드 좌표 · Galmuri11 선명하게 · bottomY = 풍선 본체 아래 변) */
  /* v4.1 · 말풍선/이름표 글씨 한 치수 축소 (26→22px · 24→20px, 패딩·줄높이 비례 축소) */
  var HD_BUBBLE_FONT = '700 22px ' + PIXF;
  var HD_PILL_FONT = '800 20px ' + PIXF;
  var HD_PILL_H = 28;
  function drawBubbleHD(ctx, P, ax, bottomY, text, isMe) {
    ctx.save();
    ctx.font = HD_BUBBLE_FONT;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    /* 화면에 보이는 카메라 영역 안에 말풍선이 들어오도록 클램프 */
    var cam = cafe.cam;
    var vw = cam.zoom ? cam.w / cam.zoom : CAFE_W;
    var vx0 = Math.max(10, cam.x - vw / 2 + 10);
    var vx1 = Math.min(CAFE_W - 10, cam.x + vw / 2 - 10);
    var maxW = Math.min(300, Math.max(170, (vx1 - vx0) - 52));
    var lines = wrapWords(ctx, text, maxW, 4);
    var tw = 0;
    lines.forEach(function (l) { tw = Math.max(tw, ctx.measureText(l).width); });
    var lh = 31;
    var bw = Math.max(80, Math.floor(tw) + 34);
    var bh = lines.length * lh + 22;
    var bx = clamp(Math.round(ax - bw / 2), Math.round(vx0), Math.max(Math.round(vx0), Math.round(vx1 - bw)));
    var vy0 = cam.zoom ? cam.y - cam.h / cam.zoom / 2 + 8 : 10;
    var by = Math.max(Math.max(10, Math.round(vy0)), Math.round(bottomY - bh));
    var r = 14;
    // 그림자
    ctx.fillStyle = 'rgba(74,53,56,0.28)';
    rr(ctx, bx + 5, by + 6, bw, bh, r); ctx.fill();
    // 외곽선 + 본체 (픽셀 코지 스타일: 각진 라운드 + 4px 테두리)
    ctx.fillStyle = P.out;
    rr(ctx, bx - 4, by - 4, bw + 8, bh + 8, r + 4); ctx.fill();
    ctx.fillStyle = isMe ? P.accent : '#FFFFFF';
    rr(ctx, bx, by, bw, bh, r); ctx.fill();
    if (!isMe) {
      ctx.fillStyle = P.accentXL;
      rr(ctx, bx + 4, by + 4, bw - 8, 5, 2.5); ctx.fill();
    }
    // 꼬리 (bottomY 방향으로 10px)
    var tx = clamp(Math.round(ax), bx + 26, bx + bw - 26);
    ctx.fillStyle = P.out;
    ctx.beginPath();
    ctx.moveTo(tx - 12, by + bh + 2); ctx.lineTo(tx + 12, by + bh + 2); ctx.lineTo(tx, by + bh + 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = isMe ? P.accent : '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(tx - 7, by + bh - 1); ctx.lineTo(tx + 7, by + bh - 1); ctx.lineTo(tx, by + bh + 8);
    ctx.closePath(); ctx.fill();
    // 텍스트
    ctx.fillStyle = isMe ? '#FFFFFF' : P.ink;
    lines.forEach(function (ln, i) {
      ctx.fillText(ln, bx + bw / 2, by + 11 + i * lh + lh / 2);
    });
    ctx.restore();
    return { bx: bx, by: by, bw: bw, bh: bh, lines: lines };
  }

  /* v3.1 · 고해상도 이름표 (월드 좌표 · bottomY = pill 아래 변) */
  function drawNamePillHD(ctx, P, ax, bottomY, text) {
    ctx.save();
    ctx.font = HD_PILL_FONT;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    var tw = ctx.measureText(text).width;
    var bw = Math.ceil(tw) + 24, bh = HD_PILL_H;
    var bx = clamp(Math.round(ax - bw / 2), 8, CAFE_W - bw - 8);
    var by = Math.max(8, Math.round(bottomY - bh));
    ctx.fillStyle = P.out;
    rr(ctx, bx - 3, by - 3, bw + 6, bh + 6, 10); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    rr(ctx, bx, by, bw, bh, 8); ctx.fill();
    ctx.fillStyle = P.accentL;
    rr(ctx, bx + 3, by + 3, bw - 6, 3, 1.5); ctx.fill();
    ctx.fillStyle = P.ink;
    ctx.fillText(text, bx + bw / 2, by + bh / 2 + 1);
    ctx.restore();
  }

  /* ── 도트 레이어: 엔티티 위 (목표점, 먼지, 문 반짝임 — 아트 좌표) ── */
  function drawCafeArtAbove(ctx, t, P) {
    // 이동 목표 하트 마커
    if (cafe.pathGoal) {
      var pg = cafe.pathGoal;
      var pax = pg.x / ART, pay = pg.y / ART;
      var pulse = Math.sin(t * 6);
      if (pulse > -0.3) {
        var w = 1 + (pulse > 0.4 ? 1 : 0);
        ctx.strokeStyle = P.accent; ctx.lineWidth = w;
        pixRing(ctx, pax, pay, 7 + w, 4 + w * 0.5, P.out, 0);
        pixRing(ctx, pax, pay, 7 + w, 4 + w * 0.5, P.accent, 0);
      }
      pixHeart(ctx, pax, pay - 1, P.out, false);
      pixHeart(ctx, pax, pay - 1, P.accent, false);
    }
    // 먼지 퍼프
    cafe.dust.forEach(function (d) {
      var a = d.life / d.max;
      ctx.globalAlpha = 0.55 * a;
      var ax = Math.round(d.x / ART), ay = Math.round(d.y / ART);
      R(ctx, ax, ay, 1, 1, P.white);
      R(ctx, ax + 1, ay - 1, 1, 1, P.white);
      ctx.globalAlpha = 1;
    });
    // 문 앞 반짝임
    var tw = (t * 0.8) % 1;
    if (tw < 0.35) {
      ctx.globalAlpha = 1 - tw / 0.35;
      pixStar(ctx, 200, 428 - tw * 5, P.white);
      ctx.globalAlpha = 1;
    }
  }

  /* v3.8 · 상단 HUD(6버튼) · 구역 라벨에 이름표가 가리지 않도록 화면 기준 안전 여백(CSS px) */
  function cafeHudSafeTop() {
    var top = 0;
    try {
      var h = document.querySelector('.hud-top');
      if (h) { var r = h.getBoundingClientRect(); if (r.height) top = Math.max(top, r.bottom); }
      var z = el('cafeZoneTag');
      if (z && !z.classList.contains('hidden')) { var rz = z.getBoundingClientRect(); if (rz.height) top = Math.max(top, rz.bottom); }
    } catch (e) {}
    return top + 6;
  }
  /* ── v3.1 고해상도 앞 레이어: 이름표 · 말풍선 (월드 좌표) ── */
  function drawCafeHDFront(ctx, P) {
    var cam = cafe.cam;
    var baseSafeTop = cafeHudSafeTop();
    var miniRect = null, cvRect = null;
    try { var mp = el('minimapPanel'); if (mp) { var mr = mp.getBoundingClientRect(); if (mr.width > 0 && mr.height > 0) miniRect = mr; } } catch (e) {}
    try { var cc = el('cafeCanvas'); if (cc) cvRect = cc.getBoundingClientRect(); } catch (e) {}
    cafe.labels.forEach(function (lb) {
      var y = lb.y;
      /* v3.8 · 이름표(pill 높이 28)가 상단 버튼·구역 라벨·미니맵 뒤에 걸리면 그 아래로 내려 그려 보이게 */
      if (cam && cam.zoom > 0) {
        var safeTop = baseSafeTop;
        ctx.save(); ctx.font = HD_PILL_FONT; var tw = ctx.measureText(lb.text).width; ctx.restore();
        var bw = Math.ceil(tw) + 24;
        var bx = clamp(Math.round(lb.x - bw / 2), 8, CAFE_W - bw - 8);
        if (miniRect && cvRect) {
          var sx0 = (bx - cam.x) * cam.zoom + cam.w / 2, sx1 = (bx + bw - cam.x) * cam.zoom + cam.w / 2;
          var mx0 = miniRect.left - cvRect.left, mx1 = miniRect.right - cvRect.left;
          if (sx1 > mx0 - 2 && sx0 < mx1 + 2) safeTop = Math.max(safeTop, (miniRect.bottom - cvRect.top) + 6);
        }
        var pillTop = (y - HD_PILL_H - cam.y) * cam.zoom + cam.h / 2;
        if (safeTop > 0 && pillTop < safeTop) y += (safeTop - pillTop) / cam.zoom;
      }
      drawNamePillHD(ctx, P, lb.x, y, lb.text);
    });
    cafe.bubbles.forEach(function (b) { drawBubbleHD(ctx, P, b.x, b.y, b.text, b.isMe); });
  }

  function drawCafe() {
    var c = el('cafeCanvas'); if (!c || !c.width) return;
    var cam = cafe.cam;
    if (!cam.w || !cam.h) return;
    var ctx = c.getContext('2d');
    var dpr = c.width / cam.w;
    var P = pixPalette();
    var im = cafe.images;
    var t = cafe.time;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = P.wallTrim;
    ctx.fillRect(0, 0, cam.w, cam.h);
    ctx.save();
    ctx.translate(cam.w / 2, cam.h / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);
    // 1) v3.4 손그림 카페 배경 — 타일 베이킹 1600×1840 (테마별 팔레트 캐시 · NEAREST 선명도 유지)
    var bgCv = cafe.bgReady ? themeBgCanvas(currentTheme()) : null;
    if (bgCv) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bgCv, 0, 0, CAFE_BG_W, CAFE_BG_H);
    } else {
      ctx.fillStyle = P.wall; ctx.fillRect(0, 0, CAFE_W, 280);
      ctx.fillStyle = P.floorA || P.wall; ctx.fillRect(0, 280, CAFE_W, CAFE_H - 280);
    }
    // 2) 아래 도트 레이어 (구역 반짝임)
    ctx.save();
    ctx.scale(ART, ART);
    drawCafeArtBelow(ctx, t, P);
    ctx.restore();
    // 2.5) v3.4 손그림 벽면·파츠 13종·케이크·방명록 보드 오버레이
    drawCafeHandScene(ctx, P, t);
    // 3) 엔티티 (발 y 정렬) — v3.2 · 1명 모드면 등신대도 캐릭터 1만 중앙에 크게
    // v4.0 · 등신대 무대는 예절샷 포토존 옆(CAFE_STANDEE)으로 이동
    var ents = [];
    var sdy = CAFE_STANDEE.baseY, sdx = CAFE_STANDEE.gap / 2, sdcx = CAFE_STANDEE.cx;
    if (charCount() === 1) {
      ents.push({ y: sdy, kind: 'standee', idx: 0, x: sdcx, single: true });
    } else {
      ents.push({ y: sdy, kind: 'standee', idx: 0, x: sdcx - sdx });
      ents.push({ y: sdy, kind: 'standee', idx: 1, x: sdcx + sdx });
    }
    cafe.npcs.forEach(function (n) { ents.push({ y: n.y, kind: 'npc', npc: n }); });
    Object.keys(peerViews).forEach(function (uid) { var pv = peerViews[uid]; ents.push({ y: pv.y, kind: 'peer', uid: uid }); });
    /* v5.6 · Y-sort 바닥 파츠(럭드 머신 · 풍선 · 화분 · 케이크 · 방명록 보드 · 포토존 아치 · 카운터) — 발밑(footY) 기준.
       · 캐릭터 뒤(player.y < obj.footY)면 파츠가 나중에 그려져 캐릭터를 가리고,
       · 앞(player.y >= obj.footY)이면(footY 가 같은 경우 포함) 캐릭터가 나중에 그려져 앞에 선다. */
    CAFE_FLOOR_PARTS.forEach(function (p) {
      if (!p.sort) return;
      ents.push({ y: (p.footY != null ? p.footY : p.y + p.h), kind: 'part', part: p, name: p.name });
    });
    ents.push({ y: cafe.player.y, kind: 'player', name: 'player' });
    /* 같은 y 면 파츠 → 등신대/NPC/타인 → 플레이어 순 (플레이어가 항상 가장 앞) */
    function sortRank(e) { return e.kind === 'part' ? 0 : (e.kind === 'player' ? 2 : 1); }
    ents.sort(function (a, b) { return (a.y - b.y) || (sortRank(a) - sortRank(b)); });
    cafe.labels = [];
    cafe.bubbles = [];
    if (cafe.trackSort) cafe.lastSortOrder = ents.map(function (e) { return { kind: e.kind, name: e.name || '', y: Math.round(e.y) }; });
    var themeNow = currentTheme();
    ents.forEach(function (e) {
      if (e.kind === 'standee') drawCafeStandeeEntity(ctx, e.x, e.y, e.idx, P, im, !!e.single);
      else if (e.kind === 'npc') drawCafeNpc(ctx, e.npc, im, t, P);
      else if (e.kind === 'peer') drawCafePeer(ctx, peerViews[e.uid], P);
      else if (e.kind === 'part') drawFloorPartLive(ctx, e.part, themeNow, t, P);
      else drawCafePlayer(ctx, t, P, im);
    });
    // 4) 위 도트 레이어 (목표점 · 먼지 · 문 반짝임)
    ctx.save();
    ctx.scale(ART, ART);
    drawCafeArtAbove(ctx, t, P);
    ctx.restore();
    // 4.5) v3.1 HD 앞 레이어 (이름표 · 말풍선 — 월드 좌표, 선명한 Galmuri)
    drawCafeHDFront(ctx, P);
    ctx.restore();
  }

  /* ── 미니맵 ── */
  function minimapScale(c) {
    var W = c.width, H = c.height;
    var k = Math.min(W / CAFE_W, H / CAFE_H);
    return { k: k, ox: (W - CAFE_W * k) / 2, oy: (H - CAFE_H * k) / 2 };
  }
  function drawMinimap() {
    var c = el('minimapCanvas'); if (!c) return;
    var ctx = c.getContext('2d');
    var W = c.width, H = c.height;
    var ms = minimapScale(c);
    var k = ms.k, ox = ms.ox, oy = ms.oy;
    var P = pixPalette();
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = false;
    // 바탕
    rr(ctx, ox, oy, CAFE_W * k, CAFE_H * k, 10);
    ctx.fillStyle = P.cream; ctx.fill();
    ctx.save();
    rr(ctx, ox, oy, CAFE_W * k, CAFE_H * k, 10); ctx.clip();
    // 벽 / 바닥
    ctx.fillStyle = P.wallStripe; ctx.fillRect(ox, oy, CAFE_W * k, 280 * k);
    ctx.fillStyle = P.floorA; ctx.fillRect(ox, oy + 280 * k, CAFE_W * k, (CAFE_H - 280) * k);
    // 고체
    CAFE_SOLIDS.forEach(function (s) {
      ctx.fillStyle = 'rgba(74,53,56,0.34)';
      ctx.fillRect(ox + s.x * k, oy + s.y * k, Math.max(2, s.w * k), Math.max(2, s.h * k));
    });
    // 구역 점
    CAFE_ZONES.forEach(function (z) {
      var zx = ox + z.x * k, zy = oy + z.y * k;
      var on = cafe.zone && cafe.zone.id === z.id;
      ctx.beginPath(); ctx.arc(zx, zy, on ? 6.5 : 5, 0, Math.PI * 2);
      ctx.fillStyle = on ? P.accent : P.white; ctx.fill();
      ctx.strokeStyle = P.out; ctx.lineWidth = 1.6; ctx.stroke();
      if (on) { ctx.strokeStyle = P.accentD; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(zx, zy, 9, 0, Math.PI * 2); ctx.stroke(); }
    });
    // NPC 점
    cafe.npcs.forEach(function (n) {
      ctx.beginPath(); ctx.arc(ox + n.x * k, oy + n.y * k, 3, 0, Math.PI * 2);
      ctx.fillStyle = P.blue; ctx.fill();
      ctx.strokeStyle = P.out; ctx.lineWidth = 1; ctx.stroke();
    });
    // 플레이어
    var px = ox + cafe.player.x * k, py = oy + cafe.player.y * k;
    ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fillStyle = P.out; ctx.fill();
    ctx.beginPath(); ctx.arc(px, py, 4.2, 0, Math.PI * 2); ctx.fillStyle = P.accent; ctx.fill();
    ctx.beginPath(); ctx.arc(px - 1, py - 1, 1.4, 0, Math.PI * 2); ctx.fillStyle = P.white; ctx.fill();
    ctx.restore();
    rr(ctx, ox + 0.5, oy + 0.5, CAFE_W * k - 1, CAFE_H * k - 1, 10);
    ctx.strokeStyle = P.out; ctx.lineWidth = 1.5; ctx.stroke();
    c.dataset.minimapReady = '1';
  }
  function minimapClick(e) {
    var c = el('minimapCanvas'); if (!c) return;
    var rect = c.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var ms = minimapScale(c);
    var mx = (e.clientX - rect.left) / rect.width * c.width;
    var my = (e.clientY - rect.top) / rect.height * c.height;
    var wx = (mx - ms.ox) / ms.k;
    var wy = (my - ms.oy) / ms.k;
    // 가까운 구역이 있으면 그 구역으로
    var bestZone = null, bestD = 130;
    CAFE_ZONES.forEach(function (z) {
      var d = Math.sqrt((z.x - wx) * (z.x - wx) + (z.y - wy) * (z.y - wy));
      if (d < bestD) { bestD = d; bestZone = z; }
    });
    var tx = bestZone ? bestZone.x : wx, ty = bestZone ? bestZone.y : wy;
    tx = clamp(tx, CAFE_BOUNDS.x0 + CAFE_PLAYER_R, CAFE_BOUNDS.x1 - CAFE_PLAYER_R);
    ty = clamp(ty, CAFE_BOUNDS.y0 + CAFE_PLAYER_R, CAFE_BOUNDS.y1 - CAFE_PLAYER_R);
    var path = cafeFindPath(cafe.player.x, cafe.player.y, tx, ty);
    if (path && path.length) {
      cafe.path = path;
      cafe.pathGoal = path[path.length - 1];
      cafe.player.stuckT = 0;
    }
  }

  /* ── 루프 ── */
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
    if (state.screen === 'cafe' && state.entered && state.tab === 'cafe') {
      cafeEnsureSize();
      cafeUpdate(dt);
      cafeUpdateCamera(dt);
      drawCafe();
      drawMinimap();
    }
    cafe.raf = requestAnimationFrame(cafeTick);
  }
  function cafeOnEnter() {
    cafeEnsureSize();
    updateCafeHeader();
    // 좁은 화면(모바일)에서는 미니맵을 접힌 🗺 버튼으로 시작 → 시야 방해 최소화
    if (window.innerWidth < 520 && !cafe._miniInit) {
      cafe._miniInit = true;
      cafe.minimapCollapsed = true;
      var mp0 = el('minimapPanel');
      if (mp0) mp0.classList.add('collapsed');
    }
    var hint = el('cafeHint');
    if (hint) {
      hint.classList.toggle('hidden', !!cafe.zone);
      clearTimeout(cafe._hintTimer);
      cafe._hintTimer = setTimeout(function () { if (hint) hint.classList.add('hidden'); }, 9000);
    }
    if (cafe.pendingDrinkBubble) {
      cafe.pendingDrinkBubble = false;
      if (currentHeldDrink()) setPlayerBubble('꿀꺽~ 맛있다! ♡', 3.2);
    }
    cafe._uiKey = '';
    cafeSyncZoneUi();
    startCafeLoop();
    cafeLoadImages().then(function () {
      cafeBuildBackground();
      if (state.screen === 'cafe') { drawCafe(); drawMinimap(); }
    });
  }

  function bindCafeEvents() {
    var canvas = el('cafeCanvas');
    canvas.addEventListener('pointerdown', function (e) {
      if (state.screen !== 'cafe' || state.tab !== 'cafe' || !state.entered) return;
      if (document.activeElement && document.activeElement.blur) { try { document.activeElement.blur(); } catch (err) {} }
      closeBubbleBar();
      cafeEnsureSize();
      var cam = cafe.cam;
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var sx = (e.clientX - rect.left) / rect.width * cam.w;
      var sy = (e.clientY - rect.top) / rect.height * cam.h;
      var x = cam.x + (sx - cam.w / 2) / cam.zoom;
      var y = cam.y + (sy - cam.h / 2) / cam.zoom;
      if (x < CAFE_BOUNDS.x0 || x > CAFE_BOUNDS.x1 || y < CAFE_BOUNDS.y0 || y > CAFE_BOUNDS.y1) return;
      /* v3.1 · 방명록 보드를 누르면 바로 케이크 & 방명록 모달 오픈 */
      if (cafeBoardHit(x, y)) {
        if (cafe.sit) standUpFromSeat();
        cafe.path = []; cafe.pathGoal = null;
        openZoneModal('guestbook');
        return;
      }
      /* v4.0 · 중앙 유튜브 스크린을 누르면 바로 유튜브 모달 오픈 */
      if (cafeYoutubeHit(x, y)) {
        if (cafe.sit) standUpFromSeat();
        cafe.path = []; cafe.pathGoal = null;
        openZoneModal('youtube');
        return;
      }
      /* v5.5 · NPC를 톡 치면 말을 걸어요 (등록 대사 랜덤/순차 + 반응 모션) */
      var tappedNpc = cafeNpcAt(x, y);
      if (tappedNpc) {
        if (cafe.sit) standUpFromSeat();
        cafe.path = []; cafe.pathGoal = null;
        npcTalk(tappedNpc);
        return;
      }
      /* v3.1 · 앉아 있다가 바닥을 누르면 일어나서 그쪽으로 걸어감 */
      if (cafe.sit) standUpFromSeat();
      var txx = clamp(x, CAFE_BOUNDS.x0 + CAFE_PLAYER_R, CAFE_BOUNDS.x1 - CAFE_PLAYER_R);
      var tyy = clamp(y, CAFE_BOUNDS.y0 + CAFE_PLAYER_R, CAFE_BOUNDS.y1 - CAFE_PLAYER_R);
      var path = cafeFindPath(cafe.player.x, cafe.player.y, txx, tyy);
      if (path && path.length) {
        cafe.path = path;
        cafe.pathGoal = path[path.length - 1];
      }
      cafe.joy.x = 0; cafe.joy.y = 0;
      var knob = el('cafeJoyKnob'); if (knob) knob.style.transform = 'translate(0,0)';
      cafe.player.stuckT = 0;
      var hint = el('cafeHint'); if (hint) hint.classList.add('hidden');
    });

    // 미니 조이스틱
    var joy = el('cafeJoy'), knob2 = el('cafeJoyKnob');
    var joyPid = null;
    function joySet(e) {
      var rect = joy.getBoundingClientRect();
      var cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
      var dx = e.clientX - cx, dy = e.clientY - cy;
      var R2 = rect.width * 0.42;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d > R2) { dx = dx / d * R2; dy = dy / d * R2; }
      var nx = dx / R2, ny = dy / R2;
      if (Math.sqrt(nx * nx + ny * ny) < 0.18) { nx = 0; ny = 0; }
      cafe.joy.x = nx; cafe.joy.y = ny;
      if (nx || ny) { cafe.path = []; cafe.pathGoal = null; }
      if (knob2) knob2.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    }
    function joyEnd() {
      joyPid = null;
      cafe.joy.x = 0; cafe.joy.y = 0;
      if (knob2) knob2.style.transform = 'translate(0,0)';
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

    // v3.1 · 내 말풍선 한마디 입력바
    var bubBtn = el('bubbleBtn');
    if (bubBtn) bubBtn.addEventListener('click', function () {
      if (state.screen !== 'cafe' || !state.entered) return;
      var bar = el('bubbleBar');
      if (bar && !bar.classList.contains('hidden')) { closeBubbleBar(); return; }
      openBubbleBar();
      bubBtn.classList.add('active');
    });
    var bubSend = el('bubbleSendBtn');
    if (bubSend) bubSend.addEventListener('click', sendBubble);
    var bubClose = el('bubbleCloseBtn');
    if (bubClose) bubClose.addEventListener('click', closeBubbleBar);
    var bubInput = el('bubbleInput');
    if (bubInput) bubInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); sendBubble(); }
      else if (e.key === 'Escape') { e.preventDefault(); closeBubbleBar(); }
    });

    // 미니맵
    var mm = el('minimapCanvas');
    if (mm) {
      mm.addEventListener('pointerdown', function (e) { e.stopPropagation(); minimapClick(e); });
    }
    var mmToggle = el('minimapToggle');
    if (mmToggle) {
      mmToggle.addEventListener('click', function () {
        cafe.minimapCollapsed = !cafe.minimapCollapsed;
        var panel = el('minimapPanel');
        if (panel) panel.classList.toggle('collapsed', cafe.minimapCollapsed);
        if (!cafe.minimapCollapsed) drawMinimap();
      });
    }
    var exitBtn = el('exitCafeBtn');
    if (exitBtn) exitBtn.addEventListener('click', goHome);

    // 키보드 (WASD / 방향키 / Space·Enter 상호작용)
    document.addEventListener('keydown', function (e) {
      if (state.screen !== 'cafe' || !state.entered || state.tab !== 'cafe') return;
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
        if (cafe.zone || cafe.sit || cafe.nearSeat) { e.preventDefault(); cafeInteract(); }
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
      if (state.screen === 'cafe' && state.entered) { cafeEnsureSize(); drawCafe(); }
    });
  }

  /* ─────────────────────────────────────────────
     15.5 v4.0 · 중앙 유튜브 스크린 / BGM
     · 관리(⚙) → 전시·티켓 「🎬 유튜브 스크린 / BGM」에서 링크·제목 저장 (meta.youtubeUrl / youtubeTitle / youtubeId / youtubeKind)
     · 방문자: 스크린 클릭 또는 구역 버튼 → 큰 모달(youtube-nocookie embed) → 🎵 미니 플레이어(BGM) 전환 · 모달 열기 · ✕ 끄기
     · 재생 컨테이너(#ytPlayerShell)를 모달 위에 띄웠다가(modal-mode) 좌하단 미니 바로 도킹(mini-mode)해
       iframe을 옮기지 않고 재생을 이어 간다.
     ───────────────────────────────────────────── */
  var YT_ID_RE = /^[A-Za-z0-9_-]{11}$/;
  var YT_LIST_RE = /^[A-Za-z0-9_-]{10,80}$/;
  var yt = { mode: 'closed', miniCollapsed: true, iframe: null, loadedUrl: '', raf: 0 };

  function youtubeI18n(s) {
    return (window.SaengkaI18N && window.SaengkaI18N.t) ? window.SaengkaI18N.t(s) : s;
  }

  /* 유튜브 URL 파서 — watch?v= · youtu.be/ · shorts/ · live/ · embed/ · playlist?list= 지원
     (프로토콜 없는 링크도 허용 · youtu.be / m. / music. / nocookie 도메인 · t=·start= 시작 시간 인식) */
  function youtubeParse(raw) {
    var s = String(raw == null ? '' : raw).trim();
    if (!s) return { ok: false, reason: 'empty' };
    /* 임베드 소스(<iframe src="...">)를 통째로 붙여 넣은 경우 안의 src만 추출 */
    var ifr = /<iframe[^>]*\bsrc\s*=\s*["']([^"']+)["']/i.exec(s);
    if (ifr) s = ifr[1].replace(/&amp;/g, '&').trim();
    if (s.length > 500) return { ok: false, reason: 'invalid' };
    var withProto = /^https?:\/\//i.test(s) ? s : ('https://' + s.replace(/^\/+/, ''));
    var u;
    try { u = new URL(withProto); } catch (e) { return { ok: false, reason: 'invalid' }; }
    var host = String(u.hostname || '').toLowerCase().replace(/^www\./, '');
    var path = u.pathname || '/';
    var videoId = '', listId = '', kind = '';
    if (host === 'youtu.be') {
      var mShort = /^\/([A-Za-z0-9_-]{11})(?:\/|$)/.exec(path);
      if (mShort) { videoId = mShort[1]; kind = 'video'; }
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
      if (path === '/watch' || path === '/watch/') {
        var v = u.searchParams.get('v') || '';
        var l = u.searchParams.get('list') || '';
        if (YT_ID_RE.test(v)) { videoId = v; kind = 'video'; }
        if (l && YT_LIST_RE.test(l)) listId = l;
        if (!videoId && listId) kind = 'playlist';
      } else if (/^\/playlist\/?$/.test(path)) {
        var pl = u.searchParams.get('list') || '';
        if (pl && YT_LIST_RE.test(pl)) { listId = pl; kind = 'playlist'; }
      } else {
        var mE = /^\/(shorts|live|embed|v)\/([A-Za-z0-9_-]{11})(?:\/|$)/.exec(path);
        if (mE) {
          videoId = mE[2];
          kind = mE[1] === 'shorts' ? 'shorts' : 'video';
          if (mE[1] === 'embed') {
            var el2 = u.searchParams.get('list') || '';
            if (el2 && YT_LIST_RE.test(el2)) listId = el2;
          }
        }
      }
    }
    if (!videoId && !listId) return { ok: false, reason: 'invalid' };
    var start = 0;
    var tRaw = u.searchParams.get('t') || u.searchParams.get('start') || '';
    if (tRaw) {
      var mT = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(tRaw);
      if (mT && (mT[1] || mT[2] || mT[3])) start = (Number(mT[1] || 0) * 3600) + (Number(mT[2] || 0) * 60) + Number(mT[3] || 0);
    }
    var params = [];
    if (listId) params.push('list=' + encodeURIComponent(listId));
    if (start > 0) params.push('start=' + start);
    params.push('playsinline=1');
    params.push('rel=0');
    /* v4.1 · mute=0 명시 — 미니 플레이어로 접어도 소리가 꺼지지 않도록 */
    params.push('mute=0');
    var embedUrl, openUrl;
    if (videoId) {
      embedUrl = 'https://www.youtube-nocookie.com/embed/' + videoId + '?' + params.join('&');
      openUrl = 'https://www.youtube.com/watch?v=' + videoId + (listId ? '&list=' + encodeURIComponent(listId) : '');
    } else {
      embedUrl = 'https://www.youtube-nocookie.com/embed/videoseries?' + params.join('&');
      openUrl = 'https://www.youtube.com/playlist?list=' + encodeURIComponent(listId);
    }
    return { ok: true, kind: kind || 'video', videoId: videoId, listId: listId, start: start, embedUrl: embedUrl, openUrl: openUrl, normalized: withProto };
  }
  function youtubeInfo() {
    var m = state.meta || DEFAULT_META;
    var p = youtubeParse(m.youtubeUrl);
    return p.ok ? p : null;
  }
  function youtubeTitleText() {
    var m = state.meta || DEFAULT_META;
    var ttl = (m.youtubeTitle || '').trim();
    return ttl || youtubeI18n('유튜브 스크린');
  }
  /* 스크린 클릭 영역 (TV + 마퀴 간판 + 받침 주변 여유) */
  function cafeYoutubeHit(x, y) {
    return x >= CAFE_YT.x - 14 && x <= CAFE_YT.x + CAFE_YT.w + 14 && y >= CAFE_YT.y - 62 && y <= CAFE_YT.y + CAFE_YT.h + 14;
  }

  /* ── 방문자 재생 컨테이너 (iframe 1개를 모달 ↔ 미니 플레이어로 도킹) ── */
  function youtubeEnsureIframe(info) {
    var box = el('ytFrameBox');
    if (!box) return null;
    if (yt.iframe && yt.loadedUrl === info.embedUrl) return yt.iframe;
    if (yt.iframe) youtubeDestroyIframe();
    var f = document.createElement('iframe');
    f.id = 'ytFrame';
    f.className = 'yt-frame';
    f.title = youtubeTitleText();
    f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('loading', 'eager');
    f.dataset.embedUrl = info.embedUrl;
    f.src = info.embedUrl;
    box.appendChild(f);
    yt.iframe = f;
    yt.loadedUrl = info.embedUrl;
    return f;
  }
  function youtubeDestroyIframe() {
    if (yt.iframe) {
      try { yt.iframe.src = 'about:blank'; } catch (e) {}
      if (yt.iframe.parentNode) yt.iframe.parentNode.removeChild(yt.iframe);
    }
    yt.iframe = null;
    yt.loadedUrl = '';
  }
  function youtubeHideShell() {
    var shell = el('ytPlayerShell');
    if (!shell) return;
    shell.classList.add('hidden');
    shell.classList.remove('modal-mode', 'mini-mode', 'mini-collapsed');
    shell.setAttribute('data-mode', 'closed');
    shell.style.left = ''; shell.style.top = ''; shell.style.width = ''; shell.style.height = '';
  }
  function youtubeSyncShellToSlot() {
    var shell = el('ytPlayerShell'), slot = el('youtubeStageSlot'), modal = el('youtubeModal');
    if (!shell || !slot || !modal || modal.classList.contains('hidden') || yt.mode !== 'modal') return;
    var r = slot.getBoundingClientRect();
    if (!r.width || !r.height) return;
    shell.style.left = Math.round(r.left) + 'px';
    shell.style.top = Math.round(r.top) + 'px';
    shell.style.width = Math.round(r.width) + 'px';
    shell.style.height = Math.round(r.height) + 'px';
  }
  function youtubeModalLoop() {
    if (yt.mode !== 'modal') { yt.raf = 0; return; }
    youtubeSyncShellToSlot();
    yt.raf = requestAnimationFrame(youtubeModalLoop);
  }
  function youtubeStartModalLoop() { if (!yt.raf) yt.raf = requestAnimationFrame(youtubeModalLoop); }
  function youtubeStopModalLoop() { if (yt.raf) cancelAnimationFrame(yt.raf); yt.raf = 0; }

  function renderYoutubeModal() {
    var modal = el('youtubeModal'); if (!modal) return;
    var info = youtubeInfo();
    var title = youtubeTitleText();
    var nowTxt = el('youtubeNowTitle'); if (nowTxt) nowTxt.textContent = title;
    var empty = el('youtubeEmpty'); if (empty) empty.classList.toggle('hidden', !!info);
    var stageWrap = el('youtubeStageWrap'); if (stageWrap) stageWrap.classList.toggle('hidden', !info);
    var actions = el('youtubeActions'); if (actions) actions.classList.toggle('hidden', !info);
    var notes = el('youtubeNotes'); if (notes) notes.classList.toggle('hidden', !info);
    var link = el('youtubeOpenLink'); if (link && info) link.href = info.openUrl;
    var chip = el('youtubeKindChip');
    if (chip) chip.textContent = info ? (info.kind === 'playlist' ? 'PLAYLIST' : (info.kind === 'shorts' ? 'SHORTS' : 'VIDEO')) : 'STANDBY';
    var miniBtn = el('youtubeMiniBtn');
    if (miniBtn) miniBtn.disabled = !info;
  }

  function openYoutubeModal() {
    if (!state.entered) return;
    var modal = el('youtubeModal'); if (!modal) return;
    closeAllZoneModals();
    state.tab = 'youtube';
    modal.classList.remove('hidden');
    syncBodyLock();
    cafe.keys = {}; cafe.joy.x = 0; cafe.joy.y = 0; cafe.path = []; cafe.pathGoal = null;
    var sheet = modal.querySelector('.modal-sheet');
    if (sheet) sheet.scrollTop = 0;
    renderYoutubeModal();
    var info = youtubeInfo();
    var shell = el('ytPlayerShell');
    if (!info) {
      youtubeStopModalLoop();
      if (yt.mode === 'modal') yt.mode = 'closed';
      if (yt.mode !== 'mini') { youtubeDestroyIframe(); youtubeHideShell(); }
      return;
    }
    if (shell) {
      shell.classList.remove('hidden', 'mini-mode', 'mini-collapsed');
      shell.classList.add('modal-mode');
      shell.setAttribute('data-mode', 'modal');
      shell.style.left = ''; shell.style.top = ''; shell.style.width = ''; shell.style.height = '';
    }
    youtubeEnsureIframe(info);
    yt.mode = 'modal';
    yt.miniCollapsed = true;
    youtubeSyncShellToSlot();
    youtubeStartModalLoop();
  }

  function closeYoutubeModal() {
    var modal = el('youtubeModal');
    if (modal && !modal.classList.contains('hidden')) modal.classList.add('hidden');
    youtubeStopModalLoop();
    var wasModal = yt.mode === 'modal';
    if (wasModal) { yt.mode = 'closed'; youtubeDestroyIframe(); youtubeHideShell(); }
    state.tab = 'cafe';
    syncBodyLock();
    updateCafeHeader();
    if (state.screen === 'cafe' && state.entered) {
      cafe.lastT = performance.now();
      cafeEnsureSize();
      cafe._uiKey = '';
      cafeSyncZoneUi();
      drawCafe();
      drawMinimap();
    }
  }

  function updateYoutubeMini() {
    var shell = el('ytPlayerShell'); if (!shell) return;
    var tEl = el('ytMiniTitle'); if (tEl) tEl.textContent = youtubeTitleText();
    var tog = el('ytMiniToggleBtn');
    if (tog) {
      /* v4.1 · 초슬림 1줄 바 — 버튼은 아이콘(▴/▾ · ⤢ · ✕)만, 설명은 aria-label/title(번역 대상)로 */
      var togTxt = yt.miniCollapsed ? '펼치기' : '접기';
      tog.textContent = yt.miniCollapsed ? '▴' : '▾';
      tog.setAttribute('aria-label', togTxt);
      tog.setAttribute('title', togTxt);
      tog.setAttribute('aria-expanded', yt.miniCollapsed ? 'false' : 'true');
    }
    shell.classList.toggle('mini-collapsed', !!yt.miniCollapsed);
  }

  /* 모달 → 🎵 미니 플레이어(BGM 모드): 모달만 닫고 같은 iframe을 좌하단 미니 바에 그대로 유지 */
  function youtubeToMini() {
    var info = youtubeInfo();
    if (!info) return;
    var modal = el('youtubeModal');
    if (modal) modal.classList.add('hidden');
    youtubeStopModalLoop();
    var shell = el('ytPlayerShell');
    if (!shell) return;
    youtubeEnsureIframe(info);
    yt.mode = 'mini';
    yt.miniCollapsed = true;
    shell.classList.remove('hidden', 'modal-mode');
    shell.classList.add('mini-mode', 'mini-collapsed');
    shell.setAttribute('data-mode', 'mini');
    shell.style.left = ''; shell.style.top = ''; shell.style.width = ''; shell.style.height = '';
    updateYoutubeMini();
    state.tab = 'cafe';
    syncBodyLock();
    updateCafeHeader();
    if (state.screen === 'cafe' && state.entered) {
      cafe.lastT = performance.now();
      cafeEnsureSize();
      cafe._uiKey = '';
      cafeSyncZoneUi();
      drawCafe();
      drawMinimap();
    }
    toast('미니 플레이어로 틀었어요! 카페를 걸어 다니며 들을 수 있어요 ♡');
  }
  function youtubeToggleMiniExpand() {
    if (yt.mode !== 'mini') return;
    yt.miniCollapsed = !yt.miniCollapsed;
    updateYoutubeMini();
  }
  /* 미니 플레이어에서 모달 다시 열기 — iframe은 그대로 두고 재생 컨테이너를 모달 위로 */
  function youtubeReopenModal() {
    openYoutubeModal();
  }
  /* ✕ 끄기 / 카페 이탈 — iframe 완전 제거 */
  function youtubeStop(quiet) {
    youtubeStopModalLoop();
    var modal = el('youtubeModal');
    var wasOpen = false;
    if (modal && !modal.classList.contains('hidden')) { modal.classList.add('hidden'); wasOpen = true; }
    var wasClosed = yt.mode === 'closed' && !yt.iframe;
    yt.mode = 'closed';
    yt.miniCollapsed = true;
    youtubeDestroyIframe();
    youtubeHideShell();
    if (wasOpen) {
      state.tab = 'cafe';
      syncBodyLock();
      if (state.screen === 'cafe' && state.entered) { cafe._uiKey = ''; cafeSyncZoneUi(); }
    }
    if (state.screen === 'cafe' && state.entered) drawCafe();
    if (!quiet && !wasClosed) toast('유튜브 스크린을 껐어요.');
  }

  /* ── 관리(⚙) → 전시·티켓 「🎬 유튜브 스크린 / BGM」 ── */
  function youtubeAdminPreview() {
    var box = el('youtubeUrlPreview'); if (!box) return { ok: false, reason: 'empty' };
    var inp = el('fYoutubeUrl');
    var raw = (inp && inp.value) || '';
    var out = el('youtubeEmbedOut');
    var p = youtubeParse(raw);
    if (!raw.trim()) {
      box.className = 'yt-admin-preview idle';
      box.textContent = '링크를 붙여 넣으면 여기에 미리보기가 나와요.';
      if (out) { out.textContent = ''; out.classList.add('hidden'); }
      var sb0 = el('saveYoutubeBtn'); if (sb0) sb0.dataset.valid = '';
      return p;
    }
    if (!p.ok) {
      box.className = 'yt-admin-preview err';
      box.textContent = '⚠️ 유튜브 링크를 찾지 못했어요. youtube.com/watch?v=… · youtu.be/… · shorts/… · playlist?list=… 형태를 붙여 넣어 주세요.';
      if (out) { out.textContent = ''; out.classList.add('hidden'); }
      var sb1 = el('saveYoutubeBtn'); if (sb1) sb1.dataset.valid = '0';
      return p;
    }
    box.className = 'yt-admin-preview ok';
    box.textContent = '✅ 유튜브 링크 확인 완료! 저장하면 카페 가운데 스크린에 바로 반영돼요.';
    if (out) {
      out.classList.remove('hidden');
      out.textContent = (p.kind === 'playlist' ? 'PLAYLIST' : (p.kind === 'shorts' ? 'SHORTS' : 'VIDEO')) + ' · ' + (p.videoId || p.listId) + '\n' + p.embedUrl;
    }
    var sb2 = el('saveYoutubeBtn'); if (sb2) sb2.dataset.valid = '1';
    return p;
  }
  function renderAdminYoutube() {
    var m = state.meta || DEFAULT_META;
    var u = el('fYoutubeUrl'), tt = el('fYoutubeTitle');
    if (u) u.value = m.youtubeUrl || '';
    if (tt) tt.value = m.youtubeTitle || '';
    youtubeAdminPreview();
  }
  function youtubeAfterSettingChange() {
    var info = youtubeInfo();
    if (yt.mode === 'modal') {
      renderYoutubeModal();
      if (!info) closeYoutubeModal();
      else { youtubeEnsureIframe(info); youtubeSyncShellToSlot(); }
    } else if (yt.mode === 'mini') {
      if (!info) youtubeStop(true);
      else { youtubeEnsureIframe(info); updateYoutubeMini(); }
    }
    if (state.screen === 'cafe' && state.entered) drawCafe();
  }
  function saveYoutubeSetting() {
    var m = state.meta;
    var raw = ((el('fYoutubeUrl') && el('fYoutubeUrl').value) || '').trim();
    var p = youtubeParse(raw);
    if (!p.ok) {
      youtubeAdminPreview();
      toast('유튜브 링크를 확인해 주세요. watch?v= · youtu.be/ · shorts/ · playlist?list= 형태만 받을 수 있어요.');
      return false;
    }
    m.youtubeUrl = raw.slice(0, 500);
    m.youtubeId = p.videoId || p.listId;
    m.youtubeKind = p.kind;
    m.youtubeTitle = String((el('fYoutubeTitle') && el('fYoutubeTitle').value) || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    saveMetaNow();
    youtubeAdminPreview();
    youtubeAfterSettingChange();
    toast('유튜브 스크린을 저장했어요! 카페 가운데 스크린에 반영됐어요 ♡');
    return true;
  }
  function clearYoutubeSetting() {
    var m = state.meta;
    m.youtubeUrl = ''; m.youtubeId = ''; m.youtubeKind = ''; m.youtubeTitle = '';
    saveMetaNow();
    var u = el('fYoutubeUrl'), tt = el('fYoutubeTitle');
    if (u) u.value = '';
    if (tt) tt.value = '';
    youtubeAdminPreview();
    youtubeAfterSettingChange();
    toast('유튜브 스크린을 비웠어요. 대기 화면으로 돌아갔어요.');
  }

  function bindYoutubeEvents() {
    var modal = el('youtubeModal');
    if (modal) {
      modal.addEventListener('click', function (e) { if (e.target === modal) closeYoutubeModal(); });
      $$('[data-close-modal="youtubeModal"]', modal).forEach(function (b) { b.addEventListener('click', closeYoutubeModal); });
    }
    var miniBtn = el('youtubeMiniBtn'); if (miniBtn) miniBtn.addEventListener('click', youtubeToMini);
    var tog = el('ytMiniToggleBtn'); if (tog) tog.addEventListener('click', youtubeToggleMiniExpand);
    var openBtn = el('ytMiniOpenBtn'); if (openBtn) openBtn.addEventListener('click', youtubeReopenModal);
    var closeBtn = el('ytMiniCloseBtn'); if (closeBtn) closeBtn.addEventListener('click', function () { youtubeStop(false); });
    var url = el('fYoutubeUrl');
    if (url) {
      url.addEventListener('input', youtubeAdminPreview);
      url.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); saveYoutubeSetting(); } });
    }
    var sv = el('saveYoutubeBtn'); if (sv) sv.addEventListener('click', saveYoutubeSetting);
    var cl = el('clearYoutubeBtn'); if (cl) cl.addEventListener('click', clearYoutubeSetting);
    /* 모달 시트 스크롤 · 창 크기 변경 때도 재생 컨테이너를 슬롯에 계속 맞춤 */
    var ysheet = modal && modal.querySelector('.modal-sheet');
    if (ysheet) ysheet.addEventListener('scroll', youtubeSyncShellToSlot);
    window.addEventListener('resize', function () { if (yt.mode === 'modal') youtubeSyncShellToSlot(); });
  }

  /* ─────────────────────────────────────────────
     16. 캐릭터 등신대 기념샷 (1080×1080 · 도트 포스트카드) + v5.0 최대 5명 단체샷
     v3.8 · 가로로 넓은 등신대 자동 fit(비례 축소 + 간격 보정) · 대상 선택 · 드래그 이동 · 크기 슬라이더 · 위치 초기화
     ───────────────────────────────────────────── */
  var standeePhotoCanvas = null;
  var standeePhotoUrl = null;
  var standeeBusy = false;
  var standeePending = false;
  var standeeEdit = null;          /* { target:'s0'|'s1'|'av'|'g:<uid>', items:{ s0:{dx,dy,zoom}, s1:{...}, av:{...}, 'g:<uid>':{...} }, _confetti:false } */
  var standeeTargetsSig = '';      /* v5.6 · 대상 버튼 목록 시그니처 (변할 때만 DOM 재구성) */
  var standeeRebuildRaf = 0;
  var STANDEE_EDIT_DRAG_LIMIT = 520;
  var STANDEE_ZOOM_MIN = 30, STANDEE_ZOOM_MAX = 180;

  function fmtToday(ts) {
    var d = new Date(ts || Date.now());
    return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
  }

  function defaultStandeeEditItem() { return { dx: 0, dy: 0, zoom: 100 }; }
  /* v5.6 · 단체샷에서 체크한 친구(최대 4명)는 'g:<uid>' 대상으로 편집 목록에 동적으로 추가된다 */
  function standeeEditGroupTargets() {
    if (!standeeEdit || !groupShot.on) return [];
    var out = [];
    onlineOthers().forEach(function (p) {
      if (groupShot.selected[p.uid] && out.length < 4) out.push('g:' + p.uid);
    });
    return out;
  }
  function standeeEditTargets() {
    var base = charCount() === 1 ? ['s0', 'av'] : ['s0', 's1', 'av'];
    return base.concat(standeeEditGroupTargets());
  }
  function standeeTargetLabel(t) {
    if (t === 'av') return '내 캐릭터';
    if (t.indexOf('g:') === 0) {
      var uid = t.slice(2);
      var p = onlineOthers().filter(function (x) { return x.uid === uid; })[0];
      return p ? String(p.nick || '손님').slice(0, 12) : '친구';
    }
    return npcDisplayName(t === 's1' ? 1 : 0) + ' 등신대';
  }
  function getStandeeEditItem(t) {
    if (!standeeEdit) return defaultStandeeEditItem();
    if (!standeeEdit.items[t]) standeeEdit.items[t] = defaultStandeeEditItem();
    return standeeEdit.items[t];
  }
  function cleanupStandeeGroupItems() {
    if (!standeeEdit) return;
    Object.keys(standeeEdit.items).forEach(function (k) {
      if (k.indexOf('g:') === 0 && !groupShot.selected[k.slice(2)]) delete standeeEdit.items[k];
    });
  }
  function resetStandeeEdit() {
    standeeEdit = { target: 's0', items: { s0: defaultStandeeEditItem(), s1: defaultStandeeEditItem(), av: defaultStandeeEditItem() }, _confetti: false };
    cleanupStandeeGroupItems();
    standeeEditGroupTargets().forEach(function (t) { standeeEdit.items[t] = defaultStandeeEditItem(); });
    if (standeeEditTargets().indexOf(standeeEdit.target) < 0) standeeEdit.target = 's0';
    standeeTargetsSig = '';
    renderStandeeTargets(true);
    syncStandeeEditorUi();
  }
  function renderStandeeTargets(force) {
    var box = el('standeeTargets');
    if (!box || !standeeEdit) return;
    var targets = standeeEditTargets();
    /* 지금 선택된 대상이 사라지면(친구 체크 해제 등) '내 캐릭터'(또는 첫 대상)로 되돌림 */
    if (targets.indexOf(standeeEdit.target) < 0) standeeEdit.target = targets.indexOf('av') >= 0 ? 'av' : targets[0];
    var labels = targets.map(standeeTargetLabel);
    var sig = targets.join('|') + '##' + labels.join('|');
    if (!force && sig === standeeTargetsSig && box.children.length === targets.length) { syncStandeeEditorUi(); return; }
    standeeTargetsSig = sig;
    box.textContent = '';
    targets.forEach(function (t, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'standee-target-btn' + (t.indexOf('g:') === 0 ? ' friend' : '') + (standeeEdit.target === t ? ' active' : '');
      b.dataset.target = t;
      b.setAttribute('aria-pressed', standeeEdit.target === t ? 'true' : 'false');
      b.textContent = labels[i];
      b.addEventListener('click', function () { setStandeeTarget(t); });
      box.appendChild(b);
    });
    syncStandeeEditorUi();
  }
  function syncStandeeEditorUi() {
    if (!standeeEdit) return;
    var it = standeeEdit.items[standeeEdit.target] || defaultStandeeEditItem();
    var slider = el('standeeEditorScale'), out = el('standeeEditorScaleOut');
    if (slider) slider.value = String(it.zoom);
    if (out) out.textContent = it.zoom + '%';
    $$('#standeeTargets .standee-target-btn').forEach(function (b) {
      var on = b.dataset.target === standeeEdit.target;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function setStandeeTarget(t) {
    if (!standeeEdit || standeeEditTargets().indexOf(t) < 0) return;
    standeeEdit.target = t;
    syncStandeeEditorUi();
  }
  function setStandeeZoom(v) {
    if (!standeeEdit) return;
    var z = clamp(Math.round(Number(v) || 100), STANDEE_ZOOM_MIN, STANDEE_ZOOM_MAX);
    var it = getStandeeEditItem(standeeEdit.target);
    it.zoom = z;
    syncStandeeEditorUi();
    queueStandeeRebuild();
  }
  /* v5.6 · 위치 초기화 — 등신대(s0·s1) · 본인(av) · 체크된 친구(g:<uid>) 전부 기본 위치/크기(100%)로 */
  function resetStandeePositions() {
    if (!standeeEdit) return;
    ['s0', 's1', 'av'].forEach(function (k) { standeeEdit.items[k] = defaultStandeeEditItem(); });
    standeeEditGroupTargets().forEach(function (k) { standeeEdit.items[k] = defaultStandeeEditItem(); });
    var img = el('standeePhotoImg');
    if (img) { img.dataset.dragX = '0'; img.dataset.dragY = '0'; }
    syncStandeeEditorUi();
    queueStandeeRebuild();
    toast('등신대·캐릭터 위치를 처음 자리로 되돌렸어요 ♡');
  }
  function queueStandeeRebuild() {
    if (standeeRebuildRaf) return;
    standeeRebuildRaf = requestAnimationFrame(function () {
      standeeRebuildRaf = 0;
      shotStandeePhoto();
    });
  }
  function bindStandeePreviewDrag() {
    var img = el('standeePhotoImg');
    if (!img) return;
    /* v5.0 · 투명 보호층(.img-protect-layer)이 이미지 위를 덮어도 드래그가 되도록 래퍼에서 포인터를 받는다 */
    var surface = img.closest('.standee-preview-wrap') || img;
    var drag = { active: false, pid: null, x: 0, y: 0 };
    surface.addEventListener('pointerdown', function (e) {
      if (!standeeEdit || img.dataset.ready !== '1') return;
      if (e.target && e.target.closest && e.target.closest('.standee-loading')) return;
      drag.active = true; drag.pid = e.pointerId;
      drag.x = e.clientX; drag.y = e.clientY;
      try { surface.setPointerCapture(e.pointerId); } catch (err) {}
      img.classList.add('dragging');
      if (surface !== img) surface.classList.add('dragging');
      e.preventDefault();
    });
    surface.addEventListener('pointermove', function (e) {
      if (!drag.active || !standeeEdit) return;
      var rect = img.getBoundingClientRect();
      if (!rect.width) return;
      var k = 1080 / rect.width;
      var it = standeeEdit.items[standeeEdit.target] || (standeeEdit.items[standeeEdit.target] = defaultStandeeEditItem());
      var limit = STANDEE_EDIT_DRAG_LIMIT;
      it.dx = clamp(it.dx + (e.clientX - drag.x) * k, -limit, limit);
      it.dy = clamp(it.dy + (e.clientY - drag.y) * k, -limit, limit);
      drag.x = e.clientX; drag.y = e.clientY;
      img.dataset.dragX = String(Math.round(it.dx)); img.dataset.dragY = String(Math.round(it.dy));
      queueStandeeRebuild();
      e.preventDefault();
    });
    function endDrag() {
      if (!drag.active) return;
      drag.active = false;
      img.classList.remove('dragging');
      if (surface !== img) surface.classList.remove('dragging');
      try { if (drag.pid != null) surface.releasePointerCapture(drag.pid); } catch (err) {}
      drag.pid = null;
    }
    surface.addEventListener('pointerup', endDrag);
    surface.addEventListener('pointercancel', endDrag);
  }

  function openStandeePhoto() {
    resetStandeeEdit();
    openModal(el('standeeModal'));
    renderGroupShotList();
    var loading = el('standeeLoading');
    loading.textContent = '사진을 찍는 중… 📸';
    loading.classList.remove('hidden');
    var img = el('standeePhotoImg');
    img.removeAttribute('src');
    img.dataset.ready = '';
    img.dataset.dragX = '0'; img.dataset.dragY = '0';
    shotStandeePhoto();
  }

  async function shotStandeePhoto() {
    if (standeeBusy) { standeePending = true; return; }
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
      if (!standeeEdit || !standeeEdit._confetti) {
        if (standeeEdit) standeeEdit._confetti = true;
        launchConfetti(60);
      }
    } catch (err) {
      console.warn('[saengka] 등신대 기념샷 생성 실패', err);
      el('standeeLoading').textContent = '사진을 만들지 못했어요. 다시 시도해 주세요.';
      toast('기념샷을 만들지 못했어요. 다시 시도해 주세요.');
    } finally {
      standeeBusy = false;
      if (standeePending) { standeePending = false; shotStandeePhoto(); }
    }
  }

  async function saveStandeePhoto() {
    if (standeeRebuildRaf) { cancelAnimationFrame(standeeRebuildRaf); standeeRebuildRaf = 0; }
    /* v3.8 · 드래그/슬라이더 편집이 저장 순간에도 정확히 반영되도록 최신 캔버스로 한 번 더 합성 */
    if (standeeEdit) {
      try { standeePhotoCanvas = await buildStandeePhotoCanvas(); } catch (err) { console.warn('[saengka] 기념샷 재합성 실패', err); }
    }
    if (!standeePhotoCanvas) { toast('사진을 아직 찍지 못했어요!'); return; }
    downloadCanvas(standeePhotoCanvas, 'saengka-standee-shot-' + stamp() + '.png').then(function () {
      toast('등신대 기념샷 PNG를 저장했어요! ♡');
    }).catch(function (err) {
      console.warn('[saengka] 기념샷 저장 실패', err);
      toast('기념샷을 저장하지 못했어요. 다시 시도해 주세요.');
    });
  }

  /* v3.8 · 등신대 컷아웃 가로세로 비율 (투명 여백 제외한 실제 픽셀 기준 · getCrop 캐시와 동일) */
  function standeeAspect(key, img) {
    if (!img) return 0.45;
    var cr = getCrop(key, img);
    if (!cr || !(cr.sh > 0)) return 0.45;
    return cr.sw / cr.sh;
  }
  /* v3.8 · 가로로 넓은 등신대 대응 기본 배치 — 캔버스 안에 안 잘리고 서로 안 겹치게 비례 축소(fit) + 간격 보정 */
  function computeStandeeLayout(single, sc0, sc1, ar0, ar1, baseH, feetY) {
    var avail = 1016;      /* 좌우 여백 32px 씩 */
    var gap = 28;
    var h0 = baseH * sc0, h1 = single ? 0 : baseH * sc1;
    var w0 = h0 * ar0, w1 = single ? 0 : h1 * ar1;
    var fit0 = 1, fit1 = 1;
    var cx0 = single ? 540 : 252, cx1 = single ? 0 : 830;
    if (single) {
      if (w0 > avail) { fit0 = avail / w0; h0 *= fit0; w0 = h0 * ar0; }
      cx0 = 540;
    } else {
      var total = w0 + w1 + gap;
      if (total > avail) {
        var f = (avail - gap) / (w0 + w1);
        fit0 = fit1 = f;
        h0 *= f; w0 = h0 * ar0;
        h1 *= f; w1 = h1 * ar1;
        total = w0 + w1 + gap;
        cx0 = 540 - total / 2 + w0 / 2;
        cx1 = 540 + total / 2 - w1 / 2;
      } else {
        var minGap = (w0 + w1) / 2 + gap;
        if ((cx1 - cx0) < minGap) {
          cx0 = 540 - total / 2 + w0 / 2;
          cx1 = 540 + total / 2 - w1 / 2;
        } else {
          cx0 = clamp(cx0, w0 / 2 + 24, 1080 - w0 / 2 - 24);
          cx1 = clamp(cx1, w1 / 2 + 24, 1080 - w1 / 2 - 24);
          if ((cx1 - cx0) < minGap) {
            cx0 = 540 - total / 2 + w0 / 2;
            cx1 = 540 + total / 2 - w1 / 2;
          }
        }
      }
    }
    return { cx0: cx0, cx1: cx1, feet0: feetY, feet1: feetY, h0: h0, h1: h1, w0: w0, w1: w1, fit0: fit0, fit1: fit1 };
  }

  /* v3.1 · 1080×1080 등신대 기념샷: 도트 배경 + 고해상도 등신대(양옆 꽉 차게) + 아바타 정중앙 앞 + 선명한 Galmuri 글씨 */
  async function buildStandeePhotoCanvas() {
    await ensurePixelFonts();
    var A = 270;
    var art = document.createElement('canvas'); art.width = A; art.height = A;
    var ctx = art.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    var P = pixPalette();
    var meta = state.meta || DEFAULT_META;
    var av = normalizeAvatar(state.visitor.avatar);
    var held = currentHeldDrink();
    var nick = (state.visitor.nickname || '').trim() || 'GUEST';
    /* v3.7 · 피포야 아바타면 시트 이미지 로드 완료 후 합성 */
    if (isNekoninId(av.species)) await preloadNekonin();

    /* ── 1) 도트 배경 (하늘/벽 밴드 · 가랜드 · 나무 바닥 · 러그 · 폭죽) ── */
    R(ctx, 0, 0, A, 34, '#FFD3E1');
    R(ctx, 0, 34, A, 60, '#FFE4EC');
    R(ctx, 0, 94, A, A - 94, '#FFF7F0');
    for (var dx = 0; dx < A; dx++) {
      for (var d = 0; d < 3; d++) {
        if (((dx + d) & 1) === 0) R(ctx, dx, 33 - 1 + d, 1, 1, '#FFE4EC');
        if (((dx + d) & 1) === 0) R(ctx, dx, 93 - 1 + d, 1, 1, '#FFF7F0');
      }
    }
    // 가랜드 (타이틀과 겹치지 않게 맨 위로)
    R(ctx, 0, 7, A, 1, P.out);
    var fcols = [P.accent, P.yellow, P.blue, P.mint, P.accentL];
    for (var fi = 0; fi < 18; fi++) {
      var fx = 8 + fi * 15;
      var col = fcols[fi % fcols.length];
      for (var fr = 0; fr < 6; fr++) R(ctx, fx - fr, 8 + fr, fr * 2 + 1, 1, col);
      R(ctx, fx - 5, 14, 11, 1, 'rgba(74,53,56,0.3)');
    }
    // 바닥
    var floorY = 204;
    R(ctx, 0, floorY, A, A - floorY, P.floorA);
    R(ctx, 0, floorY, A, 1, P.woodD);
    for (var fy = floorY + 1; fy < A; fy += 9) {
      R(ctx, 0, fy, A, 1, P.floorLine);
      R(ctx, 0, fy + 1, A, 1, P.floorHi);
      for (var jx = ((fy / 9) % 2 ? 0 : 14); jx < A; jx += 28) R(ctx, jx, fy + 1, 1, 8, P.floorLine);
    }
    // 라운드 러그
    pixBlob(ctx, 135, 230, 118, 18, P.accentL);
    pixBlob(ctx, 135, 230, 113, 15, P.accentXL);
    pixBlob(ctx, 135, 230, 96, 11, P.cream);
    // 폭죽 도트
    var confCols = [P.accent, P.yellow, P.blue, P.mint, P.purple];
    for (var ci = 0; ci < 30; ci++) {
      var cxp = Math.round(((Math.sin(ci * 73.1) * 4375.5) % 1 + 1) % 1 * A);
      var cyp = 36 + Math.round(((Math.sin(ci * 19.7) * 911.3) % 1 + 1) % 1 * 80);
      R(ctx, cxp, cyp, 2, 2, confCols[ci % confCols.length]);
    }

    /* ── 2) 도트 배경 4× 업스케일 (1080×1080) ── */
    var out = document.createElement('canvas');
    out.width = 1080; out.height = 1080;
    var octx = out.getContext('2d');
    octx.imageSmoothingEnabled = false;
    octx.drawImage(art, 0, 0, A, A, 0, 0, 1080, 1080);

    /* ── 3) 고해상도 레이어 (원본 해상도 컷아웃 · 선명한 Galmuri 글씨) ── */
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = 'high';
    /* v3.2 · 등신대 전용 이미지 · 키 차이(크기 %) 반영 · 1명 모드면 중앙에 크게 */
    /* v3.8 · 가로로 넓은 등신대 자동 fit + 편집(오프셋/배율) 반영 — 미리보기·저장 PNG 1:1 동일 */
    var single = charCount() === 1;
    var im0 = null, im1 = null;
    try { im0 = await loadFreshImage(assetUrl(standeeSrc(0))); } catch (e) {}
    if (!single) { try { im1 = await loadFreshImage(assetUrl(standeeSrc(1))); } catch (e) {} }
    var feetY = 918;
    var standBaseH = 724;   /* 1080 캔버스를 양옆 꽉 차게 채우는 큰 등신대 */
    var ar0 = im0 ? standeeAspect(standeeSrc(0), im0) : 0.45;
    var ar1 = (!single && im1) ? standeeAspect(standeeSrc(1), im1) : 0.45;
    var sc0 = standeeScale(0) / 100, sc1 = single ? 0 : standeeScale(1) / 100;
    var lay = computeStandeeLayout(single, sc0, sc1, ar0, ar1, standBaseH, feetY);
    var edits = standeeEdit ? standeeEdit.items : null;
    var e0 = (edits && edits.s0) || defaultStandeeEditItem();
    var e1 = (edits && edits.s1) || defaultStandeeEditItem();
    var eav = (edits && edits.av) || defaultStandeeEditItem();
    var draw0 = { cx: lay.cx0 + e0.dx, feet: lay.feet0 + e0.dy, h: lay.h0 * e0.zoom / 100 };
    draw0.w = draw0.h * ar0;
    var draw1 = { cx: lay.cx1 + e1.dx, feet: lay.feet1 + e1.dy, h: lay.h1 * e1.zoom / 100 };
    draw1.w = draw1.h * ar1;

    function standee(img, key, cx, feet, h, col) {
      var rx = clamp(106 * (h / 724), 46, 150);
      // 발밑 그림자
      octx.save();
      octx.fillStyle = 'rgba(74,53,56,0.18)';
      octx.beginPath(); octx.ellipse(cx, feet + 4, rx * 1.13, 16, 0, 0, Math.PI * 2); octx.fill();
      octx.restore();
      // 얇은 아크릴 발판
      octx.save();
      octx.fillStyle = P.out;
      octx.beginPath(); octx.ellipse(cx, feet + 2, rx * 1.08, 15, 0, 0, Math.PI * 2); octx.fill();
      octx.fillStyle = '#FFFFFF';
      octx.beginPath(); octx.ellipse(cx, feet, rx, 11, 0, 0, Math.PI * 2); octx.fill();
      octx.strokeStyle = col; octx.lineWidth = 5;
      octx.beginPath(); octx.ellipse(cx, feet, rx, 11, 0, 0, Math.PI * 2); octx.stroke();
      octx.restore();
      if (img) {
        octx.save();
        octx.shadowColor = 'rgba(60,40,30,0.25)'; octx.shadowBlur = 14; octx.shadowOffsetY = 8;
        octx.translate(cx, feet - 2);
        paintCutout(octx, img, key, h);
        octx.restore();
      } else {
        /* v5.0 · 빈 슬롯 등신대 — 점선 프레임 + 안내 문구 */
        var bw1 = h * 0.52, bh1 = h * 0.94;
        hdRound(octx, cx - bw1 / 2, feet - 2 - bh1, bw1, bh1, 22, 'rgba(255,255,255,0.82)', null);
        octx.save();
        octx.strokeStyle = col; octx.lineWidth = 6; octx.setLineDash([16, 12]);
        rr(octx, cx - bw1 / 2, feet - 2 - bh1, bw1, bh1, 22); octx.stroke();
        octx.setLineDash([]);
        octx.fillStyle = col; octx.textAlign = 'center'; octx.textBaseline = 'middle';
        octx.font = '800 ' + Math.round(bw1 * 0.40) + 'px ' + SANS;
        octx.fillText('＋', cx, feet - bh1 * 0.58);
        octx.font = '700 ' + Math.round(bw1 * 0.17) + 'px ' + PIXF9;
        octx.fillStyle = P.inkSoft;
        octx.fillText('등신대 사진', cx, feet - bh1 * 0.30);
        octx.restore();
      }
    }
    if (single) {
      standee(im0, standeeSrc(0), draw0.cx, draw0.feet, draw0.h, P.blue);
    } else {
      standee(im0, standeeSrc(0), draw0.cx, draw0.feet, draw0.h, P.blue);
      standee(im1, standeeSrc(1), draw1.cx, draw1.feet, draw1.h, P.accent);
    }

    /* 내 캐릭터(음료 포함) — 2명: 두 등신대 사이 정중앙 앞쪽 / 1명: 등신대 옆·앞에 자연스럽게 · v3.8 편집 반영
       v5.0 · 👥 단체샷(최대 5명)이면 본인 + 같은 방 친구를 겹치지 않게 기본 정렬 (본인은 기존 편집 av 그대로) */
    var avNk = isNekoninId(av.species);
    var avDim = avatarFrameSize(av);
    var spr = getAvatarSprite(av, avNk ? {
      dir: 'down', col: 1,
      drink: held ? held.drink : '', holder: held ? held.holder : '', level: held ? heldDrinkLevel() : 0
    } : {
      ear: true, tail: true, blink: false,
      drink: held ? held.drink : '', holder: held ? held.holder : '', level: held ? heldDrinkLevel() : 0
    });
    var avBaseCX = single ? 786 : 540, avBaseFeet = 954, avBaseH = 286;
    var avZ = eav.zoom / 100;
    var avH = avBaseH * avZ, avW = Math.round(avH * avDim.w / avDim.h);
    var avCX = avBaseCX + eav.dx, avFeet = avBaseFeet + eav.dy;
    var gMembers = groupShotMembers(av, nick);
    var nGroup = gMembers.length;
    var groupInfo = { count: nGroup, uids: gMembers.map(function (m) { return m.uid; }), slots: [], overlap: false };
    if (nGroup > 1) {
      var presets = {
        2: { xs: [300, 780], feet: [910, 910], hs: [230, 230], selfIdx: 0 },
        3: { xs: [218, 540, 862], feet: [878, 914, 878], hs: [200, 232, 200], selfIdx: 1 },
        4: { xs: [212, 426, 655, 869], feet: [872, 902, 902, 872], hs: [185, 215, 215, 185], selfIdx: 1 },
        5: { xs: [97, 292, 519, 746, 940], feet: [862, 890, 916, 890, 862], hs: [165, 200, 230, 200, 165], selfIdx: 2 }
      };
      var pset = presets[nGroup];
      var slots = [];
      var otherIdx = 0;
      for (var gi = 0; gi < nGroup; gi++) {
        var mem = (gi === pset.selfIdx) ? gMembers[0] : gMembers[1 + otherIdx++];
        slots.push({ member: mem, x: pset.xs[gi], feet: pset.feet[gi], h: pset.hs[gi] });
      }
      /* 뒤쪽(발이 위) → 앞쪽 순서로 그리기 — 본인이 맨 앞 */
      slots.sort(function (a, b) { return (a.feet - b.feet) || (a.member.isMe ? 1 : -1); });
      slots.forEach(function (slot) {
        var m = slot.member;
        var mav = m.isMe ? av : normalizeAvatar(m.avatar);
        var isNk = isNekoninId(mav.species);
        var mDim = avatarFrameSize(mav);
        var mspr = getAvatarSprite(mav, isNk ? { dir: 'down', col: 1, drink: '', holder: '', level: 0 } : { ear: true, tail: true, blink: false, drink: '', holder: '', level: 0 });
        /* v5.6 · 체크된 친구마다 독립적인 편집 상태({dx,dy,zoom})를 'g:<uid>' 키로 적용 — 본인은 기존 av 편집 그대로 */
        var eFriend = m.isMe ? eav : ((edits && edits['g:' + m.uid]) || defaultStandeeEditItem());
        var dxm = eFriend.dx || 0, dym = eFriend.dy || 0, zm = (eFriend.zoom || 100) / 100;
        var mh = slot.h * zm, mw = Math.round(mh * mDim.w / mDim.h);
        var mx = slot.x + dxm, mfeet = slot.feet + dym;
        octx.save();
        octx.fillStyle = 'rgba(60,40,30,0.22)';
        octx.beginPath(); octx.ellipse(mx, mfeet + 2, mw * 0.40, Math.max(12, mh * 0.075), 0, 0, Math.PI * 2); octx.fill();
        octx.imageSmoothingEnabled = false;
        octx.drawImage(mspr, Math.round(mx - mw / 2), Math.round(mfeet - mh), mw, mh);
        octx.restore();
        octx.imageSmoothingEnabled = true;
        /* 이름표 pill (발밑 · 하단 패널 위) */
        var nmTxt = String(m.nick || '손님').slice(0, 10);
        octx.save();
        octx.font = '800 22px ' + PIXF9; octx.textAlign = 'center'; octx.textBaseline = 'middle';
        var nw2 = Math.min(200, Math.max(64, Math.ceil(octx.measureText(nmTxt).width) + 28));
        var px2 = Math.max(12, Math.min(1068 - nw2, Math.round(mx - nw2 / 2)));
        var py2 = Math.round(mfeet + 6);
        hdRound(octx, px2, py2, nw2, 34, 12, P.out, null);
        hdRound(octx, px2 + 3, py2 + 3, nw2 - 6, 28, 9, m.isMe ? P.accent : P.cream, null);
        octx.fillStyle = m.isMe ? '#FFFFFF' : P.ink;
        octx.fillText(nmTxt, px2 + nw2 / 2, py2 + 18);
        octx.restore();
        groupInfo.slots.push({ uid: m.uid, nick: m.nick || '', isMe: !!m.isMe, x: Math.round(mx), feet: Math.round(mfeet), h: Math.round(mh), w: mw, l: Math.round(mx - mw / 2), r: Math.round(mx + mw / 2), edit: { dx: dxm, dy: dym, zoom: eFriend.zoom || 100 } });
        if (m.isMe) { avCX = mx; avFeet = mfeet; avH = mh; avW = mw; }
      });
      for (var oi = 0; oi < groupInfo.slots.length; oi++) {
        for (var oj = oi + 1; oj < groupInfo.slots.length; oj++) {
          var ga = groupInfo.slots[oi], gb = groupInfo.slots[oj];
          if (ga.r > gb.l && gb.r > ga.l) groupInfo.overlap = true;
        }
      }
    } else {
      octx.save();
      octx.fillStyle = 'rgba(60,40,30,0.22)';
      octx.beginPath(); octx.ellipse(avCX, avFeet + 2, 92 * avZ, 18 * avZ, 0, 0, Math.PI * 2); octx.fill();
      octx.imageSmoothingEnabled = false;
      octx.drawImage(spr, avCX - Math.round(avW / 2), avFeet - avH, avW, avH);
      octx.restore();
      octx.imageSmoothingEnabled = true;
    }

    /* 검증용 메타 (화면에는 표시되지 않음) */
    var r0 = draw0.cx + draw0.w / 2, l0 = draw0.cx - draw0.w / 2;
    var r1 = single ? 0 : draw1.cx + draw1.w / 2, l1 = single ? 0 : draw1.cx - draw1.w / 2;
    state.standeeInfo = {
      single: single, sc0: sc0, sc1: sc1,
      h0: Math.round(draw0.h), h1: single ? 0 : Math.round(draw1.h),
      w0: Math.round(draw0.w), w1: single ? 0 : Math.round(draw1.w),
      cx0: Math.round(draw0.cx), cx1: single ? 0 : Math.round(draw1.cx),
      feet0: Math.round(draw0.feet), feet1: single ? 0 : Math.round(draw1.feet),
      baseCx0: Math.round(lay.cx0), baseCx1: single ? 0 : Math.round(lay.cx1),
      baseFeet: feetY,
      baseH0: Math.round(lay.h0), baseH1: single ? 0 : Math.round(lay.h1),
      baseW0: Math.round(lay.w0), baseW1: single ? 0 : Math.round(lay.w1),
      ar0: +ar0.toFixed(3), ar1: single ? 0 : +ar1.toFixed(3),
      fitScale0: +lay.fit0.toFixed(3), fitScale1: single ? 0 : +lay.fit1.toFixed(3),
      av: { cx: Math.round(avCX), feet: Math.round(avFeet), h: Math.round(avH), w: avW, baseCx: avBaseCX, baseFeet: avBaseFeet, baseH: avBaseH },
      edit: { target: standeeEdit ? standeeEdit.target : 's0', s0: { dx: e0.dx, dy: e0.dy, zoom: e0.zoom }, s1: { dx: e1.dx, dy: e1.dy, zoom: e1.zoom }, av: { dx: eav.dx, dy: eav.dy, zoom: eav.zoom }, friends: (function () { var fo = {}; if (edits) Object.keys(edits).forEach(function (k) { if (k.indexOf('g:') === 0) fo[k.slice(2)] = { dx: edits[k].dx, dy: edits[k].dy, zoom: edits[k].zoom }; }); return fo; })() },
      gap: single ? 0 : Math.round(l1 - r0),
      overlap: single ? false : (r0 > l1),
      inBounds: single ? (l0 >= -0.5 && r0 <= 1080.5) : (l0 >= -0.5 && r0 <= 1080.5 && l1 >= -0.5 && r1 <= 1080.5),
      src0: standeeSrc(0), src1: single ? '' : standeeSrc(1),
      group: groupInfo
    };

    /* 상단 타이틀 · 날짜 pill (고해상도 Galmuri) */
    octx.save();
    octx.textAlign = 'center'; octx.textBaseline = 'middle';
    var title = meta.title || DEFAULT_META.title;
    var ts = 58;
    octx.font = '800 ' + ts + 'px ' + PIXF;
    while (octx.measureText(title).width > 988 && ts > 30) { ts -= 2; octx.font = '800 ' + ts + 'px ' + PIXF; }
    octx.fillStyle = 'rgba(74,53,56,0.35)';
    octx.fillText(title, 540, 96);
    octx.fillStyle = P.ink;
    octx.fillText(title, 540, 91);
    var pillTxt = ((window.SaengkaI18N && window.SaengkaI18N.t) ? window.SaengkaI18N.t('등신대 기념샷') : '등신대 기념샷') + ' · ' + fmtToday();
    octx.font = '700 30px ' + PIXF9;
    var pw2 = Math.ceil(octx.measureText(pillTxt).width) + 56;
    hdRound(octx, Math.round((1080 - pw2) / 2), 128, pw2, 52, 26, P.out, null);
    hdRound(octx, Math.round((1080 - pw2) / 2) + 5, 133, pw2 - 10, 42, 21, P.cream, null);
    octx.fillStyle = P.accentD;
    octx.fillText(pillTxt, 540, 155);
    octx.restore();

    /* 하단 정보 패널 (이름표 · with. 닉네임) */
    var name0 = npcDisplayName(0), name1 = npcDisplayName(1);
    hdRound(octx, 24, 962, 1032, 88, 18, P.out, null);
    hdRound(octx, 30, 968, 1020, 76, 14, P.cream, null);
    hdRect(octx, 44, 972, 992, 4, P.white);
    octx.save();
    octx.textBaseline = 'middle';
    octx.font = '800 36px ' + PIXF;
    var hw = Math.ceil(octx.measureText(name0).width) + 44;
    hdRound(octx, 52, 986, hw, 54, 15, P.blue, P.out, 5);
    octx.fillStyle = '#FFFFFF'; octx.textAlign = 'center';
    octx.fillText(name0, 52 + hw / 2, 1014);
    if (!single) {
      var nw = Math.ceil(octx.measureText(name1).width) + 44;
      hdRound(octx, 1028 - nw, 986, nw, 54, 15, P.accent, P.out, 5);
      octx.fillStyle = '#FFFFFF';
      octx.fillText(name1, 1028 - nw / 2, 1014);
    }
    octx.textAlign = 'center';
    octx.fillStyle = P.accentD;
    octx.font = '700 22px ' + PIXF9;
    octx.fillText('PHOTO ZONE · ' + (single ? name0 : name0 + ' ♡ ' + name1) + ' · ' + (meta.dates || ''), 540, 983);
    octx.fillStyle = P.ink;
    var withTxt = 'with. ' + nick;
    var ws = 42;
    octx.font = '800 ' + ws + 'px ' + PIXF;
    while (octx.measureText(withTxt).width > 560 && ws > 22) { ws -= 2; octx.font = '800 ' + ws + 'px ' + PIXF; }
    octx.fillText(withTxt, 540, 1020);
    octx.restore();

    /* 프레임 테두리 + 코너 하트 */
    octx.save();
    octx.strokeStyle = P.out; octx.lineWidth = 12; octx.strokeRect(6, 6, 1068, 1068);
    octx.strokeStyle = P.accentL; octx.lineWidth = 4; octx.strokeRect(20, 20, 1040, 1040);
    octx.restore();
    drawHeartHD(octx, 64, 64, 24, P.accent);
    drawHeartHD(octx, 1016, 64, 24, P.blue);
    drawHeartHD(octx, 64, 1016, 20, P.blue);
    drawHeartHD(octx, 1016, 1016, 20, P.accent);
    return out;
  }

  /* ─────────────────────────────────────────────
     17. 기념 티켓 디자인 커스터마이즈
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
    setSlotPreview(el('ticketImgThumb'), td.image, el('ticketImgThumbEmpty'));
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
    notifyOnlineMeta();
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
    renderInviteEmblem();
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
      setSlotPreview(el('ticketImgThumb'), dataUrl, el('ticketImgThumbEmpty'));
      renderTicketDesignPreview();
      renderInviteEmblem();
      await saveTicketDesignNow();
      toast('티켓 이미지를 올렸어요! (WebP 자동 압축) · 초대장 상단 아이콘도 함께 바뀌어요 ♡');
    } catch (err) {
      console.warn('[saengka] 티켓 이미지 업로드 실패', err);
      toast('이미지를 올리지 못했어요. 다시 시도해 주세요.');
    }
  }

  function resetTicketImage() {
    var td = currentTicketDesign();
    td.image = '';
    setSlotPreview(el('ticketImgThumb'), '', el('ticketImgThumbEmpty'));
    renderTicketDesignPreview();
    renderInviteEmblem();
    saveTicketDesignNow();
    toast('티켓 이미지를 빈 슬롯으로 되돌렸어요 ♡');
  }

  /* v3.3 · 관리 → 카페 정보 · 입간판(포스터) 사진 미리보기/업로드/복원 · v3.4 문구 입력칸 연동 */
  function renderAdminSignboard() {
    var pv = el('signboardPreview');
    setSlotPreview(pv, signboardSrc(), el('signboardPreviewEmpty'));
    var tx = el('fSignboardText');
    if (tx) tx.value = (state.meta && state.meta.signboardText) || '';
  }

  /* v3.4 · 입간판 문구 실시간 편집 — meta.signboardText 저장 + 외관 작은 입간판에 즉시 반영 (빈값이면 기본 HAPPY DAY 폴백) */
  function onSignboardTextInput(ev) {
    var inp = ev && ev.target ? ev.target : el('fSignboardText');
    if (!inp) return;
    state.meta.signboardText = String(inp.value || '').slice(0, 20);
    scheduleMetaSave(240);
    if (sf.layout) drawStorefront(performance.now());
  }
  function commitSignboardTextInput() {
    var inp = el('fSignboardText');
    if (!inp) return;
    var v = String(inp.value || '').replace(/\s+/g, ' ').trim().slice(0, 20);
    inp.value = v;
    if (state.meta.signboardText !== v) { state.meta.signboardText = v; saveMetaNow(); }
    if (sf.layout) drawStorefront(performance.now());
  }

  async function onSignboardImageUpload(ev) {
    var file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('이미지 파일만 올릴 수 있어요!'); return; }
    try {
      toast('입간판 사진을 압축하는 중…');
      var dataUrl = await compressImageFile(file, 800, 0.86);
      state.meta.signboardImg = dataUrl;
      await saveMetaNow();
      renderAdminSignboard();
      await sfReloadImages();
      toast('입간판 사진을 바꿨어요! 카페 외관 입간판에 바로 반영돼요 ♡');
    } catch (err) {
      console.warn('[saengka] 입간판 사진 업로드 실패', err);
      toast('입간판 사진을 올리지 못했어요. 다시 시도해 주세요.');
    }
  }

  async function resetSignboardImage() {
    state.meta.signboardImg = '';
    await saveMetaNow();
    renderAdminSignboard();
    await sfReloadImages();
    toast('입간판 사진을 빈 슬롯으로 되돌렸어요.');
  }

  /* ════════════════════════════════════════════════════════════
     v5.0 · 🌐 온라인 함께하기(online.js 연동) + 👥 단체샷(최대 5명)
     · 방에 연결되지 않았으면 onlinePeers = [] → 완전 로컬 모드 그대로
     · 접속자 아바타는 부드러운 보간 이동 · 방명록은 id 기준 병합
     ════════════════════════════════════════════════════════════ */
  var onlinePeers = [];
  var peerViews = {};
  var peerSigPrev = '';
  var groupShot = { on: false, selected: {} };
  var lastPosPush = { x: 0, y: 0, dir: '' };

  function onlineOthers() {
    return (onlinePeers || []).filter(function (p) { return p && !p.isMe && p.uid; });
  }
  function groupShotMembers(selfAv, selfNick) {
    var list = [{ isMe: true, uid: 'me', nick: selfNick || 'GUEST', avatar: selfAv }];
    if (!groupShot.on) return list;
    onlineOthers().forEach(function (p) {
      if (groupShot.selected[p.uid] && list.length < 5) list.push({ isMe: false, uid: p.uid, nick: p.nick || '손님', avatar: normalizeAvatar(p.avatar) });
    });
    return list;
  }
  function renderGroupShotList() {
    var btn = el('groupShotToggle'), note = el('groupShotNote'), list = el('groupShotList'), cnt = el('groupShotCount'), box = el('groupShotBox');
    if (!btn) return;
    var others = onlineOthers();
    var st = window.SaengkaOnline ? window.SaengkaOnline.getStatus() : null;
    var joined = !!(st && st.joined);
    /* 선택된 친구 중 사라진 사람 정리 */
    var validUids = {}; others.forEach(function (p) { validUids[p.uid] = 1; });
    Object.keys(groupShot.selected).forEach(function (u) { if (!validUids[u]) delete groupShot.selected[u]; });
    var selCount = Object.keys(groupShot.selected).length;
    btn.textContent = groupShot.on ? '단체샷 끄기' : '단체샷 켜기';
    btn.setAttribute('aria-pressed', groupShot.on ? 'true' : 'false');
    btn.classList.toggle('active', groupShot.on);
    var myNick = (state.visitor.nickname || '').trim() || 'GUEST';
    if (!joined) note.textContent = '온라인 방에 참여하면 함께 접속한 친구와 최대 5명까지 단체샷을 찍을 수 있어요. 지금은 본인 1명으로 찍혀요.';
    else if (!others.length) note.textContent = '지금은 혼자 접속 중이에요 — 본인 1명으로 찍혀요. 친구가 이 방에 들어오면 여기에 나타나요 ♡';
    else note.textContent = groupShot.on ? '함께 찍을 친구를 골라 보세요 (본인 포함 최대 5명 · 체크하면 바로 반영)' : '단체샷을 켜면 함께 접속한 친구를 골라 최대 5명까지 함께 찍을 수 있어요.';
    list.classList.toggle('hidden', !groupShot.on);
    list.textContent = '';
    if (groupShot.on) {
      var meRow = document.createElement('label');
      meRow.className = 'group-shot-item me';
      meRow.innerHTML = '<input type="checkbox" checked disabled><span>⭐ ' + esc(myNick) + ' (나)</span>';
      list.appendChild(meRow);
      others.forEach(function (p) {
        var on = !!groupShot.selected[p.uid];
        var dis = !on && selCount >= 4;
        var row = document.createElement('label');
        row.className = 'group-shot-item' + (on ? ' checked' : '') + (dis ? ' disabled' : '');
        var cb = document.createElement('input');
        cb.type = 'checkbox'; cb.checked = on; cb.disabled = dis; cb.dataset.uid = p.uid;
        cb.addEventListener('change', function () { onGroupShotCheck(p.uid, cb.checked); });
        var sp = document.createElement('span'); sp.textContent = '🐾 ' + (p.nick || '손님');
        row.append(cb, sp);
        list.appendChild(row);
      });
    }
    if (cnt) cnt.textContent = '선택 ' + (1 + selCount) + ' / 5명';
    if (box) box.classList.toggle('on', groupShot.on);
    /* v5.6 · 체크된 친구가 바뀌면 '움직일 대상' 버튼 목록도 즉시 동기화 (친구별 개별 드래그·크기 조절) */
    if (standeeEdit) { cleanupStandeeGroupItems(); standeeEditGroupTargets().forEach(function (t) { getStandeeEditItem(t); }); renderStandeeTargets(); }
  }
  function onGroupShotCheck(uid, checked) {
    if (checked) {
      if (Object.keys(groupShot.selected).length >= 4) {
        toast('최대 5명까지 함께 찍을 수 있어요! (본인 포함)');
        renderGroupShotList();
        return;
      }
      groupShot.selected[uid] = true;
    } else {
      delete groupShot.selected[uid];
      if (standeeEdit) delete standeeEdit.items['g:' + uid];
    }
    renderGroupShotList();
    shotStandeePhoto();
  }
  function onGroupShotToggle() {
    groupShot.on = !groupShot.on;
    if (!groupShot.on) {
      groupShot.selected = {};
      cleanupStandeeGroupItems();
    }
    renderGroupShotList();
    shotStandeePhoto();
    toast(groupShot.on ? '👥 단체샷 모드! 함께 찍을 친구를 골라 보세요 (최대 5명)' : '단체샷을 껐어요 — 본인 1명 기념샷으로 돌아갔어요');
  }

  var PEER_WALK_SPEED = 280;   /* v5.5 · 온라인 타인 보간 걷기 속도(px/s) */
  function onOnlinePeers(peers) {
    peers = Array.isArray(peers) ? peers : [];
    onlinePeers = peers;
    var others = onlineOthers();
    var seen = {};
    others.forEach(function (p) {
      seen[p.uid] = 1;
      var pv = peerViews[p.uid];
      if (!pv) pv = peerViews[p.uid] = { uid: p.uid, x: p.x, y: p.y, tx: p.x, ty: p.y, dir: p.dir || 'down', dirTarget: p.dir || 'down', moving: false, walk: 0, gait: 0, sway: 0, nick: p.nick, avatar: p.avatar, drink: '', cookie: false, bubble: '', bubbleAt: 0, bubbleShowUntil: 0 };
      pv.tx = p.x; pv.ty = p.y; pv.dirTarget = p.dir || 'down'; pv.nick = p.nick || '손님'; pv.avatar = p.avatar;
      /* v5.5 · 타인의 들고 있는 음료 · 쿠키 · 말풍선 상태 반영 (말풍선은 받은 뒤 4.5초 표시) */
      pv.drink = (typeof p.drink === 'string') ? p.drink.slice(0, 24) : '';
      pv.cookie = !!p.cookie;
      var bt = String(p.bubble || '').slice(0, 60);
      var bat = Number(p.bubbleAt) || 0;
      if (bt && bat && bat !== pv.bubbleAt) {
        pv.bubbleAt = bat; pv.bubble = bt;
        pv.bubbleShowUntil = (Date.now() - bat < 9000) ? (Date.now() + 4500) : 0;
      } else if (bt !== pv.bubble) {
        pv.bubble = bt; if (!bt) { pv.bubbleShowUntil = 0; pv.bubbleAt = 0; }
      }
      if (!bt) { pv.bubble = ''; pv.bubbleShowUntil = 0; }
    });
    Object.keys(peerViews).forEach(function (u) { if (!seen[u]) delete peerViews[u]; });
    var sig = peers.map(function (p) { return p.uid + ':' + (p.nick || '') + ':' + ((p.avatar && p.avatar.species) || '') + ':' + (p.drink || '') + ':' + (p.cookie ? 1 : 0) + ':' + (p.isMe ? 'me' : ''); }).join('|');
    if (sig !== peerSigPrev) {
      peerSigPrev = sig;
      renderGroupShotList();
      if (groupShot.on && !el('standeeModal').classList.contains('hidden')) shotStandeePhoto();
    }
  }
  /* v5.5 · 타인 이동: 수신된 목표 좌표(tx, ty)로 일정 속도 보간 걷기 — 최초 입장/600px 이상 점프만 즉시 스냅 */
  function updatePeerViews(dt) {
    if (!(dt > 0)) dt = 0.016;
    Object.keys(peerViews).forEach(function (uid) {
      var pv = peerViews[uid];
      var dx = pv.tx - pv.x, dy = pv.ty - pv.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d > 600) {
        pv.x = pv.tx; pv.y = pv.ty; pv.moving = false; pv.sway = 0; pv.dir = pv.dirTarget || pv.dir;
        return;
      }
      if (d > 1) {
        var maxStep = PEER_WALK_SPEED * dt;
        if (d <= maxStep) {
          pv.x = pv.tx; pv.y = pv.ty; pv.moving = false;
        } else {
          pv.x += (dx / d) * maxStep; pv.y += (dy / d) * maxStep;
          pv.moving = true;
          if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
            if (Math.abs(dy) >= Math.abs(dx) * 1.05) pv.dir = dy > 0 ? 'down' : 'up';
            else pv.dir = dx > 0 ? 'right' : 'left';
          }
        }
        if (pv.moving) {
          pv.walk += dt * 9.5;
          pv.gait = (pv.gait || 0) + dt * 4.2;
          pv.sway = Math.min(1, (pv.sway || 0) + dt * 4.0);
        } else {
          pv.sway = Math.max(0, (pv.sway || 0) - dt * 5.0);
          pv.dir = pv.dirTarget || pv.dir;
        }
      } else {
        pv.x = pv.tx; pv.y = pv.ty; pv.moving = false;
        pv.sway = Math.max(0, (pv.sway || 0) - dt * 5.0);
        pv.dir = pv.dirTarget || pv.dir;
      }
    });
  }
  function drawPeerCookieIcon(ctx, cx, cy) {
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    ctx.fillStyle = '#4E3A3D'; ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E8B77A'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8A5A3C';
    ctx.fillRect(-3, -4, 2, 2); ctx.fillRect(2, -2, 2, 2); ctx.fillRect(-1, 2, 2, 2); ctx.fillRect(-5, 1, 1.5, 1.5);
    ctx.fillStyle = '#F28BA8'; ctx.fillRect(2, -5, 2, 2);
    ctx.restore();
  }
  function drawCafePeer(ctx, pv, P) {
    var av = normalizeAvatar(pv.avatar);
    var dim = avatarFrameSize(av);
    var dir = pv.dir || 'down';
    var col = pv.moving ? [0, 1, 2, 1][Math.floor(pv.walk * 0.7) % 4] : 1;
    /* v5.5 · 타인이 들고 있는 음료를 손에 그대로 렌더 */
    var spr = getAvatarSprite(av, { dir: dir, col: col, drink: pv.drink || '', holder: 'holder1', level: 100 });
    var nhPx = 108, nwPx = Math.round(nhPx * dim.w / dim.h);
    ctx.save();
    ctx.fillStyle = 'rgba(60,40,30,0.20)';
    ctx.beginPath(); ctx.ellipse(pv.x, pv.y + 1, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.imageSmoothingEnabled = false;
    var sway = (pv.sway || 0) * Math.sin(pv.gait || 0) * 0.04;
    if (sway) {
      ctx.translate(pv.x, pv.y); ctx.rotate(sway);
      ctx.drawImage(spr, Math.round(-nwPx / 2), -nhPx, nwPx, nhPx);
    } else {
      ctx.drawImage(spr, Math.round(pv.x - nwPx / 2), Math.round(pv.y - nhPx), nwPx, nhPx);
    }
    ctx.restore();
    ctx.imageSmoothingEnabled = true;
    if (pv.cookie && !pv.drink) drawPeerCookieIcon(ctx, pv.x + 22, pv.y - 32);
    /* v5.5 · 뷰포트 밖이면 이름표·말풍선 컬링 */
    if (!cafeInViewport(pv.x, pv.y, nwPx, nhPx)) return;
    cafe.labels.push({ x: pv.x, y: pv.y - nhPx - 8, text: pv.nick || '손님', color: P.blue });
    if (pv.bubble && pv.bubbleShowUntil && pv.bubbleShowUntil > Date.now()) {
      cafe.bubbles.push({ x: pv.x, y: pv.y - nhPx - 8 - 28 - 14, text: pv.bubble, isMe: false });
    }
  }
  function pushOnlinePos(force) {
    if (!window.SaengkaOnline || !window.SaengkaOnline.getStatus) return;
    var st = window.SaengkaOnline.getStatus();
    if (!st || !st.joined) return;
    var p = cafe.player;
    var dir = p.dir || 'down';
    if (!force && lastPosPush.dir === dir && Math.abs(lastPosPush.x - p.x) < 1 && Math.abs(lastPosPush.y - p.y) < 1) return;
    lastPosPush.x = p.x; lastPosPush.y = p.y; lastPosPush.dir = dir;
    window.SaengkaOnline.updatePos(p.x, p.y, dir);
  }

  /* ── v5.5 · 전시 사진(state.gallery) 온라인 동기화 ──
     · 큰 이미지는 online.js 가 assets 서브컬렉션 gallery__* 로 분리 업로드, 방 문서에는 짧은 메타(assetref)만 */
  var lastGallerySig = '';
  function galleryDataSig(list) {
    var parts = [];
    (Array.isArray(list) ? list : []).forEach(function (g) {
      var src = String((g && g.src) || '');
      parts.push([g && g.id, g && g.order, g && g.caption, src.length, src.slice(0, 24), src.slice(-24)].join('~'));
    });
    var str = parts.join('|'); var h = 0;
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return 'g' + (h >>> 0) + ':' + parts.length;
  }
  function notifyOnlineGallery() {
    try {
      lastGallerySig = galleryDataSig(state.gallery || []);
      if (window.SaengkaOnline && window.SaengkaOnline.pushGallery) window.SaengkaOnline.pushGallery(state.gallery || []);
    } catch (e) {}
  }
  function applyOnlineGallery(remoteList) {
    var list = Array.isArray(remoteList) ? remoteList : [];
    var norm = list.map(function (it, i) {
      return {
        id: String((it && it.id) || ('g-' + i)),
        src: String((it && it.src) || ''),
        caption: String((it && it.caption) || '').slice(0, 50),
        order: Number(it && it.order) || (i + 1),
        addedAt: Number(it && it.addedAt) || Date.now(),
        custom: !!(it && it.custom)
      };
    }).filter(function (it) { return /^data:image\//.test(it.src) || /^(\.\/)?assets\//.test(it.src) || /^https?:/.test(it.src); });
    norm.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var sig = galleryDataSig(norm);
    if (sig === lastGallerySig) return;
    lastGallerySig = sig;
    state.gallery = norm;
    if (storage && storage.replaceGallery) storage.replaceGallery(norm).catch(function (e) { console.warn(e); });
    renderGallery(); renderAdminGallery(); updateUsage();
    cafeBuildBackground();
    cafeReloadGalleryImages().then(function () { if (state.screen === 'cafe' && state.entered) drawCafe(); });
    if (!el('lightbox').classList.contains('hidden')) { if (!norm.length) closeLightbox(); else updateLightbox(); }
  }

  /* ── 온라인에서 받은 데이터를 앱에 적용 ── */
  function applyOnlineMeta(remoteMeta) {
    if (!remoteMeta || typeof remoteMeta !== 'object') return;
    /* v5.2 · 예전 버전 방에서 올라온 옛 문구·삭제 이미지 경로도 정리한 뒤 적용 */
    var incoming = remoteMeta;
    try {
      if (SaengkaDB.migrateLegacyData && remoteMeta.localCleanV !== SaengkaDB.LOCAL_CLEAN_V) {
        incoming = SaengkaDB.migrateLegacyData({ meta: remoteMeta }).meta;
      }
    } catch (eOnlineClean) { incoming = remoteMeta; }
    var m = normalizeMeta(incoming);
    /* v5.4 · 내가 직접 고른 개인 테마가 있으면 주최자 테마로 덮어쓰지 않고 유지, 없으면 주최자 테마를 따라간다 */
    var personalTheme = readThemeOverride();
    if (personalTheme) m.theme = personalTheme;
    state.meta = m;
    if (storage && storage.saveMeta) storage.saveMeta(m).catch(function (e) { console.warn(e); });
    applyTheme(m.theme, false);
    /* v5.5 · 온라인 meta 수신 시 NPC 좌표를 스폰 지점으로 리셋하지 않고 이름·대사·이미지만 갱신 */
    syncNpcsFromMeta();
    applyCharLabels();
    preloadCakeToppers();
    renderAll();
    renderAdminNpc(); renderAdminGoods(); renderAdminPhotoBgs(); renderAdminSignboard(); renderTicketDesignForm();
    refreshRewardDownloadUi();
    renderInviteEmblem();
    renderCookieOption();
    cafeReloadNpcImages(); cafeReloadStandeeImages();
    cafeReloadGalleryImages().then(function () {
      cafeBuildBackground();
      if (state.screen === 'cafe' && state.entered) drawCafe();
    });
    sfReloadImages();
    if (!el('standeeModal').classList.contains('hidden')) shotStandeePhoto();
  }
  /* v5.9 · 온라인 방 여부 — 로컬 IndexedDB guestbook 과 온라인 방 guestbook 를 절대 섞지 않는다 */
  function onlineRoomJoined() {
    try {
      var O = window.SaengkaOnline;
      return !!(O && O.isConnected ? O.isConnected() : (O && O.getStatus && O.getStatus().joined));
    } catch (e) { return false; }
  }
  function normalizeRemoteGuestbook(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (g, i) {
      if (!g || typeof g !== 'object' || !g.message) return;
      out.push({
        id: String(g.id || ('g-' + i)), nickname: String(g.nickname || '익명').slice(0, 20), message: String(g.message || '').slice(0, 200),
        color: ['pink', 'blue', 'cream', 'mint'].indexOf(g.color) >= 0 ? g.color : 'pink', createdAt: Number(g.createdAt) || Date.now()
      });
    });
    out.sort(function (a, b) { return a.createdAt - b.createdAt; });
    if (out.length > 200) out = out.slice(out.length - 200);
    return out;
  }
  /* v5.9 · 방명록 방별 분리 — 온라인 방에 접속 중일 때는 그 방의 원격 방명록(remote)만 표시·사용한다.
     로컬(다른 카페) 방명록·직전 방 방명록과 합치지 않고(로컬·원격 병합 함수 제거),
     로컬 IndexedDB guestbook 을 덮어쓰거나 다른 방으로 다시 push 하지 않는다. */
  function applyOnlineGuestbook(remoteList) {
    var remote = normalizeRemoteGuestbook(remoteList);
    /* v5.5 · 데이터 시그니처가 같으면 DOM·저장소를 건드리지 않는다 (깜빡임 0) */
    if (guestbookSigOf(remote, 0) === guestbookSigOf(state.guestbook || [], 0)) return;
    state.guestbook = remote;
    renderGuestbook(); renderAdminGuest();
    if (state.screen === 'cafe' && state.entered) drawCafe();
  }
  /* v5.9 · 방 입장/전환/퇴장 시 방명록 전환
     · 기존 방 입장(joinRoom / ?cafe=): 로컬 방명록을 화면에서 즉시 비우고 그 방 원격 방명록만 받는다
     · 방 만들기(createRoom, created=true): 방 생성 시점에 로컬 방명록을 그 방의 초기 방명록으로 복사해 두었으므로 그대로 둔다
     · 퇴장(leaveRoom) · 한도/권한 오류 폴백(failHard): 로컬 IndexedDB 의 원래 guestbook 으로 복원 */
  function onOnlineRoomChange(info) {
    var joined = !!(info && info.joined);
    if (joined) {
      if (!info.created && (state.guestbook || []).length) {
        state.guestbook = [];
        renderGuestbook(); renderAdminGuest();
        if (state.screen === 'cafe' && state.entered) drawCafe();
      }
      return;
    }
    restoreLocalGuestbook();
  }
  function restoreLocalGuestbook() {
    if (!storage || !storage.getGuestbook) return Promise.resolve();
    return storage.getGuestbook().then(function (list) {
      if (onlineRoomJoined()) return;   /* 그 사이 다시 방에 들어갔으면 원격 방명록을 우선 */
      state.guestbook = Array.isArray(list) ? list : [];
      renderGuestbook(); renderAdminGuest();
      if (state.screen === 'cafe' && state.entered) drawCafe();
      return state.guestbook;
    }).catch(function (e) { console.warn('[saengka] 로컬 방명록 복원', e); });
  }
  /* v5.9 · 전체 초기화·백업 불러오기처럼 로컬 저장소를 다시 읽은 뒤, 온라인 방에 있다면 로컬 방명록을 화면·원격에 노출하지 않는다 */
  function restoreOnlineGuestbookFromRoom() {
    try {
      var O = window.SaengkaOnline;
      if (!onlineRoomJoined() || !O) return false;
      var raw = O.getRoomGuestbook ? O.getRoomGuestbook() : [];
      state.guestbook = normalizeRemoteGuestbook(raw);
      renderGuestbook(); renderAdminGuest();
      return true;
    } catch (e) { return false; }
  }
  function applyOnlineToppers(list) {
    state.visitor.cakeToppers = normalizePlacedToppers(list);
    scheduleVisitorSave(120);
    if (!el('guestbookModal').classList.contains('hidden')) renderCakeToppers();
    if (state.screen === 'cafe' && state.entered) drawCafe();
  }
  function pushOnlineGuestbook() {
    if (window.SaengkaOnline && window.SaengkaOnline.getStatus().joined) window.SaengkaOnline.pushGuestbook(state.guestbook);
  }
  function pushOnlineToppers() {
    if (window.SaengkaOnline && window.SaengkaOnline.getStatus().joined) window.SaengkaOnline.pushToppers(state.visitor.cakeToppers || []);
  }
  function syncOnlineBody() {
    /* 온라인 모달도 .modal 이므로 body.modal-open 자동 적용 — 별도 처리 없음 */
  }

  /* ─────────────────────────────────────────────
     18. 이벤트 바인딩 & 초기화
     ───────────────────────────────────────────── */
  function bindSfEvents() {
    var canvas = el('storefrontCanvas');
    if (canvas) {
      canvas.addEventListener('pointerdown', function (e) {
        if (state.screen !== 'entrance' || sf.busy) return;
        var rect = canvas.getBoundingClientRect();
        var x = e.clientX - rect.left, y = e.clientY - rect.top;
        var hit = sf.hit;
        if (hit && x >= hit.x - 10 && x <= hit.x + hit.w + 10 && y >= hit.y - 10 && y <= hit.y + hit.h + 10) {
          startStorefrontEnter();
        }
      });
      canvas.addEventListener('pointermove', function (e) {
        if (state.screen !== 'entrance') return;
        var rect = canvas.getBoundingClientRect();
        var x = e.clientX - rect.left, y = e.clientY - rect.top;
        var hit = sf.hit;
        var over = hit && x >= hit.x - 4 && x <= hit.x + hit.w + 4 && y >= hit.y - 4 && y <= hit.y + hit.h + 4;
        canvas.style.cursor = over ? 'pointer' : 'default';
        canvas.dataset.doorHover = over ? '1' : '0';
      });
    }
  }

  function bindV2Events() {
    // 아바타 꾸미기 화면
    el('avatarBackBtn').addEventListener('click', backFromAvatar);
    el('avatarEnterBtn').addEventListener('click', confirmAvatar);
    el('avatarTicketLink').addEventListener('click', openTicketModal);
    el('avatarNick').addEventListener('input', function () {
      state.visitor.nickname = (el('avatarNick').value || '').slice(0, 12);
      scheduleVisitorSave(220);
      updateCafeHeader();
      if (window.SaengkaOnline && window.SaengkaOnline.refreshMe) window.SaengkaOnline.refreshMe();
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
    /* v3.8 · 등신대 기념샷 편집: 대상 선택 · 크기 슬라이더 · 위치 초기화 · 미리보기 드래그 */
    el('standeeEditorScale').addEventListener('input', function () { setStandeeZoom(el('standeeEditorScale').value); });
    el('standeeResetPosBtn').addEventListener('click', resetStandeePositions);
    if (el('groupShotToggle')) el('groupShotToggle').addEventListener('click', onGroupShotToggle);
    bindStandeePreviewDrag();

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

    // NPC 캐릭터 · 대사
    for (var ni = 0; ni < 2; ni++) {
      (function (i) {
        el('npcImgUpload' + i).addEventListener('change', function (e) { onNpcImageUpload(e, i); });
        el('npcImgReset' + i).addEventListener('click', function () { resetNpcImage(i); });
        el('npcSave' + i).addEventListener('click', function () { saveNpcFromForm(i); });
        /* v3.2 · 등신대 전용 이미지 · 크기 슬라이더 */
        el('standeeImgUpload' + i).addEventListener('change', function (e) { onStandeeImageUpload(e, i); });
        el('standeeImgReset' + i).addEventListener('click', function () { resetStandeeImage(i); });
        el('standeeScale' + i).addEventListener('input', function () { onStandeeScaleInput(i); });
        el('standeeScale' + i).addEventListener('change', function () { onStandeeScaleChange(i); });
      })(ni);
    }
    /* v3.2 · 캐릭터 1명만 / 2명 함께 */
    $$('#adminCharModeSec .char-mode-btn').forEach(function (b) {
      b.addEventListener('click', function () { setCharCount(Number(b.dataset.charCount)); });
    });

    // 카페 맵
    bindCafeEvents();
  }

  async function reloadState() {
    var meta = await storage.getMeta();
    var gallery = await storage.getGallery();
    var guestbook = await storage.getGuestbook();
    var visitor = await storage.getVisitor();
    state.meta = normalizeMeta(meta);
    /* v5.4 · 백업 복원 등으로 다시 읽은 meta 에도 직접 고른 개인 테마가 있으면 우선 적용 */
    var reloadThemeOverride = readThemeOverride();
    if (reloadThemeOverride) state.meta.theme = reloadThemeOverride;
    state.gallery = gallery;
    state.guestbook = guestbook;
    state.visitor = normalizeVisitor(visitor);
  }

  function renderAll() {
    renderEntrance();
    renderInvite();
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
    renderAdminNpc();
    renderAdminSignboard();
    updateUsage();
    renderBgOptions();
    updateCakeUi();
    renderCookieOption();
    applyCharLabels();
    preloadCakeToppers();
    renderAvatarOptions();
    syncAvatarNickInput();
    drawTopAvatar();
    renderGroupShotList();
    updateCafeHeader();
    if (state.tab === 'yejeol' && state.screen === 'cafe') renderPhotoStage();
    if (state.screen === 'cafe' && state.entered) { cafeEnsureSize(); drawCafe(); drawMinimap(); }
  }

  function bindEvents() {
    // 입구(외관)
    bindSfEvents();
    el('enterBtn').addEventListener('click', startStorefrontEnter);

    // 초대장
    el('inviteTicketBtn').addEventListener('click', openTicketModal);
    el('inviteEnterBtn').addEventListener('click', onInviteEnter);
    el('inviteBackBtn').addEventListener('click', function () { showScreen('entrance'); });

    // 티켓 시트
    el('ticketCloseBtn').addEventListener('click', closeTicketModal);
    el('ticketModal').addEventListener('click', function (e) { if (e.target === el('ticketModal')) closeTicketModal(); });
    el('ticketForm').addEventListener('submit', issueTicket);
    el('ticketSaveAgainBtn').addEventListener('click', redownloadTicket);
    el('enterCafeBtn').addEventListener('click', onTicketEnter);
    el('skipTicketBtn').addEventListener('click', onTicketEnter);
    el('reissueTicketBtn').addEventListener('click', showTicketForm);

    // 상단 플로팅 아이콘
    el('themeCycleBtn').addEventListener('click', function () { toggleThemePop(el('themeCycleBtn')); });
    if (el('sfThemeBtn')) el('sfThemeBtn').addEventListener('click', function () { toggleThemePop(el('sfThemeBtn')); });
    /* v3.5 · 테마 팝업 — 바깥 영역 탭/클릭 시 닫힘 */
    document.addEventListener('pointerdown', function (e) {
      if (!themePopOpen) return;
      var t = e.target;
      if (t && t.closest && (t.closest('#themePop') || t.closest('#themeCycleBtn') || t.closest('#sfThemeBtn'))) return;
      closeThemePop();
    }, true);
    el('adminBtn').addEventListener('click', openAdmin);

    // 구역 모달
    bindZoneModals();
    // v4.0 · 유튜브 스크린 모달 · 미니 플레이어 · 관리 설정
    bindYoutubeEvents();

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

    // 키보드 ESC
    document.addEventListener('keydown', function (e) {
      if (themePopOpen && e.key === 'Escape') { closeThemePop(); e.preventDefault(); return; }
      if (!el('lightbox').classList.contains('hidden')) {
        if (e.key === 'Escape') { closeLightbox(); e.preventDefault(); }
        else if (e.key === 'ArrowLeft') { stepLightbox(-1); e.preventDefault(); }
        else if (e.key === 'ArrowRight') { stepLightbox(1); e.preventDefault(); }
        return;
      }
      if (e.key === 'Escape') {
        if (el('luckyDetailModal') && !el('luckyDetailModal').classList.contains('hidden')) closeLuckyDetail();
        else if (el('perkDetailModal') && !el('perkDetailModal').classList.contains('hidden')) closePerkDetail();
        else if (el('youtubeModal') && !el('youtubeModal').classList.contains('hidden')) closeYoutubeModal();
        else if (ZONE_MODAL_IDS.some(function (id) { return !el(id).classList.contains('hidden'); })) closeZoneModal();
        else if (!el('ticketModal').classList.contains('hidden')) closeTicketModal();
        else if (!el('adminModal').classList.contains('hidden')) closeAdmin();
        else if (!el('standeeModal').classList.contains('hidden')) closeModal(el('standeeModal'));
      }
    });
    bindV2Events();

    // 주문·특전
    el('orderBtn').addEventListener('click', placeOrder);
    el('cookieOptBtn').addEventListener('click', function () {
      state.order.cookie = state.order.cookie === false;
      renderCookieOption();
      renderOrderPreview();
    });
    /* v3.5 · 주문 미리보기 — 음료 한 모금 / 쿠키 한 입 */
    if (el('cupPreviewBtn')) el('cupPreviewBtn').addEventListener('click', onPreviewDrinkTap);
    if (el('cookiePreviewBtn')) el('cookiePreviewBtn').addEventListener('click', onPreviewCookieTap);

    // v3.2 · 카페 음료 · 쿠키 도크 (한 모금 / 한 입)
    el('snackDrinkBtn').addEventListener('click', onSnackDrink);
    el('snackCookieBtn').addEventListener('click', onSnackCookie);

    // v3.2 · 케이크 토퍼 조작 (크기 · 기울기 · 빼기 · 초기화)
    el('topperScale').addEventListener('input', function () { updateSelectedTopper({ scale: clamp(Math.round(Number(this.value)), 60, 160) }); });
    el('topperRot').addEventListener('input', function () { updateSelectedTopper({ rot: clamp(Math.round(Number(this.value)), -30, 30) }); });
    el('topperScale').addEventListener('change', function () { saveVisitor().catch(function () {}); });
    el('topperRot').addEventListener('change', function () { saveVisitor().catch(function () {}); });
    el('topperRemoveBtn').addEventListener('click', removeSelectedTopper);
    el('topperResetBtn').addEventListener('click', resetCakeToppers);

    // 럭드
    el('drawBtn').addEventListener('click', drawLucky);
    el('foilEnvelope').addEventListener('click', drawLucky);

    // 예절샷
    el('photoUpload').addEventListener('change', onPhotoUpload);
    el('photoResetBtn').addEventListener('click', resetPhoto);
    el('photoSaveBtn').addEventListener('click', saveYejeolShot);
    el('photoScale').addEventListener('input', function () {
      var ly = photoActiveLayer(); if (!ly) return;
      ly.scale = Number(el('photoScale').value);
      el('photoScaleOut').textContent = ly.scale + '%';
      applyPhotoTransform();
    });
    el('photoRotate').addEventListener('input', function () {
      var ly = photoActiveLayer(); if (!ly) return;
      ly.rot = Number(el('photoRotate').value);
      el('photoRotateOut').textContent = ly.rot + '°';
      applyPhotoTransform();
    });
    el('photoOpacity').addEventListener('input', function () {
      var ly = photoActiveLayer(); if (!ly) return;
      ly.opacity = Number(el('photoOpacity').value);
      el('photoOpacityOut').textContent = ly.opacity + '%';
      applyPhotoTransform();
    });
    bindPhotoDrag();
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(function () {
        if (state.tab === 'yejeol' && state.screen === 'cafe') applyPhotoTransform();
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
    el('guestPrevBtn').addEventListener('click', function () { stepGuestPage(-1); });
    el('guestNextBtn').addEventListener('click', function () { stepGuestPage(1); });
    el('guestMsg').addEventListener('input', function () {
      el('guestMsgCount').textContent = String(el('guestMsg').value.length);
    });

    // 관리 모드
    el('adminCloseBtn').addEventListener('click', closeAdmin);
    el('adminModal').addEventListener('click', function (e) { if (e.target === el('adminModal')) closeAdmin(); });
    el('saveMetaBtn').addEventListener('click', saveMetaFromForm);
    el('signboardImgUpload').addEventListener('change', onSignboardImageUpload);
    el('signboardImgReset').addEventListener('click', resetSignboardImage);
    if (el('fSignboardText')) {
      el('fSignboardText').addEventListener('input', onSignboardTextInput);
      el('fSignboardText').addEventListener('blur', commitSignboardTextInput);
    }
    $$('#themeOptions button').forEach(function (b) {
      b.addEventListener('click', function () {
        applyTheme(b.dataset.themeBtn, true);
        if (state.tab === 'yejeol') renderPhotoStage();
        toast('테마를 바꿨어요 · ' + THEME_LABELS[b.dataset.themeBtn]);
      });
    });
    // v3.2 · 굿즈 · 전프레 · 럭드 · 쿠키 · 토퍼 · 포토존 배경 관리
    el('addHolderBtn').addEventListener('click', function () {
      state.meta.holders = holdersList().concat([{ id: 'holder-' + Date.now(), name: '새 컵홀더', img: '' }]);
      saveMetaNow(); afterGoodsChange(); toast('새 컵홀더를 추가했어요!');
    });
    el('addPerkBtn').addEventListener('click', function () {
      state.meta.perks = perksList().concat([{ id: 'perk-' + Date.now(), name: '새 특전', tag: '특전', grade: '기본', dynamic: false, img: '' }]);
      saveMetaNow(); afterGoodsChange(); toast('새 전프레를 추가했어요!');
    });
    el('addLuckyBtn').addEventListener('click', function () {
      state.meta.luckyItems = luckyItems().concat([{ id: 'lucky-' + Date.now(), name: '새 럭드 굿즈', grade: 'N', img: '' }]);
      saveMetaNow(); afterGoodsChange(); toast('새 럭드 굿즈를 추가했어요!');
    });
    el('cookieImgUpload').addEventListener('change', onCookieImgUpload);
    el('cookieImgReset').addEventListener('click', function () {
      state.meta.cookieImg = ''; saveMetaNow(); afterGoodsChange(); renderCookieOption();
      toast('기본 하트 쿠키로 되돌렸어요.');
    });
    el('topperUpload').addEventListener('change', onTopperUploadFile);
    el('topperResetAll').addEventListener('click', resetToppersAll);
    el('photoBgUpload').addEventListener('change', onPhotoBgAdd);
    el('photoBgResetAll').addEventListener('click', resetPhotoBgsAll);
    /* v5.6 · 럭키드로우·특전 이미지 저장 허용 토글 + 특전 상세 모달 */
    if (el('fAllowRewardDownload')) el('fAllowRewardDownload').addEventListener('change', onRewardDownloadToggle);
    if (el('perkDetailCloseBtn')) el('perkDetailCloseBtn').addEventListener('click', closePerkDetail);
    if (el('perkDetailModal')) el('perkDetailModal').addEventListener('click', function (e) { if (e.target === el('perkDetailModal')) closePerkDetail(); });
    /* v5.7 · 럭키드로우 수집 도감 상세 모달 */
    if (el('luckyDetailCloseBtn')) el('luckyDetailCloseBtn').addEventListener('click', closeLuckyDetail);
    if (el('luckyDetailModal')) el('luckyDetailModal').addEventListener('click', function (e) { if (e.target === el('luckyDetailModal')) closeLuckyDetail(); });

    el('galleryUpload').addEventListener('change', onGalleryUpload);
    el('exportBtn').addEventListener('click', exportBackup);
    el('importFile').addEventListener('change', onImportFile);
    $$('#adminModal .admin-tab').forEach(function (b) {
      b.addEventListener('click', function () { switchAdminTab(b.dataset.adminTab); });
    });
    $$('#adminModal .admin-subtab').forEach(function (b) {
      b.addEventListener('click', function () { switchNpcSub(Number(b.dataset.npcSub)); });
    });
    var resetBtn = el('resetAllBtn');
    if (resetBtn) resetBtn.addEventListener('click', onResetAllClick);

    /* v3.5 · 다국어 전환 시 동적 UI(초대장·외관 배너·주문 미리보기·구역 라벨 등) 재렌더 */
    window.addEventListener('saengka:langchange', function () {
      renderEntrance();
      renderInvite();
      renderDrinks(); renderHolders(); renderShelf();
      renderProbList(); renderDex();
      updateTicketModalLabels();
      renderCookieOption(); updateOrderCta(); renderOrderPreview();
      updateCakeUi(); updateUsage();
      if (yt.mode === 'mini') updateYoutubeMini();
      if (yt.mode === 'modal') { renderYoutubeModal(); if (yt.iframe) yt.iframe.title = youtubeTitleText(); }
      if (state.screen === 'cafe' && state.entered) { cafe._uiKey = ''; cafeSyncZoneUi(); }
      if (themePopOpen) renderThemePopList();
    });

    window.addEventListener('resize', function () {
      if (themePopOpen) closeThemePop();
      if (state.screen === 'entrance') { sfEnsureSize(); sfBuildStatic(); }
      if (state.tab === 'yejeol' && state.screen === 'cafe') applyPhotoTransform();
    });
  }

  /* v5.5 · 온라인 presence 에 내 음료·쿠키·말풍선 상태를 함께 전달 (동일 값이면 online.js 가 쓰기 스킵) */
  function buildOnlineMe() {
    var held = currentHeldDrink();
    var last = lastOrder();
    var cons = syncConsumption();
    var cookie = !!(last && last.cookie && cons && cons.cookie > 0);
    var pb = cafe.player && cafe.player.bubble;
    var bubble = '', bubbleAt = 0;
    if (pb && pb.until > cafe.time && pb.text) {
      if (!pb.bubbleAt) pb.bubbleAt = Date.now();
      bubble = String(pb.text).slice(0, 60); bubbleAt = pb.bubbleAt;
    }
    return {
      nick: (state.visitor.nickname || '').trim() || '손님',
      avatar: normalizeAvatar(state.visitor.avatar),
      drink: held ? held.drink : '',
      cookie: cookie,
      bubble: bubble,
      bubbleAt: bubbleAt
    };
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (!/^https?:$/.test(location.protocol)) return;
    var doRegister = function () {
      /* v4.1 · updateViaCache: 'none' — sw.js 자체도 항상 네트워크에서 새 버전 확인 */
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(function (err) {
        console.warn('[saengka] Service Worker 등록 실패:', err && err.message);
      });
    };
    if (document.readyState === 'complete') doRegister();
    else window.addEventListener('load', doRegister);
  }

  var pixelFontsReady = false;
  function ensurePixelFonts() {
    if (pixelFontsReady) return Promise.resolve();
    if (!document.fonts || !document.fonts.load) { pixelFontsReady = true; return Promise.resolve(); }
    var jobs = [];
    try {
      jobs.push(document.fonts.load('11px Galmuri11', '가나다'));
      jobs.push(document.fonts.load('800 11px Galmuri11', '가나다'));
      jobs.push(document.fonts.load('9px Galmuri9', '가나다'));
      jobs.push(document.fonts.load('700 9px Galmuri9', '가나다'));
      jobs.push(document.fonts.load('7px Galmuri7', '가나다'));
      jobs.push(document.fonts.load('700 7px Galmuri7', '가나다'));
      jobs.push(document.fonts.load('700 26px Galmuri11', '가나다'));
      jobs.push(document.fonts.load('800 38px Galmuri11', '가나다'));
      jobs.push(document.fonts.load('700 24px Galmuri9', '가나다'));
      jobs.push(document.fonts.load('800 24px Galmuri9', '가나다'));
    } catch (e) {}
    return Promise.all(jobs).then(function () {
      pixelFontsReady = true;
      if (state.screen === 'entrance') sfBuildStatic();
      if (cafe.bgReady) cafeBuildBackground();
      drawTopAvatar();
      if (state.screen === 'entrance') drawStorefront(performance.now());
    }).catch(function () { pixelFontsReady = true; });
  }

  async function init() {
    try {
      storage = await SaengkaDB.init();
      var meta = await storage.getMeta();
      var gallery = await storage.getGallery();
      var guestbook = await storage.getGuestbook();
      var visitor = await storage.getVisitor();

      /* v5.2 · 구버전(v4.x 이하 · v5.0/v5.1) 브라우저 저장 데이터 자동 정리 — LOCAL_CLEAN_V 마커가 없을 때 한 번만
         · 삭제된 28장 경로를 참조하는 전시·NPC·등신대·토퍼·럭드 → 제거/공란
         · 기본값으로 남아 있던 구버전 개인 캐릭터 이름 문구 → 최애 생일카페 / 캐릭터 1 / 캐릭터 2
         · data:image 로 직접 올린 사진은 그대로 보존 */
      try {
        if (SaengkaDB.cleanLegacyLocalStorage) SaengkaDB.cleanLegacyLocalStorage();
        if (meta && SaengkaDB.migrateLegacyData && meta.localCleanV !== SaengkaDB.LOCAL_CLEAN_V) {
          var cleaned = SaengkaDB.migrateLegacyData({ meta: meta, gallery: gallery, guestbook: guestbook, visitor: visitor });
          if (cleaned.changed) {
            meta = cleaned.meta; gallery = cleaned.gallery; guestbook = cleaned.guestbook; visitor = cleaned.visitor;
            await storage.saveMeta(meta);
            await storage.replaceGallery(gallery);
            await storage.replaceGuestbook(guestbook);
            if (visitor) await storage.saveVisitor(visitor);
          }
        }
      } catch (eMig) { console.warn('[saengka] 구버전 데이터 정리', eMig); }

      if (!meta) {
        /* v3.2 · 첫 실행부터 모든 신규 필드를 포함한 기본 meta 저장 */
        meta = normalizeMeta(null);
        meta.localCleanV = SaengkaDB.LOCAL_CLEAN_V;
        await storage.saveMeta(meta);
        notifyOnlineMeta();
        var now = Date.now();
        await storage.replaceGallery(DEFAULT_GALLERY.map(function (g, i) {
          return Object.assign({ addedAt: now - (DEFAULT_GALLERY.length - i) * 60000, custom: false }, g);
        }));
        await storage.replaceGuestbook(DEFAULT_GUESTBOOK);
        gallery = await storage.getGallery();
        guestbook = await storage.getGuestbook();
      }

      state.meta = normalizeMeta(meta);
      /* v5.4 · 새로고침해도 내가 직접 고른 개인 테마 우선 적용 */
      var initThemeOverride = readThemeOverride();
      if (initThemeOverride) state.meta.theme = initThemeOverride;
      state.gallery = gallery;
      state.guestbook = guestbook;
      state.visitor = normalizeVisitor(visitor);
      syncConsumption();
      normalizePhotoSelection();
      /* v3.1 이하 저장값도 v3.2 기본 필드가 채워진 정규화 meta 로 저장 (백업 누락 방지) */
      storage.saveMeta(state.meta).catch(function (e) { console.warn(e); });

      applyTheme(state.meta.theme, false);
      buildNpcs();
      applyCharLabels();
      bindEvents();
      renderAll();
      showScreen('entrance');
      preloadNekonin();
      ensurePixelFonts();
      sfEnsureImages().then(function () { if (state.screen === 'entrance') sfBuildStatic(); });
      registerServiceWorker();
      /* v5.0 · online.js 연결 (실패해도 로컬 모드로 100% 동작) */
      if (window.SaengkaOnline) {
        try {
          window.SaengkaOnline.init({
            getMeta: function () { return state.meta; },
            applyMeta: applyOnlineMeta,
            getGallery: function () { return state.gallery || []; },
            applyGallery: applyOnlineGallery,
            getGuestbook: function () { return state.guestbook; },
            applyGuestbook: applyOnlineGuestbook,
            onRoom: onOnlineRoomChange,
            getToppers: function () { return state.visitor.cakeToppers || []; },
            applyToppers: applyOnlineToppers,
            getMe: buildOnlineMe,
            getPos: function () { var p = cafe.player; return { x: p.x, y: p.y, dir: p.dir || 'down' }; },
            onPeers: onOnlinePeers,
            onStatus: syncAdminAccess,
            toast: function (msg, ms) { toast(msg, ms); },
            renderGroupShot: renderGroupShotList
          });
          window.SaengkaOnline.boot();
          syncAdminAccess();
        } catch (e) { console.warn('[saengka] online boot', e); }
      }

      window.__saengka = {
        state: state, storage: storage, cafe: cafe, sf: sf,
        cafeConfig: { W: CAFE_W, H: CAFE_H, AW: CAFE_AW, AH: CAFE_AH, ART: ART, ZONES: CAFE_ZONES, SOLIDS: CAFE_SOLIDS, BOUNDS: CAFE_BOUNDS, START: CAFE_START, SEATS: CAFE_SEATS, TABLES: CAFE_TABLES, BOARD: CAFE_BOARD, FLOOR_PARTS: CAFE_FLOOR_PARTS, TABLE_CELL: CAFE_GRID, PLAYER_R: CAFE_PLAYER_R },
        wrapWords: wrapWords,
        cafeBoardHit: cafeBoardHit,
        cafeHits: cafeHits,
        cafeFindPath: cafeFindPath,
        getAvatarSprite: getAvatarSprite,
        drawAvatarAt: drawAvatarAt,
        NEKONIN_SPECIES: NEKONIN_SPECIES,
        isNekoninId: isNekoninId,
        preloadNekonin: preloadNekonin,
        normalizeAvatar: normalizeAvatar,
        drawInviteAvatar: drawInviteAvatar,
        buildTicketCanvas: buildTicketCanvas,
        buildStandeePhotoCanvas: buildStandeePhotoCanvas,
        openAvatarScreen: openAvatarScreen,
        openStandeePhoto: openStandeePhoto,
        shotStandeePhoto: shotStandeePhoto,
        getStandeeEdit: function () { return standeeEdit; },
        standeeEditTargets: standeeEditTargets,
        renderStandeeTargets: renderStandeeTargets,
        resetStandeeEdit: resetStandeeEdit,
        setStandeeTarget: setStandeeTarget,
        setStandeeZoom: setStandeeZoom,
        resetStandeePositions: resetStandeePositions,
        standeeAspect: standeeAspect,
        computeStandeeLayout: computeStandeeLayout,
        enterCafe: enterCafe,
        goHome: goHome,
        showScreen: showScreen,
        openZoneModal: openZoneModal,
        closeZoneModal: closeZoneModal,
        startStorefrontEnter: startStorefrontEnter,
        sfBuildStatic: sfBuildStatic,
        cafeBuildBackground: cafeBuildBackground,
        drawCafe: drawCafe,
        renderEntrance: renderEntrance,
        renderInvite: renderInvite,
        renderAdminSignboard: renderAdminSignboard,
        saveMetaNow: saveMetaNow,
        applyCharMode: applyCharMode,
        npcSrc: npcSrc,
        drawMinimap: drawMinimap,
        /* v3.2 */
        drawPhotoBg: drawPhotoBg,
        photoBgList: photoBgList,
        cakeToppers: cakeToppers,
        holdersList: holdersList,
        perksList: perksList,
        luckyItems: luckyItems,
        topperSprites: topperSprites,
        getTopperSprite: getTopperSprite,
        renderCakeToppers: renderCakeToppers,
        renderSnackDock: renderSnackDock,
        syncConsumption: syncConsumption,
        applyCharMode: applyCharMode,
        applyCharLabels: applyCharLabels,
        standeeSrc: standeeSrc,
        standeeScale: standeeScale,
        preloadCakeToppers: preloadCakeToppers,
        /* v3.3 */
        signboardSrc: signboardSrc,
        sfReloadImages: sfReloadImages,
        renderInviteEmblem: renderInviteEmblem,
        renderGuestbook: renderGuestbook,
        stepGuestPage: stepGuestPage,
        guestPageCount: guestPageCount,
        GUEST_PER_PAGE: GUEST_PER_PAGE,
        drawStorefront: drawStorefront,
        startSfLoop: startSfLoop,
        /* v3.4 */
        signboardTextVal: signboardTextVal,
        notifySignboardText: function () { if (sf.layout) drawStorefront(performance.now()); },
        THEMES: THEMES, ART_THEME: ART_THEME, SF_IMG: SF_IMG,
        sfLayout: sfLayout, themeBgCanvas: themeBgCanvas, partImage: partImage,
        sfTintedBuilding: sfThemeBuilding, sfTintedFrame: sfThemeFrame, sfFitSignText: sfFitSignText,
        sfRecolorStorefront: sfRecolorStorefront, sfRecolorFrameCanvas: sfRecolorFrameCanvas,
        sfThemeBuilding: sfThemeBuilding, sfThemeFrame: sfThemeFrame,
        orderPreview: orderPreview, renderOrderPreview: renderOrderPreview, updateOrderCta: updateOrderCta,
        previewPurchased: previewPurchased, PREVIEW_LOCK_MSG: PREVIEW_LOCK_MSG,
        toggleThemePop: toggleThemePop, closeThemePop: closeThemePop, THEME_LABELS: THEME_LABELS,
        /* v4.0 · 유튜브 스크린 / BGM */
        CAFE_YT: CAFE_YT, CAFE_STANDEE: CAFE_STANDEE,
        cafeYoutubeHit: cafeYoutubeHit,
        youtubeParse: youtubeParse,
        youtubeInfo: youtubeInfo,
        youtubeTitleText: youtubeTitleText,
        openYoutubeModal: openYoutubeModal,
        closeYoutubeModal: closeYoutubeModal,
        youtubeToMini: youtubeToMini,
        youtubeReopenModal: youtubeReopenModal,
        youtubeToggleMiniExpand: youtubeToggleMiniExpand,
        youtubeStop: youtubeStop,
        getYt: function () { return yt; },
        saveYoutubeSetting: saveYoutubeSetting,
        clearYoutubeSetting: clearYoutubeSetting,
        renderAdminYoutube: renderAdminYoutube,
        /* v5.0 · 온라인 함께하기 · 단체샷 */
        getPeerViews: function () { return peerViews; },
        getGroupShot: function () { return groupShot; },
        onOnlinePeers: onOnlinePeers,
        renderGroupShotList: renderGroupShotList,
        applyOnlineMeta: applyOnlineMeta,
        applyOnlineGallery: applyOnlineGallery,
        applyOnlineGuestbook: applyOnlineGuestbook,
        onOnlineRoomChange: onOnlineRoomChange,
        restoreLocalGuestbook: restoreLocalGuestbook,
        restoreOnlineGuestbookFromRoom: restoreOnlineGuestbookFromRoom,
        normalizeRemoteGuestbook: normalizeRemoteGuestbook,
        applyOnlineToppers: applyOnlineToppers,
        /* v5.5 */
        onlineGuestLocked: onlineGuestLocked,
        syncAdminAccess: syncAdminAccess,
        syncNpcsFromMeta: syncNpcsFromMeta,
        npcTalk: npcTalk,
        cafeNpcAt: cafeNpcAt,
        cafeInViewport: cafeInViewport,
        seatDirOf: seatDirOf,
        sitDownOnSeat: sitDownOnSeat,
        standUpFromSeat: standUpFromSeat,
        buildOnlineMe: buildOnlineMe,
        galleryDataSig: galleryDataSig,
        notifyOnlineGallery: notifyOnlineGallery,
        shrinkDataUrlToMaxChars: shrinkDataUrlToMaxChars,
        GALLERY_SAFE_CHARS: GALLERY_SAFE_CHARS,
        openAdmin: openAdmin,
        notifyOnlinePresence: notifyOnlinePresence,
        guestbookSigOf: guestbookSigOf,
        LUCKY_GRADE_PROB: LUCKY_GRADE_PROB,
        MAX_PHOTO_BGS: MAX_PHOTO_BGS,
        /* v5.6 · 예절샷 멀티 레이어 */
        MAX_PHOTO_LAYERS: MAX_PHOTO_LAYERS,
        photoLayers: photoLayers,
        photoActiveLayer: photoActiveLayer,
        selectPhotoLayer: selectPhotoLayer,
        deletePhotoLayer: deletePhotoLayer,
        resetPhoto: resetPhoto,
        buildYejeolShotCanvas: buildYejeolShotCanvas,
        applyPhotoTransform: applyPhotoTransform,
        /* v5.6 · 럭키드로우 · 특전 이미지 다운로드 허용 */
        rewardDownloadAllowed: rewardDownloadAllowed,
        buildLuckyCardCanvas: buildLuckyCardCanvas,
        saveLuckyResultPng: saveLuckyResultPng,
        downloadPerkImage: downloadPerkImage,
        openPerkDetail: openPerkDetail,
        /* v5.7 · 럭키드로우 원본 저장 가드 + 수집 도감 상세 모달 */
        downloadLuckyImage: downloadLuckyImage,
        openLuckyDetail: openLuckyDetail,
        closeLuckyDetail: closeLuckyDetail,
        refreshRewardDownloadUi: refreshRewardDownloadUi,
        onRewardDownloadToggle: onRewardDownloadToggle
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

/* ════════════════════════════════════════════════════════════
   v5.0 · 저장 방지(꾹 누르기·우클릭·드래그 저장 차단) — SaengkaProtect
   · 이미지·캔버스: user-select:none · -webkit-touch-callout:none · -webkit-user-drag:none
   · 모든 <img> 에 draggable="false" 자동 부여 (동적 이미지 포함 · MutationObserver)
   · contextmenu(우클릭/롱프레스 메뉴) · dragstart 차단 — 단, input · textarea · contenteditable 은 예외
   · 사진 컨테이너(갤러리 액자 · 티켓 미리보기 · 등신대 미리보기 · 포토존) 위에
     투명 보호층(.img-protect-layer)을 덮어 일반 <img> 터치를 차단 (pointer-events: none 아님)
   · canvas(카페 맵·외관)와 조이스틱 터치는 가로채지 않는다 — 이동·터치 100% 유지
   · 저장 버튼(다운로드)은 canvas.toBlob → <a download> 라서 보호층과 무관하게 그대로 동작
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var OVERLAY_SEL = '.frame, .ticket-preview-wrap, .standee-preview-wrap, .photo-stage';
  function isEditable(t) {
    if (!t || t.nodeType !== 1) return false;
    var tag = (t.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
    if (t.isContentEditable) return true;
    try { if (t.closest && t.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]')) return true; } catch (e) {}
    return false;
  }
  function markImg(img) {
    if (!img || img.nodeType !== 1) return;
    try {
      if (img.getAttribute('draggable') !== 'false') img.setAttribute('draggable', 'false');
      if (img.draggable !== false) img.draggable = false;
    } catch (e) {}
  }
  function addOverlay(box) {
    if (!box || box.nodeType !== 1) return;
    if (box.classList && box.classList.contains('gallery-empty')) return;
    var has = false;
    for (var i = 0; i < box.children.length; i++) {
      if (box.children[i].classList && box.children[i].classList.contains('img-protect-layer')) { has = true; break; }
    }
    if (has) { box.classList.add('img-protect'); return; }
    var layer = document.createElement('span');
    layer.className = 'img-protect-layer' + (box.classList.contains('photo-stage') ? ' low' : '');
    layer.setAttribute('aria-hidden', 'true');
    box.appendChild(layer);
    box.classList.add('img-protect');
  }
  function scan(root) {
    var scope = (root && root.nodeType === 1) ? root : document;
    if (!scope || !scope.querySelectorAll) return;
    if (scope.tagName === 'IMG') markImg(scope);
    var imgs = scope.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) markImg(imgs[i]);
    if (scope.matches && scope.matches(OVERLAY_SEL)) addOverlay(scope);
    var boxes = scope.querySelectorAll(OVERLAY_SEL);
    for (var j = 0; j < boxes.length; j++) addOverlay(boxes[j]);
  }

  /* 우클릭 · 길게 누르기 메뉴 차단 (입력창은 예외) */
  document.addEventListener('contextmenu', function (e) {
    if (isEditable(e.target)) return;
    e.preventDefault();
  }, true);

  /* 이미지/링크 드래그 저장 차단 (입력창 · 파일 선택은 예외) */
  document.addEventListener('dragstart', function (e) {
    if (isEditable(e.target)) return;
    e.preventDefault();
  }, true);

  /* 일반 영역 텍스트 선택 드래그 방지 (입력창 · contenteditable 은 예외) — 카페 제목 등 복사 실수 방지 */
  document.addEventListener('selectstart', function (e) {
    if (isEditable(e.target)) return;
    if (e.target && e.target.nodeType === 1 && e.target.closest && e.target.closest('.text-input, input, textarea, [contenteditable]')) return;
    e.preventDefault();
  }, true);

  /* 동적으로 추가되는 이미지에도 draggable=false · 보호층 자동 적용 */
  function observe() {
    scan(document);
    if (typeof MutationObserver === 'undefined' || !document.body) return;
    var mo = new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === 'childList') {
          for (var j = 0; j < m.addedNodes.length; j++) {
            var n = m.addedNodes[j];
            if (n.nodeType === 1) scan(n);
          }
        } else if (m.type === 'attributes' && m.target && m.target.tagName === 'IMG') {
          if (m.target.getAttribute('draggable') !== 'false' || m.target.draggable !== false) markImg(m.target);
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['draggable'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', observe);
  else observe();

  window.SaengkaProtect = { scan: scan, markAll: function () { scan(document); } };
})();
