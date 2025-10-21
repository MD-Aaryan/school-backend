import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaClient,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: dto.email },
          { phoneNumber: dto.phoneNumber },
          { username: dto.username },
        ],
      },
    });

    if (exists) throw new BadRequestException('User already exists');

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        ...dto,
        password: hashedPassword,
        role: 'ADMIN', // or set dynamically
      },
    });

    const token = await this.jwtService.signAsync(
      { id: user.id, role: user.role, username: user.username },
      { secret: process.env.SECRET_KEY },
    );

    return { access_token: token }; // ✅ return format fixed
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: dto.emailOrPhone }, { phoneNumber: dto.emailOrPhone }],
      },
    });

    if (!user) throw new UnauthorizedException('Invalid credentials');

    const match = await bcrypt.compare(dto.password, user.password);
    if (!match) throw new UnauthorizedException('Invalid credentials');

    const token = await this.jwtService.signAsync(
      {
        id: user.id,
        role: user.role,
        username: user.username,
        email: user.email,
      },
      { secret: process.env.SECRET_KEY },
    );

    return { access_token: token }; // ✅ return format fixed
  }
}
