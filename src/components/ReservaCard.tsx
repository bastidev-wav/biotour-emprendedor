import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '@/theme/colors';
import { clp, rangoFechas } from '@/lib/format';
import { estiloReserva } from '@/lib/estados';
import type { Reserva } from '@/lib/types';
import { radius, shadow, spacing } from '@/theme/tokens';
import { Avatar, Insignia, Txt } from './ui';

export function ReservaCard({ reserva, onPress }: { reserva: Reserva; onPress?: () => void }) {
  const est = estiloReserva(reserva.estado, reserva.estado_nombre);
  const cliente = reserva.viajero.nombre ?? 'Viajero';
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.caja, pressed && { opacity: 0.92 }]}>
      <View style={s.fila}>
        <Avatar nombre={cliente} tam={44} />
        <View style={{ flex: 1 }}>
          <View style={s.filaTop}>
            <Txt v="bodyStrong" numberOfLines={1} style={{ flex: 1 }}>
              {cliente}
            </Txt>
            <Insignia texto={est.texto} color={est.color} fondo={est.fondo} />
          </View>
          <Txt v="small" numberOfLines={1} style={{ marginTop: 1 }}>
            {reserva.oferta.nombre ?? 'Experiencia'}
          </Txt>
        </View>
      </View>

      <View style={s.detalle}>
        <View style={s.item}>
          <Ionicons name="calendar-outline" size={15} color={colors.textoSuave} />
          <Txt v="small" color={colors.texto}>
            {rangoFechas(reserva.fecha_inicio, reserva.fecha_fin)}
          </Txt>
        </View>
        <View style={s.item}>
          <Ionicons name="people-outline" size={15} color={colors.textoSuave} />
          <Txt v="small" color={colors.texto}>
            {reserva.personas} pers.
          </Txt>
        </View>
        <Txt v="bodyStrong" color={colors.marca} style={{ marginLeft: 'auto' }}>
          {clp(reserva.monto_total)}
        </Txt>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  caja: {
    backgroundColor: colors.blanco,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.bordeSuave,
    padding: spacing.md,
    gap: spacing.md,
    ...(shadow.soft as object),
  },
  fila: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  filaTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  detalle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.bordeSuave,
    paddingTop: spacing.md,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: 5 },
});
