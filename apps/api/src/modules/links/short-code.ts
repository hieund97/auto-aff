import { customAlphabet } from "nanoid";
import type { PrismaClient } from "@prisma/client";

const alphabet =
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const nanoid = customAlphabet(alphabet, 6);

const MAX_RETRIES = 5;

export async function generateShortCode(
  prisma: PrismaClient,
): Promise<string> {
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const code = nanoid();
    const existing = await prisma.link.findUnique({
      where: { shortCode: code },
    });
    if (!existing) {
      return code;
    }
  }

  throw new Error(
    "Failed to generate a unique short code after maximum retries",
  );
}
