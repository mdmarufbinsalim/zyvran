import { ForbiddenException, Injectable, UnauthorizedException, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { UserRole } from '@zyvran/contracts';
import { AuthService } from '../../modules/auth/services/auth.service.js';
import { AUTH_ROLES_KEY } from './auth.decorators.js';
import { SESSION_COOKIE } from './cookies.js';
import type { AppRequest } from './request.js';

/**
 * Global guard. Resolves the session cookie into `req.user` on every request,
 * then enforces @Authenticated / @StaffOnly / @AdminOnly. Routes without one are public.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AppRequest>();
    req.user = (await this.auth.resolveSession(req.cookies?.[SESSION_COOKIE])) ?? undefined;

    const roles = this.reflector.getAllAndOverride<UserRole[] | undefined>(AUTH_ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (roles === undefined) return true;
    if (!req.user) throw new UnauthorizedException('Sign in to continue');
    if (roles.length > 0 && !roles.includes(req.user.role)) {
      throw new ForbiddenException('You do not have access to this');
    }
    return true;
  }
}
