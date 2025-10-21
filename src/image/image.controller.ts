import {
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Body,
  Req,
  Get,
  Delete,
  Param,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ImageService } from './image.service';
import { AdminGuard } from 'src/guard/admin.guard';
import { AuthGuard } from 'src/guard/authguard.guard';

@Controller('images')
export class ImageController {
  constructor(private imageService: ImageService) {}

  // ✅ Upload file (image or PDF)
  @UseGuards(AuthGuard, AdminGuard)
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('title') title: string,
    @Body('description') description: string,
    @Body('folder') folder: 'syllabus' | 'gallery' | 'staff',
    @Req() req,
  ) {
    return this.imageService.uploadFile(
      file,
      title,
      description,
      folder,
      req.user,
    );
  }

  // ✅ Fetch paginated files
  @Get()
  async getFiles(
    @Query('folder') folder?: 'syllabus' | 'gallery' | 'staff',
    @Query('limit') limit: string = '6',
    @Query('page') page: string = '1',
  ) {
    return this.imageService.getPaginatedFiles(folder, +limit, +page);
  }

  // ✅ Delete file (admin only)
  @UseGuards(AuthGuard, AdminGuard)
  @Delete(':id')
  async deleteFile(@Param('id') id: string, @Req() req) {
    return this.imageService.deleteFile(id, req.user);
  }
}
