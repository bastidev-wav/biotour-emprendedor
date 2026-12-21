import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '@/theme/colors';
import { clp, unidad } from '@/lib/format';
import { estiloOferta } from '@/lib/estados';
import type { Oferta } from '@/lib/types';
import { radius, shadow, spacing } from '@/theme/tokens';
import { Insignia, Txt } from './ui';

export function OfertaCard({ oferta, onPress }: { oferta: Oferta; onPress?: () => void }) {
  const est = estiloOferta(oferta.estado.codigo, oferta.estado.nombre);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.caja, pressed && { opacity: 0.9 }]}>
      <Image
        source={oferta.imagen ? { uri: oferta.imagen } : undefined}
        style={s.img}
        contentFit="cover"
        transition={200}
        placeholder={{ blurhash: 'L6PZfSjE.AyE_3t7t7R**0o#DgR4' }}
      />
      <View style={s.cuerpo}>
        <View style={s.filaTop}>
          <Insignia texto={est.texto} color={est.color} fondo={est.fondo} />
          {oferta.categoria ? (
            <Txt v="small" color={colors.textoTenue}>
              {oferta.categoria}
            </Txt>
          ) : null}
        </View>
        <Txt v="h3" numberOfLines={1} style={s.titulo}>
          {oferta.nombre}
        </Txt>
        <View style={s.filaMeta}>
          <Ionicons name="location-outline" size={13} color={colors.textoSuave} />
          <Txt v="small">{oferta.comuna ?? 'Sin comuna'}</Txt>
          <Txt v="small" style={{ marginHorizontal: 4 }}>
            ·
          </Txt>
          <Ionicons name="people-outline" size={13} color={colors.textoSuave} />
          <Txt v="small">hasta {oferta.capacidad}</Txt>
        </View>
        <View style={s.filaPrecio}>
          <Txt v="bodyStrong" color={colors.marca}>
            {clp(oferta.precio)}{' '}
            <Txt v="small" color={colors.textoSuave}>
              {unidad(oferta.unidad_precio)}
            </Txt>
          </Txt>
          <Ionicons name="chevron-forward" size={18} color={colors.textoTenue} />
        </View>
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
    overflow: 'hidden',
    ...(shadow.soft as object),
  },
  img: { width: '100%', height: 140, backgroundColor: colors.fondoOsc },
  cuerpo: { padding: spacing.md, gap: 6 },
  filaTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titulo: { fontSize: 17, lineHeight: 22 },
  filaMeta: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  filaPrecio: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
});
