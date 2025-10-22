import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateContactDto } from './dto/create-contact.dto';
import { PrismaClient } from '@prisma/client';
import { Resend } from 'resend';

@Injectable()
export class ContactService {
  private resend: Resend;

  constructor(private prisma: PrismaClient) {
    this.resend = new Resend(process.env.RESEND_API_KEY);
  }

  // Save contact form and send email
  async create(dto: CreateContactDto) {
    // Save contact form to database
    await this.prisma.contact.create({ data: dto });

    try {
      // Send email through Resend
      await this.resend.emails.send({
        from: process.env.EMAIL_USER || 'no-reply@example.com', // verified sender
        to: process.env.EMAIL_USER!, // your inbox
        subject: `New Contact Form Message from ${dto.name}`,
        text: `
📩 New Contact Form Submission

👤 Name: ${dto.name}
📧 Email: ${dto.email}
📱 Mobile: ${dto.mobile}

📝 Message:
${dto.message}
        `,
      });

      return { message: 'Message sent successfully' };
    } catch (err) {
      console.error('Resend email failed:', err);
      throw new InternalServerErrorException(
        'Message saved but email failed to send. Please check Resend settings.',
      );
    }
  }

  // Fetch all contact submissions
  async findAll() {
    return this.prisma.contact.findMany({
      orderBy: { createdAt: 'desc' }, // newest first
    });
  }
}
