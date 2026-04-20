# Phase 4: WebView SSR/CSR Hydration Strategy

## Why this matters

WebView 안에서 Next.js 페이지를 띄울 때, 서버에서 렌더된 값과 클라이언트에서 계산된 값이 다르면 hydration mismatch가 발생합니다.
이번 상점 페이지는 UA 기반 플랫폼 판별(`ios/android/web`)과 브릿지 상태(`NativeBridge`)가 클라이언트 시점에만 정확해지므로, 첫 렌더 전략을 분리했습니다.

## Applied strategy

1. Stable server-first render
   - 서버와 클라이언트 첫 렌더는 동일하게 `web` 기준 클래스로 렌더합니다.
   - `hydrated === false`일 때는 `platformBadge`를 고정값(`WEB PREVIEW`)으로 유지합니다.

2. Client-only reclassification
   - `useEffect`에서 `setHydrated(true)` 후 실제 플랫폼(`ios/android/web`) 클래스로 전환합니다.
   - 브릿지 연결 가능 여부는 `native-bridge-ready` 이벤트와 `isNativeBridgeAvailable()`로 후속 갱신합니다.

3. Loading UI separation
   - `src/app/loading.tsx`를 두어 서버/네트워크 지연 구간에서 skeleton UI를 먼저 보여줍니다.
   - 본문 데이터와 독립된 레이아웃 스켈레톤이라 hydration 안정성을 해치지 않습니다.

## Guardrail checklist

- `window`, `navigator`, `document` 접근은 `useEffect` 또는 이벤트 핸들러에서만 수행
- UA 파싱 결과를 SSR HTML에 직접 반영하지 않음
- 브릿지 응답값(고객명, 앱 정보)은 CSR 후 상태 업데이트로만 반영
- 앱 전용 뱃지/문구는 hydration 완료 전 fallback 텍스트 유지

## Related files

- `src/app/page.tsx`
- `src/hooks/useAppDetection.ts`
- `src/lib/nativeBridge.ts`
- `src/app/loading.tsx`
- `src/app/page.module.css`
