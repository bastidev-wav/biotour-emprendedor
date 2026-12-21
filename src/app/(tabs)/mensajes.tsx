import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Cargando, Txt, Vacio } from '@/components/ui';
import { haceRato } from '@/lib/format';
import { useStore } from '@/lib/store';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

export default function Mensajes() {
  const { conversaciones, cargando, recargar } = useStore();
  const insets = useSafeAreaInsets();

  const ordenadas = [...conversaciones].sort((a, b) =>
    (b.ultimo_en ?? '').localeCompare(a.ultimo_en ?? ''),
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.fondo }}>
      <View style={[s.header, { paddingTop: insets.top + spacing.md }]}>
        <Txt v="h2">Mensajes</Txt>
        <Txt v="small">Conversaciones con tus clientes</Txt>
      </View>

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={cargando} onRefresh={recargar} tintColor={colors.marca} />
        }>
        {cargando && conversaciones.length === 0 ? (
          <Cargando texto="Cargando mensajes…" />
        ) : ordenadas.length === 0 ? (
          <Vacio
            icono={<Ionicons name="chatbubbles-outline" size={40} color={colors.textoTenue} />}
            titulo="Sin mensajes"
            detalle="Cuando un cliente te escriba, aparecerá aquí."
          />
        ) : (
          ordenadas.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => router.push(`/chat/${c.id}`)}
              style={({ pressed }) => [s.fila, pressed && { backgroundColor: colors.fondoOsc }]}>
              <Avatar nombre={c.titular} tam={50} />
              <View style={{ flex: 1 }}>
                <View style={s.filaTop}>
                  <Txt v="bodyStrong" numberOfLines={1} style={{ flex: 1 }}>
                    {c.titular}
                  </Txt>
                  <Txt v="small" color={colors.textoTenue}>
                    {haceRato(c.ultimo_en)}
                  </Txt>
                </View>
                {c.oferta ? (
                  <Txt v="small" color={colors.marca} numberOfLines={1} style={{ marginTop: 1 }}>
                    {c.oferta}
                  </Txt>
                ) : null}
                <View style={s.filaBottom}>
                  <Txt
                    v="small"
                    numberOfLines={1}
                    style={{ flex: 1 }}
                    color={c.no_leidos > 0 ? colors.texto : colors.textoSuave}>
                    {c.ultimo || 'Sin mensajes todavía'}
                  </Txt>
                  {c.no_leidos > 0 ? (
                    <View style={s.badge}>
                      <Txt v="small" color={colors.blanco} style={s.badgeTxt}>
                        {c.no_leidos}
                      </Txt>
                    </View>
                  ) : null}
                </View>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  header: { paddingHorizontal: spacing.xl, paddingBottom: spacing.md },
  scroll: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, flexGrow: 1 },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
  },
  filaTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  filaBottom: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: 3 },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.marca,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  badgeTxt: { fontFamily: 'Quicksand_700Bold', fontSize: 11, lineHeight: 15 },
});
