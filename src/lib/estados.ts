import { colors } from '@/theme/colors';
import type { EstadoOfertaCod, EstadoReservaCod } from './types';

export interface EstiloEstado {
  texto: string;
  color: string;
  fondo: string;
}

export function estiloReserva(cod: EstadoReservaCod | null, nombre?: string | null): EstiloEstado {
  switch (cod) {
    case 'pendiente':
      return { texto: 'Pendiente', color: colors.advertencia, fondo: colors.advertenciaSuave };
    case 'por_validar':
      return { texto: 'Por validar', color: colors.marcaOsc, fondo: colors.marcaSuave };
    case 'reservada':
      return { texto: 'Confirmada', color: colors.exito, fondo: colors.exitoSuave };
    case 'completada':
      return { texto: 'Completada', color: colors.info, fondo: colors.infoSuave };
    case 'cancelada':
      return { texto: 'Cancelada', color: colors.error, fondo: colors.errorSuave };
    default:
      return { texto: nombre || 'Reserva', color: colors.textoSuave, fondo: colors.fondoOsc };
  }
}

export function reservaPendiente(cod: EstadoReservaCod | null): boolean {
  return cod === 'pendiente' || cod === 'por_validar';
}

export function estiloOferta(cod: EstadoOfertaCod | null, nombre?: string | null): EstiloEstado {
  switch (cod) {
    case 'publicada':
      return { texto: 'Activa', color: colors.exito, fondo: colors.exitoSuave };
    case 'inactiva':
      return { texto: 'Pausada', color: colors.advertencia, fondo: colors.advertenciaSuave };
    case 'borrador':
      return { texto: 'Borrador', color: colors.textoSuave, fondo: colors.fondoOsc };
    default:
      return { texto: nombre || 'Oferta', color: colors.textoSuave, fondo: colors.fondoOsc };
  }
}
