import type { ConfirmUploadRequest, CreateUploadUrlRequest, ImageRef, UploadUrlResponse } from '@zyvran/contracts';

/**
 * Image uploads to S3-compatible storage via presigned URLs (SPEC.md section 6.9).
 * The mock accepts the upload and returns placeholder artwork instead of storing the file.
 */
export abstract class MediaService {
  abstract createUploadUrl(input: CreateUploadUrlRequest): Promise<UploadUrlResponse>;
  abstract receiveMockUpload(uploadId: string): Promise<void>;
  abstract confirm(input: ConfirmUploadRequest): Promise<ImageRef>;
}
