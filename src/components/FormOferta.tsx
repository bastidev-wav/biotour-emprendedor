import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { ArchivoLocal, DatosOferta } from '@/lib/api';
import { avisar } from '@/lib/confirmar';
import { useStore } from '@/lib/store';
import type { Oferta } from '@/lib/types';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';
import { Boton, Campo, Chip, Txt } from './ui';

const UNIDADES: { clave: string; texto: string }[] = [
  { clave: 'persona', texto: 'Por persona' },
  { clave: 'noche', texto: 'Por noche' },
  { clave: 'dia', texto: 'Por día' },
  { clave: 'actividad', texto: 'Por actividad' },
];

const MAX_ANCHO_FOTO = 1600;

async function optimizarFoto(a: ImagePicker.ImagePickerAsset): Promise<ArchivoLocal> {
  try {
    const ctx = ImageManipulator.manipulate(a.uri);
    if (a.width && a.width > MAX_ANCHO_FOTO) ctx.resize({ width: MAX_ANCHO_FOTO });
    const render = await ctx.renderAsync();
    const salida = await render.saveAsync({ format: SaveFormat.JPEG, compress: 0.6 });
    return { uri: salida.uri, nombre: 'foto.jpg', tipo: 'image/jpeg' };
  } catch {

    return { uri: a.uri, nombre: a.fileName ?? 'foto.jpg', tipo: a.mimeType ?? 'image/jpeg' };
  }
}

export function FormOferta({
  inicial,
  onGuardar,
  onCancelar,
  textoBoton = 'Guardar experiencia',
}: {
  inicial?: Oferta;
  onGuardar: (datos: DatosOferta, fotos: ArchivoLocal[]) => Promise<void> | void;
  onCancelar?: () => void;
  textoBoton?: string;
}) {
  const { catalogos } = useStore();
  const categorias = catalogos?.categorias ?? [];
  const comunas = catalogos?.comunas ?? [];
  const etiquetas = catalogos?.etiquetas ?? [];

  const [nombre, setNombre] = useState(inicial?.nombre ?? '');
  const [descripcion, setDescripcion] = useState(inicial?.descripcion ?? '');
  const [categoriaId, setCategoriaId] = useState<number | null>(inicial?.categoria_id ?? null);
  const [comunaId, setComunaId] = useState<number | null>(inicial?.comuna_id ?? null);
  const [etiquetaIds, setEtiquetaIds] = useState<number[]>(inicial?.etiqueta_ids ?? []);
  const [precio, setPrecio] = useState(inicial ? String(inicial.precio) : '');
  const [unidadPrecio, setUnidadPrecio] = useState(inicial?.unidad_precio ?? 'persona');
  const [capacidad, setCapacidad] = useState(inicial ? String(inicial.capacidad) : '');
  const [fotos, setFotos] = useState<ArchivoLocal[]>([]);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState(false);
  const [errorApi, setErrorApi] = useState<string | null>(null);

  async function agregarFotos() {
    try {
      const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permiso.granted) {
        avisar('Permiso necesario', 'Autoriza el acceso a tus fotos para agregar imágenes.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: 6,
        quality: 0.7,
      });
      if (res.canceled || !res.assets?.length) return;

      const nuevas = await Promise.all(res.assets.map(optimizarFoto));
      setFotos((prev) => [...prev, ...nuevas].slice(0, 8));
    } catch {
      avisar('No disponible', 'No se pudo abrir la galería en este dispositivo.');
    }
  }

  function validar(): boolean {
    const e: Record<string, string> = {};
    if (!nombre.trim()) e.nombre = 'Ingresa un nombre.';
    if (!descripcion.trim()) e.descripcion = 'Describe tu experiencia.';
    const p = Number(precio);
    if (!precio || isNaN(p) || p < 1000) e.precio = 'El precio debe ser al menos $1.000.';
    const c = Number(capacidad);
    if (!capacidad || isNaN(c) || c <= 0) e.capacidad = 'Ingresa una capacidad válida.';
    setErrores(e);
    return Object.keys(e).length === 0;
  }

  async function guardar() {
    if (!validar()) return;
    setErrorApi(null);
    setEnviando(true);
    try {
      const datos: DatosOferta = {
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        precio_base: Number(precio),
        capacidad: Number(capacidad),
        unidad_precio: unidadPrecio,
      };
      if (categoriaId) datos.categoria_id = categoriaId;
      if (comunaId) datos.comuna_id = comunaId;

      if (etiquetas.length > 0) datos.etiquetas = etiquetaIds;
      await onGuardar(datos, fotos);
    } catch (e) {
      setErrorApi(e instanceof Error ? e.message : 'No se pudo guardar. Intenta de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  function alternarEtiqueta(id: number) {
    setEtiquetaIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  return (
    <ScrollView
      contentContainerStyle={s.scroll}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      <Campo
        etiqueta="Nombre de la experiencia"
        placeholder="Ej: Trekking Volcán Callaqui"
        value={nombre}
        onChangeText={setNombre}
        error={errores.nombre}
      />

      {categorias.length > 0 ? (
        <>
          <Txt style={s.etiqueta}>Categoría</Txt>
          <View style={s.chips}>
            {categorias.map((c) => (
              <Chip
                key={c.id}
                texto={c.nombre}
                activo={categoriaId === c.id}
                onPress={() => setCategoriaId(c.id)}
              />
            ))}
          </View>
        </>
      ) : null}

      {etiquetas.length > 0 ? (
        <>
          <Txt style={s.etiqueta}>Servicios y características</Txt>
          <View style={s.chips}>
            {etiquetas.map((e) => (
              <Chip
                key={e.id}
                texto={e.nombre}
                activo={etiquetaIds.includes(e.id)}
                onPress={() => alternarEtiqueta(e.id)}
              />
            ))}
          </View>
        </>
      ) : null}

      <Txt style={s.etiqueta}>Fotos</Txt>
      <View style={s.galeria}>
        {inicial?.imagen ? (
          <View style={s.fotoItem}>
            <Image source={{ uri: inicial.imagen }} style={s.foto} contentFit="cover" />
            <View style={s.fotoActual}>
              <Txt v="small" color={colors.blanco} style={{ fontSize: 10 }}>
                Actual
              </Txt>
            </View>
          </View>
        ) : null}
        {fotos.map((f, i) => (
          <View key={f.uri} style={s.fotoItem}>
            <Image source={{ uri: f.uri }} style={s.foto} contentFit="cover" />
            <Pressable
              onPress={() => setFotos((prev) => prev.filter((_, j) => j !== i))}
              style={s.quitarFoto}
              hitSlop={6}>
              <Ionicons name="close" size={13} color={colors.blanco} />
            </Pressable>
          </View>
        ))}
        <Pressable onPress={agregarFotos} style={s.addFoto}>
          <Ionicons name="camera-outline" size={22} color={colors.marca} />
          <Txt v="small" color={colors.marca}>
            Agregar
          </Txt>
        </Pressable>
      </View>

      <Campo
        etiqueta="Descripción"
        placeholder="Cuenta qué incluye y por qué es especial…"
        value={descripcion}
        onChangeText={setDescripcion}
        multiline
        style={{ height: 110, textAlignVertical: 'top' }}
        error={errores.descripcion}
      />

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <View style={{ flex: 1 }}>
          <Campo
            etiqueta="Precio (CLP)"
            placeholder="30000"
            keyboardType="number-pad"
            value={precio}
            onChangeText={setPrecio}
            error={errores.precio}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Campo
            etiqueta="Capacidad"
            placeholder="8"
            keyboardType="number-pad"
            value={capacidad}
            onChangeText={setCapacidad}
            error={errores.capacidad}
          />
        </View>
      </View>

      <Txt style={s.etiqueta}>Unidad de precio</Txt>
      <View style={s.chips}>
        {UNIDADES.map((u) => (
          <Chip
            key={u.clave}
            texto={u.texto}
            activo={unidadPrecio === u.clave}
            onPress={() => setUnidadPrecio(u.clave)}
          />
        ))}
      </View>

      {comunas.length > 0 ? (
        <>
          <Txt style={s.etiqueta}>Comuna</Txt>
          <View style={s.chips}>
            {comunas.map((c) => (
              <Chip
                key={c.id}
                texto={c.nombre}
                activo={comunaId === c.id}
                onPress={() => setComunaId(c.id)}
              />
            ))}
          </View>
        </>
      ) : null}

      {errorApi ? (
        <Txt v="small" color={colors.error} style={{ marginBottom: spacing.md }}>
          {errorApi}
        </Txt>
      ) : null}

      <View style={{ gap: spacing.md, marginTop: spacing.sm }}>
        <Boton titulo={textoBoton} onPress={guardar} cargando={enviando} />
        {onCancelar ? <Boton titulo="Cancelar" variante="contorno" onPress={onCancelar} /> : null}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { padding: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.xxl },
  etiqueta: {
    fontFamily: 'Quicksand_600SemiBold',
    fontSize: 13,
    color: colors.textoSuave,
    marginBottom: spacing.sm,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  galeria: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  fotoItem: { width: 84, height: 84, borderRadius: radius.md, overflow: 'hidden' },
  foto: { width: '100%', height: '100%', backgroundColor: colors.fondoOsc },
  fotoActual: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.velo,
    alignItems: 'center',
    paddingVertical: 2,
  },
  quitarFoto: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.velo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addFoto: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.marca,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    backgroundColor: colors.marcaTenue,
  },
});
