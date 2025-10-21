// import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { Module } from '@nestjs/common';
import { CloudinaryProvider } from './cloudinary.providers';

@Module({
  imports: [ConfigModule],
  providers: [CloudinaryProvider],
  exports: ['CLOUDINARY'], // 👈 this is key
})
export class CloudinaryModule {}
