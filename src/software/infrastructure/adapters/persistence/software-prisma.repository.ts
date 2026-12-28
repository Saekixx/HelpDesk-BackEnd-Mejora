import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/common/infrastructure/prisma/prisma.service';
import { SoftwareRepositoryPort } from '@/software/domain/ports/software.repository.port';
import { Software } from '@/software/domain/entities/software.entity';
import { SoftwareMapper } from './mappers/software.mapper';
import { Prisma } from '@prisma/client';
import { FilterSoftwareDto } from '@/software/application/dtos/filter-software.dto';
import { SoftwareVaultResponseDto } from '../../dtos/get-software-equipos.dto';
import { GetSoftwareOptionsQueryDto, SoftwareOptionResponseDto } from '@/software/domain/dtos/get-software-options.dto';

@Injectable()
export class SoftwarePrismaRepository implements SoftwareRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async save(software: Software): Promise<Software> {
    const data = SoftwareMapper.toPersistence(software);

    if (software.id_software) {
      const updated = await this.prisma.software.update({
        where: { id_software: software.id_software },
        data,
      });
      return SoftwareMapper.toDomain(updated);
    }

    const created = await this.prisma.software.create({
      data: data as Prisma.softwareCreateInput,
    });
    return SoftwareMapper.toDomain(created);
  }

  async findAll(filterDto: FilterSoftwareDto): Promise<{
    data: Software[];
    meta: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }> {
    const {
      search,
      id_cliente,
      id_sucursal,
      estado,
      is_active,
      page = 1,
      limit = 10,
    } = filterDto as any;
    const skip = (page - 1) * limit;

    const where: Prisma.softwareWhereInput = {};

    if (search) {
      where.OR = [
        { nombre_software: { contains: search } },
        { proveedor: { contains: search } },
        { categoria: { contains: search } },
      ];
    }

    // Filtro por empresa y sucursal
    if (id_cliente !== undefined) {
      where.id_cliente = id_cliente;
    }

    if (id_sucursal !== undefined) {
      where.id_sucursal = id_sucursal;
    }

    // Filtro por estado basado en el enum de la tabla
    if (estado !== undefined) {
      where.estado = estado;
    }

    if (is_active !== undefined) {
      where.is_active = is_active;
    }

    const [total, entities] = await Promise.all([
      this.prisma.software.count({ where }),
      this.prisma.software.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
      }),
    ]);

    return {
      data: entities.map(SoftwareMapper.toDomain),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: number): Promise<Software | null> {
    const entity = await this.prisma.software.findUnique({
      where: { id_software: id },
    });
    if (!entity) return null;
    return SoftwareMapper.toDomain(entity);
  }

  async getSoftwareOptions(
  query: GetSoftwareOptionsQueryDto,
): Promise<SoftwareOptionResponseDto[]> {
  const { id_sucursal, solo_disponibles = true } = query;

  const entities = await this.prisma.software.findMany({
    where: {
      id_sucursal,
      is_active: true,
      estado: 'Activo',
    },
    select: {
      id_software: true,
      nombre_software: true,
      id_sucursal: true,
      licencias_usadas: true,
      limite_equipos: true,
      licencia_master_key: true,
    },
    orderBy: { nombre_software: 'asc' },
  });

  return entities
    .filter((entity) => {
      if (!solo_disponibles) return true;
      const usadas = entity.licencias_usadas ?? 0;
      const limite = entity.limite_equipos;
      // Si no tiene límite definido (null), se considera disponible;
      // si tiene límite, solo entra si aún no ha alcanzado o superado el límite.
      if (limite === null || limite === undefined) return true;
      return usadas < limite;
    })
    .map((entity) => {
      const usadas = entity.licencias_usadas ?? 0;
      const limite = entity.limite_equipos ?? null;
      const cupos_disponibles =
        limite !== null ? Math.max(0, limite - usadas) : null;

      return {
        id: entity.id_software,
        nombre: entity.nombre_software,
        id_sucursal: entity.id_sucursal,
        licencias_usadas: usadas,
        limite_equipos: limite,
        cupos_disponibles,
        licencia_master_key: entity.licencia_master_key ?? undefined,
      };
    });
}

  async findSoftwareVaultById(
    id_software: number,
  ): Promise<SoftwareVaultResponseDto> {
    const rawSoftware = await this.prisma.software.findUnique({
      where: { id_software },
      select: {
        id_software: true,
        id_cliente: true,
        id_sucursal: true,
        nombre_software: true,
        limite_equipos: true,
        licencias_usadas: true,
        licencia_master_key: true,
        software_equipos: {
          where: { is_active: true },
          select: {
            id_software_equipos: true,
            correo_asociado: true,
            licencia_especifica: true,
            fecha_instalacion: true,
            observaciones: true,
            equipos: {
              select: {
                id_equipo: true,
                nombre_equipo: true,
                tipo: true,
                marca_modelo: true,
                num_serie: true,
              },
            },
          },
        },
      },
    });

    if (!rawSoftware) {
      throw new NotFoundException(
        `Software con ID ${id_software} no encontrado`,
      );
    }

    return SoftwareMapper.toVaultResponse(rawSoftware);
  }
}
