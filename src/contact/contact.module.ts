import { Module } from '@nestjs/common';
import { ContactService } from './contact.service';
import { ContactController } from './contact.controller';
import { Prisma, PrismaClient } from '@prisma/client';

@Module({
  controllers: [ContactController],
  providers: [ContactService, PrismaClient],
})
export class ContactModule {}
