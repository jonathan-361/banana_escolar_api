import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { hashPassword } from '../../../common/utils';
import { PrismaService } from '../../../database/prisma.service';

export interface UserSummary {
  id: number;
  nombre: string;
  correo: string;
  rol: Role;
  activo: boolean;
  disponible: boolean;
  creadoEn: string;
  reportesAbiertos?: number;
}

export interface CreateTechnicianInput {
  nombre: string;
  correo: string;
  password: string;
}

const userSummarySelect = {
  id: true,
  nombre: true,
  correo: true,
  rol: true,
  activo: true,
  disponible: true,
  creadoEn: true,
} as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async technicians(): Promise<UserSummary[]> {
    const users = await this.prisma.user.findMany({
      where: { rol: Role.TECNICO, activo: true },
      orderBy: [{ disponible: 'desc' }, { nombre: 'asc' }],
      select: {
        ...userSummarySelect,
        _count: {
          select: { asignaciones: { where: { estado: { not: 'completado' } } } },
        },
      },
    });

    return users.map(({ _count, creadoEn, ...user }) => ({
      ...user,
      creadoEn: creadoEn.toISOString(),
      reportesAbiertos: _count.asignaciones,
    }));
  }

  async findAll(): Promise<UserSummary[]> {
    const users = await this.prisma.user.findMany({
      orderBy: [{ rol: 'asc' }, { nombre: 'asc' }],
      select: userSummarySelect,
    });
    return users.map((user) => ({ ...user, creadoEn: user.creadoEn.toISOString() }));
  }

  async setActive(id: number, activo: boolean): Promise<UserSummary> {
    const exists = await this.prisma.user.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Usuario no encontrado.');
    const user = await this.prisma.user.update({
      where: { id },
      data: { activo },
      select: userSummarySelect,
    });
    return { ...user, creadoEn: user.creadoEn.toISOString() };
  }

  async setAvailability(id: number, disponible: boolean): Promise<UserSummary> {
    const exists = await this.prisma.user.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Usuario no encontrado.');
    const user = await this.prisma.user.update({
      where: { id },
      data: { disponible },
      select: userSummarySelect,
    });
    return { ...user, creadoEn: user.creadoEn.toISOString() };
  }

  async createTechnician(input: CreateTechnicianInput): Promise<UserSummary> {
    const correo = input.correo.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { correo } });
    if (existing) {
      throw new ConflictException('Ya existe una cuenta registrada con ese correo.');
    }

    const passwordHash = await hashPassword(input.password);
    const user = await this.prisma.user.create({
      data: {
        nombre: input.nombre.trim(),
        correo,
        passwordHash,
        rol: Role.TECNICO,
        activo: true,
        disponible: true,
      },
      select: userSummarySelect,
    });
    return { ...user, creadoEn: user.creadoEn.toISOString() };
  }
}
