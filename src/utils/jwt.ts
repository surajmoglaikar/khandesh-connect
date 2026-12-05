import jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface TokenPayload {
  userId: string;
  type: "access" | "refresh";
}

export const generateAccessToken = (
  userId: string
): string => {
  return jwt.sign(
    { userId, type: "access" },
    env.JWT_ACCESS_SECRET,
    { expiresIn: "15m" }
  );
};

export const generateRefreshToken = (
  userId: string
): string => {
  return jwt.sign(
    { userId, type: "refresh" },
    env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );
};

export const verifyAccessToken = (
  token: string
): TokenPayload => {
  return jwt.verify(
    token,
    env.JWT_ACCESS_SECRET
  ) as TokenPayload;
};

export const verifyRefreshToken = (
  token: string
): TokenPayload => {
  return jwt.verify(
    token,
    env.JWT_REFRESH_SECRET
  ) as TokenPayload;
};