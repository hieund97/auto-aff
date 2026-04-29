import fp from "fastify-plugin";
import { Queue } from "bullmq";
import type { FastifyInstance } from "fastify";
import { config } from "../config.js";

export default fp(async (fastify: FastifyInstance) => {
  const clickQueue = new Queue("click-logging", {
    connection: {
      host: new URL(config.REDIS_URL).hostname,
      port: Number(new URL(config.REDIS_URL).port) || 6379,
    },
  });

  fastify.decorate("clickQueue", clickQueue);

  fastify.addHook("onClose", async () => {
    await clickQueue.close();
  });
});

declare module "fastify" {
  interface FastifyInstance {
    clickQueue: Queue;
  }
}
