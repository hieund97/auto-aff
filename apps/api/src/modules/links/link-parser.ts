type Platform = "shopee" | "tiktok" | "lazada";

export function detectPlatform(url: string): Platform | null {
  let hostname: string;
  try {
    hostname = new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }

  if (hostname.includes("shopee.vn") || hostname.includes("shopee.com")) {
    return "shopee";
  }
  if (hostname.includes("tiktok.com")) {
    return "tiktok";
  }
  if (hostname.includes("lazada.vn") || hostname.includes("lazada.com")) {
    return "lazada";
  }

  return null;
}

export function generateAffiliateUrl(
  originalUrl: string,
  affiliateId: string,
  trackingCode: string,
): string {
  let parsed: URL;
  try {
    parsed = new URL(originalUrl);
  } catch {
    throw new Error(`Invalid URL: ${originalUrl}`);
  }

  parsed.searchParams.set("af_id", affiliateId);
  parsed.searchParams.set("af_sub", trackingCode);

  return parsed.toString();
}

export function isValidProductUrl(url: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return false;
  }

  return detectPlatform(url) !== null;
}
