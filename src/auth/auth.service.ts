import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

interface TokenUser {
  id: string;
  email: string;
  rol: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = normalizeEmail(dto.email);

    if (await this.usersService.findByEmail(email)) {
      throw new ConflictException('El correo ya está registrado');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create({
      nombre: dto.nombre,
      email,
      passwordHash,
    });

    return { accessToken: await this.sign(user), user };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(normalizeEmail(dto.email));

    // Un solo mensaje para ambos casos: no se revela si falló correo o contraseña.
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const { passwordHash: _passwordHash, ...publicUser } = user;
    return { accessToken: await this.sign(user), user: publicUser };
  }

  private sign(user: TokenUser) {
    return this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      rol: user.rol,
    });
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
