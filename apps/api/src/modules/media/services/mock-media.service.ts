import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { ConfirmUploadRequest, CreateUploadUrlRequest, ImageRef, UploadUrlResponse } from '@zyvran/contracts';
import { newId } from '../../../common/utils/ids.js';
import { addMinutes, nowIso } from '../../../common/utils/time.js';
import { placeholderImage } from '../../../mock/helpers/catalog.js';
import { MockDataStore } from '../../../mock/mock-data.store.js';
import { MediaService } from './media.service.js';

const EXTENSIONS: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

@Injectable()
export class MockMediaService extends MediaService {
  constructor(private readonly store: MockDataStore) {
    super();
  }

  async createUploadUrl(input: CreateUploadUrlRequest): Promise<UploadUrlResponse> {
    const id = newId('med');
    const now = new Date();
    const key = `uploads/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}/${id}.${EXTENSIONS[input.contentType]}`;
    const art = placeholderImage(id, input.filename, 'image');
    this.store.media.push({ id, key, url: art.url, contentType: input.contentType, size: input.size, status: 'pending', createdAt: nowIso() });
    return {
      key,
      uploadUrl: `/api/v1/admin/media/mock-upload/${id}`,
      method: 'PUT',
      headers: { 'Content-Type': input.contentType },
      expiresAt: addMinutes(nowIso(), 15),
    };
  }

  async receiveMockUpload(uploadId: string): Promise<void> {
    const media = this.store.media.find((m) => m.id === uploadId);
    if (!media) throw new NotFoundException('Upload not found');
    media.status = 'uploaded';
  }

  async confirm(input: ConfirmUploadRequest): Promise<ImageRef> {
    const media = this.store.media.find((m) => m.key === input.key);
    if (!media) throw new NotFoundException('Upload not found');
    if (media.status === 'pending') throw new BadRequestException('The file has not been uploaded yet');
    media.status = 'confirmed';
    media.alt = input.alt;
    return { key: media.key, url: media.url, alt: media.alt };
  }
}
