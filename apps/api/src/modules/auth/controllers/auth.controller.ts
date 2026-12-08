import { Body, Controller, Get, HttpCode, Post, Query, Req, Res } from '@nestjs/common';
import type { Response } from 'express';
import { mockLoginSchema, USER_ROLES, type MockLoginRequest, type SessionResponse, type SessionUser } from '@zyvran/contracts';
import { z } from 'zod';
import { CurrentUser } from '../../../common/auth/auth.decorators.js';
import { CART_COOKIE, SESSION_COOKIE, cookieOptions } from '../../../common/auth/cookies.js';
import type { AppRequest } from '../../../common/auth/request.js';
import { CartService } from '../../cart/services/cart.service.js';
import { AuthService } from '../services/auth.service.js';

const SESSION_DAYS = 30;

/** Only same-site relative paths, to prevent open redirects. */
const safeRedirect = (value: string | undefined) => (value && /^\/(?!\/)/.test(value) ? value : '/');

const googleQuerySchema = z.object({
  as: z.enum(USER_ROLES).default('customer'),
  redirect: z.string().optional(),
});

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly cart: CartService,
  ) {}

  /** GET /auth/session — the signed-in user, or null. */
  @Get('session')
  session(@CurrentUser() user: SessionUser | undefined): SessionResponse {
    return { user: user ?? null };
  }

  /**
   * GET /auth/google — MOCK: signs in the demo user for `as` and redirects.
   * Will start the real Google OAuth flow later; the frontend link stays the same.
   */
  @Get('google')
  async google(
    @Query({ schema: googleQuerySchema }) query: z.infer<typeof googleQuerySchema>,
    @Req() req: AppRequest,
    @Res() res: Response,
  ) {
    await this.startSession({ role: query.as }, req, res);
    res.redirect(302, safeRedirect(query.redirect ?? (query.as === 'customer' ? '/account' : '/admin')));
  }

  /** POST /auth/mock-login — MOCK: sign in as a demo role or by email. */
  @Post('mock-login')
  @HttpCode(200)
  async mockLogin(
    @Body({ schema: mockLoginSchema }) body: MockLoginRequest,
    @Req() req: AppRequest,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SessionResponse> {
    return { user: await this.startSession(body, req, res) };
  }

  /** POST /auth/logout */
  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(SESSION_COOKIE, { path: '/' });
  }

  private async startSession(input: MockLoginRequest, req: AppRequest, res: Response) {
    const { user, token } = await this.auth.signIn(input);
    res.cookie(SESSION_COOKIE, token, cookieOptions(SESSION_DAYS));
    // Move anything in the guest cart into the account cart.
    const guestCartId = req.cookies?.[CART_COOKIE];
    if (guestCartId) {
      await this.cart.mergeGuestCart(guestCartId, user.id);
      res.clearCookie(CART_COOKIE, { path: '/' });
    }
    return user;
  }
}
