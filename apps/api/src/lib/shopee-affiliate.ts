/**
 * Shopee Affiliate API client.
 *
 * For MVP this is a stub implementation that returns an empty array.
 * Real API integration requires Shopee partnership approval and will
 * use the Shopee Open Platform Affiliate API.
 */

export interface ShopeeConversion {
  orderId: string;
  orderAmount: number;
  commissionRate: number;
  commissionAmount: number;
  status: "pending" | "approved" | "paid" | "rejected";
  orderDate: Date;
  /** The sub-tracking ID (short code) passed via the affiliate link */
  subId: string;
}

/**
 * Fetch conversion reports from the Shopee Affiliate API.
 *
 * @param appId - Shopee app/affiliate ID
 * @param appSecret - Shopee app secret
 * @param startDate - Start of the date range
 * @param endDate - End of the date range
 * @returns Array of conversion records (empty in the stub implementation)
 */
export async function getConversionReport(
  _appId: string,
  _appSecret: string,
  _startDate: Date,
  _endDate: Date,
): Promise<ShopeeConversion[]> {
  // Stub: real implementation will call the Shopee Affiliate API
  // POST https://open-api.affiliate.shopee.vn/graphql/query
  // with appropriate authentication headers and GraphQL query.
  return [];
}
