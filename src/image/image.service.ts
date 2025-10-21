import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { v2 as Cloudinary } from 'cloudinary';

@Injectable()
export class ImageService {
  constructor(
    private prisma: PrismaClient,
    // Cloudinary injected via module
  ) {}

  // ✅ Upload file to dynamic folder
  async uploadFile(
    file: Express.Multer.File,
    title: string,
    description: string,
    folder: 'syllabus' | 'gallery' | 'staff',
    user: { id: string; role: string },
  ) {
    if (user.role !== 'ADMIN') {
      throw new UnauthorizedException('Only admins can upload files');
    }

    const uploaded = await Cloudinary.uploader.upload(file.path, {
      folder,
    });

    return this.prisma.image.create({
      data: {
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        title,
        description,
        folder,
        userId: user.id,
      },
    });
  }

  // ✅ Fetch paginated files (optionally filter by folder)
  async getPaginatedFiles(
    folder?: 'syllabus' | 'gallery' | 'staff',
    limit = 6,
    page = 1,
  ) {
    const where = folder ? { folder } : {};
    return this.prisma.image.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { uploadedAt: 'desc' },
    });
  }

  // ✅ Delete file
  async deleteFile(imageId: string, user: { id: string; role: string }) {
    if (user.role !== 'ADMIN') {
      throw new UnauthorizedException('Only admins can delete files');
    }

    const file = await this.prisma.image.findUnique({
      where: { id: imageId },
    });

    if (!file) {
      throw new NotFoundException('File not found');
    }

    await Cloudinary.uploader.destroy(file.publicId);

    return this.prisma.image.delete({
      where: { id: imageId },
    });
  }
}
