import { SetMetadata, createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { UserRole } from '@zyvran/contracts';
import type { AppRequest } from './request.js';

export const AUTH_ROLES_KEY = 'auth:roles';

/** Any signed-in user. */
export const Authenticated = () => SetMetadata(AUTH_ROLES_KEY, [] as UserRole[]);
/** Staff and admins. */
export const StaffOnly = () => SetMetadata(AUTH_ROLES_KEY, ['staff', 'admin'] as UserRole[]);
/** Admins only. Overrides a class-level @StaffOnly(). */
export const AdminOnly = () => SetMetadata(AUTH_ROLES_KEY, ['admin'] as UserRole[]);

/** The signed-in user, or undefined for guests. */
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  return ctx.switchToHttp().getRequest<AppRequest>().user;
});
