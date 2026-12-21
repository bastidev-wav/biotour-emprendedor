import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ReservaCard } from '@/components/ReservaCard';
import { StatTile } from '@/components/StatTile';
import { Avatar, Cargando, Tarjeta, Txt } from '@/components/ui';
import { calif, clp } from '@/lib/format';
import { reservaPendiente } from '@/lib/estados';
import { useAuth } from '@/lib/auth';
import { useStore } from '@/lib/store';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

function saludo(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Buenos días';
  if (h < 20) return 'Buenas tardes';
  return 'Buenas noches';
}

export default function Panel() {
  const { usuario } = useAuth();
  const { resumen, reservas, cargando, recargar, mensajesNoLeidos } = useStore();
  const insets = useSafeAreaInsets();

  const negocio = resumen?.emprendimiento ?? 'Tu emprendimiento';
  const porGestionar = reservas.filter((r) => reservaPendiente(r.estado)).slice(0, 3);

  if (cargando && !resumen) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.fondo, paddingTop: insets.top }}>
        <Cargando texto="Cargando tu tablero…" />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.fondo }}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={cargando} onRefresh={recargar} tintColor={colors.marca} />
      }>
      <LinearGradient
        colors={['#ff6b45', '#f94a27', '#d83a19']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[s.header, { paddingTop: insets.top + spacing.lg }]}>
        <View style={s.headerFila}>
          <View style={{ flex: 1 }}>
            <Txt v="small" color="rgba(255,255,255,0.85)">
              {saludo()},
            </Txt>
            <Txt v="h2" color={colors.blanco} numberOfLines={1}>
              {usuario?.nombre ?? 'Emprendedor'}
            </Txt>
            <View style={s.negocioFila}>
              <Ionicons name="storefront" size={13} color="rgba(255,255,255,0.9)" />
              <Txt v="small" color="rgba(255,255,255,0.9)" numberOfLines={1} style={{ flex: 1 }}>
                {negocio}
              </Txt>
            </View>
          </View>
          <Pressable onPress={() => router.push('/(tabs)/negocio')}>
            <Avatar nombre={negocio} tam={46} />
          </Pressable>
        </View>

        <View style={s.ingresos}>
          <Txt v="small" color="rgba(255,255,255,0.85)">
            Ventas concretadas
          </Txt>
          <Txt v="h1" color={colors.blanco} style={{ marginTop: 2 }}>
            {clp(resumen?.monto_vendido ?? 0)}
          </Txt>
          <Txt v="small" color="rgba(255,255,255,0.85)" style={{ marginTop: 2 }}>
            {resumen?.ventas_concretadas ?? 0} reservas pagadas · ticket {clp(resumen?.ticket_promedio ?? 0)}
          </Txt>
        </View>
      </LinearGradient>

      <View style={s.cuerpo}>
        <View style={s.gridStats}>
          <StatTile
            icono="hourglass-outline"
            valor={String(resumen?.reservas_pendientes ?? 0)}
            etiqueta="Por gestionar"
            color={colors.marca}
            fondo={colors.marcaSuave}
          />
          <StatTile
            icono="star"
            valor={calif(resumen?.calificacion)}
            etiqueta="Calificación"
            color={colors.dorado}
            fondo={colors.advertenciaSuave}
          />
        </View>
        <View style={s.gridStats}>
          <StatTile
            icono="pricetags-outline"
            valor={String(resumen?.ofertas_publicadas ?? 0)}
            etiqueta="Experiencias activas"
            color={colors.exito}
            fondo={colors.exitoSuave}
          />
          <StatTile
            icono="chatbubbles-outline"
            valor={String(mensajesNoLeidos)}
            etiqueta="Mensajes nuevos"
            color={colors.info}
            fondo={colors.infoSuave}
          />
        </View>

        {resumen?.plan ? (
          <Tarjeta style={{ marginTop: spacing.md }}>
            <View style={s.planFila}>
              <Ionicons name="ribbon-outline" size={20} color={colors.marca} />
              <View style={{ flex: 1 }}>
                <Txt v="bodyStrong">Plan {resumen.plan}</Txt>
                <Txt v="small">Tu emprendimiento está activo en BioTour.</Txt>
              </View>
            </View>
          </Tarjeta>
        ) : null}

        <View style={s.seccionHeader}>
          <Txt v="h3">Por gestionar</Txt>
          <Pressable onPress={() => router.push('/(tabs)/reservas')} hitSlop={8}>
            <Txt v="small" color={colors.marca} style={{ fontFamily: 'Quicksand_700Bold' }}>
              Ver todas
            </Txt>
          </Pressable>
        </View>

        {porGestionar.length === 0 ? (
          <Tarjeta>
            <View style={s.vacioFila}>
              <Ionicons name="checkmark-done-circle-outline" size={22} color={colors.exito} />
              <Txt v="body" color={colors.textoSuave} style={{ flex: 1 }}>
                No tienes reservas pendientes. ¡Todo al día!
              </Txt>
            </View>
          </Tarjeta>
        ) : (
          <View style={{ gap: spacing.md }}>
            {porGestionar.map((r) => (
              <ReservaCard
                key={r.codigo}
                reserva={r}
                onPress={() => router.push(`/reserva/${r.codigo}`)}
              />
            ))}
          </View>
        )}

        <View style={s.seccionHeader}>
          <Txt v="h3">Accesos rápidos</Txt>
        </View>
        <View style={s.accesos}>
          <AccesoRapido
            icono="add-circle-outline"
            texto="Publicar experiencia"
            onPress={() => router.push('/oferta/nueva')}
          />
          <AccesoRapido
            icono="pricetags-outline"
            texto="Mis experiencias"
            onPress={() => router.push('/(tabs)/ofertas')}
          />
          <AccesoRapido
            icono="chatbubbles-outline"
            texto="Mensajes"
            onPress={() => router.push('/(tabs)/mensajes')}
          />
          <AccesoRapido
            icono="storefront-outline"
            texto="Mi negocio"
            onPress={() => router.push('/(tabs)/negocio')}
          />
        </View>
      </View>
    </ScrollView>
  );
}

function AccesoRapido({
  icono,
  texto,
  onPress,
}: {
  icono: keyof typeof import('@expo/vector-icons').Ionicons.glyphMap;
  texto: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.acceso, pressed && { opacity: 0.85 }]}>
      <View style={s.accesoIcono}>
        <Ionicons name={icono} size={22} color={colors.marca} />
      </View>
      <Txt v="small" color={colors.texto} style={{ fontFamily: 'Quicksand_600SemiBold' }}>
        {texto}
      </Txt>
    </Pressable>
  );
}

const s = StyleSheet.create({
  header: {
    backgroundColor: colors.marca,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  headerFila: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  negocioFila: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  ingresos: {
    marginTop: spacing.lg,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  cuerpo: { paddingHorizontal: spacing.xl, marginTop: spacing.lg, gap: spacing.md },
  gridStats: { flexDirection: 'row', gap: spacing.md },
  planFila: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  seccionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  vacioFila: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  accesos: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  acceso: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: colors.blanco,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.bordeSuave,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  accesoIcono: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.marcaSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
