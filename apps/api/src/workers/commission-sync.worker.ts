import { Worker, Queue } from "bullmq";
import { prisma } from "@auto-aff/db";
import { decrypt } from "../modules/platform-configs/crypto.js";
import { getConversionReport } from "../lib/shopee-affiliate.js";
import { syncCommissions } from "../modules/commissions/commissions.service.js";
import { config } from "../config.js";

const QUEUE_NAME = "commission-sync";

/**
 * Start the commission sync BullMQ worker.
 * Processes a repeatable job every 6 hours that syncs commissions
 * for all users with Shopee platform configs.
 */
export function startCommissionSyncWorker() {
  const connection = {
    host: new URL(config.REDIS_URL).hostname,
    port: Number(new URL(config.REDIS_URL).port) || 6379,
  };

  // Create the queue and register the repeatable job
  const queue = new Queue(QUEUE_NAME, { connection });
  queue.upsertJobScheduler(
    "commission-sync-every-6h",
    { every: 6 * 60 * 60 * 1000 }, // 6 hours in ms
    { name: "sync-all-commissions" },
  );

  const worker = new Worker(
    QUEUE_NAME,
    async () => {
      // Find all users who have a Shopee platform config with API credentials
      const shopeeConfigs = await prisma.platformConfig.findMany({
        where: {
          platform: "shopee",
          apiKeyEnc: { not: null },
          apiSecretEnc: { not: null },
        },
      });

      const endDate = new Date();
      const startDate = new Date(endDate.getTime() - 24 * 60 * 60 * 1000); // 24h ago

      for (const pcfg of shopeeConfigs) {
        try {
          const appId = decrypt(pcfg.apiKeyEnc!);
          const appSecret = decrypt(pcfg.apiSecretEnc!);

          const conversions = await getConversionReport(
            appId,
            appSecret,
            startDate,
            endDate,
          );

          if (conversions.length > 0) {
            await syncCommissions(prisma, pcfg.userId, conversions);
          }
        } catch (err) {
          console.error(
            `Commission sync failed for user ${pcfg.userId}:`,
            err instanceof Error ? err.message : err,
          );
        }
      }
    },
    { connection },
  );

  worker.on("failed", (job, err) => {
    console.error(`Commission sync job ${job?.id} failed:`, err.message);
  });

  worker.on("error", (err) => {
    console.error("Commission sync worker error:", err.message);
  });

  return { worker, queue };
}
