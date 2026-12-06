import { DEFAULT_REDIRECT_URL } from "@/constants";

const CALLBACK_STORAGE_KEY = "grafene_auth_callback_url";

type SearchParamsLike = {
  get(name: string): string | null;
};

export function extractRawCallbackUrl(searchParams: SearchParamsLike): string | null {
  const raw =
    searchParams.get("callbackUrl") ||
    searchParams.get("redirect_uri") ||
    searchParams.get("redirect") ||
    searchParams.get("ref");

  if (!raw || raw === "/") {
    return null;
  }

  return isAllowedCallbackUrl(raw) ? raw : null;
}

export function isAllowedCallbackUrl(url: string): boolean {
  if (url.startsWith("/") && !url.startsWith("//")) {
    return true;
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    return (
      host === "grafene.in" ||
      host.endsWith(".grafene.in") ||
      host === "localhost" ||
      host === "127.0.0.1"
    );
  } catch {
    return false;
  }
}

export function syncAndGetCallbackUrl(
  searchParams: SearchParamsLike,
  fallback: string = DEFAULT_REDIRECT_URL
): string {
  const fromUrl = extractRawCallbackUrl(searchParams);

  if (typeof window !== "undefined") {
    if (fromUrl) {
      try {
        sessionStorage.setItem(CALLBACK_STORAGE_KEY, fromUrl);
      } catch {
        // Ignore storage errors (e.g. private browsing restrictions)
      }
      return fromUrl;
    }

    try {
      const fromStorage = sessionStorage.getItem(CALLBACK_STORAGE_KEY);
      if (fromStorage && isAllowedCallbackUrl(fromStorage)) {
        return fromStorage;
      }
    } catch {
      // Ignore storage errors
    }
  }

  return fromUrl || fallback;
}

export function clearPersistedCallbackUrl(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(CALLBACK_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function navigateToCallbackUrl(
  url: string,
  routerPush: (path: string) => void
): void {
  clearPersistedCallbackUrl();
  if (url.startsWith("http://") || url.startsWith("https://")) {
    window.location.href = url;
  } else {
    routerPush(url);
  }
}
