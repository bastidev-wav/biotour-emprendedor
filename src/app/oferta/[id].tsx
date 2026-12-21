import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FormOferta } from '@/components/FormOferta';
import { Boton, Insignia, Tarjeta, Txt, Vacio } from '@/components/ui';
import { avisar } from '@/lib/confirmar';
import { clp, unidad } from '@/lib/format';
import { estiloOferta } from '@/lib/estados';
import { api, type ArchivoLocal, type DatosOferta } from '@/lib/api';
import { useStore } from '@/lib/store';
import type { Oferta } from '@/lib/types';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

export default function DetalleOferta() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { ofertaPorId, reservas, pausarOferta, activarOferta, actualizarOferta, subirFotosOferta } =
    useStore();
  const insets = useSafeAreaInsets();
  const [editando, setEditando] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [imagenes, setImagenes] = useState<string[]>([]);
  const [detalle, setDetalle] = useState<Oferta | null>(null);

  const oferta = ofertaPorId(Number(id));

  useEffect(() => {
    let activo = true;

    api
      .oferta(Number(id))
      .then((o) => {
        if (!activo) return;
        setDetalle(o);
        if (o.imagenes?.length) setImagenes(o.imagenes);
      })
      .catch(() => {});
    return () => {
      activo = false;
    };
  }, [id]);

  if (!oferta) {
    return (
      <Vacio
        icono={<Ionicons name="alert-circle-outline" size={40} color={colors.textoTenue} />}
        titulo="Experiencia no encontrada"
      />
    );
  }

  const activa = oferta.estado.codigo === 'publicada';
  const est = estiloOferta(oferta.estado.codigo, oferta.estado.nombre);
  const reservasOferta = reservas.filter((r) => r.oferta.id === oferta.id);
  const activas = reservasOferta.filter((r) =>
    ['pendiente', 'por_validar', 'reservada'].includes(r.estado ?? ''),
  ).length;

  if (editando) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.fondo }}>
        <Stack.Screen options={{ title: 'Editar experiencia' }} />
        <FormOferta
          inicial={detalle ?? oferta}
          textoBoton="Guardar cambios"
          onCancelar={() => setEditando(false)}
          onGuardar={async (datos: DatosOferta, fotos: ArchivoLocal[]) => {
            await actualizarOferta(oferta.id, datos);
            if (fotos.length > 0) await subirFotosOferta(oferta.id, fotos);
            setEditando(false);
          }}
        />
      </View>
    );
  }

  async function alternar() {
    setProcesando(true);
    try {
      if (activa) await pausarOferta(oferta!.id);
      else await activarOferta(oferta!.id);
    } catch (e) {
      avisar('No se pudo actualizar', e instanceof Error ? e.message : 'Intenta de nuevo.');
    } finally {
      setProcesando(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.fondo }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}>
        <Galeria imagenes={imagenes.length > 0 ? imagenes : oferta.imagen ? [oferta.imagen] : []} />

        <View style={s.cuerpo}>
          <View style={s.filaTop}>
            <Insignia texto={est.texto} color={est.color} fondo={est.fondo} />
            <Txt v="small" color={colors.textoTenue}>
              {oferta.disponible ? 'Disponible' : 'No disponible'}
            </Txt>
          </View>

          <Txt v="h2" style={{ marginTop: spacing.sm }}>
            {oferta.nombre}
          </Txt>
          <View style={s.meta}>
            {oferta.categoria ? (
              <>
                <Ionicons name="pricetag-outline" size={14} color={colors.textoSuave} />
                <Txt v="small">{oferta.categoria}</Txt>
                <Txt v="small" style={{ marginHorizontal: 4 }}>·</Txt>
              </>
            ) : null}
            <Ionicons name="location-outline" size={14} color={colors.textoSuave} />
            <Txt v="small">{oferta.comuna ?? 'Sin comuna'}</Txt>
          </View>

          <View style={s.precioCaja}>
            <Txt v="h3" color={colors.marca}>
              {clp(oferta.precio)}
            </Txt>
            <Txt v="small">
              {unidad(oferta.unidad_precio)} · hasta {oferta.capacidad} personas
            </Txt>
          </View>

          <Txt v="body" style={{ marginTop: spacing.lg }}>
            {oferta.descripcion}
          </Txt>

          <Tarjeta style={{ marginTop: spacing.xl }}>
            <Txt v="overline" style={{ marginBottom: spacing.md }}>
              Rendimiento
            </Txt>
            <View style={s.rendimiento}>
              <View style={{ flex: 1, alignItems: 'center' }}>
                <Txt v="h3" color={colors.marca}>
                  {reservasOferta.length}
                </Txt>
                <Txt v="small">Reservas</Txt>
              </View>
              <View style={{ flex: 1, alignItems: 'center' }}>
                <Txt v="h3" color={colors.marca}>
                  {activas}
                </Txt>
                <Txt v="small">Activas</Txt>
              </View>
              <View style={{ flex: 1, alignItems: 'center' }}>
                <Txt v="h3" color={colors.marca}>
                  {oferta.capacidad}
                </Txt>
                <Txt v="small">Cupos</Txt>
              </View>
            </View>
          </Tarjeta>
        </View>
      </ScrollView>

      <View style={[s.barra, { paddingBottom: insets.bottom + spacing.md }]}>
        <Boton
          titulo={activa ? 'Pausar' : 'Activar'}
          variante={activa ? 'contorno' : 'exito'}
          onPress={alternar}
          cargando={procesando}
          icono={
            <Ionicons
              name={activa ? 'pause' : 'play'}
              size={18}
              color={activa ? colors.marca : colors.blanco}
            />
          }
          style={{ flex: 1 }}
        />
        <Boton
          titulo="Editar"
          onPress={() => setEditando(true)}
          icono={<Ionicons name="create-outline" size={18} color={colors.blanco} />}
          style={{ flex: 1.3 }}
        />
      </View>
    </View>
  );
}

const ANCHO = Dimensions.get('window').width;

function Galeria({ imagenes }: { imagenes: string[] }) {
  const [activa, setActiva] = useState(0);

  if (imagenes.length === 0) {
    return <View style={s.img} />;
  }
  if (imagenes.length === 1) {
    return (
      <Image
        source={{ uri: imagenes[0] }}
        style={s.img}
        contentFit="cover"
        transition={200}
        placeholder={{ blurhash: 'L6PZfSjE.AyE_3t7t7R**0o#DgR4' }}
      />
    );
  }
  return (
    <View>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setActiva(Math.round(e.nativeEvent.contentOffset.x / ANCHO))}>
        {imagenes.map((uri, i) => (
          <Image
            key={`${uri}-${i}`}
            source={{ uri }}
            style={[s.img, { width: ANCHO }]}
            contentFit="cover"
            transition={200}
            placeholder={{ blurhash: 'L6PZfSjE.AyE_3t7t7R**0o#DgR4' }}
          />
        ))}
      </ScrollView>
      <View style={s.puntos}>
        {imagenes.map((_, i) => (
          <View key={i} style={[s.punto, i === activa && s.puntoActivo]} />
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  img: { width: '100%', height: 220, backgroundColor: colors.fondoOsc },
  puntos: {
    position: 'absolute',
    bottom: spacing.sm,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  punto: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  puntoActivo: { backgroundColor: colors.blanco, width: 18 },
  cuerpo: { padding: spacing.xl },
  filaTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  precioCaja: {
    marginTop: spacing.lg,
    backgroundColor: colors.marcaTenue,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  rendimiento: { flexDirection: 'row', alignItems: 'center' },
  barra: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.blanco,
    borderTopWidth: 1,
    borderTopColor: colors.bordeSuave,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
});
