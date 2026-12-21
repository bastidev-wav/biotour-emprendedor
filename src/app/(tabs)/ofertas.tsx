import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarraFiltros, type OpcionFiltro } from '@/components/BarraFiltros';
import { Buscador } from '@/components/Buscador';
import { OfertaCard } from '@/components/OfertaCard';
import { Cargando, Txt, Vacio } from '@/components/ui';
import { normaliza } from '@/lib/format';
import { useStore } from '@/lib/store';
import { colors } from '@/theme/colors';
import { radius, shadow, spacing } from '@/theme/tokens';

type Filtro = 'todas' | 'publicada' | 'inactiva' | 'borrador';

export default function Ofertas() {
  const { ofertas, cargando, recargar } = useStore();
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const [busqueda, setBusqueda] = useState('');
  const insets = useSafeAreaInsets();

  const filtros = useMemo<OpcionFiltro<Filtro>[]>(() => {
    const cont = (cod: string) => ofertas.filter((o) => o.estado.codigo === cod).length;
    return [
      { clave: 'todas', texto: 'Todas', conteo: ofertas.length },
      { clave: 'publicada', texto: 'Activas', conteo: cont('publicada') },
      { clave: 'inactiva', texto: 'Pausadas', conteo: cont('inactiva') },
      { clave: 'borrador', texto: 'Borradores', conteo: cont('borrador') },
    ];
  }, [ofertas]);

  const porEstado = filtro === 'todas' ? ofertas : ofertas.filter((o) => o.estado.codigo === filtro);
  const q = normaliza(busqueda.trim());
  const lista = q
    ? porEstado.filter((o) =>
        normaliza(`${o.nombre} ${o.comuna ?? ''} ${o.categoria ?? ''}`).includes(q),
      )
    : porEstado;

  return (
    <View style={{ flex: 1, backgroundColor: colors.fondo }}>
      <View style={[s.cabecera, { paddingTop: insets.top + spacing.md }]}>
        <View style={s.header}>
          <View style={{ flex: 1 }}>
            <Txt v="h2">Mis experiencias</Txt>
            <Txt v="small">{ofertas.length} publicadas en BioTour</Txt>
          </View>
          <View style={s.contadorPill}>
            <Ionicons name="pricetags" size={14} color={colors.marca} />
            <Txt v="bodyStrong" color={colors.marcaOsc}>
              {ofertas.length}
            </Txt>
          </View>
        </View>
        <BarraFiltros opciones={filtros} valor={filtro} onCambiar={setFiltro} />
        <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar experiencia…" />
      </View>

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={cargando} onRefresh={recargar} tintColor={colors.marca} />
        }>
        {cargando && ofertas.length === 0 ? (
          <Cargando texto="Cargando tus experiencias…" />
        ) : lista.length === 0 ? (
          <Vacio
            icono={<Ionicons name="pricetags-outline" size={40} color={colors.textoTenue} />}
            titulo="Sin experiencias aquí"
            detalle="Cambia el filtro o publica una nueva experiencia para tus clientes."
          />
        ) : (
          <View style={{ gap: spacing.md }}>
            {lista.map((o) => (
              <OfertaCard key={o.id} oferta={o} onPress={() => router.push(`/oferta/${o.id}`)} />
            ))}
          </View>
        )}
      </ScrollView>

      <Pressable
        onPress={() => router.push('/oferta/nueva')}
        style={({ pressed }) => [
          s.fab,
          { bottom: spacing.lg },
          pressed && { opacity: 0.9, transform: [{ scale: 0.97 }] },
        ]}>
        <Ionicons name="add" size={26} color={colors.blanco} />
        <Txt v="bodyStrong" color={colors.blanco}>
          Publicar
        </Txt>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  cabecera: {
    backgroundColor: colors.fondo,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borde,
    zIndex: 2,
    ...(shadow.soft as object),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
  },
  contadorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.marcaSuave,
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: radius.pill,
  },
  scroll: { padding: spacing.xl, paddingTop: spacing.xl, paddingBottom: 100, flexGrow: 1 },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.marca,
    paddingVertical: 14,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
    ...(shadow.card as object),
  },
});
