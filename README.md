# SAHA Store Web

사바 앱의 `상점` 탭 WebView에서 로드할 웹 화면입니다.

## Run

```bash
npm install
npm run dev
```

- Local: `http://localhost:3000`

## Current Scope

- RN 기존 `StoreScreen` 레이아웃을 웹으로 이식
- 카테고리 칩 이동(섹션 스크롤)
- 상품 카드 목록
- 리뷰 이벤트 카드
- WebView 앱 감지(`ShinhanApp/1.0.0`)
- 쿠키 동기화 디버그 패널 및 API

## App Detection

`src/hooks/useAppDetection.ts`

- `isApp`: UA에 `ShinhanApp/1.0.0` 포함 여부
- `platform`: `ios | android | web`
- 페이지는 플랫폼별 클래스로 스타일 분기

## Bridge Actions

웹에서 `NativeBridge.call()`로 사용하는 액션:

- `GET_CUSTOMER_CONTEXT`
- `GET_APP_INFO`
- `OPEN_EXTERNAL_URL`
- `TRACK_EVENT`

## iOS / Android Layout Difference

`src/app/page.module.css`

- iOS
  - `viewport-fit=cover` 기반 safe-area 사용
  - `env(safe-area-inset-top/bottom)` 반영
  - 하단 패딩 크게 적용
- Android
  - safe-area 의존도 낮게 고정 패딩 사용
  - 칩 높이/간격 미세 조정

## Phase 4 (Performance)

- WebView 첫 진입 체감 개선용 skeleton: `src/app/loading.tsx`
- hydration mismatch 방지 전략 문서: `docs/PHASE4_HYDRATION_STRATEGY.md`
- RN 측 preloading 및 fallback은 사바 앱 저장소의 `StoreWebViewScreen/Preloader`에서 처리

## Phase 5 (Accessibility)

- 스크린리더 대응 폼 예시: `src/app/page.tsx` (`label`, `aria-describedby`, `role="alert"`, `aria-live`)
- 키보드 가림 대응:
  - 웹: `visualViewport` 기반 `--saha-keyboard-offset` 적용 (`src/hooks/useKeyboardAvoidance.ts`)
  - RN: `KeyboardAvoidingView` 적용 (`saha/src/screens/store/StoreWebViewScreen.tsx`)

## RN WebView 연결 시 URL

사바 앱 `STORE_WEBVIEW_URL` 설정값으로 연결:

- iOS Simulator: `http://localhost:3000`
- Android Emulator: `http://10.0.2.2:3000`
- 실제 기기: `http://<같은 와이파이의 개발 머신 IP>:3000`

## Cookie Sync Debug

화면 상단 `WebView 세션 상태` 패널에서 자동 동작:

1. 페이지 진입 시 쿠키 상태 조회
2. 세션 쿠키가 없으면 자동 발급
3. 발급 후 상태 재확인

API:

- `GET /api/debug-cookie?action=issue`
- `GET /api/debug-cookie?action=status`
