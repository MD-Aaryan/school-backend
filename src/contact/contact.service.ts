import { Injectable } from '@nestjs/common';
import { CreateContactDto } from './dto/create-contact.dto';
import * as nodemailer from 'nodemailer';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class ContactService {
  constructor(private prisma: PrismaClient) {}

  async create(dto: CreateContactDto) {
    // Save to DB
    await this.prisma.contact.create({
      data: dto,
    });

    // Send email
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"${dto.name}" <${dto.email}>`, // sender name and email
      to: process.env.EMAIL_USER,
      subject: `New Contact Form Message from ${dto.name}`,
      text: `
📩 New Contact Form Submission

👤 Name: ${dto.name}
📧 Email: ${dto.email}
📱 Mobile: ${dto.mobile}

📝 Message:
${dto.message}
      `,
    };

    await transporter.sendMail(mailOptions);

    return { message: 'Message sent successfully' };
  }
}
