// src/image/image.module.ts
import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { ImageController } from './image.controller';
import { ImageService } from './image.service';
import { AuthModule } from '../auth/auth.module'; // import AuthModule here
import { PrismaClient } from '@prisma/client';
import { AdminGuard } from 'src/guard/admin.guard';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';

@Module({
  imports: [
    MulterModule.register({
      dest: './uploads', // temporary local storage for files
    }),
    AuthModule,
    CloudinaryModule,
  ],
  controllers: [ImageController],
  providers: [ImageService, PrismaClient, AdminGuard],
})
export class ImageModule {}
