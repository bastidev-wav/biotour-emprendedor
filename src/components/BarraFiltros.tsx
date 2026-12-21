import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

export type OpcionFiltro<T extends string> = {
  clave: T;
  texto: string;

  conteo?: number;
};

export function BarraFiltros<T extends string>({
  opciones,
  valor,
  onCambiar,
}: {
  opciones: OpcionFiltro<T>[];
  valor: T;
  onCambiar: (clave: T) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={s.wrap}
      contentContainerStyle={s.contenido}>
      {opciones.map((o) => {
        const activo = o.clave === valor;
        return (
          <Pressable
            key={o.clave}
            onPress={() => onCambiar(o.clave)}
            style={({ pressed }) => [
              s.chip,
              activo && s.chipActivo,
              pressed && { opacity: 0.9, transform: [{ scale: 0.97 }] },
            ]}>
            <Text style={[s.txt, activo && s.txtActivo]}>{o.texto}</Text>
            {o.conteo !== undefined ? (
              <View style={[s.badge, activo && s.badgeActivo]}>
                <Text style={[s.badgeTxt, activo && s.badgeTxtActivo]}>{o.conteo}</Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const sombraMarca = Platform.select({
  ios: { shadowColor: colors.marca, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  android: { elevation: 4 },
  default: { boxShadow: `0 4px 10px ${colors.marca}44` } as object,
});

const s = StyleSheet.create({
  wrap: { flexGrow: 0 },
  contenido: {
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 9,
    paddingLeft: 16,
    paddingRight: 13,
    borderRadius: radius.pill,
    backgroundColor: colors.blanco,
    borderWidth: 1,
    borderColor: colors.borde,
  },
  chipActivo: {
    backgroundColor: colors.marca,
    borderColor: colors.marca,
    ...(sombraMarca as object),
  },
  txt: { fontFamily: 'Quicksand_600SemiBold', fontSize: 13.5, color: colors.textoSuave },
  txtActivo: { fontFamily: 'Quicksand_700Bold', color: colors.blanco },
  badge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.fondoOsc,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeActivo: { backgroundColor: 'rgba(255,255,255,0.26)' },
  badgeTxt: { fontFamily: 'Quicksand_700Bold', fontSize: 11.5, color: colors.textoTenue },
  badgeTxtActivo: { color: colors.blanco },
});
