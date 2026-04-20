"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import styles from "./page.module.css";
import { AppPlatform, useAppDetection } from "@/hooks/useAppDetection";
import { useKeyboardAvoidance } from "@/hooks/useKeyboardAvoidance";
import { RouletteLottieSection } from "@/components/RouletteLottieSection";
import {
  AppInfo,
  getAppInfo,
  getCustomerContext,
  isNativeBridgeAvailable,
  trackEvent,
} from "@/lib/nativeBridge";

type CategoryKey = "comprehensive" | "love" | "money" | "career" | "health";

type StoreProduct = {
  title: string;
  description: string;
  priceInSaba: number;
};

type CookieDebugStatus = {
  hasSessionCookie: boolean;
  hasMarkerCookie: boolean;
  markerCookieValue: string | null;
  sessionPreview: string | null;
};

type AccessibilityFormErrors = {
  customerName?: string;
  phone?: string;
};

const CATEGORY_ORDER: CategoryKey[] = ["comprehensive", "love", "money", "career", "health"];

const CATEGORY_LABEL: Record<CategoryKey, string> = {
  comprehensive: "종합",
  love: "연애",
  money: "금전",
  career: "커리어",
  health: "건강",
};

const STORE_PRODUCTS_BY_CATEGORY: Record<CategoryKey, StoreProduct[]> = {
  comprehensive: [
    {
      title: "사주 리포트",
      description: "생년월일시 기반으로 운세와 성향을 분석한 상세 리포트를 받아보세요.",
      priceInSaba: 300,
    },
    {
      title: "종합 운세 리포트",
      description: "한 해의 흐름과 월별 운세를 한눈에 확인해보세요.",
      priceInSaba: 300,
    },
  ],
  love: [
    {
      title: "연애·궁합 리포트",
      description: "연애운과 애정운, 궁합을 분석한 리포트를 받아보세요.",
      priceInSaba: 300,
    },
    {
      title: "결혼운 리포트",
      description: "결혼 시기와 배우자운을 살펴본 상세 리포트입니다.",
      priceInSaba: 300,
    },
  ],
  money: [
    {
      title: "금전운 리포트",
      description: "재물운과 금전운을 분석한 상세 리포트를 받아보세요.",
      priceInSaba: 300,
    },
    {
      title: "재물운 상세 리포트",
      description: "투자·사업·저축운을 구체적으로 분석해드립니다.",
      priceInSaba: 300,
    },
  ],
  career: [
    {
      title: "커리어 리포트",
      description: "직장운과 사업운을 분석한 상세 리포트를 받아보세요.",
      priceInSaba: 300,
    },
    {
      title: "직장·이직운 리포트",
      description: "적성과 진로, 이직 시기를 살펴본 리포트입니다.",
      priceInSaba: 300,
    },
  ],
  health: [
    {
      title: "건강운 리포트",
      description: "건강운과 질병 시기를 살펴본 리포트를 받아보세요.",
      priceInSaba: 300,
    },
    {
      title: "건강 주의 시기 리포트",
      description: "몸 관리가 필요한 시기와 주의점을 정리해드립니다.",
      priceInSaba: 300,
    },
  ],
};

function getPlatformClass(platform: AppPlatform): string {
  if (platform === "ios") return styles.ios;
  if (platform === "android") return styles.android;
  return styles.web;
}

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>("comprehensive");
  const [cookieStatus, setCookieStatus] = useState<CookieDebugStatus | null>(null);
  const [cookieSyncing, setCookieSyncing] = useState(true);
  const [cookieMessage, setCookieMessage] = useState("세션을 확인하고 있습니다.");
  const [customerName, setCustomerName] = useState("");
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null);
  const [bridgeAvailable, setBridgeAvailable] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [formCustomerName, setFormCustomerName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formAgree, setFormAgree] = useState(false);
  const [formErrors, setFormErrors] = useState<AccessibilityFormErrors>({});
  const [formStatusMessage, setFormStatusMessage] = useState("입력 후 신청 버튼을 누르면 접수 결과를 안내합니다.");
  const hasReportedCoreReadyRef = useRef(false);
  const { isApp, platform, isIosApp, isAndroidApp } = useAppDetection();
  useKeyboardAvoidance();

  const platformBadge = useMemo(() => {
    if (!hydrated || !isApp) return "WEB PREVIEW";
    if (isIosApp) return "iOS APP WEBVIEW";
    if (isAndroidApp) return "Android APP WEBVIEW";
    return "APP WEBVIEW";
  }, [hydrated, isApp, isIosApp, isAndroidApp]);

  const handleCategoryClick = (category: CategoryKey) => {
    setSelectedCategory(category);
    const section = document.getElementById(`section-${category}`);
    section?.scrollIntoView({ behavior: "smooth", block: "start" });
    void trackEvent("store_category_click", { category });
  };

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const requestNativeContext = async () => {
      try {
        if (!isNativeBridgeAvailable()) return;

        const [context, info] = await Promise.all([
          getCustomerContext().catch(() => null),
          getAppInfo().catch(() => null),
        ]);

        if (cancelled) return;

        const nextName = typeof context?.customerName === "string" ? context.customerName.trim() : "";
        if (nextName) {
          setCustomerName(nextName);
        }
        if (info) {
          setAppInfo(info);
        }

        void trackEvent("store_view_opened", {
          source: "webview",
          webPlatform: platform,
        });
      } catch {
        // 브릿지가 없거나 응답 실패 시 무시
      }
    };

    const onBridgeReady = () => {
      void requestNativeContext();
    };

    window.addEventListener("native-bridge-ready", onBridgeReady);
    void requestNativeContext();

    return () => {
      cancelled = true;
      window.removeEventListener("native-bridge-ready", onBridgeReady);
    };
  }, [platform]);

  useEffect(() => {
    const syncBridgeAvailability = () => {
      setBridgeAvailable(isNativeBridgeAvailable());
    };

    syncBridgeAvailability();
    window.addEventListener("native-bridge-ready", syncBridgeAvailability);

    return () => {
      window.removeEventListener("native-bridge-ready", syncBridgeAvailability);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    let cancelled = false;
    let rafId = 0;

    const reportCoreReady = async (source: "first_paint" | "bridge_ready") => {
      if (cancelled || hasReportedCoreReadyRef.current) return;
      if (!isNativeBridgeAvailable()) return;

      hasReportedCoreReadyRef.current = true;
      try {
        await trackEvent("store_core_content_ready", {
          source,
          renderedAt: Date.now(),
          path: window.location.pathname,
        });
      } catch {
        hasReportedCoreReadyRef.current = false;
      }
    };

    rafId = window.requestAnimationFrame(() => {
      void reportCoreReady("first_paint");
    });

    const onBridgeReady = () => {
      void reportCoreReady("bridge_ready");
    };

    window.addEventListener("native-bridge-ready", onBridgeReady);

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("native-bridge-ready", onBridgeReady);
    };
  }, [hydrated]);

  const handleAccessibilityFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: AccessibilityFormErrors = {};
    const normalizedName = formCustomerName.trim();
    const normalizedPhone = formPhone.replace(/[^\d]/g, "");

    if (!normalizedName) {
      nextErrors.customerName = "이름을 입력해 주세요.";
    }

    if (normalizedPhone.length < 10 || normalizedPhone.length > 11) {
      nextErrors.phone = "휴대폰 번호 10~11자리를 입력해 주세요.";
    }

    setFormErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setFormStatusMessage("입력 오류가 있습니다. 각 항목의 오류 메시지를 확인해 주세요.");
      return;
    }

    if (!formAgree) {
      setFormStatusMessage("개인정보 수집 동의 체크 후 신청할 수 있습니다.");
      return;
    }

    setFormStatusMessage(`${normalizedName}님 상담 신청이 접수되었습니다. 담당자가 순차적으로 연락드릴게요.`);
    void trackEvent("store_consult_submit", {
      customerNameLength: normalizedName.length,
      phoneLength: normalizedPhone.length,
      platform,
    });
  };

  useEffect(() => {
    let cancelled = false;

    const fetchStatus = async (): Promise<CookieDebugStatus | null> => {
      const response = await fetch("/api/debug-cookie?action=status", {
        credentials: "include",
      });
      const data = await response.json();
      if (!data.ok) return null;
      return {
        hasSessionCookie: !!data.hasSessionCookie,
        hasMarkerCookie: !!data.hasMarkerCookie,
        markerCookieValue: data.markerCookieValue ?? null,
        sessionPreview: data.sessionPreview ?? null,
      };
    };

    const ensureCookieSession = async () => {
      try {
        setCookieSyncing(true);
        setCookieMessage("세션을 확인하고 있습니다.");

        const currentStatus = await fetchStatus();
        if (!currentStatus) {
          if (!cancelled) setCookieMessage("세션 상태 확인에 실패했습니다.");
          return;
        }

        if (currentStatus.hasSessionCookie) {
          if (!cancelled) {
            setCookieStatus(currentStatus);
            setCookieMessage("세션이 이미 유지되고 있습니다.");
          }
          return;
        }

        setCookieMessage("세션이 없어 자동으로 쿠키를 발급합니다.");
        const issueResponse = await fetch("/api/debug-cookie?action=issue", {
          credentials: "include",
        });
        const issueData = await issueResponse.json();
        if (!issueData.ok) {
          if (!cancelled) setCookieMessage("세션 쿠키 발급에 실패했습니다.");
          return;
        }

        const nextStatus = await fetchStatus();
        if (!cancelled && nextStatus) {
          setCookieStatus(nextStatus);
          setCookieMessage(nextStatus.hasSessionCookie ? "세션 쿠키 자동 발급 완료." : "세션 쿠키 발급 후 확인에 실패했습니다.");
        }
      } catch {
        if (!cancelled) setCookieMessage("세션 동기화 중 오류가 발생했습니다.");
      } finally {
        if (!cancelled) setCookieSyncing(false);
      }
    };

    void ensureCookieSession();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main
      className={`${styles.page} ${getPlatformClass(hydrated ? platform : "web")}`}
      data-platform={hydrated ? platform : "web"}
    >
      <div className={styles.content}>
        <section className={styles.heroBanner} aria-label="홈 배너">
          <Image
            src="/home_banner.png"
            alt="사바 홈 배너"
            className={styles.heroBannerImage}
            width={1200}
            height={400}
            priority
            sizes="(max-width: 768px) 100vw, 1200px"
          />
        </section>

        <header className={styles.header}>
          <h1 className={styles.title}>상점</h1>
          <span className={styles.badge}>
            <span>{platformBadge}</span>
            {customerName ? <span className={styles.badgeName}>{customerName}</span> : null}
          </span>
        </header>

        <section className={styles.debugCard}>
          <h2 className={styles.debugTitle}>WebView 세션 상태</h2>
          <p className={styles.debugDesc}>{cookieMessage}</p>
          <div className={styles.debugStatus}>
            <div>Syncing: {cookieSyncing ? "YES" : "NO"}</div>
            <div>Bridge Available: {bridgeAvailable ? "YES" : "NO"}</div>
            <div>Session Cookie: {cookieStatus?.hasSessionCookie ? "YES" : "NO"}</div>
            <div>Marker Cookie: {cookieStatus?.hasMarkerCookie ? "YES" : "NO"}</div>
            <div>Native Platform: {appInfo?.platform ?? "-"}</div>
            <div>App Version: {appInfo?.appVersion ?? "-"}</div>
            <div>Bridge Version: {appInfo?.bridgeVersion ?? "-"}</div>
            <div>Session Preview: {cookieStatus?.sessionPreview ?? "-"}</div>
          </div>
        </section>

        <section className={styles.accessibilitySection} aria-labelledby="consult-form-title">
          <h2 id="consult-form-title" className={styles.sectionTitle}>빠른 상담 신청</h2>
          <p id="consult-form-help" className={styles.accessibilityDesc}>
            스크린 리더 사용자를 위해 모든 입력 요소를 `label`, `aria-describedby`, `role=status`로 연결했습니다.
          </p>

          <form
            className={styles.accessForm}
            onSubmit={handleAccessibilityFormSubmit}
            noValidate
          >
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="consult-customer-name">이름</label>
              <input
                id="consult-customer-name"
                name="customerName"
                className={styles.fieldInput}
                type="text"
                inputMode="text"
                autoComplete="name"
                value={formCustomerName}
                onChange={(event) => {
                  setFormCustomerName(event.target.value);
                  setFormErrors((prev) => ({ ...prev, customerName: undefined }));
                }}
                aria-required="true"
                aria-invalid={Boolean(formErrors.customerName)}
                aria-describedby={
                  formErrors.customerName
                    ? "consult-customer-name-help consult-customer-name-error"
                    : "consult-customer-name-help"
                }
              />
              <p id="consult-customer-name-help" className={styles.fieldHint}>실명 또는 닉네임을 입력해 주세요.</p>
              {formErrors.customerName ? (
                <p id="consult-customer-name-error" role="alert" className={styles.fieldError}>
                  {formErrors.customerName}
                </p>
              ) : null}
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="consult-phone">휴대폰 번호</label>
              <input
                id="consult-phone"
                name="phone"
                className={styles.fieldInput}
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                value={formPhone}
                onChange={(event) => {
                  setFormPhone(event.target.value);
                  setFormErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                aria-required="true"
                aria-invalid={Boolean(formErrors.phone)}
                aria-describedby={formErrors.phone ? "consult-phone-help consult-phone-error" : "consult-phone-help"}
              />
              <p id="consult-phone-help" className={styles.fieldHint}>숫자만 입력해도 됩니다. (예: 01012345678)</p>
              {formErrors.phone ? (
                <p id="consult-phone-error" role="alert" className={styles.fieldError}>
                  {formErrors.phone}
                </p>
              ) : null}
            </div>

            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={formAgree}
                onChange={(event) => setFormAgree(event.target.checked)}
                aria-describedby="consult-agree-help"
              />
              <span>개인정보 수집·이용에 동의합니다.</span>
            </label>
            <p id="consult-agree-help" className={styles.fieldHint}>
              상담 신청 확인 목적 외에는 사용하지 않습니다.
            </p>

            <button className={styles.submitButton} type="submit">상담 신청하기</button>
            <p role="status" aria-live="polite" className={styles.formStatus}>{formStatusMessage}</p>
          </form>
        </section>

        <RouletteLottieSection customerName={customerName} />

        <nav className={styles.chips} aria-label="카테고리">
          {CATEGORY_ORDER.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                className={`${styles.chip} ${isSelected ? styles.chipActive : ""}`}
                onClick={() => handleCategoryClick(category)}
              >
                {CATEGORY_LABEL[category]}
              </button>
            );
          })}
        </nav>

        {CATEGORY_ORDER.map((categoryKey) => (
          <section key={categoryKey} id={`section-${categoryKey}`} className={styles.section}>
            <h3 className={styles.sectionTitle}>{CATEGORY_LABEL[categoryKey]}</h3>
            <div className={styles.cardList}>
              {STORE_PRODUCTS_BY_CATEGORY[categoryKey].map((product, index) => (
                <article key={`${categoryKey}-${index}`} className={styles.card}>
                  <div className={styles.cardImage} aria-hidden>
                    <span className={styles.cardImageLabel}>SAHA</span>
                  </div>
                  <div className={styles.cardContent}>
                    <div className={styles.cardTopRow}>
                      <span className={styles.categoryTag}>{CATEGORY_LABEL[categoryKey]}</span>
                      <span className={styles.priceTag}>{product.priceInSaba} 사바</span>
                    </div>
                    <h4 className={styles.cardTitle}>{product.title}</h4>
                    <p className={styles.cardDesc}>{product.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
