import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';
import { Txt } from './ui';

export function StatTile({
  icono,
  valor,
  etiqueta,
  color = colors.marca,
  fondo = colors.marcaSuave,
}: {
  icono: keyof typeof Ionicons.glyphMap;
  valor: string;
  etiqueta: string;
  color?: string;
  fondo?: string;
}) {
  return (
    <View style={s.caja}>
      <View style={[s.icono, { backgroundColor: fondo }]}>
        <Ionicons name={icono} size={18} color={color} />
      </View>
      <Txt v="h3" style={s.valor}>
        {valor}
      </Txt>
      <Txt v="small" style={s.etiqueta}>
        {etiqueta}
      </Txt>
    </View>
  );
}

const s = StyleSheet.create({
  caja: {
    flex: 1,
    backgroundColor: colors.blanco,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.bordeSuave,
    minWidth: 150,
  },
  icono: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  valor: { fontSize: 22, lineHeight: 26 },
  etiqueta: { marginTop: 2 },
});
