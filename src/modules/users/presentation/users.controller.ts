import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IsBoolean, IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { AuthUser, CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UsersService, UserSummary } from '../application/users.service';

class SetActiveDto {
  @IsBoolean()
  activo!: boolean;
}

class SetAvailabilityDto {
  @IsBoolean()
  disponible!: boolean;
}

class CreateTechnicianDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  nombre!: string;

  @IsEmail()
  @MaxLength(190)
  correo!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(100)
  password!: string;
}

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('technicians')
  @Roles(Role.ADMIN, Role.TECNICO, Role.USUARIO)
  @ApiOperation({ summary: 'Técnicos activos con disponibilidad y reportes abiertos' })
  technicians(): Promise<UserSummary[]> {
    return this.usersService.technicians();
  }

  @Post('technicians')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Registrar un nuevo técnico (solo administrador)' })
  createTechnician(@Body() dto: CreateTechnicianDto): Promise<UserSummary> {
    return this.usersService.createTechnician(dto);
  }

  @Patch('me/availability')
  @Roles(Role.TECNICO)
  @ApiOperation({ summary: 'Actualizar disponibilidad del técnico autenticado' })
  setMyAvailability(
    @CurrentUser() user: AuthUser,
    @Body() dto: SetAvailabilityDto,
  ): Promise<UserSummary> {
    return this.usersService.setAvailability(user.id, dto.disponible);
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Listado de usuarios (solo administrador)' })
  findAll(): Promise<UserSummary[]> {
    return this.usersService.findAll();
  }

  @Patch(':id/active')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Activar o desactivar una cuenta' })
  setActive(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SetActiveDto,
  ): Promise<UserSummary> {
    return this.usersService.setActive(id, dto.activo);
  }
}
