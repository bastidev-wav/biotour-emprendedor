import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarraFiltros, type OpcionFiltro } from '@/components/BarraFiltros';
import { Buscador } from '@/components/Buscador';
import { ReservaCard } from '@/components/ReservaCard';
import { Cargando, Txt, Vacio } from '@/components/ui';
import { normaliza } from '@/lib/format';
import { useStore } from '@/lib/store';
import type { EstadoReservaCod } from '@/lib/types';
import { colors } from '@/theme/colors';
import { radius, shadow, spacing } from '@/theme/tokens';

type Filtro = 'todas' | 'activas' | EstadoReservaCod;

const esActiva = (cod: string | null) =>
  cod === 'pendiente' || cod === 'por_validar' || cod === 'reservada';

const PRIORIDAD: Record<string, number> = {
  por_validar: 0,
  pendiente: 1,
  reservada: 2,
  completada: 3,
  cancelada: 4,
};

export default function Reservas() {
  const { reservas, cargando, recargar } = useStore();
  const [filtro, setFiltro] = useState<Filtro>('activas');
  const [busqueda, setBusqueda] = useState('');
  const insets = useSafeAreaInsets();

  const filtros = useMemo<OpcionFiltro<Filtro>[]>(() => {
    const cont = (cod: string) => reservas.filter((r) => r.estado === cod).length;
    return [
      { clave: 'activas', texto: 'Activas', conteo: reservas.filter((r) => esActiva(r.estado)).length },
      { clave: 'por_validar', texto: 'Por validar', conteo: cont('por_validar') },
      { clave: 'pendiente', texto: 'Pendientes', conteo: cont('pendiente') },
      { clave: 'reservada', texto: 'Confirmadas', conteo: cont('reservada') },
      { clave: 'completada', texto: 'Completadas', conteo: cont('completada') },
      { clave: 'cancelada', texto: 'Canceladas', conteo: cont('cancelada') },
      { clave: 'todas', texto: 'Todas', conteo: reservas.length },
    ];
  }, [reservas]);

  const q = normaliza(busqueda.trim());
  const lista = reservas.filter((r) => {
    const pasaFiltro =
      filtro === 'todas' ? true : filtro === 'activas' ? esActiva(r.estado) : r.estado === filtro;
    if (!pasaFiltro) return false;
    if (!q) return true;
    return normaliza(`${r.viajero.nombre ?? ''} ${r.codigo} ${r.oferta.nombre ?? ''}`).includes(q);
  });

  const ordenada = [...lista].sort(
    (a, b) =>
      (PRIORIDAD[a.estado ?? ''] ?? 9) - (PRIORIDAD[b.estado ?? ''] ?? 9) ||
      (a.fecha_inicio ?? '').localeCompare(b.fecha_inicio ?? ''),
  );

  const porGestionar = reservas.filter((r) => r.estado === 'pendiente' || r.estado === 'por_validar').length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.fondo }}>
      <View style={[s.cabecera, { paddingTop: insets.top + spacing.md }]}>
        <View style={s.header}>
          <View style={{ flex: 1 }}>
            <Txt v="h2">Reservas</Txt>
            <Txt v="small">Gestiona las solicitudes de tus clientes</Txt>
          </View>
          {porGestionar > 0 ? (
            <View style={s.contadorPill}>
              <Ionicons name="alert-circle" size={15} color={colors.marca} />
              <Txt v="bodyStrong" color={colors.marcaOsc}>
                {porGestionar}
              </Txt>
            </View>
          ) : null}
        </View>
        <BarraFiltros opciones={filtros} valor={filtro} onCambiar={setFiltro} />
        <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por viajero o código…" />
      </View>

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={cargando} onRefresh={recargar} tintColor={colors.marca} />
        }>
        {cargando && reservas.length === 0 ? (
          <Cargando texto="Cargando reservas…" />
        ) : ordenada.length === 0 ? (
          <Vacio
            icono={<Ionicons name="calendar-outline" size={40} color={colors.textoTenue} />}
            titulo="Sin reservas"
            detalle="No hay reservas en esta categoría por ahora."
          />
        ) : (
          <View style={{ gap: spacing.md }}>
            {ordenada.map((r) => (
              <ReservaCard
                key={r.codigo}
                reserva={r}
                onPress={() => router.push(`/reserva/${r.codigo}`)}
              />
            ))}
          </View>
        )}
      </ScrollView>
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
});
