import 'dotenv/config';

import { hash } from 'bcryptjs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

import {
  EstadoTicket,
  Prioridad,
  RolUsuario,
} from '../src/generated/prisma/enums.js';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL no está definida');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const PASSWORD = 'DemoHelpDesk2026!';

async function main() {
  console.log('Iniciando seed de demostración...');

  const passwordHash = await hash(PASSWORD, 10);

  // 1. Usuarios
  await prisma.usuario.upsert({
    where: { email: 'admin.demo@example.com' },
    update: {
      nombre: 'Administrador Demo',
      rol: RolUsuario.ADMIN,
      passwordHash,
    },
    create: {
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
      nombre: 'Administrador Demo',
      email: 'admin.demo@example.com',
      passwordHash,
      rol: RolUsuario.ADMIN,
    },
  });

  const agente = await prisma.usuario.upsert({
    where: { email: 'agente.demo@example.com' },
    update: {
      nombre: 'Agente Demo',
      rol: RolUsuario.AGENTE,
      passwordHash,
    },
    create: {
      id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      nombre: 'Agente Demo',
      email: 'agente.demo@example.com',
      passwordHash,
      rol: RolUsuario.AGENTE,
    },
  });

  const empleado = await prisma.usuario.upsert({
    where: { email: 'empleado.demo@example.com' },
    update: {
      nombre: 'Empleado Demo',
      rol: RolUsuario.EMPLEADO,
      passwordHash,
    },
    create: {
      id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
      nombre: 'Empleado Demo',
      email: 'empleado.demo@example.com',
      passwordHash,
      rol: RolUsuario.EMPLEADO,
    },
  });

  // 2. Categorías
  // Guardamos los resultados para utilizar sus ID reales en los tickets.

  const hardware = await prisma.categoria.upsert({
    where: { nombre: 'Hardware' },
    update: {
      descripcion: 'Problemas con equipos físicos',
      activa: true,
    },
    create: {
      id: 'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
      nombre: 'Hardware',
      descripcion: 'Problemas con equipos físicos',
    },
  });

  const accesos = await prisma.categoria.upsert({
    where: { nombre: 'Accesos' },
    update: {
      descripcion: 'Problemas de cuentas y permisos',
      activa: true,
    },
    create: {
      id: 'dddddddd-dddd-4ddd-8ddd-ddddddddddd2',
      nombre: 'Accesos',
      descripcion: 'Problemas de cuentas y permisos',
    },
  });

  const redes = await prisma.categoria.upsert({
    where: { nombre: 'Redes' },
    update: {
      descripcion: 'Problemas de conectividad',
      activa: true,
    },
    create: {
      id: 'dddddddd-dddd-4ddd-8ddd-ddddddddddd3',
      nombre: 'Redes',
      descripcion: 'Problemas de conectividad',
    },
  });

  // 3. Tickets
  const ticketsData = [
    {
      id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1',
      titulo: 'Computadora no enciende',
      descripcion:
        'El equipo no responde al presionar el botón de encendido.',
      estado: EstadoTicket.ABIERTO,
      prioridad: Prioridad.ALTA,
      categoriaId: hardware.id,
      creadorId: empleado.id,
      agenteId: null,
    },
    {
      id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2',
      titulo: 'Error de acceso al sistema',
      descripcion: 'No puedo ingresar a mi cuenta institucional.',
      estado: EstadoTicket.EN_PROCESO,
      prioridad: Prioridad.MEDIA,
      categoriaId: accesos.id,
      creadorId: empleado.id,
      agenteId: agente.id,
    },
    {
      id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee3',
      titulo: 'Problema de conectividad',
      descripcion: 'La conexión de red ya fue restablecida.',
      estado: EstadoTicket.RESUELTO,
      prioridad: Prioridad.URGENTE,
      categoriaId: redes.id,
      creadorId: empleado.id,
      agenteId: agente.id,
    },
    {
      id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee4',
      titulo: 'Instalación de software',
      descripcion: 'Solicitud atendida y cerrada.',
      estado: EstadoTicket.CERRADO,
      prioridad: Prioridad.BAJA,
      categoriaId: hardware.id,
      creadorId: empleado.id,
      agenteId: agente.id,
    },
  ];

  for (const ticket of ticketsData) {
    await prisma.ticket.upsert({
      where: { id: ticket.id },
      update: {
        titulo: ticket.titulo,
        descripcion: ticket.descripcion,
        estado: ticket.estado,
        prioridad: ticket.prioridad,
        categoriaId: ticket.categoriaId,
        creadorId: ticket.creadorId,
        agenteId: ticket.agenteId,
      },
      create: ticket,
    });
  }

  // 4. Comentarios
  const comentariosData = [
    {
      id: 'ffffffff-ffff-4fff-8fff-fffffffffff1',
      texto: 'Ya recibí el reporte y comenzaré la revisión.',
      ticketId: ticketsData[1].id,
      autorId: agente.id,
    },
    {
      id: 'ffffffff-ffff-4fff-8fff-fffffffffff2',
      texto: 'Gracias, quedo atento a la solución.',
      ticketId: ticketsData[1].id,
      autorId: empleado.id,
    },
    {
      id: 'ffffffff-ffff-4fff-8fff-fffffffffff3',
      texto: 'El problema de conectividad quedó solucionado.',
      ticketId: ticketsData[2].id,
      autorId: agente.id,
    },
  ];

  for (const comentario of comentariosData) {
    await prisma.comentario.upsert({
      where: { id: comentario.id },
      update: {
        texto: comentario.texto,
        ticketId: comentario.ticketId,
        autorId: comentario.autorId,
      },
      create: comentario,
    });
  }

  console.log('-----------------------------------');
  console.log('Seed completado correctamente.');
  console.log('Usuarios creados/verificados: 3');
  console.log('Categorías creadas/verificadas: 3');
  console.log('Tickets creados/verificados: 4');
  console.log('Comentarios creados/verificados: 3');
  console.log('Contraseña demo:', PASSWORD);
  console.log('-----------------------------------');
}

main()
  .catch((error) => {
    console.error('Error ejecutando el seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });