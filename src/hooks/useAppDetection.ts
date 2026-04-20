"use client";

import { useMemo, useSyncExternalStore } from "react";

export type AppPlatform = "ios" | "android" | "web";

const APP_UA_TOKEN = "shinhanapp/1.0.0";

function detectPlatform(ua: string): AppPlatform {
  const lowerUa = ua.toLowerCase();
  if (lowerUa.includes("android")) return "android";
  if (lowerUa.includes("iphone") || lowerUa.includes("ipad") || lowerUa.includes("ipod")) return "ios";
  return "web";
}

export function useAppDetection() {
  const ua = useSyncExternalStore(
    () => () => undefined,
    () => navigator.userAgent || "",
    () => ""
  );

  return useMemo(() => {
    const lowerUa = ua.toLowerCase();
    const platform = detectPlatform(ua);
    const isApp = lowerUa.includes(APP_UA_TOKEN);
    return {
      ua,
      platform,
      isApp,
      isIosApp: isApp && platform === "ios",
      isAndroidApp: isApp && platform === "android",
    };
  }, [ua]);
}
