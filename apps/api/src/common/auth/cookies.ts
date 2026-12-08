import type { CookieOptions } from 'express';

export const SESSION_COOKIE = 'zy_session';
export const CART_COOKIE = 'zy_cart';

export function cookieOptions(maxAgeDays: number): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: maxAgeDays * 24 * 60 * 60 * 1000,
  };
}
