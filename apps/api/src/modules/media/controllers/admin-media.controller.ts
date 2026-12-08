import { Body, Controller, HttpCode, Param, Post, Put } from '@nestjs/common';
import { confirmUploadSchema, createUploadUrlSchema, type ConfirmUploadRequest, type CreateUploadUrlRequest } from '@zyvran/contracts';
import { StaffOnly } from '../../../common/auth/auth.decorators.js';
import { MediaService } from '../services/media.service.js';

/** Upload flow: 1) get an upload URL, 2) PUT the file to it, 3) confirm. */
@StaffOnly()
@Controller('admin/media')
export class AdminMediaController {
  constructor(private readonly media: MediaService) {}

  @Post('upload-url')
  @HttpCode(200)
  uploadUrl(@Body({ schema: createUploadUrlSchema }) body: CreateUploadUrlRequest) {
    return this.media.createUploadUrl(body);
  }

  /** MOCK: stands in for the bucket's presigned PUT. The file body is ignored. */
  @Put('mock-upload/:uploadId')
  @HttpCode(200)
  async mockUpload(@Param('uploadId') uploadId: string) {
    await this.media.receiveMockUpload(uploadId);
    return { ok: true };
  }

  @Post('confirm')
  @HttpCode(200)
  confirm(@Body({ schema: confirmUploadSchema }) body: ConfirmUploadRequest) {
    return this.media.confirm(body);
  }
}
