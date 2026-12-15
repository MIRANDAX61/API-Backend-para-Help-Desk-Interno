import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

const publicUserSelect = {
  id: true,
  nombre: true,
  email: true,
  rol: true,
  createdAt: true,
  updatedAt: true,
} as const;

export interface CreateUserData {
  nombre: string;
  email: string;
  passwordHash: string;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserData) {
    try {
      return await this.prisma.usuario.create({
        data,
        select: publicUserSelect,
      });
    } catch (error) {
      if ((error as { code?: string })?.code === 'P2002') {
        throw new ConflictException('El correo ya está registrado');
      }
      throw error;
    }
  }

  /** Incluye el hash: uso interno del login, nunca exponer en respuestas. */
  findByEmail(email: string) {
    return this.prisma.usuario.findUnique({ where: { email } });
  }

  /** Perfil público: nunca incluye la contraseña ni su hash. */
  async getProfile(userId: string) {
    const user = await this.prisma.usuario.findUnique({
      where: { id: userId },
      select: publicUserSelect,
    });
    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }
    return user;
  }
}
