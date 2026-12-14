import { Software } from '../entities/software.entity';
import { FilterSoftwareDto } from '../../application/dtos/filter-software.dto';
import { SoftwareVaultResponseDto } from '../dtos/get-software-equipos.dto';
import { GetSoftwareOptionsQueryDto, SoftwareOptionResponseDto } from '../dtos/get-software-options.dto';

export const SOFTWARE_REPOSITORY = 'SOFTWARE_REPOSITORY';

export interface SoftwareRepositoryPort {
  save(software: Software): Promise<Software>;

  findAll(filterDto: FilterSoftwareDto): Promise<{
    data: Software[];
    meta: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }>;

  findById(id: number): Promise<Software | null>;

  getSoftwareOptions(queryDto: GetSoftwareOptionsQueryDto): Promise<SoftwareOptionResponseDto[]>;

  // Metodo para traer el detalle de un software junto con los equipos asociados
  findSoftwareVaultById(id: number): Promise<SoftwareVaultResponseDto>;
}
