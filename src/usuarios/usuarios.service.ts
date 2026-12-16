import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { hash } from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { RolUsuario } from '../generated/prisma/enums.js';

@Injectable()
export class UsuariosService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly selectPublico = {
    id: true,
    nombre: true,
    email: true,
    rol: true,
    createdAt: true,
  };

  async create(dto: CreateUsuarioDto) {
    const existe = await this.prisma.usuario.findUnique({
      where: { email: dto.email },
    });
    if (existe) {
      throw new ConflictException('Ya existe un usuario con ese email');
    }

    const passwordHash = await hash(dto.password, 10);

    return this.prisma.usuario.create({
      data: {
        nombre: dto.nombre,
        email: dto.email,
        passwordHash,
        rol: dto.rol ?? 'EMPLEADO',
      },
      select: this.selectPublico,
    });
  }

  async findAll() {
    return this.prisma.usuario.findMany({
      select: this.selectPublico,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { id },
      select: this.selectPublico,
    });
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return usuario;
  }

  async findByEmailConPassword(email: string) {
    return this.prisma.usuario.findUnique({ where: { email } });
  }

  async findByRol(rol: RolUsuario) {
    return this.prisma.usuario.findMany({
      where: { rol },
      select: this.selectPublico,
      orderBy: { createdAt: 'desc' },
    });
  }
}
