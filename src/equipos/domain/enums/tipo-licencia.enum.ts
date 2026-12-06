// src/equipos/domain/enums/tipo-licencia.enum.ts

/**
 * Tipos de licencia de un software. Los valores coinciden con el enum
 * `tipo_licencia_enum` de Prisma (columna `software.tipo_licencia`), por lo
 * que son intercambiables en las consultas.
 */
export enum TipoLicencia {
  Monousuario_OEM = 'Monousuario_OEM',
  Pool_Limitado = 'Pool_Limitado',
  Corporativa_Flotante = 'Corporativa_Flotante',
  Empresarial_Ilimitada = 'Empresarial_Ilimitada',
}
