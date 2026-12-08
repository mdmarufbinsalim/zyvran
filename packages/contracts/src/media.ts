import { z } from 'zod';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const createUploadUrlSchema = z.object({
  filename: z.string().trim().min(1).max(200),
  contentType: z.enum(ALLOWED_IMAGE_TYPES, 'Only JPEG, PNG and WebP images are allowed'),
  size: z.number().int().min(1).max(MAX_IMAGE_BYTES, 'Images must be 5 MB or smaller'),
});
export type CreateUploadUrlRequest = z.infer<typeof createUploadUrlSchema>;

export interface UploadUrlResponse {
  key: string;
  /** PUT the file body here with the given headers. */
  uploadUrl: string;
  method: 'PUT';
  headers: Record<string, string>;
  expiresAt: string;
}

export const confirmUploadSchema = z.object({
  key: z.string().min(1),
  alt: z.string().trim().max(200).optional(),
});
export type ConfirmUploadRequest = z.infer<typeof confirmUploadSchema>;
