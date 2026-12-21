import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Avatar, Cargando, Tarjeta, Txt, Vacio } from '@/components/ui';
import { api } from '@/lib/api';
import { haceRato } from '@/lib/format';
import type { Calificacion, Resena } from '@/lib/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/tokens';

export default function Resenas() {
  const [items, setItems] = useState<Resena[]>([]);
  const [calif, setCalif] = useState<Calificacion | null>(null);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    try {
      const { calificacion, items: lista } = await api.resenas();
      setCalif(calificacion);
      setItems(lista);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar las reseñas.');
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  if (cargando) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.fondo }}>
        <Cargando texto="Cargando reseñas…" />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.fondo }}
      contentContainerStyle={s.scroll}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={() => {
            setRefrescando(true);
            void cargar();
          }}
          tintColor={colors.marca}
        />
      }>
      <Tarjeta style={s.resumen}>
        <View style={{ alignItems: 'center' }}>
          <Txt v="h1" color={colors.marca}>
            {calif?.prom != null ? calif.prom.toFixed(1) : '—'}
          </Txt>
          <Estrellas valor={calif?.prom ?? 0} tam={16} />
        </View>
        <View style={s.divisor} />
        <View style={{ flex: 1 }}>
          <Txt v="bodyStrong">
            {calif?.n ?? 0} {(calif?.n ?? 0) === 1 ? 'reseña' : 'reseñas'}
          </Txt>
          <Txt v="small" style={{ marginTop: 2 }}>
            Opiniones verificadas de viajeros que completaron una reserva.
          </Txt>
        </View>
      </Tarjeta>

      {error && items.length === 0 ? (
        <Vacio
          icono={<Ionicons name="cloud-offline-outline" size={40} color={colors.textoTenue} />}
          titulo="No disponible"
          detalle={error}
        />
      ) : items.length === 0 ? (
        <Vacio
          icono={<Ionicons name="star-outline" size={40} color={colors.textoTenue} />}
          titulo="Aún no tienes reseñas"
          detalle="Cuando tus clientes califiquen sus experiencias, aparecerán aquí."
        />
      ) : (
        <View style={{ gap: spacing.md, marginTop: spacing.lg }}>
          {items.map((r) => (
            <Tarjeta key={r.id}>
              <View style={s.filaTop}>
                <Avatar nombre={r.autor ?? 'Viajero'} tam={42} />
                <View style={{ flex: 1 }}>
                  <Txt v="bodyStrong" numberOfLines={1}>
                    {r.autor ?? 'Viajero'}
                  </Txt>
                  {r.oferta ? (
                    <Txt v="small" color={colors.marca} numberOfLines={1} style={{ marginTop: 1 }}>
                      {r.oferta}
                    </Txt>
                  ) : null}
                </View>
                <Txt v="small" color={colors.textoTenue}>
                  {haceRato(r.creada_en)}
                </Txt>
              </View>
              <Estrellas valor={r.estrellas} tam={15} style={{ marginTop: spacing.sm }} />
              {r.comentario ? (
                <Txt v="body" style={{ marginTop: spacing.sm }}>
                  {r.comentario}
                </Txt>
              ) : null}
            </Tarjeta>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function Estrellas({
  valor,
  tam = 16,
  style,
}: {
  valor: number;
  tam?: number;
  style?: object;
}) {
  return (
    <View style={[{ flexDirection: 'row', gap: 2 }, style]}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons
          key={i}
          name={valor >= i ? 'star' : valor >= i - 0.5 ? 'star-half' : 'star-outline'}
          size={tam}
          color={colors.amarillo}
        />
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  scroll: { padding: spacing.xl, paddingBottom: spacing.xxl, flexGrow: 1 },
  resumen: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  divisor: { width: 1, height: 48, backgroundColor: colors.bordeSuave },
  filaTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
