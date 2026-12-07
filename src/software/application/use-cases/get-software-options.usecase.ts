import { GetSoftwareOptionsQueryDto, SoftwareOptionResponseDto } from '@/software/domain/dtos/get-software-options.dto';
import {
  SOFTWARE_REPOSITORY,
  SoftwareRepositoryPort,
} from '@/software/domain/ports/software.repository.port';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class GetSoftwareUseCase {
  constructor(
    @Inject(SOFTWARE_REPOSITORY)
    private readonly softwareRepository: SoftwareRepositoryPort,
  ) {}

  async execute(
    query: GetSoftwareOptionsQueryDto,
  ): Promise<SoftwareOptionResponseDto[]> {
    return this.softwareRepository.getSoftwareOptions({
      ...query,
      solo_disponibles: query.solo_disponibles ?? true,
    });
  }
}