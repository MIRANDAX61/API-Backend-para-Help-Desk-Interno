import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const usuario = await this.usuariosService.create({
      nombre: dto.nombre,
      email: dto.email,
      password: dto.password,
      rol: 'EMPLEADO',
    });
    return this.generarToken(usuario.id, usuario.email, usuario.rol);
  }

  async login(dto: LoginDto) {
    const usuario = await this.usuariosService.findByEmailConPassword(
      dto.email,
    );
    if (!usuario) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }

    const coincide = await compare(dto.password, usuario.passwordHash);
    if (!coincide) {
      throw new UnauthorizedException('Email o contraseña incorrectos');
    }

    // 3. Todo bien → entregar token
    return this.generarToken(usuario.id, usuario.email, usuario.rol);
  }

  private generarToken(id: string, email: string, rol: string) {
    const payload = { sub: id, email, rol };
    return {
      access_token: this.jwtService.sign(payload),
      usuario: { id, email, rol },
    };
  }
}
