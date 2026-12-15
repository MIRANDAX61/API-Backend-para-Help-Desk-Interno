import { IsEmail, IsNotEmpty, IsString, Length } from 'class-validator';

/**
 * Registro público. Sin campo `rol`: todo usuario nuevo nace EMPLEADO;
 * los roles internos solo los asigna un ADMIN (lo decide el equipo el martes).
 */
export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsEmail()
  email: string;

  @IsString()
  @Length(6, 100)
  password: string;
}
