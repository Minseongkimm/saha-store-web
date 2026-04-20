"use client";

export type BridgeAction =
  | "GET_CUSTOMER_CONTEXT"
  | "GET_APP_INFO"
  | "OPEN_EXTERNAL_URL"
  | "TRACK_EVENT";

export type CustomerContext = {
  customerName?: string;
};

export type AppInfo = {
  platform?: string;
  appVersion?: string;
  bridgeVersion?: number;
  userAgentSuffix?: string;
};

declare global {
  interface Window {
    NativeBridge?: {
      call: (action: string, payload?: unknown) => Promise<unknown>;
      version?: number;
    };
  }
}

export function isNativeBridgeAvailable() {
  return typeof window !== "undefined" && !!window.NativeBridge?.call;
}

export async function callNativeBridge<T = unknown>(
  action: BridgeAction,
  payload?: unknown
): Promise<T> {
  if (!isNativeBridgeAvailable()) {
    throw new Error("BRIDGE_UNAVAILABLE: NativeBridge is not available.");
  }
  const response = await window.NativeBridge!.call(action, payload);
  return response as T;
}

export async function getCustomerContext() {
  return callNativeBridge<CustomerContext>("GET_CUSTOMER_CONTEXT");
}

export async function getAppInfo() {
  return callNativeBridge<AppInfo>("GET_APP_INFO");
}

export async function openExternalUrl(url: string) {
  return callNativeBridge<{ opened?: boolean; url?: string }>("OPEN_EXTERNAL_URL", { url });
}

export async function trackEvent(name: string, params?: Record<string, unknown>) {
  return callNativeBridge<{ tracked?: boolean; name?: string }>("TRACK_EVENT", {
    name,
    params: params || null,
  });
}
