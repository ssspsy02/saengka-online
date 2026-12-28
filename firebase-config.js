/* ==========================================================================
   온라인 생카 — 무료 Firebase 실시간 온라인 설정 파일 (v5.0)
   --------------------------------------------------------------------------
   · 기존 마이룸의 무료 Firebase Spark 프로젝트(ssss-50278)를 그대로 재사용합니다. (0원)
   · 여기 들어가는 값은 비밀번호가 아니라 앱을 식별하는 공개 값(apiKey·projectId 등)이에요.
     실제 접근 보호는 Firestore 보안 규칙(firestore.rules)으로 해요.
   · 실시간 온라인은 Firestore 의 `saengka/{방코드}` 문서와
     `saengka/{방코드}/assets/{이미지키}` 서브컬렉션만 사용합니다.
     → 마이룸의 `rooms/{방코드}` 데이터와 완전히 분리되어 절대 충돌하지 않습니다.
   · ★ 처음 한 번 준비:
       1) Firebase 콘솔(https://console.firebase.google.com) → 프로젝트 ssss-50278
       2) Authentication → Sign-in method → "익명(Anonymous)" 사용 설정 (마이룸에서 이미 켜져 있음)
       3) Firestore Database → 규칙(Rules) 탭 → 이 저장소의 firestore.rules 전체를 그대로 붙여넣고 [게시]
   · 설정이 비어 있거나 규칙이 아직 게시되지 않았거나 오프라인이어도
     앱은 '로컬 모드'(이 기기에만 저장)로 100% 에러 없이 동작합니다.
   ========================================================================== */
window.SAENGKA_FIREBASE_CONFIG = {
  apiKey: "AIzaSyA_RHYqYMGYl2Zis617imlfO6V7GQ4KtCY",
  authDomain: "ssss-50278.firebaseapp.com",
  projectId: "ssss-50278",
  storageBucket: "ssss-50278.firebasestorage.app",
  messagingSenderId: "530111867449",
  appId: "1:530111867449:web:0c01c91087f1336629fbe8"
};
