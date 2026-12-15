
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  private readonly jwtSecret: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    this.jwtSecret = this.configService.getOrThrow<string>('JWT_SECRET');
  }

  async login(data: LoginDto) {
    // 1. Buscar el usuario por su correo electrónico.
    const usuario = await this.prisma.usuario.findUnique({
      where: {
        email: data.email,
      },
    });

    // 2. Verificar que exista y que la contraseña coincida.
    if (
      !usuario ||
      !(await bcrypt.compare(data.password, usuario.passwordHash))
    ) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 3. Generar el token JWT.
    const accessToken = jwt.sign(
      {
        sub: usuario.id,
        email: usuario.email,
        rol: usuario.rol,
      },
      this.jwtSecret,
      {
        expiresIn: '8h',
      },
    );

    // 4. Devolver el token y los datos públicos del usuario.
    return {
      access_token: accessToken,
      user: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    };
  }
}
