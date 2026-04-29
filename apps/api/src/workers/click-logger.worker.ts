import { Worker } from "bullmq";
import { prisma } from "@auto-aff/db";
import { getCountryFromIp } from "../lib/geoip.js";
import { config } from "../config.js";

interface ClickJobData {
  linkId: string;
  ip: string;
  userAgent: string;
  referer: string | null;
  timestamp: string;
}

function detectDeviceType(userAgent: string): string {
  if (/tablet/i.test(userAgent)) return "tablet";
  if (/mobile/i.test(userAgent)) return "mobile";
  return "desktop";
}

export function startClickLoggerWorker() {
  const worker = new Worker<ClickJobData>(
    "click-logging",
    async (job) => {
      const { linkId, ip, userAgent, referer } = job.data;

      const deviceType = detectDeviceType(userAgent);
      const country = getCountryFromIp(ip);

      await prisma.click.create({
        data: {
          linkId,
          ipAddress: ip,
          userAgent,
          referer: referer ?? null,
          country,
          deviceType,
        },
      });
    },
    {
      connection: {
        host: new URL(config.REDIS_URL).hostname,
        port: Number(new URL(config.REDIS_URL).port) || 6379,
      },
    },
  );

  worker.on("failed", (job, err) => {
    console.error(`Click logging job ${job?.id} failed:`, err.message);
  });

  worker.on("error", (err) => {
    console.error("Click logger worker error:", err.message);
  });

  return worker;
}
