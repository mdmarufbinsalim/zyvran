import { Module } from '@nestjs/common';
import { AdminMediaController } from './controllers/admin-media.controller.js';
import { MediaService } from './services/media.service.js';
import { MockMediaService } from './services/mock-media.service.js';

@Module({
  controllers: [AdminMediaController],
  providers: [{ provide: MediaService, useClass: MockMediaService }],
  exports: [MediaService],
})
export class MediaModule {}
