/* ════════════════════════════════════════════════════════════
   🎂 현우 ♡ 나기 온라인 기념 카페 — app.js  (v3.3 · 코지 도트 + 풀커스텀 확장)
   순수 바닐라 JS · 외부 라이브러리 0 · 무료 0원
   · 카페 외관(도트) → SSR 화이트 플래시 → 초대장 → 동물 아바타(도트 5종)
   · 풀스크린 + 카메라 추적 대형 카페 맵 (1600×1120 = 도트 400×280 @4x)
   · 현우·나기 NPC · 등신대 · 구역 모달 6곳 · 관리 모드
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ─────────────────────────────────────────────
     0. 상수 & 기본 데이터
     ───────────────────────────────────────────── */
  var THEMES = ['strawberry', 'retro', 'gallery'];
  var THEME_LABELS = { strawberry: '딸기 밀크', retro: '레트로 喫茶', gallery: '화이트 갤러리' };

  var SANS = '"Pretendard", "Noto Sans KR", "Noto Sans CJK KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  var SERIF = '"Gowun Batang", "Noto Serif KR", "Noto Serif CJK KR", "Nanum Myeongjo", Georgia, serif';
  var PIXF = '"Galmuri11", "Galmuri9", "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", sans-serif';
  var PIXF9 = '"Galmuri9", "Galmuri11", "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", sans-serif';
  var PIXF7 = '"Galmuri7", "Galmuri9", "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", sans-serif';

  var NPC_DEFAULT_SRC = {
    hyunwoo: 'assets/sd-hyunwoo-cutout.webp',
    nagi: 'assets/sd-nagi-uniform-cutout.webp'
  };
  var STANDEE_SRC = {
    hyunwoo: 'assets/hyunwoo-casual-cutout.webp',
    nagi: 'assets/nagi-uniform-cutout.webp'
  };
  /* v3.2 · 등신대 기본 크기(현우 100% · 나기 88%) — 키 차이 표현. 60~130% 범위 */
  var STANDEE_SCALE_MIN = 60, STANDEE_SCALE_MAX = 130;
  var DEFAULT_STANDEE_SCALE = [100, 88];
  var NPC_WAIT_MIN = 2.0, NPC_WAIT_MAX = 6.2;
  function npcWait() { return NPC_WAIT_MIN + Math.random() * (NPC_WAIT_MAX - NPC_WAIT_MIN); }

  var DEFAULT_NPCS = [
    { id: 'hyunwoo', name: '현우', img: '', standeeImg: '', standeeScale: 100, lines: [
      '와 줘서 고마워! 오늘 최고로 행복해 ♡',
      '와 줘서 진짜 고마워! 오늘 정말 특별한 날이야',
      '주문한 음료 맛있게 마셔~ ☕',
      '전프레 꼭 챙겨 가! 다 내 거야 ✦',
      '등신대랑 사진 한 장 찍자!'
    ] },
    { id: 'nagi', name: '나기', img: '', standeeImg: '', standeeScale: 88, lines: [
      '어서 와~ 같이 우리 기념일 축하해 줘! 🎂',
      '케이크 촛불 꺼 봐, 소원 빌어!',
      '럭드에서 대박 나길 바라 ♡',
      '포토월에서 예절샷 남겨 가!',
      '너랑 있으니까 더 즐겁다 ㅎㅎ'
    ] }
  ];

  var LEGACY_NPC_LINES = {
    '생일 축하해 줘서 진짜 고마워!': '와 줘서 진짜 고마워! 오늘 정말 특별한 날이야',
    '어서 와~ 같이 생일 축하해 줘! 🎂': '어서 와~ 같이 우리 기념일 축하해 줘! 🎂'
  };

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
        /* v3.1: 옛 기본 대사('생일 축하해...')는 기념 카페 톤으로 교체 */
        lines = lines.map(function (l) { return LEGACY_NPC_LINES[l] || l; });
        if (lines.length) o.lines = lines;
      }
    });
    return out;
  }

  var DEFAULT_META = {
    title: '현우 ♡ 나기 기념 카페',
    subtitle: 'HAPPY HYEONNA DAY, HYUNWOO & NAGI',
    dates: '2026.12.20 — 2027.01.03',
    host: '현나 기념 카페 준비위원회',
    welcome: '현우와 나기의 소중한 날을 함께 축하하러 와 줘서 고마워요! 따뜻한 한 잔과 마음을 가득 담아 드릴게요 ♡',
    bannerLine: '함께 축하해, 우리의 현우 ♡ 나기',
    theme: 'strawberry',
    nextTicketNo: 1,
    signboardImg: ''
  };
  /* v3.1 · '생일 카페' → '기념 카페' 로 기본값이 바뀐 문구들 (저장된 값이 옛 기본값이면 새 기본값으로 마이그레이션) */
  var LEGACY_META_VALUES = {
    title: '현우 ♡ 나기 생일 카페',
    subtitle: 'HAPPY BIRTHDAY, HYUNWOO & NAGI',
    host: '현나 생카 준비위원회',
    welcome: '현우와 나기의 생일을 함께 축하하러 와 주셔서 고마워요! 따뜻한 한 잔과 마음을 가득 담아 드릴게요 ♡',
    bannerLine: '생일 축하해, 우리의 현우 ♡ 나기'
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
    { id: 'gb-demo-1', nickname: '하루', message: '현우야 나기야 기념일 축하해!! 올 한 해도 우리 곁에 있어 줘서 고마워 ♡', color: 'pink', createdAt: new Date(2026, 11, 24, 13, 10).getTime() },
    { id: 'gb-demo-2', nickname: '모모', message: '케이크 촛불 끄는 거 보고 나도 소원 빌었어요 ㅎㅎ 평생 다정하게!', color: 'blue', createdAt: new Date(2026, 11, 25, 18, 42).getTime() },
    { id: 'gb-demo-3', nickname: '린', message: '둘 다 축하해요~! 전프레 다 받아 갑니다 🍓💙', color: 'cream', createdAt: new Date(2026, 11, 26, 11, 5).getTime() },
    { id: 'gb-demo-4', nickname: '달빛', message: '밤하늘 3D 투샷 너무 예뻐요... 오늘 진짜 행복하자!', color: 'mint', createdAt: new Date(2026, 11, 27, 21, 30).getTime() }
  ];

  var DRINKS = [
    { id: 'americano', name: '아이스 아메리카노', price: 4500, emoji: '☕' },
    { id: 'strawberry', name: '딸기 라떼', price: 5500, emoji: '🍓' },
    { id: 'bluelemon', name: '블루 레몬에이드', price: 5500, emoji: '🍋' }
  ];

  /* ── v3.2 · 주최자 풀커스텀 기본 목록 (meta 에 저장 · JSON 백업 포함) ── */
  var HOLDERS = [
    { id: 'emblem', name: '손하트 원형', img: 'assets/emblem-heart.webp' },
    { id: 'sd', name: '냥이 & 토끼', img: 'assets/sd-cat-bunny.webp' }
  ];

  var PERKS = [
    { id: 'cupholder', name: '커스텀 컵홀더', tag: '컵홀더', grade: '기본', dynamic: true, img: '' },
    { id: 'photocard', name: '포토카드 2종', tag: '포토카드', grade: '기본', img: 'assets/id-hyunwoo.webp' },
    { id: 'postcard', name: '엽서 (셀카컷)', tag: '엽서', grade: '스페셜', img: 'assets/selfie-original.webp' },
    { id: 'sticker', name: '미니 스티커 SD', tag: '스티커', grade: '한정', img: 'assets/sd-hyunwoo.webp' }
  ];

  var LUCKY_GRADES = ['SSR', 'SR', 'R', 'N'];
  var LUCKY_GRADE_PROB = { SSR: 20, SR: 25, R: 30, N: 25 };
  var LUCKY_GRADE_LABELS = { SSR: '스페셜 등급', SR: '레어 등급', R: '레귤러 등급', N: '노멀 등급' };
  var LUCKY_ITEMS = [
    { id: 'p1', name: '3D 밤하늘 아크릴', grade: 'SSR', img: 'assets/night3d.webp' },
    { id: 'p2n', name: '핑크 나기 인형', grade: 'SSR', img: 'assets/doll-nagi.webp' },
    { id: 'p2h', name: '블루 현우 인형', grade: 'SSR', img: 'assets/doll-hyunwoo.webp' },
    { id: 'p3a', name: '냥이&토끼 포카', grade: 'SR', img: 'assets/sd-cat-bunny.webp' },
    { id: 'p3b', name: 'SD 듀오 포카', grade: 'SR', img: 'assets/sd-duo.webp' },
    { id: 'p4a', name: '4컷 키링 A', grade: 'R', img: 'assets/4cut-a.webp' },
    { id: 'p4b', name: '4컷 키링 B', grade: 'R', img: 'assets/4cut-b.webp' },
    { id: 'p5a', name: '앞치마 SD', grade: 'N', img: 'assets/sd-nagi-apron.webp' },
    { id: 'p5b', name: '현우 SD', grade: 'N', img: 'assets/sd-hyunwoo-600.webp' },
    { id: 'p5c', name: '교복 SD', grade: 'N', img: 'assets/sd-nagi-uniform.webp' }
  ];

  var DEFAULT_COOKIE_PRICE = 2500;
  var DEFAULT_CAKE_TOPPERS = [
    { id: 'hyunwoo', name: '현우', img: 'assets/sd-hyunwoo-cutout.webp' },
    { id: 'nagi', name: '나기', img: 'assets/sd-nagi-uniform-cutout.webp' }
  ];
  var MAX_CAKE_TOPPERS = 4;

  var PHOTO_BGS = [
    { id: 'banner', name: '현수막', kind: 'banner', img: '' },
    { id: 'night', name: '3D 밤하늘', kind: 'night', img: '' },
    { id: 'wall', name: '카페 벽면', kind: 'wall', img: '' }
  ];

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

  /* ── v2 · 기념 티켓 디자인 기본값 ── */
  var TICKET_DESIGN_DEFAULTS = {
    image: '',
    accent: '#E2708F',
    topLabel: 'HAPPY HYEONNA DAY, HYUNWOO & NAGI',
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
  var CAFE_SOLIDS = [
    { x: 52, y: 304, w: 456, h: 140, name: 'counter' },
    { x: 1348, y: 312, w: 208, h: 212, name: 'lucky' },
    { x: 1320, y: 1000, w: 232, h: 208, name: 'photo' },
    { x: 136, y: 1052, w: 224, h: 220, name: 'cake' },
    { x: 384, y: 1080, w: 168, h: 192, name: 'guestbook-board' },
    { x: 688, y: 560, w: 224, h: 144, name: 'standee' },
    { x: 744, y: 1520, w: 112, h: 96, name: 'gift-table' },
    { x: 24, y: 1744, w: 72, h: 72, name: 'plant-bl' },
    { x: 1528, y: 1744, w: 72, h: 72, name: 'plant-br' },
    { x: 12, y: 772, w: 56, h: 56, name: 'plant-l' },
    { x: 1536, y: 692, w: 52, h: 56, name: 'plant-r' },
    /* v3.1 좌석 (2인석 · 4인석) */
    { x: 100, y: 756, w: 180, h: 132, name: 'seat-a' },
    { x: 370, y: 878, w: 140, h: 46, name: 'seat-b' },
    { x: 130, y: 1436, w: 180, h: 132, name: 'seat-c' },
    { x: 410, y: 1638, w: 140, h: 46, name: 'seat-d' },
    { x: 1130, y: 738, w: 140, h: 46, name: 'seat-e' },
    { x: 1150, y: 1496, w: 180, h: 132, name: 'seat-f' },
    /* v3.1 소품 */
    { x: 20, y: 470, w: 76, h: 170, name: 'bookshelf' },
    { x: 1016, y: 480, w: 56, h: 56, name: 'lamp-a' },
    { x: 1500, y: 1330, w: 56, h: 56, name: 'lamp-b' },
    { x: 580, y: 1140, w: 80, h: 88, name: 'monstera' }
  ];
  /* v3.1 · 방명록 보드(스탠드 판자) · 좌석(앉기) · 테이블 세트 */
  var CAFE_BOARD = { x: 384, y: 1072, w: 168, h: 200 };
  var CAFE_SEATS = [
    { id: 'a1', x: 120, y: 830, facing: 1, standX: 74, standY: 868 },
    { id: 'a2', x: 260, y: 830, facing: -1, standX: 304, standY: 830 },
    { id: 'a3', x: 190, y: 781, facing: 1, standX: 190, standY: 736 },
    { id: 'a4', x: 190, y: 879, facing: 1, standX: 190, standY: 914 },
    { id: 'b1', x: 386, y: 910, facing: 1, standX: 346, standY: 910 },
    { id: 'b2', x: 494, y: 910, facing: -1, standX: 534, standY: 910 },
    { id: 'c1', x: 150, y: 1510, facing: 1, standX: 102, standY: 1510 },
    { id: 'c2', x: 290, y: 1510, facing: -1, standX: 336, standY: 1510 },
    { id: 'c3', x: 220, y: 1461, facing: 1, standX: 220, standY: 1414 },
    { id: 'c4', x: 220, y: 1559, facing: 1, standX: 220, standY: 1594 },
    { id: 'd1', x: 426, y: 1670, facing: 1, standX: 386, standY: 1670 },
    { id: 'd2', x: 534, y: 1670, facing: -1, standX: 574, standY: 1670 },
    { id: 'e1', x: 1146, y: 770, facing: 1, standX: 1106, standY: 770 },
    { id: 'e2', x: 1254, y: 770, facing: -1, standX: 1294, standY: 770 },
    { id: 'f1', x: 1170, y: 1570, facing: 1, standX: 1122, standY: 1570 },
    { id: 'f2', x: 1310, y: 1570, facing: -1, standX: 1358, standY: 1570 },
    { id: 'f3', x: 1240, y: 1521, facing: 1, standX: 1240, standY: 1476 },
    { id: 'f4', x: 1240, y: 1619, facing: 1, standX: 1240, standY: 1654 }
  ];
  var CAFE_TABLES = [
    { cx: 190, cy: 820, kind: 4 },
    { cx: 440, cy: 900, kind: 2 },
    { cx: 220, cy: 1500, kind: 4 },
    { cx: 480, cy: 1660, kind: 2 },
    { cx: 1200, cy: 760, kind: 2 },
    { cx: 1240, cy: 1560, kind: 4 }
  ];
  var CAFE_ZONES = [
    { id: 'order', emoji: '☕', name: '주문 카운터', short: '주문 카운터', label: '주문 · 특전 받기', x: 280, y: 564, r: 100 },
    { id: 'lucky', emoji: '🎁', name: '럭드 머신', short: '럭드 머신', label: '럭드 뽑기', x: 1352, y: 600, r: 100 },
    { id: 'gallery', emoji: '🖼️', name: '대형 전시 갤러리', short: '전시 갤러리', label: '벽면 전시 보기', x: 808, y: 360, r: 110 },
    { id: 'yejeol', emoji: '📸', name: '포토월', short: '포토월', label: '예절샷 찍기', x: 1424, y: 1304, r: 100 },
    { id: 'standee', emoji: '🧍', name: '현우 & 나기 등신대', short: '등신대 존', label: '등신대랑 사진 찍기', x: 800, y: 812, r: 116 },
    { id: 'guestbook', emoji: '🎂', name: '케이크 & 방명록', short: '케이크 · 방명록', label: '촛불 끄기 · 메모 남기기', x: 468, y: 1290, r: 112 }
  ];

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
    entered: false,
    order: { drink: 'strawberry', holder: 'emblem', cookie: true },
    lucky: { drawing: false },
    guestPage: 1,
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
  function isImgRef(v) { return typeof v === 'string' && /^(data:image\/|assets\/)/.test(v); }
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
        img: normImg(h.img) || (def ? def.img : 'assets/emblem-heart.webp')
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
        img: normImg(p.img) || (dynamic ? '' : (def ? def.img : 'assets/emblem-heart.webp'))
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
        img: normImg(it.img) || (def ? def.img : 'assets/emblem-heart.webp')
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
    return out.length ? out : defaultPhotoBgs();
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
    return { nickname: '', ticketNo: null, ticketIssuedAt: null, tickets: [], orders: [], dex: {}, draws: [], avatar: defaultAvatar(), cakeToppers: [], consumption: { orderId: null, drink: 100, cookie: 100 } };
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
    /* v3.1 마이그레이션: 저장된 문구가 옛 기본값 그대로면 새 '기념 카페' 기본값으로 교체 */
    Object.keys(LEGACY_META_VALUES).forEach(function (k) {
      if (out[k] === LEGACY_META_VALUES[k]) out[k] = DEFAULT_META[k];
    });
    if (out.ticketDesign && out.ticketDesign.topLabel === 'HAPPY BIRTHDAY, HYUNWOO & NAGI') {
      out.ticketDesign.topLabel = TICKET_DESIGN_DEFAULTS.topLabel;
    }
    return out;
  }

  /* v3.2 · 현재 meta 목록 접근자 ── */
  function charCount() { return (state.meta && state.meta.charCount === 1) ? 1 : 2; }
  /* v3.3 · 입간판(포스터) 사진 소스 — meta.signboardImg 가 있으면 그것, 없으면 기본 포스터 */
  function signboardSrc() {
    var s = state.meta && state.meta.signboardImg;
    return (typeof s === 'string' && /^data:image\//.test(s)) ? s : './assets/poster-mirror.webp';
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
    return i === 0 ? STANDEE_SRC.hyunwoo : STANDEE_SRC.nagi;
  }
  function standeeScale(i) {
    var npcs = state.meta && state.meta.npcs;
    var d = npcs && npcs[i];
    var v = d && typeof d.standeeScale === 'number' ? d.standeeScale : DEFAULT_STANDEE_SCALE[i];
    return clamp(Math.round(v), STANDEE_SCALE_MIN, STANDEE_SCALE_MAX);
  }
  var metaSaveTimer = null;
  function scheduleMetaSave(ms) {
    if (metaSaveTimer) clearTimeout(metaSaveTimer);
    metaSaveTimer = setTimeout(function () {
      metaSaveTimer = null;
      if (storage && state.meta) storage.saveMeta(state.meta).catch(function (e) { console.warn(e); });
    }, ms || 260);
  }
  function saveMetaNow() {
    if (metaSaveTimer) { clearTimeout(metaSaveTimer); metaSaveTimer = null; }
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
    state.screen = name;
    el('screen-entrance').classList.toggle('hidden', name !== 'entrance');
    el('screen-invite').classList.toggle('hidden', name !== 'invite');
    el('screen-avatar').classList.toggle('hidden', name !== 'avatar');
    el('cafe').classList.toggle('hidden', name !== 'cafe');
    document.body.classList.toggle('in-cafe', name === 'cafe');
    window.scrollTo(0, 0);
    if (name === 'entrance') {
      stopCafeLoop(); stopAvatarPreviewLoop(); stopSfLoop();
      sfReset(); sfEnsureSize(); sfBuildStatic(); startSfLoop(); renderEntrance();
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
    document.documentElement.dataset.theme = t;
    var tc = document.querySelector('meta[name="theme-color"]');
    if (tc) {
      var bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
      tc.setAttribute('content', bg || '#FFF9F4');
    }
    $$('#themeOptions button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.themeBtn === t);
    });
    cafeBgTheme = '';
    sfBgTheme = '';
    if (state.screen === 'entrance') { sfBuildStatic(); }
    if (state.screen === 'cafe') { cafeBuildBackground(); }
    if (persist && state.meta) storage.saveMeta(state.meta);
  }

  function cycleTheme() {
    var i = THEMES.indexOf(state.meta.theme);
    var next = THEMES[(i + 1) % THEMES.length];
    applyTheme(next, true);
    toast('테마를 바꿨어요 · ' + THEME_LABELS[next]);
  }

  /* ─────────────────────────────────────────────
     4. 입구 — 카페 외관 (정통 도트 픽셀아트)
     ───────────────────────────────────────────── */
  var sf = {
    raf: 0, running: false, lastT: 0, time: 0,
    cssW: 0, cssH: 0, px: 2, artW: 0, artH: 0, dpr: 1,
    art: null, artW0: 0, artH0: 0,
    doorArt: null, hit: null, sign: null,
    door: 0, opening: false, busy: false,
    stars: [], imgs: {}, imgsReady: false, bgTheme: ''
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
    return loadImage('./' + (i === 0 ? NPC_DEFAULT_SRC.hyunwoo : NPC_DEFAULT_SRC.nagi)).catch(function () { return null; });
  }

  /* v3.2 · 입간판 1.95배 — 하단 재방문 안내 배너 · 카페 들어가기 버튼 위쪽에만 배치 */
  function sfSafeArtTop() {
    var px = sf.px || 1;
    var enter = el('enterBtn');
    var top = enter ? enter.getBoundingClientRect().top : (sf.cssH ? sf.cssH - 170 : 0);
    var rv = el('entranceRevisit');
    if (rv && !rv.classList.contains('hidden')) {
      /* 재방문 안내 배너가 보이면 그 배너 위쪽이 한계 */
      var rt = rv.getBoundingClientRect().top;
      if (rt > 0) top = rt;
    } else {
      top -= 56; /* 배너가 숨겨져도 배너 자리만큼은 예약 */
    }
    if (!isFinite(top) || top <= 0) top = (sf.cssH || 600) * 0.74;
    return top / px;
  }
  function sfSignRect(bx, by, k, gy) {
    var sc = 1.95;
    var afW = 12 * k * sc, afH = 20 * k * sc, leg = 3;
    var safeBottom = Math.min(sfSafeArtTop() - 3, gy + 8);
    var afY = safeBottom - afH - leg;
    var afX = bx + 3.4 * k;
    var pad = Math.max(1.2, 1.5 * (afW / 21));
    var pf = { x: afX + pad + 0.8, y: afY + pad + 0.8, w: afW - (pad + 0.8) * 2, h: afH * 0.54 };
    return { x: afX, y: afY, w: afW, h: afH, leg: leg, pad: pad, pf: pf, bottom: safeBottom, scale: sc };
  }

  function sfEnsureImages() {
    if (sf.imgsReady) return Promise.resolve();
    var list = [
      ['poster', signboardSrc()],
      ['npc0', './assets/sd-hyunwoo-cutout.webp'],
      ['npc1', './assets/sd-nagi-uniform-cutout.webp']
    ];
    var jobs = list.map(function (it) {
      return loadImage(it[1]).then(function (img) { sf.imgs[it[0]] = img; }).catch(function () {});
    });
    jobs.push(sfNpcImg(0).then(function (img) { if (img) sf.imgs['npc0'] = img; }));
    jobs.push(sfNpcImg(1).then(function (img) { if (img) sf.imgs['npc1'] = img; }));
    return Promise.all(jobs).then(function () { sf.imgsReady = true; });
  }
  /* v3.3 · 입간판 사진 · NPC 이미지를 바꿨을 때 외관 이미지 다시 로드 */
  function sfReloadImages() {
    sf.imgsReady = false; sf.imgs = {};
    return sfEnsureImages().then(function () {
      if (sf.art) sfBuildStatic();
      if (state.screen === 'entrance') drawStorefront(performance.now());
    });
  }

  function sfBuildStatic() {
    var c = el('storefrontCanvas');
    if (!c) return;
    sfEnsureSize();
    var aw = sf.artW, ah = sf.artH;
    if (!aw || !ah) return;
    if (!sf.art) sf.art = document.createElement('canvas');
    if (sf.art.width !== aw || sf.art.height !== ah) { sf.art.width = aw; sf.art.height = ah; }
    var ctx = sf.art.getContext('2d');
    var P = pixPalette();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, aw, ah);

    var cx = Math.floor(aw / 2);
    var gy = ah - clamp(Math.round(ah * 0.16), 34, 62);
    if (gy < 120) gy = Math.min(ah - 30, 120);
    // ── 1. 하늘 (3단 밴드 + 디더 경계)
    var h1 = Math.round(gy * 0.36), h2 = Math.round(gy * 0.68);
    R(ctx, 0, 0, aw, h1, P.sfSkyTop);
    R(ctx, 0, h1, aw, h2 - h1, P.sfSkyMid);
    R(ctx, 0, h2, aw, gy - h2 + 12, P.sfSkyLow);
    // 디더 경계
    for (var dx = 0; dx < aw; dx++) {
      for (var d = 0; d < 4; d++) {
        if (((dx + d) & 1) === 0) R(ctx, dx, h1 - 2 + d, 1, 1, P.sfSkyMid);
        if (((dx + d) & 1) === 0) R(ctx, dx, h2 - 2 + d, 1, 1, P.sfSkyLow);
      }
    }
    // 별 (정적 — 반짝임은 동적 레이어)
    sf.stars = [];
    for (var si = 0; si < 26; si++) {
      var sx = Math.floor(((Math.sin(si * 127.1) * 43758.5453) % 1 + 1) % 1 * aw);
      var sy = Math.floor(((Math.sin(si * 269.5 + 3.7) * 15731.743) % 1 + 1) % 1 * Math.max(10, gy * 0.55));
      sf.stars.push({ x: sx, y: sy, ph: si * 1.7 });
      R(ctx, sx, sy, 1, 1, P.white);
    }
    // 구름
    function cloud(ccx, ccy, s) {
      pixBlob(ctx, ccx, ccy, 9 * s, 3.4 * s, P.sfCloudShade);
      pixBlob(ctx, ccx - 4 * s, ccy - 1.6 * s, 5 * s, 3 * s, P.sfCloud);
      pixBlob(ctx, ccx + 2 * s, ccy - 2.6 * s, 6 * s, 3.6 * s, P.sfCloud);
      pixBlob(ctx, ccx + 8 * s, ccy - 0.6 * s, 4.2 * s, 2.4 * s, P.sfCloud);
    }
    cloud(aw * 0.16, gy * 0.16, 1.15);
    cloud(aw * 0.82, gy * 0.10, 0.95);
    cloud(aw * 0.52, gy * 0.26, 0.8);
    // 해 / 달
    var sunX = aw - 22, sunY = 16;
    if (aw > 260) { sunX = aw - 34; sunY = 20; }
    pixBlob(ctx, sunX, sunY, 8, 8, P.glow); pixBlob(ctx, sunX, sunY, 6, 6, P.sun);
    R(ctx, sunX - 1, sunY - 2, 2, 1, P.white);
    // ── 2. 멀리 마을 실루엣 (와이드 화면) + 언덕/나무 숲 (지면 뒤)
    if (aw > 280) {
      var bcol = [P.sfHill2, P.sfCloudShade, P.sfHill];
      for (var bi2 = 0; bi2 < 14; bi2++) {
        var hbx = Math.round(((Math.sin(bi2 * 53.7) * 3371.1) % 1 + 1) % 1 * aw);
        var hbw = 14 + (bi2 % 4) * 6, hbh = 16 + (bi2 % 3) * 9;
        if (Math.abs(hbx - cx) < bw * 0.55) continue;
        R(ctx, hbx, gy - hbh, hbw, hbh + 8, bcol[bi2 % bcol.length]);
        R(ctx, hbx, gy - hbh, hbw, 1, P.sfCloud);
        for (var hwn = 0; hwn < 3; hwn++) {
          var wx4 = hbx + 2 + (hwn % 2) * 6, wy4 = gy - hbh + 4 + Math.floor(hwn / 2) * 6;
          if (wx4 + 3 < hbx + hbw) R(ctx, wx4, wy4, 3, 3, P.sfCloud);
        }
      }
    }
    pixBlob(ctx, aw * 0.10, gy + 6, 34, 20, P.sfHillD);
    pixBlob(ctx, aw * 0.9, gy + 6, 38, 22, P.sfHillD);
    pixBlob(ctx, aw * 0.3, gy + 8, 40, 14, P.sfHill);
    pixBlob(ctx, aw * 0.7, gy + 8, 44, 16, P.sfHill);
    // ── 3. 건물 크기/위치
    var bw = Math.min(aw - 14, 176, Math.floor((gy - 8) / 1.42));
    bw = Math.max(bw, 110);
    var bh = Math.round(bw * 1.42);
    var bx = cx - Math.floor(bw / 2);
    var by = gy - bh;
    var k = bw / 100;
    function U(u, v, w, h, col) { R(ctx, bx + u * k, by + v * k, Math.max(1, w * k), Math.max(1, h * k), col); }
    // ── 4. 양옆 거리 소품 (와이드 화면)
    var marginL = bx, marginR = aw - (bx + bw);
    function tree(tx, th) {
      R(ctx, tx - 2, gy - 16, 4, 16, P.woodD);
      R(ctx, tx - 1, gy - 16, 2, 16, P.wood);
      pixBlob(ctx, tx, gy - 24, 13, 12, P.leafD);
      pixBlob(ctx, tx - 6, gy - 27, 9, 8, P.leaf);
      pixBlob(ctx, tx + 6, gy - 26, 8, 8, P.leaf);
      pixBlob(ctx, tx - 1, gy - 31, 7, 6, P.leafL);
    }
    function lamp(lx) {
      R(ctx, lx - 1, gy - 40, 2, 40, P.out);
      R(ctx, lx - 1, gy - 40, 1, 40, P.woodD);
      R(ctx, lx - 4, gy - 46, 8, 7, P.out);
      R(ctx, lx - 3, gy - 45, 6, 5, P.glow);
      R(ctx, lx - 2, gy - 44, 3, 3, P.sun);
      pixBlob(ctx, lx, gy - 42, 8, 8, 'rgba(255,231,168,0.35)');
    }
    if (marginL >= 14) { lamp(bx - 10); }
    if (marginL >= 44) { tree(bx - 30, 20); }
    if (marginR >= 14) { lamp(bx + bw + 10); }
    if (marginR >= 44) { tree(bx + bw + 30, 20); }
    // ── 5. 건물 벽체
    U(2, 24, 96, 118, P.sfBrick);
    // 벽돌 디테일
    for (var bv = 30; bv < 140; bv += 7) {
      for (var bu = 3; bu < 98; bu += 11) {
        var off = ((bv / 7) % 2) ? 5 : 0;
        if (bu + off < 97) R(ctx, bx + (bu + off) * k, by + bv * k, Math.round(6 * k), 1, 'rgba(74,53,56,0.07)');
      }
      R(ctx, bx + 2 * k, by + bv * k, Math.round(96 * k), 1, 'rgba(74,53,56,0.08)');
    }
    // 웨인스코팅
    U(2, 126, 96, 16, P.creamD);
    U(2, 126, 96, 1, P.woodD);
    for (var wu = 4; wu < 97; wu += 8) U(wu, 129, 6, 10, P.cream);
    // 좌우 외곽선
    U(1.4, 24, 0.8, 118, P.out); U(97.8, 24, 0.8, 118, P.out); U(1.4, 141, 97.2, 1.2, P.out);
    // ── 6. 지붕 캡 + 하트 메달
    U(-1, 3, 102, 8, P.out);
    U(-1, 4, 102, 6, P.sfRoof);
    U(-1, 4, 102, 1.4, P.woodHi);
    U(-1, 9, 102, 1, P.sfRoofD);
    pixBlob(ctx, cx, by + 5.2 * k, 4.6 * k, 4.6 * k, P.out);
    pixBlob(ctx, cx, by + 5.2 * k, 3.6 * k, 3.6 * k, P.cream);
    pixHeart(ctx, cx, by + 5.2 * k, P.accent, true);
    // ── 7. 간판
    U(8, 13, 84, 19, P.out);
    U(9, 14, 82, 17, P.cream);
    U(9, 14, 82, 1.2, P.white);
    U(10.6, 15.4, 78.8, 0.7, P.accentL); U(10.6, 29.6, 78.8, 0.7, P.accentL);
    U(10.6, 15.4, 0.7, 14.9, P.accentL); U(88.7, 15.4, 0.7, 14.9, P.accentL);
    // 간판 볼트
    [[12, 17], [88, 17], [12, 28], [88, 28]].forEach(function (p) { R(ctx, bx + p[0] * k, by + p[1] * k, Math.max(1, k * 0.8), Math.max(1, k * 0.8), P.woodD); });
    /* v3.1: 간판 글씨(제목·부제)는 고해상도 오버레이(drawStorefrontHD)에서 선명하게 그립니다 */
    pixHeart(ctx, bx + 9.6 * k, by + 22.5 * k, P.accentL, false);
    pixHeart(ctx, bx + 90.4 * k, by + 22.5 * k, P.accentL, false);
    // ── 8. 어닝 (줄무늬 + 스캘럽)
    var awTop = 33, awBot = 47;
    var stripes = 12;
    for (var ai = 0; ai < stripes; ai++) {
      var col = (ai % 2 === 0) ? P.accent : P.cream;
      var t0 = 2 + (ai / stripes) * 96, t1 = 2 + ((ai + 1) / stripes) * 96;
      var b0 = -3 + (ai / stripes) * 106, b1 = -3 + ((ai + 1) / stripes) * 106;
      // 윗반 (좁게)
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(bx + t0 * k, by + awTop * k);
      ctx.lineTo(bx + t1 * k, by + awTop * k);
      ctx.lineTo(bx + ((t1 + b1) / 2) * k, by + ((awTop + awBot) / 2 + 3) * k);
      ctx.lineTo(bx + ((t0 + b0) / 2) * k, by + ((awTop + awBot) / 2 + 3) * k);
      ctx.closePath(); ctx.fill();
      // 아랫반
      ctx.beginPath();
      ctx.moveTo(bx + ((t0 + b0) / 2) * k, by + ((awTop + awBot) / 2 + 3) * k);
      ctx.lineTo(bx + ((t1 + b1) / 2) * k, by + ((awTop + awBot) / 2 + 3) * k);
      ctx.lineTo(bx + b1 * k, by + awBot * k);
      ctx.lineTo(bx + b0 * k, by + awBot * k);
      ctx.closePath(); ctx.fill();
      // 스캘럽 (반원)
      var scx = bx + ((b0 + b1) / 2) * k, scy = by + awBot * k;
      pixBlob(ctx, scx, scy, ((b1 - b0) / 2) * k * 0.98, 3.2 * k, col);
    }
    // 어닝 외곽선/하이라이트
    U(-3, awTop - 0.6, 106, 1.1, P.out);
    R(ctx, bx - 3 * k, by + awTop * k, Math.max(1, k), (awBot - awTop + 3) * k, P.out);
    R(ctx, bx + 103 * k, by + awTop * k, Math.max(1, k), (awBot - awTop + 3) * k, P.out);
    // 어닝 아래 그림자 (디더)
    for (var sy2 = 0; sy2 < 4; sy2++) {
      for (var sx2 = 0; sx2 < 96 * k; sx2++) {
        if (((sx2 + sy2) & 1) === 0) R(ctx, bx + 2 * k + sx2, by + (awBot + 4) * k + sy2, 1, 1, 'rgba(74,53,56,0.12)');
      }
    }
    // ── 9. 창문 (왼쪽 큰 유리창 — 안쪽 따뜻한 조명 + 창 안 NPC)
    var wx = bx + 7 * k, wy = by + 55 * k, ww = 47 * k, wh = 44 * k;
    R(ctx, wx - k, wy - k, ww + 2 * k, wh + 2 * k, P.out);
    R(ctx, wx, wy, ww, wh, P.woodHi);
    R(ctx, wx, wy, ww, 1.2 * k, P.woodL);
    var gx = wx + 2.2 * k, gy2 = wy + 2.2 * k, gw = ww - 4.4 * k, gh = wh - 4.4 * k;
    R(ctx, gx, gy2, gw, gh, P.glow);
    R(ctx, gx, gy2 + gh * 0.38, gw, gh * 0.34, P.glowDeep);
    R(ctx, gx, gy2 + gh * 0.72, gw, gh * 0.28, '#F2B26A');
    // 창 안쪽: 펜던트 램프 2개
    [0.28, 0.68].forEach(function (u) {
      var lx = gx + gw * u, ly = gy2 + gh * 0.16;
      R(ctx, lx, gy2, 1, gh * 0.16, P.out);
      pixBlob(ctx, lx + 0.5, ly + 2, 2.4 * k * 0.5, 2.2 * k * 0.5, P.out);
      pixBlob(ctx, lx + 0.5, ly + 2, 1.6 * k * 0.5, 1.6 * k * 0.5, P.sun);
    });
    // 작은 선반 + 컵 + 케이크
    var shelfY = gy2 + gh * 0.62;
    R(ctx, gx + 3, shelfY, gw - 6, Math.max(1, k * 0.9), P.woodD);
    for (var ci = 0; ci < 3; ci++) {
      var cupX = gx + gw * (0.14 + ci * 0.13);
      R(ctx, cupX, shelfY - 4.5 * k * 0.5, 2.6 * k * 0.5 + 1, 4.5 * k * 0.5, P.white);
      R(ctx, cupX, shelfY - 4.5 * k * 0.5, 2.6 * k * 0.5 + 1, 1, [P.pink, P.blue, P.mint][ci]);
    }
    // 케이크 (선반 위)
    var ckX = gx + gw * 0.62, ckY = shelfY;
    R(ctx, ckX, ckY - 3.2 * k, 6.4 * k, 3.2 * k, P.accentL);
    R(ctx, ckX, ckY - 3.2 * k, 6.4 * k, 1, P.white);
    R(ctx, ckX + 2.4 * k, ckY - 5.2 * k, 1.2 * k, 2.2 * k, P.blue);
    pixBlob(ctx, ckX + 3 * k, ckY - 5.6 * k, 1, 1.2, P.yellow);
    /* v3.1: 창문 속 현우·나기는 고해상도 오버레이(drawStorefrontHD)에서 원본 해상도로 그립니다 */
    // 창틀 십자 + 반사광
    R(ctx, gx + gw / 2 - Math.max(1, k * 0.5), gy2, Math.max(2, k), gh, P.woodHi);
    R(ctx, gx, gy2 + gh * 0.44, gw, Math.max(2, k), P.woodHi);
    ctx.save(); ctx.globalAlpha = 0.28;
    for (var ri = 0; ri < 3; ri++) {
      for (var rr2 = 0; rr2 < gh * 0.5; rr2++) {
        var rxx = gx + gw * 0.08 + rr2 * 0.5 + ri * 4 * k * 0.4;
        if (rxx < gx + gw * 0.4) R(ctx, rxx, gy2 + rr2, 1, 1, P.white);
      }
    }
    ctx.restore();
    // 창문 OPEN 네온
    var neonW = 9 * k, neonH = 3.4 * k;
    R(ctx, gx + gw - neonW - 2, gy2 + 2, neonW, neonH, P.out);
    R(ctx, gx + gw - neonW - 1, gy2 + 3, neonW - 2, neonH - 2, P.accent);
    /* v3.1: OPEN 글씨는 고해상도 오버레이에서 그립니다 */
    // 창문 앞 화분 상자 (플라워 박스)
    var fbX = bx + 4.5 * k, fbY = by + 100 * k, fbW = 51 * k, fbH = 7.5 * k;
    R(ctx, fbX, fbY, fbW, fbH, P.out);
    R(ctx, fbX + 1, fbY + 1, fbW - 2, fbH - 2, P.wood);
    R(ctx, fbX + 1, fbY + 1, fbW - 2, 1, P.woodHi);
    R(ctx, fbX + 1, fbY + fbH - 2, fbW - 2, 1, P.woodD);
    for (var fi = 0; fi < 9; fi++) {
      var fx = fbX + 3 + (fbW - 6) * (fi / 8);
      pixBlob(ctx, fx, fbY - 2.2, 3.2 * k * 0.5, 2.6 * k * 0.5, P.leafD);
      pixBlob(ctx, fx - 1, fbY - 3.4, 2.2 * k * 0.5, 1.8 * k * 0.5, P.leaf);
      if (fi % 2 === 0) {
        var fc = [P.pink, P.yellow, P.white, P.accentL][(fi / 2) % 4];
        pixBlob(ctx, fx + 1, fbY - 5.6, 2 * k * 0.5, 2 * k * 0.5, P.out);
        pixBlob(ctx, fx + 1, fbY - 5.6, 1.4 * k * 0.5, 1.4 * k * 0.5, fc);
      }
    }
    // ── 10. 문 (프레임 + 안쪽 빛) — 문짝은 동적 레이어에서 열고 닫힘
    var dx2 = bx + 64 * k, dy2 = by + 52 * k, dw2 = 29 * k, dh2 = 90 * k;
    R(ctx, dx2 - k, dy2 - k, dw2 + 2 * k, dh2 + k, P.out);
    R(ctx, dx2, dy2, dw2, dh2, P.woodHi);
    var igx = dx2 + 2 * k, igy = dy2 + 2 * k, igw = dw2 - 4 * k, igh = dh2 - 4 * k;
    R(ctx, igx, igy, igw, igh, P.glow);
    R(ctx, igx, igy + igh * 0.55, igw, igh * 0.45, P.glowDeep);
    // 안쪽 바닥/매트
    R(ctx, igx, igy + igh - 4 * k, igw, 3 * k, P.accentXL);
    // 안쪽 작은 벽등
    pixBlob(ctx, igx + igw / 2, igy + 4 * k, 2.2 * k * 0.5, 2.2 * k * 0.5, P.sun);
    // 문 위 작은 표지판
    var trW = 22 * k, trH = 4.4 * k;
    R(ctx, dx2 + (dw2 - trW) / 2, dy2 - 5.4 * k, trW, trH, P.out);
    R(ctx, dx2 + (dw2 - trW) / 2 + 1, dy2 - 5.4 * k + 1, trW - 2, trH - 2, P.cream);
    /* v3.1: WELCOME 글씨는 고해상도 오버레이에서 그립니다 */
    // 현관 매트
    var matX = bx + 62 * k, matY = by + 142.4 * k, matW = 33 * k, matH = 4.4 * k;
    R(ctx, matX, matY, matW, matH, P.accentXL);
    R(ctx, matX, matY, matW, 1, P.accentL);
    artText(ctx, '♡', matX + matW / 2, matY + matH / 2, clamp(Math.round(2.2 * k), 5, 8), '800', P.accentD, 'center', PIXF9);
    // ── 11. 입간판 (A-frame) — v3.2: 1.95배 확대 · 안내 배너 위쪽에 딱 배치
    //    v3.3: 입간판 전체(판넬·사진·다리·문구)는 고해상도 오버레이 drawSignboardHD 에서
    //    창문 캐릭터보다 나중(위)에 그립니다. 여기서는 위치만 계산해 둡니다.
    var sr = sfSignRect(bx, by, k, gy);
    sf.sign = sr;
    // ── 12. 오른쪽 화분 (앞)
    (function () {
      var px2 = bx + 93 * k, py2 = by + 142 * k;
      var pw = 9 * k;
      R(ctx, px2 - pw / 2 - 1, py2 - 9 * k, pw + 2, 9 * k, P.out);
      R(ctx, px2 - pw / 2, py2 - 9 * k + 1, pw, 9 * k - 1, P.pot);
      R(ctx, px2 - pw / 2, py2 - 9 * k + 1, pw, 1.4, ['#F4B79C', '#DDA982', '#D8DADF'][THEMES.indexOf(state.meta.theme)]);
      R(ctx, px2 - pw / 2 - 0.8, py2 - 10 * k, pw + 1.6, 1.6 * k, P.potD);
      pixBlob(ctx, px2, py2 - 14 * k, 6.5 * k, 5.5 * k, P.leafD);
      pixBlob(ctx, px2 - 3.5 * k, py2 - 17 * k, 4.5 * k, 4 * k, P.leaf);
      pixBlob(ctx, px2 + 3 * k, py2 - 16 * k, 4 * k, 3.8 * k, P.leaf);
      pixBlob(ctx, px2 - 0.5 * k, py2 - 20 * k, 3.4 * k, 3 * k, P.leafL);
      pixBlob(ctx, px2 + 4 * k, py2 - 21 * k, 2.2 * k, 2 * k, P.leaf);
    })();
    // ── 13. 보도블록 (지면 아래)
    R(ctx, 0, gy, aw, ah - gy, P.sfWalk);
    R(ctx, 0, gy, aw, 1, P.sfWalkL);
    R(ctx, 0, gy + 1, aw, 1, P.sfWalkD);
    for (var wy2 = gy + 3; wy2 < ah; wy2 += 6) {
      R(ctx, 0, wy2, aw, 1, P.sfWalkD);
      var rowIdx = Math.round((wy2 - gy) / 6);
      for (var tx = (rowIdx % 2 ? 0 : 8); tx < aw; tx += 16) {
        R(ctx, tx, wy2, 1, 6, P.sfWalkD);
        R(ctx, tx + 1, wy2 + 1, 6, 1, P.sfWalkL);
      }
    }
    // 웅덩이/꽃가루 같은 작은 포인트
    for (var pf = 0; pf < 10; pf++) {
      var px3 = Math.floor(((Math.sin(pf * 91.7) * 3719.1) % 1 + 1) % 1 * aw);
      var py3 = gy + 8 + Math.floor(((Math.sin(pf * 53.3) * 2131.7) % 1 + 1) % 1 * Math.max(4, ah - gy - 14));
      R(ctx, px3, py3, 1, 1, pf % 3 === 0 ? P.pink : P.white);
    }
    // ── 14. 건물 발밑 그림자
    for (var sxo = 0; sxo < bw + 6; sxo++) {
      if ((sxo & 1) === 0) R(ctx, bx - 3 + sxo, gy + 2, 1, 1, 'rgba(74,53,56,0.20)');
      if ((sxo & 3) === 0) R(ctx, bx - 3 + sxo, gy + 3, 1, 1, 'rgba(74,53,56,0.14)');
    }
    // 어닝 아래·창문 아래 빛 웅덩이
    ditherEllipse(ctx, bx + 30 * k, gy + 5, 30 * k, 5, P.glow, 0.75);
    ditherEllipse(ctx, bx + 78 * k, gy + 6, 18 * k, 4.5, P.glow, 0.75);

    // 문 히트 영역 (DOM 좌표 px)
    sf.doorArt = { x: dx2, y: dy2, w: dw2, h: dh2 };
    sf.hit = {
      x: (dx2 - 2) * sf.px, y: (dy2 - 2) * sf.px,
      w: (dw2 + 4) * sf.px, h: (dh2 + 6) * sf.px
    };
    sf.bgTheme = (state.meta && state.meta.theme) || 'strawberry';
    sfBgTheme = sf.bgTheme;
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

  /* v3.1 · 고해상도 오버레이: 도트 배경 위에 글씨·그림만 원본 해상도로 선명하게 */
  function drawStorefrontHD(ctx, t) {
    var px = sf.px, aw = sf.artW, ah = sf.artH;
    if (!px || !aw || !ah) return;
    var P = pixPalette();
    var cx = Math.floor(aw / 2);
    var gy = ah - clamp(Math.round(ah * 0.16), 34, 62);
    if (gy < 120) gy = Math.min(ah - 30, 120);
    var bw = Math.min(aw - 14, 176, Math.floor((gy - 8) / 1.42));
    bw = Math.max(bw, 110);
    var bh = Math.round(bw * 1.42);
    var bx = cx - Math.floor(bw / 2);
    var by = gy - bh;
    var k = bw / 100;
    function A(v) { return v * px; }
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';

    // ── 1. 창문 속 현우·나기 (원본 해상도) — v3.3 · 창틀 안쪽(화분 박스 위쪽)으로 단단히 클립
    var wx = bx + 7 * k, wy = by + 55 * k, ww = 47 * k, wh = 44 * k;
    var gx = wx + 2.2 * k, gy2 = wy + 2.2 * k, gw = ww - 4.4 * k, gh = wh - 4.4 * k;
    /* 창문 유리 영역: 창틀 안쪽 · 화분 상자(by + 100k) 위쪽까지만 보이게 */
    var clipBottom = Math.min(gy2 + gh, by + 100 * k - 0.3);
    var clipH = Math.max(0, clipBottom - gy2);
    var nImg0 = sf.imgs.npc0, nImg1 = sf.imgs.npc1;
    if (nImg0 || nImg1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(A(gx), A(gy2), A(gw), A(clipH));
      ctx.clip();
      /* v3.2 · 1명만 모드면 창문 속에도 캐릭터 1만 중앙에 (클립 동일 적용) */
      var onlyOne = charCount() === 1;
      var nh = gh * (onlyOne ? 0.84 : 0.76);
      function sfNpcHD(img, key, u) {
        if (!img) return;
        var c = getCrop(key, img);
        var nw = nh * (c.sw / c.sh);
        ctx.drawImage(img, c.sx, c.sy, c.sw, c.sh, A(gx + gw * u - nw / 2), A(gy2 + gh - nh - 0.4), A(nw), A(nh));
      }
      if (onlyOne) {
        sfNpcHD(nImg0, 'sfnpc0', 0.5);
      } else {
        sfNpcHD(nImg0, 'sfnpc0', 0.27);
        sfNpcHD(nImg1, 'sfnpc1', 0.73);
      }
      ctx.restore();
      // 창틀 십자 (선명하게 다시)
      ctx.fillStyle = P.woodHi;
      ctx.fillRect(A(gx + gw / 2 - 0.5 * k), A(gy2), Math.max(2, A(k)), A(clipH));
      ctx.fillRect(A(gx), A(gy2 + clipH * 0.44), A(gw), Math.max(2, A(k)));
    }

    // ── 2. 간판 제목 · 부제
    var title = (state.meta && state.meta.title) || DEFAULT_META.title;
    var maxW = A(74 * k);
    var ts = clamp(Math.round(5.8 * k * px), 12, 48);
    ctx.font = '800 ' + ts + 'px ' + PIXF;
    while (ctx.measureText(title).width > maxW && ts > 8) { ts -= 1; ctx.font = '800 ' + ts + 'px ' + PIXF; }
    ctx.fillStyle = P.ink;
    ctx.fillText(title, A(bx + 50 * k), A(by + 20.1 * k) + 1);
    var sub = (state.meta && state.meta.subtitle) || '';
    if (sub) {
      var ss = clamp(Math.round(2.5 * k * px), 8, 22);
      ctx.font = '700 ' + ss + 'px ' + PIXF9;
      while (ctx.measureText(sub).width > maxW && ss > 6) { ss -= 1; ctx.font = '700 ' + ss + 'px ' + PIXF9; }
      ctx.fillStyle = P.accentD;
      ctx.fillText(sub, A(bx + 50 * k), A(by + 27.4 * k) + 1);
    }

    // ── 3. 문 위 WELCOME 표지판
    var dx2 = bx + 64 * k, dy2 = by + 52 * k, dw2 = 29 * k;
    var trW = 22 * k, trH = 4.4 * k;
    var trX = dx2 + (dw2 - trW) / 2, trY = dy2 - 5.4 * k;
    var ws = clamp(Math.round(trH * px * 0.7), 7, 16);
    ctx.font = '800 ' + ws + 'px ' + PIXF9;
    while (ctx.measureText('WELCOME').width > A(trW - 2) && ws > 5) { ws -= 0.5; ctx.font = '800 ' + ws + 'px ' + PIXF9; }
    ctx.fillStyle = P.accentD;
    ctx.fillText('WELCOME', A(trX + trW / 2), A(trY + trH / 2) + 0.5);

    // ── 4. 창문 OPEN 네온
    var neonW = 9 * k, neonH = 3.4 * k;
    var nx2 = gx + gw - neonW - 2, ny2 = gy2 + 2;
    var os = clamp(Math.round(neonH * px * 0.68), 6, 14);
    ctx.font = '800 ' + os + 'px ' + PIXF9;
    while (ctx.measureText('OPEN').width > A(neonW - 1.5) && os > 4.5) { os -= 0.5; ctx.font = '800 ' + os + 'px ' + PIXF9; }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('OPEN', A(nx2 + neonW / 2), A(ny2 + neonH / 2) + 0.4);

    // ── 5. 입간판 전체(판넬·사진·다리·HAPPY DAY 문구) — v3.3 · 창문 캐릭터보다 나중(위)에 그림
    drawSignboardHD(ctx, sf.sign, P);
    ctx.restore();
  }

  /* v3.3 · 입간판(A-frame) 전체를 고해상도 오버레이에서 그림.
     창문 캐릭터 레이어보다 나중(위)에 호출되어 캐릭터가 입간판 위로 절대 삐져나오지 않음.
     · v3.2: 입간판 1.95배 확대 · 고해상도 포스터/HAPPY DAY */
  function drawSignboardHD(ctx, sr, P) {
    if (!sr) return;
    var px = sf.px;
    function A(v) { return v * px; }
    var afX = sr.x, afY = sr.y, afW = sr.w, afH = sr.h;
    var bd = Math.max(1.2, 1.1 * (afW / 21));
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // 그림자
    ctx.fillStyle = 'rgba(74,53,56,0.22)';
    ctx.fillRect(A(afX - bd + 1.2), A(afY - bd + 1.6), A(afW + bd * 2), A(afH + bd * 2));
    // 외곽선 + 흰 판넬
    ctx.fillStyle = P.out;
    ctx.fillRect(A(afX - bd), A(afY - bd), A(afW + bd * 2), A(afH + bd * 2));
    ctx.fillStyle = P.white;
    ctx.fillRect(A(afX), A(afY), A(afW), A(afH));
    ctx.fillStyle = P.creamD;
    ctx.fillRect(A(afX), A(afY), A(afW), Math.max(1, px));
    // 안쪽 핑크 라인
    var il = Math.max(0.8, 0.5 * (afW / 21));
    ctx.fillStyle = P.accentL;
    ctx.fillRect(A(afX + il), A(afY + il), A(afW - il * 2), A(il));
    ctx.fillRect(A(afX + il), A(afY + afH - il * 2), A(afW - il * 2), A(il));
    // 포스터 사진
    var pf = sr.pf;
    ctx.save();
    ctx.beginPath();
    ctx.rect(A(pf.x), A(pf.y), A(pf.w), A(pf.h));
    ctx.clip();
    if (sf.imgs.poster) drawCover(ctx, sf.imgs.poster, A(pf.x), A(pf.y), A(pf.w), A(pf.h));
    else { ctx.fillStyle = P.accentL; ctx.fillRect(A(pf.x), A(pf.y), A(pf.w), A(pf.h)); }
    ctx.restore();
    // 사진 아래 우드 띠
    ctx.fillStyle = P.woodD;
    ctx.fillRect(A(pf.x), A(pf.y + pf.h), A(pf.w), A(Math.max(0.8, 0.6 * (afW / 21))));
    // 입간판 다리
    var legW = Math.max(1.2, afW * 0.035);
    ctx.fillStyle = P.woodD;
    ctx.fillRect(A(afX + afW * 0.14), A(afY + afH), A(legW), A(sr.leg));
    ctx.fillRect(A(afX + afW * 0.86 - legW), A(afY + afH), A(legW), A(sr.leg));
    // HAPPY DAY 문구
    var textTop = A(sr.y) + A(sr.h) * 0.56;
    var textAreaH = A(sr.y + sr.h) - textTop - A(Math.max(1.2, sr.pad));
    var lineH = textAreaH / 2;
    var af1 = Math.min(clamp(Math.round(sr.w * px * 0.26), 8, 30), Math.floor(lineH * 0.90));
    ctx.font = '800 ' + af1 + 'px ' + PIXF9;
    while (ctx.measureText('HAPPY').width > A(sr.pf.w) && af1 > 5) { af1 -= 0.5; ctx.font = '800 ' + af1 + 'px ' + PIXF9; }
    ctx.fillStyle = P.accentD;
    ctx.fillText('HAPPY', A(sr.x + sr.w / 2), textTop + lineH * 0.5 + 1);
    ctx.fillText('DAY', A(sr.x + sr.w / 2), textTop + lineH * 1.5 + 1);
    ctx.restore();
  }

  function drawStorefront(now) {
    var c = el('storefrontCanvas');
    if (!c || !sf.art || !sf.cssW) return;
    var ctx = c.getContext('2d');
    var dpr = sf.dpr, px = sf.px, aw = sf.artW, ah = sf.artH;
    var P = pixPalette();
    var t = sf.time;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, sf.cssW, sf.cssH);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sf.art, 0, 0, aw, ah, 0, 0, aw * px, ah * px);
    // ── v3.1 고해상도 오버레이 (간판·창문 속 현우·나기·표지판·OPEN·입간판)
    drawStorefrontHD(ctx, t);
    // ── 동적 레이어 (아트 좌표)
    ctx.save();
    ctx.scale(px, px);
    var cx = Math.floor(aw / 2);
    var gy = ah - clamp(Math.round(ah * 0.16), 34, 62);
    if (gy < 120) gy = Math.min(ah - 30, 120);
    var bw = Math.min(aw - 14, 176, Math.floor((gy - 8) / 1.42));
    bw = Math.max(bw, 110);
    var bh = Math.round(bw * 1.42);
    var bx = cx - Math.floor(bw / 2);
    var by = gy - bh;
    var k = bw / 100;

    // 별 반짝임
    for (var i = 0; i < sf.stars.length; i++) {
      var st = sf.stars[i];
      if (st.y > by - 3) continue;
      var al = 0.45 + 0.55 * Math.sin(t * 1.8 + st.ph);
      if (al > 0.45) { ctx.globalAlpha = Math.min(1, al); R(ctx, st.x, st.y, 1, 1, P.white); ctx.globalAlpha = 1; }
      if (al > 0.9) { R(ctx, st.x - 1, st.y, 3, 1, 'rgba(255,255,255,0.55)'); R(ctx, st.x, st.y - 1, 1, 3, 'rgba(255,255,255,0.55)'); }
    }
    // 꼬마전구 가랜드 (하늘 위)
    var g0y = 3, gcy = clamp(by - 12, 28, 48);
    var bulbCols = [P.accent, P.yellow, P.blue, P.mint, P.accentL];
    for (var gx2 = 0; gx2 <= aw; gx2 += 1) {
      var u = gx2 / aw;
      var yy = Math.round((1 - u) * (1 - u) * g0y + 2 * (1 - u) * u * gcy + u * u * g0y);
      if (gx2 % 2 === 0) R(ctx, gx2, yy, 1, 1, P.out);
    }
    var nB = Math.max(4, Math.round(aw / 13));
    for (var bi = 0; bi < nB; bi++) {
      var u2 = (bi + 0.5) / nB;
      var bxx = Math.round((1 - u2) * (1 - u2) * 0 + 2 * (1 - u2) * u2 * cx + u2 * u2 * aw);
      var byy = Math.round((1 - u2) * (1 - u2) * g0y + 2 * (1 - u2) * u2 * gcy + u2 * u2 * g0y);
      var pulse = 0.65 + 0.35 * Math.sin(t * 2.6 + bi * 1.3);
      ctx.globalAlpha = pulse;
      pixBlob(ctx, bxx, byy + 2, 1.8, 1.8, bulbCols[bi % bulbCols.length]);
      R(ctx, bxx, byy + 1, 1, 1, 'rgba(255,255,255,0.75)');
      ctx.globalAlpha = 1;
      if (pulse > 0.8) pixBlob(ctx, bxx, byy + 2, 3.4, 3.4, 'rgba(255,240,190,0.28)');
    }
    // 문짝 (열리면 안쪽으로 접힘)
    var d = sf.doorArt;
    if (d) {
      var open = easeInOut(sf.door);
      // 문 안쪽에서 새어 나오는 빛 (열릴수록)
      if (open > 0.02) {
        ctx.save();
        ctx.globalAlpha = 0.55 * open;
        for (var ly = 0; ly < 22; ly++) {
          var spread = Math.round(open * (6 + ly * 0.9));
          for (var lx = -spread; lx < d.w + spread; lx++) {
            if (((lx + ly) & 1) === 0) R(ctx, d.x + lx, d.y + d.h - 1 + ly, 1, 1, P.sun);
          }
        }
        ctx.restore();
      }
      var leafW = Math.max(2, Math.round(d.w * (1 - 0.86 * open)));
      R(ctx, d.x, d.y, leafW, d.h, P.out);
      if (leafW > 2) {
        R(ctx, d.x + 1, d.y + 1, leafW - 2, d.h - 2, P.woodL);
        R(ctx, d.x + 1, d.y + 1, leafW - 2, 1, P.woodHi);
        R(ctx, d.x + 1, d.y + d.h - 2, leafW - 2, 1, P.woodD);
        if (leafW > 10) {
          var ph = Math.round(d.h * 0.52);
          var gx3 = d.x + 3, gy3 = d.y + 4, gw3 = leafW - 6, gh3 = ph;
          // 유리창 (따뜻한 실내 빛 2단 + 창살 + 반사광)
          R(ctx, gx3 - 1, gy3 - 1, gw3 + 2, gh3 + 2, P.out);
          R(ctx, gx3, gy3, gw3, gh3, P.glow);
          R(ctx, gx3, gy3 + Math.round(gh3 * 0.55), gw3, gh3 - Math.round(gh3 * 0.55), P.glowDeep);
          // 작은 펜던트 램프
          R(ctx, gx3 + Math.round(gw3 * 0.5), gy3, 1, Math.round(gh3 * 0.18), P.out);
          pixBlob(ctx, gx3 + gw3 * 0.5 + 0.5, gy3 + Math.round(gh3 * 0.24), 2.2, 2.0, P.sun);
          // 창살 (십자)
          R(ctx, gx3 + Math.round(gw3 / 2) - 1, gy3, 2, gh3, P.woodHi);
          R(ctx, gx3, gy3 + Math.round(gh3 * 0.44), gw3, 2, P.woodHi);
          // OPEN 미니 행잉
          R(ctx, gx3 + 2, gy3 + 2, Math.min(13, gw3 - 4), 4, P.accent);
          // 유리 반사
          for (var rf = 0; rf < 7; rf++) R(ctx, gx3 + 2 + rf * 0.5, gy3 + Math.round(gh3 * 0.52) + rf, 1, 1, 'rgba(255,255,255,0.65)');
          // 아래 판넬
          var p2y = gy3 + gh3 + 4, p2h = d.h - (p2y - d.y) - 6;
          R(ctx, gx3 - 1, p2y - 1, gw3 + 2, p2h + 2, P.out);
          R(ctx, gx3, p2y, gw3, p2h, P.woodHi);
          R(ctx, gx3, p2y, gw3, 1, P.woodL);
          for (var pv = p2y + 4; pv < p2y + p2h - 2; pv += 4) R(ctx, gx3 + 2, pv, gw3 - 4, 1, P.woodL);
          pixHeart(ctx, d.x + leafW / 2, p2y + p2h / 2, P.accentL, false);
          // 손잡이 (금색)
          var hx = d.x + leafW - 4, hy = d.y + Math.round(d.h * 0.48);
          R(ctx, hx - 1, hy - 2, 4, 9, P.out);
          R(ctx, hx, hy - 1, 2, 7, P.yellow);
          R(ctx, hx, hy - 1, 1, 2, P.white);
        }
      }
    }
    // 간판 위 반짝이
    var sp = (t * 0.9) % 1;
    if (sp < 0.3) {
      var ss = sp / 0.3;
      ctx.globalAlpha = 1 - ss;
      pixStar(ctx, bx + 6 * k - ss * 4, by + 7 * k - ss * 4, P.white);
      pixStar(ctx, bx + 96 * k + ss * 4, by + 10 * k - ss * 3, P.yellow);
      ctx.globalAlpha = 1;
    }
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
  }

  /* v3.3 · 초대장 상단 작은 아이콘 = 기념 티켓 이미지(meta.ticketDesign.img)와 동기화 · 비었을 때만 기본 엠블럼 */
  function inviteEmblemSrc() {
    var td = normalizeTicketDesign(state.meta && state.meta.ticketDesign);
    return td.image || './assets/emblem-heart.webp';
  }
  function renderInviteEmblem() {
    var img = el('inviteEmblemImg');
    if (img) img.src = inviteEmblemSrc();
  }

  function renderInvite() {
    var m = state.meta;
    var title = m.title || DEFAULT_META.title;
    renderInviteEmblem();
    setStyledTitle(el('inviteTitle'), title + '에 초대합니다!');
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

    try {
      var imgSrc = td.image || './assets/emblem-heart.webp';
      var emblem = await loadImage(imgSrc);
      ctx.save();
      ctx.beginPath();
      ctx.arc(126, 128, 64, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      if (td.image) drawCover(ctx, emblem, 62, 64, 128, 128);
      else ctx.drawImage(emblem, 62, 64, 128, 128);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(126, 128, 64, 0, Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.stroke();
    } catch (e) {
      if (td.image) {
        try {
          var em2 = await loadImage('./assets/emblem-heart.webp');
          ctx.save(); ctx.beginPath(); ctx.arc(126, 128, 64, 0, Math.PI * 2); ctx.clip();
          ctx.drawImage(em2, 62, 64, 128, 128); ctx.restore();
          ctx.beginPath(); ctx.arc(126, 128, 64, 0, Math.PI * 2);
          ctx.strokeStyle = accent; ctx.lineWidth = 5; ctx.stroke();
        } catch (e2) {}
      }
    }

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
    ctx.fillText('입장 티켓', cx, 262);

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
    ctx.fillText('HYUNWOO ♡ NAGI', cx, 464);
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
    if (nick) toast(nick + '님, 어서 오세요! 현우 ♡ 나기 기념 카페에 온 걸 환영해요 ♡');
    else toast('어서 오세요! 현우 ♡ 나기 기념 카페에 온 걸 환영해요 ♡');
  }

  function goHome() {
    closeAllZoneModals();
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
    var id = name + 'Modal';
    var modal = el(id);
    if (!modal) return;
    closeAllZoneModals();
    state.tab = name;
    modal.classList.remove('hidden');
    syncBodyLock();
    cafe.keys = {}; cafe.joy.x = 0; cafe.joy.y = 0; cafe.path = []; cafe.pathGoal = null;
    if (name === 'gallery') renderGallery();
    if (name === 'order') { renderDrinks(); renderHolders(); renderCup(); renderShelf(); renderCookieOption(); }
    if (name === 'lucky') { renderProbList(); renderDex(); }
    if (name === 'yejeol') { normalizePhotoSelection(); renderBgOptions().then(function () { renderPhotoStage(); }); }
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
      if (currentHeldDrink()) cafe.player.bubble = { text: '꿀꺽~ 맛있다! ♡', until: cafe.time + 3.2 };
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
        state.order.drink = d.id;
        renderDrinks();
        renderCup();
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
    var list = holdersList();
    for (var i = 0; i < list.length; i++) if (list[i].id === state.order.holder) return list[i];
    return list[0] || { id: 'emblem', name: '컵홀더', img: 'assets/emblem-heart.webp' };
  }

  function renderCup() {
    var cup = el('cupPreview');
    if (!cup) return;
    cup.dataset.drink = state.order.drink;
    var holder = currentHolder();
    el('cupSleeve').style.backgroundImage = 'url("' + assetUrl(holder.img) + '")';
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
  }

  function placeOrder() {
    var drink = DRINKS.filter(function (d) { return d.id === state.order.drink; })[0] || DRINKS[1];
    var holder = currentHolder();
    var withCookie = state.order.cookie !== false;
    var now = Date.now();
    var order = { id: 'o-' + now, drink: drink.id, holder: holder.id, cookie: withCookie, at: now };
    state.visitor.orders = (state.visitor.orders || []).concat([order]).slice(-30);
    state.visitor.consumption = { orderId: order.id, drink: 100, cookie: withCookie ? 100 : 0 };
    saveVisitor().catch(function (e) { console.warn(e); });

    var cup = el('cupPreview');
    cup.classList.remove('served');
    void cup.offsetWidth;
    cup.classList.add('served');

    renderPerkTray(drink, holder);
    renderShelf();
    cafe.pendingDrinkBubble = true;
    updateCafeHeader();
    renderSnackDock();
    var cc = el('cafeCanvas');
    if (cc) cc.dataset.holdingDrink = drink.id;
    toast(drink.name + (withCookie ? ' + 하트 쿠키' : '') + ' 주문 완료! 전프레 ' + perksList().length + '종을 받았어요 ♡');
  }

  function renderPerkTray(drink, holder) {
    var tray = el('perkTray');
    if (!tray) return;
    tray.textContent = '';
    perksList().forEach(function (p, i) {
      var imgSrc = p.dynamic ? holder.img : p.img;
      var card = document.createElement('div');
      card.className = 'perk-card';
      card.style.animationDelay = (i * 110) + 'ms';
      card.innerHTML = '<span class="perk-tag">전프레 · ' + esc(p.grade || '기본') + '</span>' +
        '<div class="perk-thumb"><img src="' + assetUrl(imgSrc) + '" alt="' + esc(p.name) + '"></div>' +
        '<p class="perk-name">' + esc(p.name) + '</p>';
      tray.appendChild(card);
    });
  }

  function renderShelf() {
    var orders = state.visitor.orders || [];
    var grid = el('shelfGrid');
    if (!grid) return;
    grid.textContent = '';
    var has = orders.length > 0;
    var hList = holdersList();
    var lastHolder = has ? (hList.filter(function (h) { return h.id === orders[orders.length - 1].holder; })[0] || hList[0]) : hList[0];
    perksList().forEach(function (p) {
      var item = document.createElement('div');
      item.className = 'shelf-item' + (has ? '' : ' locked');
      var imgSrc = p.dynamic ? lastHolder.img : p.img;
      item.innerHTML = (has ? '<span class="shelf-count-badge">×' + orders.length + '</span>' : '') +
        '<div class="perk-thumb"><img src="' + assetUrl(imgSrc) + '" alt="' + esc(p.name) + '"></div>' +
        '<p class="perk-name">' + esc(p.name) + ' <small style="color:var(--ink-soft);font-weight:700">· ' + esc(p.grade || '기본') + '</small></p>';
      grid.appendChild(item);
    });
    el('shelfCount').textContent = orders.length + '세트';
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
      var pct = totalP ? Math.round(LUCKY_GRADE_PROB[g] / totalP * 100) : 0;
      li.innerHTML = '<span><span class="p-rank">' + g + '</span>' + LUCKY_GRADE_LABELS[g] +
        ' <small style="color:var(--ink-soft);font-weight:600">(' + group.length + '종)</small></span>' +
        '<span class="p-prob">' + pct + '%</span>';
      ul.appendChild(li);
    });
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
      if (count > 0) collected += 1;
      var d = document.createElement('div');
      d.className = 'dex-item' + (count > 0 ? ' got' : ' locked');
      d.innerHTML = '<span class="dex-rank">' + esc(it.grade) + '</span>' +
        (count > 1 ? '<span class="dex-count">×' + count + '</span>' : '') +
        '<div class="dex-thumb"><img src="' + assetUrl(it.img) + '" alt="' + esc(it.name) + '" loading="eager"></div>' +
        '<p class="dex-name">' + esc(it.name) + '</p>';
      grid.appendChild(d);
    });
    el('dexChip').textContent = collected + ' / ' + items.length + ' 수집 완료';
    el('dexBarFill').style.width = (items.length ? Math.round((collected / items.length) * 100) : 0) + '%';
    var draws = state.visitor.draws || [];
    el('drawCountChip').textContent = draws.length + '회 뽑음';
  }

  function showLuckyResult(item) {
    var grade = item.grade || 'N';
    var rc = el('resultCard');
    rc.className = 'result-card rarity-' + String(grade).toLowerCase();
    rc.innerHTML = '<div class="result-holo" aria-hidden="true"></div>' +
      '<span class="rarity-tag">' + esc(grade) + '</span>' +
      '<span class="rank-badge">LUCKY · ' + esc(grade) + '</span>' +
      '<div class="result-img-wrap"><img src="' + assetUrl(item.img) + '" alt="' + esc(item.name) + '"></div>' +
      '<p class="result-name">' + esc(item.name) + '</p>' +
      '<p class="result-tier">' + esc(LUCKY_GRADE_LABELS[grade] || '럭키드로우 경품') + '</p>';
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

      state.visitor.dex = state.visitor.dex || {};
      state.visitor.dex[item.id] = (state.visitor.dex[item.id] || 0) + 1;
      state.visitor.draws = (state.visitor.draws || []).concat([{ itemId: item.id, grade: grade, at: Date.now() }]).slice(-100);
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
    ctx.fillText('HAPPY HYEONNA DAY', W / 2, H * 0.205);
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

    drawWallFrame(ctx, W * 0.06, H * 0.07, W * 0.38, H * 0.24, '#F9D2DE', 'HYUN', -2.5, false);
    drawWallFrame(ctx, W * 0.56, H * 0.07, W * 0.38, H * 0.24, '#CFE2F7', 'NAGI', 2.5, false);
    drawWallFrame(ctx, W * 0.30, H * 0.36, W * 0.40, H * 0.19, '#FFF3D2', 'HAPPY DAY', 0, true);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(61,46,42,0.55)';
    ctx.font = '800 ' + Math.round(W * 0.03) + 'px ' + SANS;
    ctx.letterSpacing = Math.round(W * 0.006) + 'px';
    ctx.fillText('HYUNWOO ♡ NAGI · CAFE WALL', W / 2, H * 0.955);
    ctx.letterSpacing = '0px';
  }

  /* v3.2 · 예절샷 포토존 배경 목록 (meta.photoBgs) ── */
  function findPhotoBg(id) {
    var list = photoBgList();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }
  function normalizePhotoSelection() {
    var list = photoBgList();
    if (!list.some(function (b) { return b.id === state.photo.bg; })) state.photo.bg = list[0].id;
    return state.photo.bg;
  }

  async function drawPhotoBg(ctx, W, H, bgOrId) {
    var bg = (bgOrId && typeof bgOrId === 'object') ? bgOrId : findPhotoBg(bgOrId);
    if (!bg) bg = photoBgList()[0];
    ctx.save();
    if (bg.img) {
      try {
        var custom = await loadImage(bg.img);
        drawCover(ctx, custom, 0, 0, W, H);
      } catch (e) {
        ctx.fillStyle = '#FBE7EE';
        ctx.fillRect(0, 0, W, H);
      }
    } else if (bg.kind === 'night') {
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
    } else if (bg.kind === 'wall') {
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
    var list = photoBgList();
    normalizePhotoSelection();
    box.textContent = '';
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
      el('cakeSub').textContent = '소원을 빌었나요? 함께 축하해요, 현우 ♡ 나기!';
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
  function renderGuestbook() {
    var wall = el('postitWall');
    if (!wall) return;
    wall.textContent = '';
    var all = state.guestbook || [];
    var pages = guestPageCount();
    if (!(state.guestPage >= 1)) state.guestPage = 1;
    if (state.guestPage > pages) state.guestPage = pages;
    /* v3.3 · 최신순 정렬 후 8개씩 한 페이지 */
    var sorted = all.slice().sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
    var start = (state.guestPage - 1) * GUEST_PER_PAGE;
    var pageItems = sorted.slice(start, start + GUEST_PER_PAGE);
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
      await storage.addGuestbook(entry);
      state.guestbook.push(entry);
      /* v3.3 · 새 글은 최신순 1페이지 맨 앞에 바로 보이게 */
      state.guestPage = 1;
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
    var cx = c.getContext('2d');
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
      var wx = 248 + ((p.x * 320) - 160) * (128 / 220);
      var wy = 1094 + ((p.y * 264) - 106) * (92 / 128);
      var h = 80 * (p.scale / 100);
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
  var COOKIE_BITES = [[0.80, 0.24, 0.20], [0.55, 0.14, 0.17], [0.86, 0.56, 0.18], [0.46, 0.50, 0.46]];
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
    var ctx = canvas.getContext('2d');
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
          }
        }).catch(function () {});
      }
    } else {
      drawDefaultCookieArt(ctx, S);
    }
    var n = clamp(bites || 0, 0, 4);
    for (var i = 0; i < n; i++) {
      var b = COOKIE_BITES[i];
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(b[0] * S, b[1] * S, b[2] * S, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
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
    renderAdminNpc();
    renderAdminSignboard();
    renderAdminGoods();
    renderAdminPhotoBgs();
    updateUsage();
    renderTicketDesignForm();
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
    try {
      await storage.saveMeta(m);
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
    cafeBuildBackground();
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
      var meta = Object.assign({}, DEFAULT_META);
      meta.npcs = defaultNpcs();
      meta.ticketDesign = defaultTicketDesign();
      meta = normalizeMeta(meta);
      await storage.saveMeta(meta);
      var now = Date.now();
      await storage.replaceGallery(DEFAULT_GALLERY.map(function (g, i) {
        return Object.assign({ addedAt: now - (DEFAULT_GALLERY.length - i) * 60000, custom: false }, g);
      }));
      await storage.replaceGuestbook(DEFAULT_GUESTBOOK.map(function (g) { return Object.assign({}, g); }));
      await reloadState();
      applyTheme(state.meta.theme, false);
      buildNpcs();
      applyCharLabels();
      preloadCakeToppers();
      renderAll();
      await cafeReloadNpcImages();
      await cafeReloadStandeeImages();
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
    resetPendingDelete();
    var box = el('adminGuest');
    if (!box) return;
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
      await reloadState();
      applyTheme(state.meta.theme, false);
      buildNpcs();
      applyCharLabels();
      preloadCakeToppers();
      renderAll();
      await cafeReloadNpcImages();
      await cafeReloadStandeeImages();
      cafeBuildBackground();
      renderAdminNpc();
      renderAdminGoods();
      renderAdminPhotoBgs();
      renderAdminSignboard();
      renderTicketDesignForm();
      sfReloadImages();
      if (state.screen === 'cafe' && state.entered) drawCafe();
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
    return i === 0 ? NPC_DEFAULT_SRC.hyunwoo : NPC_DEFAULT_SRC.nagi;
  }

  function renderAdminNpc() {
    var npcs = (state.meta && state.meta.npcs) || defaultNpcs();
    for (var i = 0; i < 2; i++) {
      var d = npcs[i] || DEFAULT_NPCS[i];
      var nameEl = el('npcName' + i), linesEl = el('npcLines' + i), pv = el('npcPreview' + i);
      if (nameEl) nameEl.value = d.name || '';
      if (linesEl) linesEl.value = (d.lines || []).join('\n');
      if (pv) pv.src = assetUrl(npcSrc(i));
      var subBtn = document.querySelector('#adminModal .admin-subtab[data-npc-sub="' + i + '"]');
      if (subBtn) subBtn.textContent = '캐릭터 ' + (i + 1) + ' · ' + (d.name || DEFAULT_NPCS[i].name);
      /* v3.2 · 등신대 전용 이미지 · 크기 슬라이더 */
      var spv = el('standeePreview' + i);
      if (spv) spv.src = assetUrl(standeeSrc(i));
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
      var cx = c.getContext('2d');
      cx.imageSmoothingQuality = 'high';
      cx.drawImage(img, 0, 0, c.width, c.height);
      autoCutoutCanvas(c);
      var out = c.toDataURL('image/webp', 0.9);
      if (out.indexOf('data:image/webp') !== 0) out = c.toDataURL('image/png');
      var npcs = state.meta.npcs = state.meta.npcs || defaultNpcs();
      npcs[i].img = out;
      await storage.saveMeta(state.meta);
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
    renderAdminNpc();
    await cafeReloadNpcImages(i);
    sf.imgsReady = false; sf.imgs = {}; sfEnsureImages().then(function () { if (sf.art) sfBuildStatic(); });
    toast('기본 이미지로 되돌렸어요.');
  }

  async function saveNpcFromForm(i) {
    var npcs = state.meta.npcs = state.meta.npcs || defaultNpcs();
    var name = (el('npcName' + i).value || '').trim().slice(0, 12) || DEFAULT_NPCS[i].name;
    var lines = (el('npcLines' + i).value || '').split(/\r?\n/).map(function (s) { return s.trim().slice(0, 40); }).filter(Boolean).slice(0, 20);
    npcs[i].name = name;
    npcs[i].lines = lines.length ? lines : DEFAULT_NPCS[i].lines.slice();
    try {
      await storage.saveMeta(state.meta);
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
    if (t) t.textContent = cnt === 1 ? n0 + ' 등신대 기념샷' : n0 + ' & ' + n1 + ' 등신대 기념샷';
    var note = el('standeeNote');
    if (note) note.textContent = cnt === 1
      ? n0 + ' 등신대 이미지 + 내 동물 아바타(음료 포함!) + 기념 카페 프레임·날짜·닉네임이 담긴 1080×1080 기념샷이에요 ♡'
      : '등신대 이미지 + 내 동물 아바타(음료 포함!) + 기념 카페 프레임·날짜·닉네임이 담긴 1080×1080 기념샷이에요 ♡';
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
      var cx = c.getContext('2d');
      cx.imageSmoothingQuality = 'high';
      cx.drawImage(img, 0, 0, c.width, c.height);
      autoCutoutCanvas(c);
      var out = c.toDataURL('image/webp', 0.9);
      if (out.indexOf('data:image/webp') !== 0) out = c.toDataURL('image/png');
      state.meta.npcs[i].standeeImg = out;
      await storage.saveMeta(state.meta);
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
    renderAdminNpc();
    await cafeReloadStandeeImages(i);
    if (state.screen === 'cafe' && state.entered) drawCafe();
    if (!el('standeeModal').classList.contains('hidden')) shotStandeePhoto();
    toast('기본 등신대 이미지로 되돌렸어요.');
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
    var img = document.createElement('img');
    img.className = 'goods-thumb' + (cls ? ' ' + cls : '');
    img.alt = '';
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
      row.appendChild(goodsThumb(p.dynamic ? (currentHolder().img || 'assets/emblem-heart.webp') : p.img));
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
    toast('케이크 토퍼를 기본값(현우 · 나기 SD)으로 되돌렸어요.');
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
    var file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('이미지 파일만 올릴 수 있어요!'); return; }
    if (photoBgList().length >= 12) { toast('배경은 최대 12개까지 추가할 수 있어요.'); return; }
    try {
      toast('새 배경을 준비하는 중…');
      var dataUrl = await compressImageFile(file, 960, 0.86);
      var nm = String(file.name || '새 배경').replace(/\.[^.]+$/, '').trim().slice(0, 20) || '새 배경';
      var bg = { id: 'pb-' + Date.now() + '-' + Math.floor(Math.random() * 1000), kind: 'custom', name: nm, img: dataUrl };
      state.meta.photoBgs = photoBgList().concat([bg]);
      await saveMetaNow();
      afterPhotoBgChange();
      toast('새 배경 「' + nm + '」을 추가했어요! 예절샷 배경으로 고를 수 있어요 ♡');
    } catch (err) {
      console.warn('[saengka] 포토존 배경 추가 실패', err);
      toast('배경을 추가하지 못했어요. 다시 시도해 주세요.');
    }
  }

  function deletePhotoBg(id) {
    var list = photoBgList();
    var next = list.filter(function (b) { return b.id !== id; });
    if (!next.length) {
      state.meta.photoBgs = defaultPhotoBgs();
      saveMetaNow(); afterPhotoBgChange();
      toast('배경이 모두 삭제되어 기본 배경 3종으로 되돌렸어요.');
      return;
    }
    state.meta.photoBgs = next;
    saveMetaNow(); afterPhotoBgChange();
    toast('배경을 삭제했어요.');
  }

  function resetPhotoBgsAll() {
    state.meta.photoBgs = defaultPhotoBgs();
    saveMetaNow(); afterPhotoBgChange();
    toast('예절샷 배경을 기본 배경 3종으로 되돌렸어요.');
  }

  /* ─────────────────────────────────────────────
     14. 동물형 아바타 (도트 스프라이트 5종)
     ───────────────────────────────────────────── */
  var AV_W = 32, AV_H = 36;
  var OFFSET_ANIM = 0;

  function defaultAvatar() {
    return { species: 'rabbit', bodyColor: 'ivory', pointColor: 'pink', acc: 'none', done: false };
  }
  function normalizeAvatar(a) {
    var d = defaultAvatar();
    if (!a || typeof a !== 'object') return d;
    if (typeof a.species === 'string' && AVATAR_SPECIES.some(function (s) { return s.id === a.species; })) {
      d.species = a.species;
      if (AVATAR_BODY_COLORS.some(function (c) { return c.id === a.bodyColor; })) d.bodyColor = a.bodyColor;
      if (AVATAR_POINT_COLORS.some(function (c) { return c.id === a.pointColor; })) d.pointColor = a.pointColor;
      if (AVATAR_ACCS.some(function (c) { return c.id === a.acc; })) d.acc = a.acc;
    } else if (typeof a.hair === 'string' || typeof a.skin === 'number') {
      // v2 사람형 아바타 → 동물형으로 자동 이행
      if (a.acc === 'cat') d.species = 'cat';
      else if (a.acc === 'bunny') d.species = 'rabbit';
      if (['pink', 'blush'].indexOf(a.outfit) >= 0) d.bodyColor = 'blush';
      else if (a.outfit === 'cream') d.bodyColor = 'ivory';
      else if (a.outfit === 'blue') d.bodyColor = 'sky';
      else if (a.outfit === 'butter') d.bodyColor = 'butter';
      else if (a.outfit === 'lavender') d.bodyColor = 'sky';
      if (a.hairColor === 'pink') d.pointColor = 'pink';
      else if (a.hairColor === 'mint') d.pointColor = 'mint';
      else if (a.hairColor === 'navy') d.pointColor = 'lavender';
      else if (a.hairColor === 'blonde') d.pointColor = 'brown';
      if (a.acc === 'ribbon') d.acc = 'ribbon';
      else if (a.acc === 'heartpin') d.acc = 'heartpin';
    }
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
    if (drinking) {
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
      Q(24, 20, 3, 2, B); Q(24, 21, 3, 1, BD);
    }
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
    var key = avatarSpriteKey(a, opts);
    var hit = avatarSpriteCache.get(key);
    if (hit) return hit;
    if (avatarSpriteCache.size > 360) avatarSpriteCache.clear();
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
    var w = hPx * AV_W / AV_H;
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
    var blink = (nowMs % 3600) > 3400;
    var ear = (Math.floor(t * 2.4) % 2) === 1;
    var tail = (Math.floor(t * 3.4) % 2) === 1;
    var hop = (Math.floor(t * 2.4) % 2) === 1 ? -6 : 0;
    // 그림자
    ctx.fillStyle = 'rgba(74,53,56,0.16)';
    ctx.beginPath(); ctx.ellipse(c.width / 2, 562, 104, 16, 0, 0, Math.PI * 2); ctx.fill();
    drawAvatarAt(ctx, av, { blink: blink, ear: ear, tail: tail }, c.width / 2, 560 + hop, 420);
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
    drawAvatarAt(ctx, state.visitor.avatar, {}, c.width / 2, 92, 86);
  }
  function renderAvatarOptions() {
    var av = normalizeAvatar(state.visitor.avatar);
    state.visitor.avatar = av;
    var spBox = el('optSpecies');
    if (spBox) {
      spBox.textContent = '';
      AVATAR_SPECIES.forEach(function (s) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip-btn' + (av.species === s.id ? ' active' : '');
        b.dataset.group = 'species'; b.dataset.val = s.id;
        b.textContent = s.emoji + ' ' + s.name;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', av.species === s.id ? 'true' : 'false');
        b.addEventListener('click', function () { setAvatarField('species', s.id); });
        spBox.appendChild(b);
      });
    }
    var bodyBox = el('optBody');
    if (bodyBox) {
      bodyBox.textContent = '';
      AVATAR_BODY_COLORS.forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'swatch-btn' + (av.bodyColor === c.id ? ' active' : '');
        b.style.background = c.color;
        b.dataset.group = 'bodyColor'; b.dataset.val = c.id;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', av.bodyColor === c.id ? 'true' : 'false');
        b.setAttribute('aria-label', '몸 색 ' + c.name); b.title = c.name;
        b.addEventListener('click', function () { setAvatarField('bodyColor', c.id); });
        bodyBox.appendChild(b);
      });
    }
    var ptBox = el('optPoint');
    if (ptBox) {
      ptBox.textContent = '';
      AVATAR_POINT_COLORS.forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'swatch-btn' + (av.pointColor === c.id ? ' active' : '');
        b.style.background = c.color;
        b.dataset.group = 'pointColor'; b.dataset.val = c.id;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', av.pointColor === c.id ? 'true' : 'false');
        b.setAttribute('aria-label', '포인트 색 ' + c.name); b.title = c.name;
        b.addEventListener('click', function () { setAvatarField('pointColor', c.id); });
        ptBox.appendChild(b);
      });
    }
    var accBox = el('optAcc');
    if (accBox) {
      accBox.textContent = '';
      AVATAR_ACCS.forEach(function (a) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip-btn' + (av.acc === a.id ? ' active' : '');
        b.dataset.group = 'acc'; b.dataset.val = a.id;
        b.textContent = a.name;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', av.acc === a.id ? 'true' : 'false');
        b.addEventListener('click', function () { setAvatarField('acc', a.id); });
        accBox.appendChild(b);
      });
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
      var cx = c.getContext('2d'); cx.drawImage(img, 0, 0, cw, ch);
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
    player: { x: CAFE_START.x, y: CAFE_START.y, facing: 1, walk: 0, moving: false, bubble: null, stuckT: 0, step: 0 },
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

  function buildNpcs() {
    var starts = [
      { x: 1010, y: 900, facing: -1, phase: 0, speed: 56, wait: 2.2 },
      { x: 610, y: 860, facing: 1, phase: 2.1, speed: 50, wait: 3.1 }
    ];
    var cnt = charCount();
    cafe.npcs = [];
    for (var i = 0; i < cnt; i++) {
      var st = starts[i];
      var npc = {
        idx: i, id: DEFAULT_NPCS[i].id, name: npcDisplayName(i),
        x: st.x, y: st.y, tx: st.x, ty: st.y, wait: npcWait(), phase: st.phase, speed: st.speed,
        facing: st.facing, bubble: null, stuck: 0, walk: 0, moving: false, _justPicked: false
      };
      cafe.npcs.push(npc);
      cafePickNpcTarget(npc);   /* 첫 대기 후 바로 걸어갈 목적지 */
    }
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
      cons.drink = 100;
      cons.cookie = last.cookie ? 100 : 0;
    }
    return cons;
  }
  function currentHeldDrink() {
    var last = lastOrder();
    if (!last || !last.drink) return null;
    var cons = syncConsumption();
    if (cons.drink <= 0) return null;
    return { drink: last.drink, holder: last.holder || 'emblem' };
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
    if (!last) { dock.classList.add('hidden'); return; }
    var cons = syncConsumption();
    dock.classList.remove('hidden');
    var dBtn = el('snackDrinkBtn'), dLiq = el('snackDrinkLiquid'), dLabel = el('snackDrinkLabel'), dPct = el('snackDrinkPct');
    var lv = clamp(cons.drink, 0, 100);
    dBtn.dataset.drink = last.drink || '';
    dBtn.dataset.level = String(lv);
    dBtn.classList.toggle('empty', lv <= 0);
    if (dLiq) dLiq.style.height = lv + '%';
    if (dLabel) dLabel.textContent = lv > 0 ? snackDrinkName(last.drink) : '다 마셨어요!';
    if (dPct) dPct.textContent = lv > 0 ? lv + '%' : '다시 주문 ↻';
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
    if (!last) return;
    var cons = syncConsumption();
    if (cons.drink <= 0) { openZoneModal('order'); return; }
    cons.drink = Math.max(0, cons.drink - 25);
    saveVisitor().catch(function (e) { console.warn(e); });
    renderSnackDock();
    var step = Math.min(3, Math.floor((100 - cons.drink) / 25) - 1);
    var lines = ['홀짝~ 달콤해! ♡', '꿀꺽! 시원하다~', '벌컥벌컥…', '쏙— 다 마셨어요!']; 
    popSnack('snackDrinkBtn', cons.drink > 0 ? ['꿀꺽!', '홀짝!', '벌컥!'][Math.max(0, step)] : '다 마셨어요!');
    if (cafe.player) cafe.player.bubble = { text: lines[Math.max(0, Math.min(3, step))], until: cafe.time + 3.0 };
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
    if (cons.cookie <= 0) { openZoneModal('order'); return; }
    cons.cookie = Math.max(0, cons.cookie - 25);
    saveVisitor().catch(function (e) { console.warn(e); });
    renderSnackDock();
    var step = Math.min(3, Math.floor((100 - cons.cookie) / 25) - 1);
    var lines = ['냠! 바삭해 ♡', '한 입 더 냠!', '오독오독…', '다 먹었어요!'];
    popSnack('snackCookieBtn', cons.cookie > 0 ? ['냠!', '오독!', '냠냠!'][Math.max(0, step)] : '다 먹었어요!');
    if (cafe.player) cafe.player.bubble = { text: lines[Math.max(0, Math.min(3, step))], until: cafe.time + 3.0 };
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
    if (cafe.zone) return { type: 'zone', zone: cafe.zone, label: cafe.zone.emoji + ' ' + cafe.zone.label };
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
        else if (act.type === 'zone') { tag.textContent = act.zone.emoji + ' ' + act.zone.name + ' 앞'; tag.classList.remove('hidden'); }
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

  /* v3.1 · 좌석 앉기 / 일어나기 */
  function sitDownOnSeat(seat) {
    if (!seat || cafe.sit) return;
    var p = cafe.player;
    cafe.sit = seat;
    cafe.path = []; cafe.pathGoal = null;
    p.x = seat.x; p.y = seat.y; p.facing = seat.facing; p.moving = false; p.stuckT = 0;
    cafe.joy.x = 0; cafe.joy.y = 0;
    cafe._uiKey = '';
    cafeSyncZoneUi();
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
    cafe.player.bubble = { text: txt, until: cafe.time + 4.6 };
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
      var speed = 190;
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
      if (n.wait > 0) { n.wait -= dt; n.moving = false; return; }
      var nx = n.tx - n.x, ny = n.ty - n.y;
      var nd = Math.sqrt(nx * nx + ny * ny);
      if (nd < 4) {
        n.moving = false;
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
      if (!nmoved) {
        n.stuck += dt;
        if (n.stuck > 0.25) { n.stuck = 0; n._justPicked = true; cafePickNpcTarget(n); }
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
    if (p.bubble && p.bubble.until <= cafe.time) p.bubble = null;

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
    cafeSyncZoneUi();
  }

  /* ── 이미지 로드 ── */
  function cafeLoadImages() {
    if (cafe.imagesReady) return Promise.resolve();
    var list = [
      ['frame1', './assets/poster-mirror.webp'],
      ['frame2', './assets/selfie-frame.webp'],
      ['frame3', './assets/night3d.webp'],
      ['frame4', './assets/kiss-color.webp'],
      ['frame5', './assets/photobooth-handheart.webp'],
      ['poster', './assets/poster-mirror.webp'],
      ['kissbw', './assets/kiss-bw.webp'],
      ['holder_emblem', './assets/emblem-heart.webp'],
      ['holder_sd', './assets/sd-cat-bunny.webp']
    ];
    var jobs = list.map(function (it) {
      return loadImage(it[1]).then(function (img) { cafe.images[it[0]] = img; cafe.srcs[it[0]] = it[1]; }).catch(function () {});
    });
    jobs.push(cafeReloadNpcImages());
    jobs.push(cafeReloadStandeeImages());
    return Promise.all(jobs).then(function () { cafe.imagesReady = true; });
  }
  /* v3.2 · 등신대 전용 이미지 (NPC SD 이미지와 분리 · meta.npcs[i].standeeImg) */
  function cafeReloadStandeeImages(only) {
    var idxs = typeof only === 'number' ? [only] : [0, 1];
    return Promise.all(idxs.map(function (i) {
      var src = standeeSrc(i);
      var url = assetUrl(src);
      return loadFreshImage(url).then(function (img) {
        cafe.images['standee' + i] = img;
        cafe.srcs['standee' + i] = src;
        delete cropCache[src];
        getCrop(src, img);
      }).catch(function () {});
    }));
  }
  function cafeReloadNpcImages(only) {
    var idxs = typeof only === 'number' ? [only] : [0, 1];
    return Promise.all(idxs.map(function (i) {
      var src = npcSrc(i);
      var url = assetUrl(src);
      return loadFreshImage(url).then(function (img) {
        cafe.images['npc' + i] = img;
        cafe.srcs['npc' + i] = src;
        delete cropCache[src];
        getCrop(src, img);
      }).catch(function () {});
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

  function cafeBuildBackground() {
    if (!cafe.imagesReady) return;
    var c = cafe.bg || (cafe.bg = document.createElement('canvas'));
    c.width = CAFE_AW; c.height = CAFE_AH;
    var ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    var P = pixPalette();
    var im = cafe.images;
    ctx.clearRect(0, 0, CAFE_AW, CAFE_AH);

    /* ── 1. 벽면 (y 0..70) ── */
    R(ctx, 0, 0, 400, 70, P.wall);
    for (var sx = 0; sx < 400; sx += 16) R(ctx, sx, 0, 8, 62, P.wallStripe);
    R(ctx, 0, 0, 400, 2, P.wallTrim);
    R(ctx, 0, 2, 400, 1, P.woodD);
    R(ctx, 0, 3, 400, 1, P.wallHi);
    // 웨인스코팅
    R(ctx, 0, 62, 400, 8, P.wainscot);
    R(ctx, 0, 62, 400, 1, P.wainscotLine);
    R(ctx, 0, 63, 400, 1, P.wallHi);
    for (var wx = 5; wx < 400; wx += 14) {
      R(ctx, wx, 64, 10, 5, P.wainscotD);
      R(ctx, wx + 1, 65, 8, 3, P.wainscot);
    }
    R(ctx, 0, 69, 400, 1, P.wainscotLine);
    // 가랜드 (벽 상단)
    R(ctx, 0, 4, 400, 1, P.out);
    var flagCols = [P.accent, P.yellow, P.blue, P.mint, P.accentL];
    for (var fi = 0; fi < 40; fi++) {
      var fx = fi * 10 + 5;
      var col = flagCols[fi % flagCols.length];
      for (var fr = 0; fr < 5; fr++) {
        R(ctx, fx - fr, 5 + fr, fr * 2 + 1, 1, col);
      }
      R(ctx, fx - 4, 9, 9, 1, 'rgba(74,53,56,0.35)');
    }

    /* ── 2. 메뉴 보드 (x 10..122, y 12..48) ── */
    R(ctx, 10, 12, 112, 36, P.out);
    R(ctx, 11, 13, 110, 34, P.wood);
    R(ctx, 11, 13, 110, 1, P.woodHi);
    R(ctx, 13, 15, 106, 30, P.cream);
    R(ctx, 13, 15, 106, 1, P.white);
    /* v3.1: CAFE MENU 글씨는 고해상도 배경 오버레이에서 그림 */
    R(ctx, 20, 24, 92, 1, P.accentXL);
    var menuDrinks = [
      { id: 'americano', name: '아메리카노' },
      { id: 'strawberry', name: '딸기라떼' },
      { id: 'bluelemon', name: '블루레몬' }
    ];
    menuDrinks.forEach(function (d, i) {
      var mx = 30 + i * 36;
      var liq = CUP_LIQUID[d.id] || CUP_LIQUID.strawberry;
      // 작은 픽셀 컵
      R(ctx, mx - 4, 27, 8, 1, P.out);
      R(ctx, mx - 5, 28, 10, 1, P.white);
      R(ctx, mx - 5, 29, 10, 8, P.out);
      R(ctx, mx - 4, 30, 8, 6, liq[0]);
      R(ctx, mx + 2, 30, 2, 6, liq[1]);
      R(ctx, mx - 4, 32, 8, 2, P.white);
      R(ctx, mx - 4, 32, 8, 1, P.accentL);
      // (v3.1) 이름 글씨는 고해상도 배경 오버레이에서 그림
    });

    /* ── 3. 전시 갤러리 벽면 (액자 5개) ── */
    var gImgs = [im.frame1, im.frame2, im.frame3, im.frame4, im.frame5];
    for (var gi = 0; gi < 5; gi++) {
      var gx = 136 + gi * 26, gy0 = 39, gw = 22, gh = 24;
      // 그림자
      R(ctx, gx + 1, gy0 + 1, gw, gh, 'rgba(74,53,56,0.18)');
      // 액자
      R(ctx, gx - 1, gy0 - 1, gw + 2, gh + 2, P.out);
      R(ctx, gx, gy0, gw, gh, P.woodL);
      R(ctx, gx, gy0, gw, 1, P.woodHi);
      R(ctx, gx + 2, gy0 + 2, gw - 4, 16, P.creamD);
      if (gImgs[gi]) {
        ctx.save(); ctx.imageSmoothingEnabled = true;
        drawCover(ctx, gImgs[gi], gx + 2, gy0 + 2, gw - 4, 16);
        ctx.restore(); ctx.imageSmoothingEnabled = false;
      }
      R(ctx, gx + 2, gy0 + 2, gw - 4, 1, 'rgba(255,255,255,0.45)');
      // 캡션 하트
      pixHeart(ctx, gx + gw / 2, gy0 + 21, gi % 2 ? P.accent : P.blue, false);
      // 액자 위 스포트라이트
      R(ctx, gx + gw / 2 - 2, gy0 - 5, 4, 2, P.out);
      R(ctx, gx + gw / 2 - 1, gy0 - 4, 2, 1, P.yellow);
    }

    /* ── 4. 카페 간판 (가운데 상단) ── */
    R(ctx, 124, 9, 152, 24, P.out);
    R(ctx, 125, 10, 150, 22, P.woodD);
    R(ctx, 125, 10, 150, 1, P.woodL);
    R(ctx, 127, 12, 146, 18, P.cream);
    R(ctx, 128, 13, 144, 1, P.accentXL);
    R(ctx, 128, 28, 144, 1, P.accentXL);
    /* v3.1: 간판 제목·부제는 고해상도 배경 오버레이에서 그림 */
    pixHeart(ctx, 131, 17, P.accentL, false); pixHeart(ctx, 269, 17, P.accentL, false);

    /* ── 5. 아치 창문 + 커튼 + 작은 액자 2개 + HAPPY BDAY 도트 레터링 ── */
    pixStar(ctx, 292, 18, P.yellow); pixStar(ctx, 318, 12, P.accentL); pixStar(ctx, 360, 15, P.blue); pixStar(ctx, 386, 22, P.yellow);
    /* v3.1: 'HAPPY DAY' / '기념 카페' 레터링은 고해상도 배경 오버레이에서 그림 */
    R(ctx, 344, 16, 4, 1, P.blueL); R(ctx, 348, 30, 3, 1, P.yellow); R(ctx, 374, 28, 4, 1, P.mint); R(ctx, 386, 12, 3, 1, P.accentL);
    R(ctx, 285, 40, 60, 28, P.out);
    R(ctx, 286, 41, 58, 26, P.woodHi);
    R(ctx, 289, 44, 52, 20, P.sky);
    R(ctx, 289, 60, 52, 4, P.skyD);
    pixBlob(ctx, 332, 50, 4, 4, P.sun);
    pixBlob(ctx, 332, 50, 2, 2, P.white);
    pixBlob(ctx, 301, 52, 6, 1.6, P.white);
    pixBlob(ctx, 305, 50, 3, 1.5, P.white);
    pixBlob(ctx, 318, 57, 5, 1.4, P.white);
    R(ctx, 313, 44, 2, 20, P.woodHi);
    R(ctx, 289, 53, 52, 2, P.woodHi);
    R(ctx, 289, 44, 5, 20, P.accentL); R(ctx, 290, 44, 1, 20, P.accent);
    R(ctx, 336, 44, 5, 20, P.accentL); R(ctx, 339, 44, 1, 20, P.accent);
    R(ctx, 283, 68, 64, 3, P.out); R(ctx, 284, 69, 62, 1, P.woodHi);
    // 작은 포스터 액자 2개
    var pImgs = [im.poster, im.kissbw];
    for (var pi2 = 0; pi2 < 2; pi2++) {
      var px2 = 350 + pi2 * 22, py2 = 42;
      R(ctx, px2 - 1, py2 - 1, 21, 25, P.out);
      R(ctx, px2, py2, 19, 23, P.white);
      if (pImgs[pi2]) {
        ctx.save(); ctx.imageSmoothingEnabled = true;
        drawCover(ctx, pImgs[pi2], px2 + 2, py2 + 2, 15, 15);
        ctx.restore(); ctx.imageSmoothingEnabled = false;
      }
      R(ctx, px2 + 2, py2 + 18, 15, 1, P.accentXL);
      pixHeart(ctx, px2 + 9.5, py2 + 20.5, P.accent, false);
    }

    /* ── 6. 바닥 (y 70..360) 오크 나무 판자 ── */
    var frows = Math.round((CAFE_AH - 70) / 10);
    for (var row = 0; row < frows; row++) {
      var ry = 70 + row * 10;
      var base = (row % 2 === 0) ? P.floorA : P.floorB;
      R(ctx, 0, ry, 400, 10, base);
      R(ctx, 0, ry, 400, 1, P.floorHi);
      R(ctx, 0, ry + 9, 400, 1, P.floorLine);
      // 판자 이음새
      var off = ((row * 7) % 28);
      for (var jx = off; jx < 400; jx += 28) {
        R(ctx, jx, ry + 1, 1, 8, P.floorLine);
        R(ctx, jx + 1, ry + 1, 1, 8, P.floorHi);
      }
      // 나뭇결 / 옹이
      for (var kx = 0; kx < 6; kx++) {
        var gx2 = ((row * 53 + kx * 71) % 380) + 8;
        R(ctx, gx2, ry + 4, 5, 1, P.floorShade);
        R(ctx, gx2 + 2, ry + 5, 4, 1, P.floorShade);
      }
      if (row % 3 === 1) {
        var knotX = ((row * 97) % 360) + 20;
        R(ctx, knotX, ry + 4, 3, 2, P.floorShade);
        R(ctx, knotX + 1, ry + 4, 1, 1, P.floorLine);
      }
    }
    // 벽-바닥 경계 그림자
    R(ctx, 0, 70, 400, 1, P.out);
    for (var bx2 = 0; bx2 < 400; bx2++) { if ((bx2 & 1) === 0) R(ctx, bx2, 71, 1, 1, 'rgba(74,53,56,0.18)'); }

    // 창문 햇살 (디더)
    for (var sy = 70; sy < 188; sy++) {
      var u2 = (sy - 70) / 118;
      var lx0 = Math.round(lerp(289, 196, u2));
      var lx1 = Math.round(lerp(341, 336, u2));
      for (var sxx = lx0; sxx < lx1; sxx++) {
        if (((sxx + sy) & 1) === 0) R(ctx, sxx, sy, 1, 1, P.sunbeam);
      }
    }
    // 햇살 아래 밝은 패치
    ditherEllipse(ctx, 266, 168, 50, 14, P.sun, 0.35);

    /* ── 7. 라운드 러그 (중앙) ── */
    (function () {
      var rx0 = 134, ry0 = 148, rw = 132, rh = 108;
      R(ctx, rx0 + 2, ry0 + 2, rw, rh, 'rgba(74,53,56,0.14)');
      R(ctx, rx0 - 1, ry0 - 1, rw + 2, rh + 2, P.out);
      R(ctx, rx0, ry0, rw, rh, P.accentL);
      for (var cy2 = 0; cy2 < rh - 6; cy2 += 6) {
        for (var cx2 = 0; cx2 < rw - 6; cx2 += 6) {
          var cc = (((cx2 / 6) | 0) + ((cy2 / 6) | 0)) % 2 === 0 ? P.accentXL : P.cream;
          R(ctx, rx0 + 3 + cx2, ry0 + 3 + cy2, 6, 6, cc);
        }
      }
      // 테두리 점선
      for (var tx2 = rx0 + 4; tx2 < rx0 + rw - 4; tx2 += 6) { R(ctx, tx2, ry0 + 1, 3, 1, P.cream); R(ctx, tx2, ry0 + rh - 2, 3, 1, P.cream); }
      for (var ty2 = ry0 + 4; ty2 < ry0 + rh - 4; ty2 += 6) { R(ctx, rx0 + 1, ty2, 1, 3, P.cream); R(ctx, rx0 + rw - 2, ty2, 1, 3, P.cream); }
    })();

    /* ── 8. 현관 매트 ── */
    (function () {
      var mx = 172, my = 432, mw = 56, mh = 17;
      R(ctx, mx, my, mw, mh, P.out);
      for (var my2 = 0; my2 < 5; my2++) for (var mx2 = 0; mx2 < 14; mx2++) {
        R(ctx, mx + 1 + mx2 * 3.85, my + 1 + my2 * 3.1, 3.85, 3.1, ((mx2 + my2) % 2 === 0) ? P.accentXL : P.cream);
      }
      /* v3.1: WELCOME 글씨는 고해상도 배경 오버레이에서 그림 */
    })();

    /* ── 9. 구역 안내 표지 (바닥 점선 링 + 작은 아이콘 타일) ── */
    CAFE_ZONES.forEach(function (z) {
      var zx = z.x / ART, zy = z.y / ART;
      pixRing(ctx, zx, zy, z.r / ART * 0.64, z.r / ART * 0.30, P.accent, 4);
      pixRing(ctx, zx, zy, z.r / ART * 0.64 - 2, z.r / ART * 0.30 - 1.2, P.white, 6);
      drawZoneTile(ctx, zx, zy + 1, z.id, P);
    });

    /* ── 10. 주문 카운터 + 에스프레소 머신 ── */
    (function () {
      // 그림자
      R(ctx, 14, 109, 114, 4, 'rgba(74,53,56,0.20)');
      // 캐비닛
      R(ctx, 14, 86, 114, 24, P.out);
      R(ctx, 15, 87, 112, 22, P.wood);
      R(ctx, 15, 87, 112, 2, P.woodHi);
      R(ctx, 15, 106, 112, 2, P.woodD);
      for (var i = 0; i < 3; i++) {
        var px3 = 23 + i * 35;
        R(ctx, px3, 92, 30, 13, P.woodD);
        R(ctx, px3 + 1, 93, 28, 11, P.woodL);
        R(ctx, px3 + 1, 93, 28, 1, P.woodHi);
        R(ctx, px3 + 12, 98, 5, 2, P.woodD);
      }
      // 상판
      R(ctx, 10, 79, 122, 8, P.out);
      R(ctx, 11, 80, 120, 6, P.woodL);
      R(ctx, 11, 80, 120, 1, P.woodHi);
      R(ctx, 11, 85, 120, 1, P.woodD);
      // ORDER 표찰 (카운터 앞)
      R(ctx, 52, 94, 38, 10, P.cream);
      R(ctx, 52, 94, 38, 1, P.accentL);
      R(ctx, 52, 103, 38, 1, P.accentL);
      /* v3.1: ORDER ♡ 글씨는 고해상도 배경 오버레이에서 그림 */

      // 에스프레소 머신 (x 18..54, y 58..79)
      R(ctx, 18, 76, 38, 3, P.out);
      R(ctx, 19, 60, 36, 17, P.out);
      R(ctx, 20, 61, 34, 15, '#DCE1E8');
      R(ctx, 20, 61, 34, 2, '#FFFFFF');
      R(ctx, 20, 73, 34, 3, '#AFB8C4');
      // 압력 게이지
      pixBlob(ctx, 28, 67, 3, 3, P.out); pixBlob(ctx, 28, 67, 2, 2, P.white); R(ctx, 28, 65, 1, 2, P.accentD);
      // 버튼들
      R(ctx, 44, 63, 2, 2, P.accent); R(ctx, 47, 63, 2, 2, P.mint); R(ctx, 50, 63, 2, 2, P.yellow);
      // 그룹 헤드 + 포터필터
      R(ctx, 32, 69, 12, 4, P.out); R(ctx, 33, 70, 10, 2, '#8A94A3');
      R(ctx, 35, 73, 8, 2, P.out); R(ctx, 39, 75, 2, 2, P.out);
      // 스팀 완드
      R(ctx, 50, 68, 1, 7, P.out); R(ctx, 49, 75, 2, 1, P.out);
      // 받침 위 컵
      R(ctx, 34, 73, 5, 4, P.white); R(ctx, 35, 74, 3, 1, '#8A5A3C');
      R(ctx, 22, 77, 30, 1, P.woodD);

      // POS 레지스터 (x 58..78)
      R(ctx, 58, 74, 16, 5, P.out); R(ctx, 59, 75, 14, 3, P.blueD);
      R(ctx, 57, 63, 18, 12, P.out); R(ctx, 58, 64, 16, 10, P.blueL);
      R(ctx, 59, 65, 14, 2, P.white); R(ctx, 59, 68, 10, 2, P.white);
      R(ctx, 54, 64, 3, 9, P.out);

      // 벨 (x 83..89)
      pixBlob(ctx, 86, 77, 3, 3, P.out); pixBlob(ctx, 86, 77, 2, 2, P.yellow); R(ctx, 84, 79, 5, 1, P.woodD);

      // 케이크 돔 (x 92..114)
      R(ctx, 92, 77, 22, 3, P.out); R(ctx, 93, 78, 20, 1, P.woodL);
      pixBlob(ctx, 103, 68, 10, 10, 'rgba(214,238,255,0.85)');
      R(ctx, 94, 76, 18, 1, 'rgba(214,238,255,0.9)');
      // 돔 안 케이크
      R(ctx, 97, 71, 12, 5, P.out); R(ctx, 98, 72, 10, 4, P.cream); R(ctx, 98, 72, 10, 1, P.accentL);
      R(ctx, 100, 70, 2, 1, P.accent); R(ctx, 105, 70, 2, 1, P.accent);
      // 돔 테두리 + 하이라이트
      pixRing(ctx, 103, 68, 10, 10, P.out, 0);
      R(ctx, 95, 61, 1, 4, P.white); R(ctx, 96, 60, 2, 1, P.white);
      R(ctx, 94, 68, 1, 1, P.out); R(ctx, 112, 68, 1, 1, P.out);

      // 컵 3개 쌓기 (x 117..125)
      for (var ci = 0; ci < 3; ci++) {
        R(ctx, 117, 76 - ci * 4, 8, 4, P.out);
        R(ctx, 118, 77 - ci * 4, 6, 2, [P.pink, P.white, P.blueL][ci]);
      }
    })();

    /* ── 11. 럭드 캡슐 머신 (x 337..389, y 60..131) ── */
    (function () {
      var mcx = 363;
      R(ctx, 342, 127, 44, 4, 'rgba(74,53,56,0.20)');
      // 별 토퍼
      pixStar(ctx, mcx, 60, P.out); pixStar(ctx, mcx, 60, P.yellow);
      // 캡슐 돔
      pixBlob(ctx, mcx, 79, 16, 15, P.out);
      pixBlob(ctx, mcx, 79, 14.5, 13.5, '#DDF0FF');
      pixBlob(ctx, mcx, 82, 14.5, 10, P.blueL);
      // 캡슐들
      var caps = [[354, 76, P.accent], [362, 72, P.yellow], [370, 77, P.blue], [357, 84, P.mint], [365, 83, P.pink], [373, 84, P.purple], [362, 89, P.yellow], [371, 90, P.accent]];
      caps.forEach(function (c) {
        pixBlob(ctx, c[0], c[1], 2.4, 2.4, P.out);
        pixBlob(ctx, c[0], c[1], 1.5, 1.5, c[2]);
        R(ctx, c[0] - 1, c[1] - 1, 1, 1, 'rgba(255,255,255,0.8)');
      });
      // 유리 광택
      R(ctx, 351, 70, 1, 3, P.white); R(ctx, 352, 68, 2, 1, P.white);
      pixBlob(ctx, mcx, 79, 16, 15, 'rgba(0,0,0,0)');
      // 돔 받침 링
      R(ctx, 347, 92, 32, 4, P.out); R(ctx, 348, 93, 30, 2, P.accentD);
      // 본체
      R(ctx, 340, 95, 46, 34, P.out);
      R(ctx, 341, 96, 44, 32, P.accent);
      R(ctx, 341, 96, 44, 2, P.accentL);
      R(ctx, 341, 126, 44, 2, P.accentD);
      R(ctx, 343, 98, 1, 28, 'rgba(255,255,255,0.35)');
      // 디스플레이
      R(ctx, 345, 100, 36, 10, P.out);
      R(ctx, 346, 101, 34, 8, P.cream);
      /* v3.1: LUCKY 글씨는 고해상도 배경 오버레이에서 그림 */
      // 손잡이
      pixBlob(ctx, mcx, 117, 6, 6, P.out); pixBlob(ctx, mcx, 117, 4.5, 4.5, P.white);
      R(ctx, mcx - 1, 113, 2, 6, P.accentD); R(ctx, mcx + 1, 116, 3, 2, P.accentD);
      // 배출구
      R(ctx, 351, 124, 24, 5, P.out); R(ctx, 352, 125, 22, 3, P.out2);
      // 볼트
      R(ctx, 343, 112, 2, 2, P.accentD); R(ctx, 381, 112, 2, 2, P.accentD);
      R(ctx, 343, 122, 2, 2, P.accentD); R(ctx, 381, 122, 2, 2, P.accentD);
    })();

    /* ── 12. 포토월 부스 (x 330..388, y 250..302) ── */
    (function () {
      var oy0 = 250;
      R(ctx, 334, oy0 + 48, 50, 4, 'rgba(74,53,56,0.20)');
      // 백보드
      R(ctx, 332, oy0, 54, 50, P.out);
      R(ctx, 333, oy0 + 1, 52, 48, P.accentXL);
      // 스트라이프
      for (var sx2 = 333; sx2 < 385; sx2 += 8) R(ctx, sx2, oy0 + 1, 4, 48, P.accentTint);
      // 헤더
      R(ctx, 336, oy0 + 4, 46, 8, P.accent);
      R(ctx, 336, oy0 + 4, 46, 1, P.accentL);
      /* v3.1: PHOTO ZONE 글씨는 고해상도 배경 오버레이에서 그림 */
      // 큰 폴라로이드
      R(ctx, 335, oy0 + 15, 24, 30, P.out);
      R(ctx, 336, oy0 + 16, 22, 28, P.white);
      if (im.poster) {
        ctx.save(); ctx.imageSmoothingEnabled = true;
        drawCover(ctx, im.poster, 338, oy0 + 18, 18, 18);
        ctx.restore(); ctx.imageSmoothingEnabled = false;
      } else R(ctx, 338, oy0 + 18, 18, 18, P.accentL);
      R(ctx, 338, oy0 + 37, 18, 1, P.accentXL);
      pixHeart(ctx, 347, oy0 + 40, P.accent, false);
      // 카메라 + 삼각대
      R(ctx, 363, oy0 + 19, 16, 11, P.out);
      R(ctx, 364, oy0 + 20, 14, 9, P.blue);
      R(ctx, 364, oy0 + 20, 14, 1, P.blueL);
      pixBlob(ctx, 371, oy0 + 24, 3.4, 3.4, P.out); pixBlob(ctx, 371, oy0 + 24, 2, 2, P.out2);
      R(ctx, 370, oy0 + 23, 1, 1, P.white);
      R(ctx, 366, oy0 + 17, 4, 2, P.out); R(ctx, 366, oy0 + 17, 3, 1, P.yellow);
      // 삼각대 다리
      R(ctx, 369, oy0 + 30, 1, 5, P.out); R(ctx, 367, oy0 + 35, 1, 10, P.out); R(ctx, 373, oy0 + 35, 1, 10, P.out);
      R(ctx, 365, oy0 + 44, 1, 3, P.out); R(ctx, 374, oy0 + 44, 1, 3, P.out);
      // (4컷 스트립은 헤더 가림 방지를 위해 생략)
      // 스파클
      pixStar(ctx, 384, oy0 + 16, P.yellow);
    })();

    /* ── 13. (v3.1) 케이크 & 방명록 보드는 고해상도 배경 오버레이(drawCakeHD · drawGuestbookBoard)에서 그림 ── */

    /* ── 14. 등신대 무대 플랫폼 (중심 200,176) ── */
    (function () {
      pixBlob(ctx, 200, 179, 29, 8, 'rgba(74,53,56,0.20)');
      pixBlob(ctx, 200, 177, 28, 7, P.out);
      pixBlob(ctx, 200, 176.5, 27, 6, P.white);
      pixBlob(ctx, 200, 176.5, 22, 4.5, P.accentXL);
      R(ctx, 182, 177, 36, 1, P.accentL);
    })();

    /* ── 15. 화분 4개 ── */
    function artPlant(cx, baseY, sc) {
      var pw = Math.round(11 * sc), ph = Math.round(9 * sc);
      R(ctx, cx - pw / 2 - 1, baseY - ph - 1, pw + 2, ph + 1, P.out);
      R(ctx, cx - pw / 2, baseY - ph, pw, ph, P.pot);
      R(ctx, cx - pw / 2, baseY - ph, pw, 1, P.white);
      R(ctx, cx - pw / 2 - 1, baseY - ph - 2, pw + 2, 2, P.potD);
      R(ctx, cx - pw / 2, baseY - 3, pw, 2, P.potD);
      pixBlob(ctx, cx, baseY - ph - 6 * sc, 7.5 * sc, 6.5 * sc, P.out);
      pixBlob(ctx, cx, baseY - ph - 6 * sc, 6.5 * sc, 5.5 * sc, P.leafD);
      pixBlob(ctx, cx - 3 * sc, baseY - ph - 8 * sc, 4.5 * sc, 4 * sc, P.leaf);
      pixBlob(ctx, cx + 3 * sc, baseY - ph - 7 * sc, 4 * sc, 3.6 * sc, P.leaf);
      pixBlob(ctx, cx, baseY - ph - 11 * sc, 3.4 * sc, 3 * sc, P.leafL);
      R(ctx, cx - 1, baseY - ph - 8 * sc, 1, 2, P.leafD);
    }
    artPlant(15, 447, 1.0);
    artPlant(385, 447, 1.0);
    artPlant(10, 200, 0.82);
    artPlant(390, 180, 0.82);

    /* ── 16. 아래쪽 라운지 — 선물 테이블 + 풍선 ── */
    (function () {
      var tx = 200, ty = 392;
      pixBlob(ctx, tx, ty + 5, 24, 22, 'rgba(74,53,56,0.20)');
      // 동그란 나무 테이블
      pixBlob(ctx, tx, ty, 22, 22, P.out);
      pixBlob(ctx, tx, ty, 20.5, 20.5, P.woodL);
      pixBlob(ctx, tx, ty, 18, 18, P.woodHi);
      // 나무결 포인트
      R(ctx, tx - 12, ty + 8, 7, 1, P.woodL); R(ctx, tx + 4, ty - 13, 8, 1, P.woodL); R(ctx, tx - 15, ty - 3, 4, 1, P.woodL);
      R(ctx, tx + 8, ty + 11, 6, 1, P.woodL);
      // 선물상자 그리기
      function gift(gx, gy, gw, gh, col, rib) {
        R(ctx, gx - 1, gy - 1, gw + 2, gh + 2, P.out);
        R(ctx, gx, gy, gw, gh, col);
        R(ctx, gx, gy, gw, 1, 'rgba(255,255,255,0.55)');
        R(ctx, gx + Math.floor(gw / 2) - 1, gy, 2, gh, rib);
        R(ctx, gx, gy + Math.floor(gh / 2) - 1, gw, 2, rib);
        R(ctx, gx + Math.floor(gw / 2) - 2, gy - 3, 5, 3, P.out);
        R(ctx, gx + Math.floor(gw / 2) - 1, gy - 2, 3, 1, rib);
      }
      gift(tx - 14, ty - 11, 13, 11, P.accentL, P.accentD);
      gift(tx + 2, ty - 5, 10, 9, P.blueL, P.blue);
      gift(tx - 7, ty + 3, 9, 8, P.yellow, P.accentD);
      // 하트 카드
      R(ctx, tx + 7, ty + 8, 7, 5, P.out); R(ctx, tx + 8, ty + 9, 5, 3, P.white); pixHeart(ctx, tx + 10.5, ty + 10.5, P.accent, false);
      // 리본 컬 끝
      R(ctx, tx - 16, ty + 8, 4, 1, P.accentD); R(ctx, tx - 13, ty + 10, 3, 1, P.accentD);
    })();
    // 풍선 묶음 (카운터 왼쪽 기둥 근처)
    (function () {
      var bx3 = 24, by3 = 150;
      [[-6, -8, P.accent], [4, -12, P.blue], [0, -2, P.yellow]].forEach(function (b) {
        pixBlob(ctx, bx3 + b[0], by3 + b[1], 4.6, 5.4, P.out);
        pixBlob(ctx, bx3 + b[0], by3 + b[1], 3.6, 4.4, b[2]);
        R(ctx, bx3 + b[0] - 1, by3 + b[1] - 2, 1, 2, 'rgba(255,255,255,0.85)');
        R(ctx, bx3 + b[0], by3 + b[1] + 5, 1, 10, P.out);
      });
    })();
    // 바닥에 흩어진 꽃잎/컨페티 포인트
    var petalCols = [P.accentL, P.yellow, P.blueL, P.mint, P.accentXL];
    for (var pf2 = 0; pf2 < 90; pf2++) {
      var px4 = Math.round(((Math.sin(pf2 * 41.3) * 7131.7) % 1 + 1) % 1 * 392) + 4;
      var py4 = 130 + Math.round(((Math.sin(pf2 * 77.9 + 2.1) * 3191.3) % 1 + 1) % 1 * 316);
      if (cafeHits(px4 * ART, py4 * ART, 4)) continue;
      R(ctx, px4, py4, 2, 1, petalCols[pf2 % petalCols.length]);
      if (pf2 % 5 === 0) R(ctx, px4 + 1, py4 - 1, 1, 1, P.white);
    }
    // 카페 앞쪽 마감 (바닥 가장자리 선반)
    R(ctx, 0, CAFE_AH - 8, 400, 8, P.wainscotD);
    R(ctx, 0, CAFE_AH - 8, 400, 1, P.wainscotLine);
    R(ctx, 0, CAFE_AH - 7, 400, 1, P.wallHi);
    R(ctx, 0, CAFE_AH - 1, 400, 1, P.out);
    for (var lx2 = 12; lx2 < 400; lx2 += 24) R(ctx, lx2, CAFE_AH - 6, 1, 5, P.wainscotLine);

    cafeBgTheme = (state.meta && state.meta.theme) || 'strawberry';
    cafe.bgReady = true;
  }

  /* ── 도트 레이어: 엔티티 아래 (구역 반짝임, 커피 증기, 촛불) ── */
  function drawCafeArtBelow(ctx, t, P) {
    /* v3.1: 촛불 불꽃은 고해상도 배경 오버레이(drawCakeHD)에서 그림 */
    // 에스프레소 머신 증기
    for (var i = 0; i < 3; i++) {
      var life = ((t * 0.7 + i * 0.33) % 1);
      var sy = 57 - life * 12;
      var sx = 38 + Math.round(Math.sin(t * 2 + i * 2) * 1.6) + (i - 1);
      ctx.globalAlpha = Math.max(0, 0.85 - life * 0.85);
      R(ctx, sx, sy, 2, 2, P.white);
      R(ctx, sx + 1, sy - 1, 1, 1, P.white);
      ctx.globalAlpha = 1;
    }
    // 내가 들어간 구역 반짝임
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

  function drawCafeNpc(ctx, n, im, t, P) {
    var key = 'npc' + n.idx;
    var img = im[key];
    var src = cafe.srcs[key] || npcSrc(n.idx);
    var h = 106;
    var cr = getCrop(src, img);
    var w = h * (cr.sw / cr.sh);
    /* v3.1: bob(둥실)·sq(찌그러짐) 완전 제거 → 정지 시 고정, 이동 시 스르륵만 */
    ctx.save();
    ctx.fillStyle = 'rgba(60,40,30,0.22)';
    ctx.beginPath(); ctx.ellipse(n.x, n.y + 1, Math.max(18, w * 0.34), 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (img) {
      ctx.save();
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.translate(n.x, n.y);
      /* v3.3 · 돌아다니는 NPC 좌우 반전 제거 — 비대칭 머리·가르마·악세사리·눈썹이 뒤집히지 않도록 항상 정방향 */
      ctx.scale(1, 1);
      ctx.drawImage(img, cr.sx, cr.sy, cr.sw, cr.sh, -w / 2, -h, w, h);
      ctx.restore();
    }
    var headTop = n.y - h;
    var nameTxt = (state.meta.npcs && state.meta.npcs[n.idx] && state.meta.npcs[n.idx].name) || n.name;
    /* 이름표: 발밑 위 sprite 머리 위에 붙임 (pill 높이 34) */
    cafe.labels.push({ x: n.x, y: headTop - 8, text: nameTxt, color: P.accent });
    /* 말풍선: 이름표(pill)와 겹치지 않게 그 위로 (pill 위 14px + 꼬리 10px) */
    if (n.bubble && n.bubble.until > cafe.time) {
      cafe.bubbles.push({ x: n.x, y: headTop - 8 - 34 - 16, text: n.bubble.text, isMe: false });
    }
  }

  function drawCafePlayer(ctx, t, P, im) {
    var p = cafe.player;
    var held = currentHeldDrink();
    var seated = !!cafe.sit;
    var blink = (t % 3.9) > 3.65;
    var frame = (p.moving && !seated) ? (Math.floor(p.walk * 1.1) % 2) : 0;
    var hop = (p.moving && !seated) ? (frame === 1 ? 3 : 0) : 0;
    // 발밑 그림자
    ctx.save();
    ctx.fillStyle = 'rgba(60,40,30,0.22)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 1, seated ? 26 : 34, seated ? 7 : 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    var spr = getAvatarSprite(state.visitor.avatar, {
      frame: frame, blink: blink && !p.moving, ear: (Math.floor(t * 2.2) % 2) === 1,
      drink: held ? held.drink : '', holder: held ? held.holder : '', level: held ? heldDrinkLevel() : 0
    });
    var hPx = 108, wPx = 108 * AV_W / AV_H;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(p.x, p.y + (seated ? 10 : -hop));
    ctx.scale(p.facing === -1 ? -1 : 1, seated ? 0.82 : 1);
    ctx.drawImage(spr, -wPx / 2, -hPx, wPx, hPx);
    ctx.restore();
    ctx.imageSmoothingEnabled = true;
    if (p.bubble && p.bubble.until > cafe.time) {
      cafe.bubbles.push({ x: p.x, y: p.y - (seated ? 84 : 108) - 14, text: p.bubble.text, isMe: true });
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
  var HD_BUBBLE_FONT = '700 26px ' + PIXF;
  var HD_PILL_FONT = '800 24px ' + PIXF;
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
    var maxW = Math.min(340, Math.max(190, (vx1 - vx0) - 52));
    var lines = wrapWords(ctx, text, maxW, 4);
    var tw = 0;
    lines.forEach(function (l) { tw = Math.max(tw, ctx.measureText(l).width); });
    var lh = 36;
    var bw = Math.max(88, Math.floor(tw) + 40);
    var bh = lines.length * lh + 26;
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
      ctx.fillText(ln, bx + bw / 2, by + 13 + i * lh + lh / 2);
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
    var bw = Math.ceil(tw) + 28, bh = 34;
    var bx = clamp(Math.round(ax - bw / 2), 8, CAFE_W - bw - 8);
    var by = Math.max(8, Math.round(bottomY - bh));
    ctx.fillStyle = P.out;
    rr(ctx, bx - 3, by - 3, bw + 6, bh + 6, 12); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    rr(ctx, bx, by, bw, bh, 9); ctx.fill();
    ctx.fillStyle = P.accentL;
    rr(ctx, bx + 3, by + 3, bw - 6, 4, 2); ctx.fill();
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

  /* ── v3.1 고해상도 앞 레이어: 이름표 · 말풍선 (월드 좌표) ── */
  function drawCafeHDFront(ctx, P) {
    cafe.labels.forEach(function (lb) { drawNamePillHD(ctx, P, lb.x, lb.y, lb.text); });
    cafe.bubbles.forEach(function (b) { drawBubbleHD(ctx, P, b.x, b.y, b.text, b.isMe); });
  }

  /* ════════════════════════════════════════════════════════
     v3.1 · 카페 HD 배경 오버레이 (월드 좌표 1600×1840)
     도트 배경 위에 글씨 · 액자 그림 · 가구 · 좌석 · 케이크 · 방명록 보드만 원본 해상도로 선명하게
     ════════════════════════════════════════════════════════ */
  function hdRect(ctx, x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function hdRound(ctx, x, y, w, h, r, fill, stroke, lw) {
    rr(ctx, x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); }
  }
  function hdFitText(ctx, text, x, y, size, minSize, weight, color, align, maxW, family) {
    var sz = size, fam = family || PIXF;
    ctx.save();
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.font = weight + ' ' + sz + 'px ' + fam;
    while (maxW && ctx.measureText(text).width > maxW && sz > (minSize || 8)) {
      sz -= 1; ctx.font = weight + ' ' + sz + 'px ' + fam;
    }
    ctx.fillStyle = color;
    ctx.fillText(text, x, y + 1);
    ctx.restore();
    return sz;
  }
  function drawHeartHD(ctx, x, y, s, c) {
    ctx.save(); ctx.fillStyle = c; heartPath(ctx, x, y, s); ctx.fill(); ctx.restore();
  }
  function drawStrawberry(ctx, x, y, s) {
    ctx.save();
    ctx.fillStyle = '#4a3538';
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.62, s * 0.74, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#EE6B83';
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.62 - 3, s * 0.74 - 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFE1E7';
    ctx.fillRect(x - 3, y - 2, 3, 3); ctx.fillRect(x + 2, y + 1, 3, 3); ctx.fillRect(x - 1, y + 5, 3, 3);
    ctx.fillStyle = '#7DBB8A';
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.62 + 2, s * 0.36, s * 0.17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /* 벽면 고해상도 글씨·액자 그림 */
  function drawCafeHDWall(ctx, P) {
    var meta = state.meta || DEFAULT_META;
    var im = cafe.images;
    // 1) 카페 간판 (보드 아트 124..276, 9..33 → 월드 496..1104, 36..132)
    hdFitText(ctx, meta.title || DEFAULT_META.title, 800, 80, 38, 14, '800', P.ink, 'center', 544, PIXF);
    if (meta.subtitle) hdFitText(ctx, meta.subtitle, 800, 111, 20, 9, '700', P.accentD, 'center', 544, PIXF9);

    // 2) CAFE MENU 보드 (아트 10..122, 12..48 → 월드 40..488, 48..192)
    hdFitText(ctx, 'CAFE MENU', 264, 82, 34, 14, '800', P.accentD, 'center', 400, PIXF9);
    ['아메리카노', '딸기라떼', '블루레몬'].forEach(function (nm, i) {
      hdFitText(ctx, nm, 120 + i * 144, 164, 21, 11, '700', P.ink, 'center', 134, PIXF9);
    });

    // 3) 벽면 전시 액자 5개 속 그림 (고해상도 · 비율 유지 cover 크롭)
    var gImgs = [im.frame1, im.frame2, im.frame3, im.frame4, im.frame5];
    for (var gi = 0; gi < 5; gi++) {
      if (!gImgs[gi]) continue;
      var gx = 552 + gi * 104, gy0 = 164, gw = 72, gh = 64;
      ctx.save();
      ctx.beginPath(); ctx.rect(gx, gy0, gw, gh); ctx.clip();
      drawCover(ctx, gImgs[gi], gx, gy0, gw, gh);
      ctx.restore();
    }
    // 4) 작은 포스터 액자 2개 속 그림
    var pImgs = [im.poster, im.kissbw];
    for (var pi = 0; pi < 2; pi++) {
      if (!pImgs[pi]) continue;
      var px0 = 1408 + pi * 88, py0 = 176, pw = 60, ph = 60;
      ctx.save();
      ctx.beginPath(); ctx.rect(px0, py0, pw, ph); ctx.clip();
      drawCover(ctx, pImgs[pi], px0, py0, pw, ph);
      ctx.restore();
    }
    // 5) 벽면 레터링 'HAPPY DAY' / '기념 카페'
    hdFitText(ctx, 'HAPPY DAY', 1252, 62, 38, 16, '800', P.accent, 'center', 252, PIXF);
    hdFitText(ctx, '기념 카페', 1252, 108, 36, 16, '800', P.accentD, 'center', 252, PIXF);

    // 6) 주문 카운터 ORDER ♡ 표찰 (아트 52..90, 94..104 → 월드 208..360, 376..416)
    hdFitText(ctx, 'ORDER ♡', 284, 397, 24, 11, '800', P.accentD, 'center', 138, PIXF9);

    // 7) 럭드 머신 디스플레이 (월드 1384..1520, 404..436)
    hdFitText(ctx, 'LUCKY', 1452, 421, 26, 11, '800', P.accentD, 'center', 126, PIXF9);

    // 8) 포토월 헤더 PHOTO ZONE (월드 1344..1528, 1016..1048)
    hdFitText(ctx, 'PHOTO ZONE', 1436, 1033, 22, 10, '800', '#FFFFFF', 'center', 172, PIXF9);
    // 9) 포토존 폴라로이드 미리보기 사진 (월드 1352..1424, 1072..1144)
    if (im.poster) {
      ctx.save();
      ctx.beginPath(); ctx.rect(1352, 1072, 72, 72); ctx.clip();
      drawCover(ctx, im.poster, 1352, 1072, 72, 72);
      ctx.restore();
    }
    // 10) 현관 매트 WELCOME (월드 688..912, 1728..1796)
    hdFitText(ctx, 'WELCOME', 800, 1764, 30, 12, '800', P.accentD, 'center', 196, PIXF9);
  }

  /* 좌석 아래 러그 */
  function drawCafeHDRugs(ctx, P) {
    var rugs = [
      { x: 86, y: 1408, w: 268, h: 208 },
      { x: 1092, y: 706, w: 216, h: 112 },
      { x: 1104, y: 1468, w: 276, h: 208 }
    ];
    rugs.forEach(function (r, ri) {
      hdRound(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 20, P.out, null);
      hdRound(ctx, r.x, r.y, r.w, r.h, 16, P.accentTint, null);
      ctx.save();
      rr(ctx, r.x + 8, r.y + 8, r.w - 16, r.h - 16, 10); ctx.clip();
      for (var i = 0; i < r.w; i += 28) hdRect(ctx, r.x + i, r.y, 14, r.h, ri % 2 ? P.accentXL : P.cream);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = P.accentL; ctx.lineWidth = 4; ctx.setLineDash([12, 9]);
      rr(ctx, r.x + 6, r.y + 6, r.w - 12, r.h - 12, 12); ctx.stroke();
      ctx.restore();
    });
  }

  /* 의자 한 개 (side = 등받이 위치 l/r/t/b) */
  function hdChair(ctx, P, cx, cy, w, h, side) {
    var x = cx - w / 2, y = cy - h / 2;
    hdRect(ctx, x - 1, y + h - 4, w + 8, 8, 'rgba(74,53,56,0.16)');
    hdRound(ctx, x - 3, y - 3, w + 6, h + 6, 8, P.out, null);
    hdRound(ctx, x, y, w, h, 6, P.woodL, null);
    hdRect(ctx, x + 3, y + 3, w - 6, 4, P.woodHi);
    var bx, by, bw, bh;
    if (side === 'l') { bx = x - 2; by = y - 3; bw = 10; bh = h + 6; }
    else if (side === 'r') { bx = x + w - 8; by = y - 3; bw = 10; bh = h + 6; }
    else if (side === 't') { bx = x - 3; by = y - 2; bw = w + 6; bh = 10; }
    else { bx = x - 3; by = y + h - 8; bw = w + 6; bh = 10; }
    hdRect(ctx, bx - 2, by - 2, bw + 4, bh + 4, P.out);
    hdRect(ctx, bx, by, bw, bh, P.wood);
    hdRect(ctx, bx + 2, by + 2, bw - 4, 4, P.woodHi);
  }
  function hdCup(ctx, P, x, y) {
    hdRound(ctx, x - 15, y + 9, 30, 8, 4, P.out, null);
    hdRound(ctx, x - 13, y + 10, 26, 5, 2.5, P.white, null);
    hdRound(ctx, x + 8, y - 3, 9, 10, 4, P.out, null);
    hdRound(ctx, x + 10, y - 1, 5, 6, 2, P.white, null);
    hdRound(ctx, x - 10, y - 9, 20, 20, 5, P.out, null);
    hdRound(ctx, x - 8, y - 7, 16, 16, 4, P.white, null);
    hdRect(ctx, x - 8, y - 7, 16, 5, P.accentL);
    hdRect(ctx, x - 5, y - 5, 4, 2, '#FFFFFF');
  }
  function hdVase(ctx, P, x, y) {
    hdRound(ctx, x - 8, y - 2, 16, 20, 5, P.out, null);
    hdRound(ctx, x - 5, y + 1, 10, 14, 3, P.pot, null);
    hdRect(ctx, x - 5, y + 5, 10, 3, P.potD);
    hdRect(ctx, x - 1, y - 14, 2, 12, P.leafD);
    hdRect(ctx, x - 6, y - 16, 12, 3, P.leafD);
    hdRound(ctx, x - 9, y - 27, 18, 15, 8, P.out, null);
    hdRound(ctx, x - 7, y - 25, 14, 11, 6, P.pink, null);
    hdRect(ctx, x - 2, y - 22, 4, 5, P.yellow);
  }
  function hdCakeSlice(ctx, P, x, y) {
    hdRound(ctx, x - 15, y - 7, 30, 20, 7, P.out, null);
    hdRound(ctx, x - 12, y - 5, 24, 15, 5, P.white, null);
    hdRound(ctx, x - 8, y - 3, 16, 12, 3, P.out, null);
    hdRound(ctx, x - 6, y - 1, 12, 8, 2, '#FFF7EE', null);
    hdRect(ctx, x - 6, y - 1, 12, 3, P.accentL);
    hdRect(ctx, x - 2, y - 6, 5, 5, '#EE6B83');
  }
  function hdTable(ctx, P, cx, cy, tw, th, kind) {
    hdRect(ctx, cx - tw / 2 + 5, cy + th / 2 - 4, tw, 8, 'rgba(74,53,56,0.18)');
    hdRound(ctx, cx - tw / 2 - 5, cy - th / 2 - 5, tw + 10, th + 10, 12, P.out, null);
    hdRound(ctx, cx - tw / 2, cy - th / 2, tw, th, 8, P.wood, null);
    hdRound(ctx, cx - tw / 2 + 4, cy - th / 2 + 4, tw - 8, th - 8, 6, P.woodHi, null);
    hdRect(ctx, cx - tw / 2 + 12, cy - 2, tw - 24, 3, P.woodL);
    if (kind === 4) {
      hdCup(ctx, P, cx - tw * 0.26, cy - 4);
      hdVase(ctx, P, cx + tw * 0.32, cy - 4);
      hdCakeSlice(ctx, P, cx + tw * 0.05, cy + 4);
    } else {
      hdCup(ctx, P, cx - tw * 0.20, cy - 3);
      hdVase(ctx, P, cx + tw * 0.24, cy - 4);
    }
  }
  function drawTableSetHD(ctx, P, tb) {
    var cx = tb.cx, cy = tb.cy, kind = tb.kind;
    var tw = kind === 4 ? 104 : 72, th = kind === 4 ? 64 : 48;
    hdChair(ctx, P, cx - tw / 2 - 18, cy, 32, 40, 'l');
    hdChair(ctx, P, cx + tw / 2 + 18, cy, 32, 40, 'r');
    if (kind === 4) {
      hdChair(ctx, P, cx, cy - th / 2 - 17, 40, 26, 't');
      hdChair(ctx, P, cx, cy + th / 2 + 17, 40, 26, 'b');
    }
    hdTable(ctx, P, cx, cy, tw, th, kind);
  }
  function hdBookshelf(ctx, P, x, y, w, h) {
    hdRect(ctx, x + 6, y + h - 8, w, 10, 'rgba(74,53,56,0.18)');
    hdRound(ctx, x - 4, y - 4, w + 8, h + 8, 6, P.out, null);
    hdRound(ctx, x, y, w, h, 4, P.wood, null);
    hdRect(ctx, x + 4, y + 4, w - 8, h - 8, P.woodD);
    var rows = 4, rh = (h - 8) / rows;
    var cols = [P.accent, P.blue, P.yellow, P.mint, P.purple, P.pink, P.accentL];
    for (var r = 0; r < rows; r++) {
      var ry = y + 4 + r * rh;
      hdRect(ctx, x + 4, ry + 2, w - 8, rh - 4, P.woodHi);
      hdRect(ctx, x + 4, ry + rh - 5, w - 8, 5, P.wood);
      var bx = x + 8;
      for (var b = 0; b < 6; b++) {
        var bw = 7 + ((r * 3 + b * 5) % 5);
        var bh = rh - 16 - ((r + b) % 3) * 3;
        if (bx + bw > x + w - 8) break;
        hdRect(ctx, bx, ry + rh - 5 - bh, bw, bh, cols[(r * 2 + b * 3) % cols.length]);
        hdRect(ctx, bx + 1, ry + rh - 5 - bh + 3, bw - 2, 2, 'rgba(255,255,255,0.55)');
        bx += bw + 2;
      }
    }
    // 윗면 소품 (작은 화분)
    hdRound(ctx, x + w / 2 - 10, y - 20, 20, 20, 6, P.out, null);
    hdRound(ctx, x + w / 2 - 7, y - 17, 14, 14, 4, P.pot, null);
    ctx.save(); ctx.fillStyle = P.leaf;
    ctx.beginPath(); ctx.ellipse(x + w / 2 - 6, y - 24, 8, 6, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + w / 2 + 6, y - 24, 8, 6, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.leafL;
    ctx.beginPath(); ctx.ellipse(x + w / 2, y - 30, 7, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function hdLamp(ctx, P, x, y, w, h) {
    var cx = x + w / 2;
    hdRound(ctx, cx - 20, y + h - 12, 40, 14, 7, 'rgba(74,53,56,0.20)', null);
    hdRound(ctx, cx - 17, y + h - 16, 34, 13, 5, P.out, null);
    hdRound(ctx, cx - 13, y + h - 13, 26, 7, 3, P.woodD, null);
    hdRect(ctx, cx - 4, y + 6, 8, h - 16, P.out);
    hdRect(ctx, cx - 2, y + 6, 4, h - 16, P.woodL);
    hdRound(ctx, cx - 28, y - 24, 56, 40, 11, P.out, null);
    hdRound(ctx, cx - 24, y - 20, 48, 32, 8, P.glow, null);
    hdRect(ctx, cx - 16, y - 14, 9, 5, '#FFFFFF');
    hdRect(ctx, cx - 24, y + 2, 48, 6, P.glowDeep);
  }
  function hdMonstera(ctx, P, x, y, w, h) {
    var cx = x + w / 2;
    hdRound(ctx, cx - w * 0.40, y + h - 22, w * 0.80, 26, 8, 'rgba(74,53,56,0.18)', null);
    hdRect(ctx, cx - 3, y + 26, 6, h - 60, P.leafD);
    var leaves = [
      [cx, y + 12, 34, 26, P.leafD], [cx - 24, y + 30, 28, 22, P.leaf], [cx + 24, y + 28, 28, 22, P.leaf],
      [cx - 12, y + 48, 24, 18, P.leafL], [cx + 14, y + 50, 24, 18, P.leafL]
    ];
    leaves.forEach(function (lf) {
      ctx.save();
      ctx.fillStyle = P.out;
      ctx.beginPath(); ctx.ellipse(lf[0], lf[1], lf[2] / 2 + 3, lf[3] / 2 + 3, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = lf[4];
      ctx.beginPath(); ctx.ellipse(lf[0], lf[1], lf[2] / 2, lf[3] / 2, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = P.leafD;
      ctx.fillRect(lf[0] - 2, lf[1] - lf[3] / 2 + 5, 4, lf[3] - 10);
      ctx.restore();
    });
    hdRound(ctx, cx - w * 0.32, y + h - 38, w * 0.64, 38, 9, P.out, null);
    hdRound(ctx, cx - w * 0.28, y + h - 35, w * 0.56, 32, 6, P.pot, null);
    hdRect(ctx, cx - w * 0.32, y + h - 42, w * 0.64, 10, P.out);
    hdRect(ctx, cx - w * 0.28, y + h - 40, w * 0.56, 6, P.potD);
  }

  /* v3.1 · 정중앙 대칭 케이크 (모든 요소가 중심선 cx = 248 공유) */
  function drawCakeHD(ctx, P, t) {
    var cx = 248;
    ctx.save();
    // 테이블 그림자 + 원형 테이블보
    ctx.fillStyle = 'rgba(74,53,56,0.20)';
    ctx.beginPath(); ctx.ellipse(cx, 1186, 124, 116, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.out;
    ctx.beginPath(); ctx.arc(cx, 1168, 120, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.cream;
    ctx.beginPath(); ctx.arc(cx, 1168, 114, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, 1168, 114, 0, Math.PI * 2); ctx.clip();
    for (var a = 0; a < 24; a++) {
      var ang = (a / 24) * Math.PI * 2 + Math.PI / 24;
      hdRect(ctx, cx + Math.cos(ang) * 102 - 4, 1168 + Math.sin(ang) * 102 - 4, 8, 8, a % 2 ? P.accentL : P.accentXL);
    }
    ctx.restore();
    ctx.strokeStyle = P.accentL; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, 1168, 108, 0, Math.PI * 2); ctx.stroke();

    // 접시 (중심선 cx)
    ctx.fillStyle = P.out;
    ctx.beginPath(); ctx.ellipse(cx, 1192, 86, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.creamD;
    ctx.beginPath(); ctx.ellipse(cx, 1190, 80, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.white;
    ctx.beginPath(); ctx.ellipse(cx, 1188, 70, 13, 0, 0, Math.PI * 2); ctx.fill();

    // 아래 티어: w 128 · x cx-64..cx+64 · y 1132..1186
    hdRound(ctx, cx - 64, 1132, 128, 54, 8, P.out, null);
    hdRound(ctx, cx - 59, 1136, 118, 46, 5, '#FFF7EE', null);
    hdRect(ctx, cx - 58, 1137, 116, 13, P.accentL);
    // 크림 스캘럽: 대칭 8개 (cx ± 7.25, ±21.75, ±36.25, ±50.75)
    var offs = [7.25, 21.75, 36.25, 50.75];
    for (var k = 0; k < offs.length; k++) {
      [cx - offs[k], cx + offs[k]].forEach(function (sx4) {
        ctx.fillStyle = P.accentL;
        ctx.beginPath(); ctx.arc(sx4, 1150, 7.25, 0, Math.PI); ctx.fill();
      });
    }
    hdRect(ctx, cx - 58, 1174, 116, 4, P.accentXL);
    // 스프링클 (좌우 대칭)
    [[44, 1166, P.accent], [22, 1170, P.blue], [30, 1161, P.mint]].forEach(function (p2) {
      hdRect(ctx, cx - p2[0] - 3, p2[1] - 2, 6, 4, p2[2]);
      hdRect(ctx, cx + p2[0] - 3, p2[1] - 2, 6, 4, p2[2]);
    });
    // 딸기 2개 (아래 티어 위 좌우)
    drawStrawberry(ctx, cx - 46, 1126, 18);
    drawStrawberry(ctx, cx + 46, 1126, 18);

    // 윗 티어: w 88 · x cx-44..cx+44 · y 1094..1140
    hdRound(ctx, cx - 44, 1094, 88, 46, 8, P.out, null);
    hdRound(ctx, cx - 39, 1098, 78, 38, 5, P.accentL, null);
    hdRect(ctx, cx - 39, 1098, 78, 12, '#FFF7EE');
    for (var j = 0; j < 4; j++) {
      var o2 = 4.875 + j * 9.75;
      [cx - o2, cx + o2].forEach(function (sx3) {
        ctx.fillStyle = '#FFF7EE';
        ctx.beginPath(); ctx.arc(sx3, 1110, 4.875, 0, Math.PI); ctx.fill();
      });
    }
    hdRect(ctx, cx - 39, 1130, 78, 4, P.accent);
    drawHeartHD(ctx, cx, 1118, 8, '#FFFFFF');
    drawStrawberry(ctx, cx - 27, 1090, 14);
    drawStrawberry(ctx, cx + 27, 1090, 14);

    // 촛불 3개: cx-34, cx, cx+34 (대칭) · y 1058..1096
    var cxs = [cx - 34, cx, cx + 34];
    var ccols = [P.blue, P.accentL, P.blue];
    for (var c = 0; c < 3; c++) {
      var x0 = cxs[c] - 6;
      hdRound(ctx, x0 - 2, 1054, 16, 44, 4, P.out, null);
      hdRound(ctx, x0, 1056, 12, 40, 3, ccols[c], null);
      hdRect(ctx, x0 + 2, 1062, 8, 4, '#FFFFFF');
      hdRect(ctx, x0 + 2, 1072, 8, 4, '#FFFFFF');
      hdRect(ctx, cxs[c] - 1, 1046, 2, 10, P.woodD);
      if (!state.cakeBlown[c]) {
        var fl = Math.sin(t * 7 + c * 1.7);
        var wob = fl > 0.35 ? 2 : (fl < -0.35 ? -2 : 0);
        var fy = 1038;
        ctx.save();
        ctx.fillStyle = 'rgba(255,211,110,0.35)';
        ctx.beginPath(); ctx.arc(cxs[c], fy, 21, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFB84D';
        ctx.beginPath(); ctx.ellipse(cxs[c] + wob * 0.5, fy, 8, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFE27A';
        ctx.beginPath(); ctx.ellipse(cxs[c] + wob * 0.4, fy + 3, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(cxs[c] + wob * 0.3, fy + 5, 2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = '#BDAEA8';
        ctx.beginPath(); ctx.arc(cxs[c] + Math.sin(t * 2 + c) * 3, 1030 - ((t * 18 + c * 7) % 14), 3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
    /* v3.2 · 방문자가 꽂은 케이크 토퍼를 미니 케이크 위에도 반영 */
    drawCakeToppersMini(ctx, P);
    ctx.restore();
  }

  /* v3.1 · 코르크/우드 방명록 보드 (스탠드 판자) + 도트 포스트잇 메모지 (방명록 개수 연동 · 최대 12장) */
  function drawGuestbookBoard(ctx, P) {
    var B = CAFE_BOARD;
    var x = B.x, y = B.y, w = B.w, h = B.h;
    // 그림자 + 다리 (스탠드 받침)
    hdRect(ctx, x + 8, y + h - 4, w, 14, 'rgba(74,53,56,0.20)');
    hdRound(ctx, x + 20, y + h - 12, 18, 30, 3, P.out, null);
    hdRound(ctx, x + 22, y + h - 10, 14, 26, 2, P.woodD, null);
    hdRound(ctx, x + w - 38, y + h - 12, 18, 30, 3, P.out, null);
    hdRound(ctx, x + w - 36, y + h - 10, 14, 26, 2, P.woodD, null);
    // 나무 프레임
    hdRound(ctx, x - 7, y - 7, w + 14, h + 14, 10, P.out, null);
    hdRound(ctx, x - 3, y - 3, w + 6, h + 6, 8, P.woodD, null);
    hdRound(ctx, x + 1, y + 1, w - 2, h - 2, 6, P.wood, null);
    hdRect(ctx, x + 6, y + 2, w - 12, 4, P.woodHi);
    // 코르크 판
    hdRound(ctx, x + 9, y + 40, w - 18, h - 54, 4, P.out, null);
    hdRound(ctx, x + 11, y + 42, w - 22, h - 58, 3, P.woodL, null);
    for (var d = 0; d < 28; d++) {
      var dx = x + 18 + ((d * 37) % (w - 40));
      var dy = y + 48 + ((d * 53) % (h - 74));
      hdRect(ctx, dx, dy, 4, 3, 'rgba(153,97,58,0.35)');
    }
    // 헤더 밴드
    hdRound(ctx, x + 5, y + 5, w - 10, 30, 4, P.out, null);
    hdRound(ctx, x + 7, y + 7, w - 14, 26, 3, P.accent, null);
    hdRect(ctx, x + 12, y + 9, w - 24, 3, P.accentL);
    hdFitText(ctx, 'GUEST BOOK', x + w / 2, y + 21, 18, 10, '800', '#FFFFFF', 'center', w - 28, PIXF9);
    // 도트 포스트잇 메모지 (기본 4장 · 방명록 개수 연동 · 최대 12장)
    var gbLen = (state.guestbook && state.guestbook.length) || 0;
    var n = Math.max(4, Math.min(12, gbLen));
    var cols = 3, cellW = 44, cellH = 29, gapX = 4, gapY = 3;
    var gridX = x + (w - (cols * cellW + (cols - 1) * gapX)) / 2;
    var gridY = y + 44;
    var noteCols = [P.yellow, P.pink, P.mint, P.blue, P.accentL, P.purple];
    var noteInk = ['#8A6A2E', '#B0506A', '#4E8A6E', '#4A6E9E', '#B0506A', '#6E5A9A'];
    for (var i = 0; i < n; i++) {
      var col = i % cols, row = Math.floor(i / cols);
      var nx = gridX + col * (cellW + gapX), ny = gridY + row * (cellH + gapY);
      var rot = (((i * 7) % 5) - 2) * 0.022;
      ctx.save();
      ctx.translate(nx + cellW / 2, ny + cellH / 2);
      ctx.rotate(rot);
      hdRect(ctx, -cellW / 2 + 3, -cellH / 2 + 3, cellW, cellH, 'rgba(74,53,56,0.25)');
      hdRect(ctx, -cellW / 2, -cellH / 2, cellW, cellH, P.out);
      hdRect(ctx, -cellW / 2 + 2, -cellH / 2 + 2, cellW - 4, cellH - 4, noteCols[i % noteCols.length]);
      hdRect(ctx, -cellW / 2 + 2, -cellH / 2 + 2, cellW - 4, 5, 'rgba(255,255,255,0.55)');
      var gb = state.guestbook && state.guestbook[i];
      if (gb) {
        ctx.save();
        ctx.fillStyle = noteInk[i % noteInk.length];
        ctx.font = '700 11px ' + PIXF9;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        var nickTxt = String(gb.nickname || '손님').slice(0, 4);
        ctx.fillText(nickTxt, 0, 1);
        ctx.restore();
        hdRect(ctx, -cellW / 2 + 8, cellH / 2 - 9, cellW - 16, 2, 'rgba(74,53,56,0.25)');
      } else {
        hdRect(ctx, -cellW / 2 + 7, -5, cellW - 16, 3, 'rgba(74,53,56,0.28)');
        hdRect(ctx, -cellW / 2 + 7, 2, cellW - 22, 3, 'rgba(74,53,56,0.24)');
        hdRect(ctx, -cellW / 2 + 7, 9, cellW - 28, 3, 'rgba(74,53,56,0.20)');
      }
      // 핀
      ctx.fillStyle = P.out;
      ctx.beginPath(); ctx.arc(0, -cellH / 2 + 5, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E25470';
      ctx.beginPath(); ctx.arc(0, -cellH / 2 + 5, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // 하단 라벨
    hdFitText(ctx, '📌 ' + gbLen + '장 · 눌러서 보기', x + w / 2, y + h - 14, 14, 9, '800', P.ink, 'center', w - 30, PIXF9);
  }

  /* ── v3.1 HD 배경 오버레이 한 번에 그리기 ── */
  function drawCafeHDBack(ctx, P, t) {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    drawCafeHDRugs(ctx, P);
    drawCafeHDWall(ctx, P);
    for (var i = 0; i < CAFE_TABLES.length; i++) drawTableSetHD(ctx, P, CAFE_TABLES[i]);
    hdBookshelf(ctx, P, 20, 470, 76, 170);
    hdLamp(ctx, P, 1016, 480, 56, 56);
    hdLamp(ctx, P, 1500, 1330, 56, 56);
    hdMonstera(ctx, P, 580, 1140, 80, 88);
    drawCakeHD(ctx, P, t);
    drawGuestbookBoard(ctx, P);
    ctx.restore();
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
    // 1) 정적 도트 배경
    if (cafe.bgReady && cafe.bg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cafe.bg, 0, 0, CAFE_AW, CAFE_AH, 0, 0, CAFE_W, CAFE_H);
    } else {
      ctx.fillStyle = P.wall; ctx.fillRect(0, 0, CAFE_W, 280);
      ctx.fillStyle = P.floor; ctx.fillRect(0, 280, CAFE_W, CAFE_H - 280);
    }
    // 2) 아래 도트 레이어
    ctx.save();
    ctx.scale(ART, ART);
    drawCafeArtBelow(ctx, t, P);
    ctx.restore();
    // 2.5) v3.1 HD 배경 오버레이 (고해상도 글씨 · 액자 그림 · 가구 · 케이크 · 방명록 보드)
    drawCafeHDBack(ctx, P, t);
    // 3) 엔티티 (발 y 정렬) — v3.2 · 1명 모드면 등신대도 캐릭터 1만 중앙에 크게
    var ents = [];
    if (charCount() === 1) {
      ents.push({ y: 704, kind: 'standee', idx: 0, x: 800, single: true });
    } else {
      ents.push({ y: 704, kind: 'standee', idx: 0, x: 744 });
      ents.push({ y: 704, kind: 'standee', idx: 1, x: 856 });
    }
    cafe.npcs.forEach(function (n) { ents.push({ y: n.y, kind: 'npc', npc: n }); });
    ents.push({ y: cafe.player.y, kind: 'player' });
    ents.sort(function (a, b) { return a.y - b.y; });
    cafe.labels = [];
    cafe.bubbles = [];
    ents.forEach(function (e) {
      if (e.kind === 'standee') drawCafeStandeeEntity(ctx, e.x, e.y, e.idx, P, im, !!e.single);
      else if (e.kind === 'npc') drawCafeNpc(ctx, e.npc, im, t, P);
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
    ctx.fillStyle = 'rgba(74,53,56,0.18)';
    ctx.fillRect(ox + 134 * k, oy + 148 * k, 132 * k, 108 * k);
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
      if (currentHeldDrink()) cafe.player.bubble = { text: '꿀꺽~ 맛있다! ♡', until: cafe.time + 3.2 };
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
     16. 현우 & 나기 등신대 기념샷 (1080×1080 · 도트 포스트카드)
     ───────────────────────────────────────────── */
  var standeePhotoCanvas = null;
  var standeePhotoUrl = null;
  var standeeBusy = false;

  function fmtToday(ts) {
    var d = new Date(ts || Date.now());
    return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
  }

  function openStandeePhoto() {
    openModal(el('standeeModal'));
    var loading = el('standeeLoading');
    loading.textContent = '사진을 찍는 중… 📸';
    loading.classList.remove('hidden');
    el('standeePhotoImg').removeAttribute('src');
    shotStandeePhoto();
  }

  async function shotStandeePhoto() {
    if (standeeBusy) return;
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
      launchConfetti(60);
    } catch (err) {
      console.warn('[saengka] 등신대 기념샷 생성 실패', err);
      el('standeeLoading').textContent = '사진을 만들지 못했어요. 다시 시도해 주세요.';
      toast('기념샷을 만들지 못했어요. 다시 시도해 주세요.');
    } finally {
      standeeBusy = false;
    }
  }

  function saveStandeePhoto() {
    if (!standeePhotoCanvas) { toast('사진을 아직 찍지 못했어요!'); return; }
    downloadCanvas(standeePhotoCanvas, 'saengka-standee-shot-' + stamp() + '.png').then(function () {
      toast('등신대 기념샷 PNG를 저장했어요! ♡');
    }).catch(function (err) {
      console.warn('[saengka] 기념샷 저장 실패', err);
      toast('기념샷을 저장하지 못했어요. 다시 시도해 주세요.');
    });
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
    var single = charCount() === 1;
    var im0 = null, im1 = null;
    try { im0 = await loadFreshImage(assetUrl(standeeSrc(0))); } catch (e) {}
    if (!single) { try { im1 = await loadFreshImage(assetUrl(standeeSrc(1))); } catch (e) {} }
    var feetY = 918;
    var standBaseH = 724;   /* 1080 캔버스를 양옆 꽉 차게 채우는 큰 등신대 */

    function standee(img, key, cx, col, sc) {
      var h = standBaseH * sc;
      var pr = Math.max(0.55, Math.min(1.3, sc));
      // 발밑 그림자
      octx.save();
      octx.fillStyle = 'rgba(74,53,56,0.18)';
      octx.beginPath(); octx.ellipse(cx, feetY + 4, 120 * pr, 16, 0, 0, Math.PI * 2); octx.fill();
      octx.restore();
      // 얇은 아크릴 발판
      octx.save();
      octx.fillStyle = P.out;
      octx.beginPath(); octx.ellipse(cx, feetY + 2, 114 * pr, 15, 0, 0, Math.PI * 2); octx.fill();
      octx.fillStyle = '#FFFFFF';
      octx.beginPath(); octx.ellipse(cx, feetY, 106 * pr, 11, 0, 0, Math.PI * 2); octx.fill();
      octx.strokeStyle = col; octx.lineWidth = 5;
      octx.beginPath(); octx.ellipse(cx, feetY, 106 * pr, 11, 0, 0, Math.PI * 2); octx.stroke();
      octx.restore();
      if (img) {
        octx.save();
        octx.shadowColor = 'rgba(60,40,30,0.25)'; octx.shadowBlur = 14; octx.shadowOffsetY = 8;
        octx.translate(cx, feetY - 2);
        paintCutout(octx, img, key, h);
        octx.restore();
      }
    }
    var sc0 = standeeScale(0) / 100, sc1 = standeeScale(1) / 100;
    if (single) {
      standee(im0, standeeSrc(0), 540, P.blue, sc0);
    } else {
      standee(im0, standeeSrc(0), 252, P.blue, sc0);
      standee(im1, standeeSrc(1), 830, P.accent, sc1);
    }
    /* 검증용 메타 (화면에는 표시되지 않음) */
    state.standeeInfo = {
      single: single, sc0: sc0, sc1: sc1,
      h0: Math.round(standBaseH * sc0), h1: single ? 0 : Math.round(standBaseH * sc1),
      cx0: single ? 540 : 252, cx1: single ? 0 : 830,
      src0: standeeSrc(0), src1: single ? '' : standeeSrc(1)
    };

    /* 내 동물 아바타(음료 포함) — 2명: 두 등신대 사이 정중앙 앞쪽 / 1명: 등신대 옆·앞에 자연스럽게 */
    var spr = getAvatarSprite(av, {
      ear: true, tail: true, blink: false,
      drink: held ? held.drink : '', holder: held ? held.holder : '', level: held ? heldDrinkLevel() : 0
    });
    var avH = 286, avW = Math.round(avH * AV_W / AV_H);
    var avCX = single ? 786 : 540, avFeet = 954;
    octx.save();
    octx.fillStyle = 'rgba(60,40,30,0.22)';
    octx.beginPath(); octx.ellipse(avCX, avFeet + 2, 92, 18, 0, 0, Math.PI * 2); octx.fill();
    octx.imageSmoothingEnabled = false;
    octx.drawImage(spr, avCX - Math.round(avW / 2), avFeet - avH, avW, avH);
    octx.restore();
    octx.imageSmoothingEnabled = true;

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
    var pillTxt = '등신대 기념샷 · ' + fmtToday();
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
    el('ticketImgThumb').src = td.image || './assets/emblem-heart.webp';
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
      el('ticketImgThumb').src = dataUrl;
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
    el('ticketImgThumb').src = './assets/emblem-heart.webp';
    renderTicketDesignPreview();
    renderInviteEmblem();
    saveTicketDesignNow();
    toast('티켓 이미지를 기본 엠블럼으로 되돌렸어요 ♡');
  }

  /* v3.3 · 관리 → 카페 정보 · 입간판(포스터) 사진 미리보기/업로드/복원 */
  function renderAdminSignboard() {
    var pv = el('signboardPreview');
    if (pv) pv.src = assetUrl(signboardSrc());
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
    toast('입간판 사진을 기본 포스터로 되돌렸어요.');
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
    el('themeCycleBtn').addEventListener('click', cycleTheme);
    el('adminBtn').addEventListener('click', openAdmin);

    // 구역 모달
    bindZoneModals();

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
      if (!el('lightbox').classList.contains('hidden')) {
        if (e.key === 'Escape') { closeLightbox(); e.preventDefault(); }
        else if (e.key === 'ArrowLeft') { stepLightbox(-1); e.preventDefault(); }
        else if (e.key === 'ArrowRight') { stepLightbox(1); e.preventDefault(); }
        return;
      }
      if (e.key === 'Escape') {
        if (ZONE_MODAL_IDS.some(function (id) { return !el(id).classList.contains('hidden'); })) closeZoneModal();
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
    });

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
    $$('#themeOptions button').forEach(function (b) {
      b.addEventListener('click', function () {
        applyTheme(b.dataset.themeBtn, true);
        if (state.tab === 'yejeol') renderPhotoStage();
        toast('테마를 바꿨어요 · ' + THEME_LABELS[b.dataset.themeBtn]);
      });
    });
    // v3.2 · 굿즈 · 전프레 · 럭드 · 쿠키 · 토퍼 · 포토존 배경 관리
    el('addHolderBtn').addEventListener('click', function () {
      state.meta.holders = holdersList().concat([{ id: 'holder-' + Date.now(), name: '새 컵홀더', img: 'assets/emblem-heart.webp' }]);
      saveMetaNow(); afterGoodsChange(); toast('새 컵홀더를 추가했어요!');
    });
    el('addPerkBtn').addEventListener('click', function () {
      state.meta.perks = perksList().concat([{ id: 'perk-' + Date.now(), name: '새 특전', tag: '특전', grade: '기본', dynamic: false, img: 'assets/emblem-heart.webp' }]);
      saveMetaNow(); afterGoodsChange(); toast('새 전프레를 추가했어요!');
    });
    el('addLuckyBtn').addEventListener('click', function () {
      state.meta.luckyItems = luckyItems().concat([{ id: 'lucky-' + Date.now(), name: '새 럭드 굿즈', grade: 'N', img: 'assets/emblem-heart.webp' }]);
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

    window.addEventListener('resize', function () {
      if (state.screen === 'entrance') { sfEnsureSize(); sfBuildStatic(); }
      if (state.tab === 'yejeol' && state.screen === 'cafe') applyPhotoTransform();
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

      if (!meta) {
        /* v3.2 · 첫 실행부터 모든 신규 필드를 포함한 기본 meta 저장 */
        meta = normalizeMeta(null);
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
      ensurePixelFonts();
      sfEnsureImages().then(function () { if (state.screen === 'entrance') sfBuildStatic(); });
      registerServiceWorker();

      window.__saengka = {
        state: state, storage: storage, cafe: cafe, sf: sf,
        cafeConfig: { W: CAFE_W, H: CAFE_H, AW: CAFE_AW, AH: CAFE_AH, ART: ART, ZONES: CAFE_ZONES, SOLIDS: CAFE_SOLIDS, BOUNDS: CAFE_BOUNDS, START: CAFE_START, SEATS: CAFE_SEATS, TABLES: CAFE_TABLES, BOARD: CAFE_BOARD, TABLE_CELL: CAFE_GRID, PLAYER_R: CAFE_PLAYER_R },
        wrapWords: wrapWords,
        cafeBoardHit: cafeBoardHit,
        cafeHits: cafeHits,
        cafeFindPath: cafeFindPath,
        getAvatarSprite: getAvatarSprite,
        drawAvatarAt: drawAvatarAt,
        buildTicketCanvas: buildTicketCanvas,
        buildStandeePhotoCanvas: buildStandeePhotoCanvas,
        openAvatarScreen: openAvatarScreen,
        openStandeePhoto: openStandeePhoto,
        enterCafe: enterCafe,
        goHome: goHome,
        showScreen: showScreen,
        openZoneModal: openZoneModal,
        closeZoneModal: closeZoneModal,
        startStorefrontEnter: startStorefrontEnter,
        sfBuildStatic: sfBuildStatic,
        cafeBuildBackground: cafeBuildBackground,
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
        startSfLoop: startSfLoop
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
