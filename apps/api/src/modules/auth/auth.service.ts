import bcrypt from "bcryptjs";
import type { FastifyInstance } from "fastify";
import { config } from "../../config.js";
import type { TokenResponse, RefreshResponse } from "./auth.schema.js";

const SALT_ROUNDS = 12;
const ACCESS_TOKEN_EXPIRY = "15m";
const REFRESH_TOKEN_EXPIRY = "7d";

function generateTokens(
  fastify: FastifyInstance,
  user: { id: string; email: string; plan: string; role: string },
): { accessToken: string; refreshToken: string } {
  const accessToken = fastify.jwt.sign(
    { id: user.id, email: user.email, plan: user.plan, role: user.role },
    { expiresIn: ACCESS_TOKEN_EXPIRY },
  );

  const refreshToken = fastify.jwt.sign(
    { id: user.id, type: "refresh" },
    { expiresIn: REFRESH_TOKEN_EXPIRY, key: config.JWT_REFRESH_SECRET },
  );

  return { accessToken, refreshToken };
}

export async function register(
  fastify: FastifyInstance,
  email: string,
  name: string,
  password: string,
): Promise<TokenResponse> {
  const existing = await fastify.prisma.user.findUnique({ where: { email } });
  if (existing) {
    const error = new Error("Email already registered");
    (error as any).statusCode = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await fastify.prisma.user.create({
    data: { email, name, passwordHash },
  });

  const tokens = generateTokens(fastify, user);

  return {
    ...tokens,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      plan: user.plan,
      role: user.role,
    },
  };
}

export async function login(
  fastify: FastifyInstance,
  email: string,
  password: string,
): Promise<TokenResponse> {
  const user = await fastify.prisma.user.findUnique({ where: { email } });
  if (!user) {
    const error = new Error("Invalid email or password");
    (error as any).statusCode = 401;
    throw error;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const error = new Error("Invalid email or password");
    (error as any).statusCode = 401;
    throw error;
  }

  const tokens = generateTokens(fastify, user);

  return {
    ...tokens,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      plan: user.plan,
      role: user.role,
    },
  };
}

export async function refresh(
  fastify: FastifyInstance,
  refreshToken: string,
): Promise<RefreshResponse> {
  let payload: { id: string; type: string };
  try {
    payload = fastify.jwt.verify<{ id: string; type: string }>(refreshToken, {
      key: config.JWT_REFRESH_SECRET,
    });
  } catch {
    const error = new Error("Invalid or expired refresh token");
    (error as any).statusCode = 401;
    throw error;
  }

  if (payload.type !== "refresh") {
    const error = new Error("Invalid token type");
    (error as any).statusCode = 401;
    throw error;
  }

  const user = await fastify.prisma.user.findUnique({
    where: { id: payload.id },
  });
  if (!user) {
    const error = new Error("User not found");
    (error as any).statusCode = 401;
    throw error;
  }

  const accessToken = fastify.jwt.sign(
    { id: user.id, email: user.email, plan: user.plan, role: user.role },
    { expiresIn: ACCESS_TOKEN_EXPIRY },
  );

  return { accessToken };
}
