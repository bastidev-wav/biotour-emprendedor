import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Stack, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Cargando, Txt, Vacio } from '@/components/ui';
import { api, ApiError, type ArchivoLocal } from '@/lib/api';
import { avisar } from '@/lib/confirmar';
import { haceRato } from '@/lib/format';
import { useStore } from '@/lib/store';
import type { Mensaje } from '@/lib/types';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

export default function Chat() {
  const { id, titular: titularParam } = useLocalSearchParams<{ id: string; titular?: string }>();
  const { conversaciones, recargar } = useStore();
  const insets = useSafeAreaInsets();
  const convId = Number(id);
  const titular =
    titularParam ?? conversaciones.find((c) => c.id === convId)?.titular ?? 'Conversación';

  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [asunto, setAsunto] = useState<string | null>(null);
  const [texto, setTexto] = useState('');
  const [imagen, setImagen] = useState<ArchivoLocal | null>(null);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [kb, setKb] = useState(0);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const cargar = useCallback(async () => {
    try {
      const h = await api.conversacion(convId);
      setMensajes(h.mensajes);
      setAsunto(h.asunto);

      void recargar();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar la conversación.');
    } finally {
      setCargando(false);
    }
  }, [convId, recargar]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const s1 = Keyboard.addListener(showEvt, (e) => setKb(e.endCoordinates.height));
    const s2 = Keyboard.addListener(hideEvt, () => setKb(0));
    return () => {
      s1.remove();
      s2.remove();
    };
  }, []);

  useEffect(() => {
    if (kb > 0) scroll.current?.scrollToEnd({ animated: true });
  }, [kb]);

  async function adjuntar() {
    try {
      const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permiso.granted) {
        avisar('Permiso necesario', 'Autoriza el acceso a tus fotos para adjuntar una imagen.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
      if (res.canceled || !res.assets?.length) return;
      const a = res.assets[0];
      setImagen({ uri: a.uri, tipo: a.mimeType ?? 'image/jpeg', nombre: a.fileName ?? 'foto.jpg' });
    } catch {
      avisar('No disponible', 'No se pudo abrir la galería en este dispositivo.');
    }
  }

  async function enviar() {
    const cuerpo = texto.trim();
    if ((!cuerpo && !imagen) || enviando) return;
    setEnviando(true);
    const img = imagen;
    setTexto('');
    setImagen(null);

    const temp: Mensaje = {
      id: Date.now(),
      cuerpo,
      adjunto: img?.uri ?? null,
      mio: true,
      autor: 'Tú',
      leido: false,
      creado_en: new Date().toISOString(),
    };
    setMensajes((m) => [...m, temp]);
    try {
      await api.enviarMensaje(convId, cuerpo, img);
      await cargar();
    } catch (e) {

      setMensajes((m) => m.filter((x) => x.id !== temp.id));
      setTexto(cuerpo);
      setImagen(img);
      avisar(
        'No se pudo enviar',
        e instanceof ApiError ? e.message : 'Revisa tu conexión e inténtalo de nuevo.',
      );
    } finally {
      setEnviando(false);
    }
  }

  const puedeEnviar = (!!texto.trim() || !!imagen) && !enviando;

  return (
    <View style={{ flex: 1, backgroundColor: colors.fondo, paddingBottom: kb }}>
      <Stack.Screen options={{ title: titular }} />

      {cargando ? (
        <Cargando texto="Cargando conversación…" />
      ) : error && mensajes.length === 0 ? (
        <Vacio
          icono={<Ionicons name="chatbubble-outline" size={40} color={colors.textoTenue} />}
          titulo="No disponible"
          detalle={error}
        />
      ) : (
        <ScrollView
          ref={scroll}
          style={{ flex: 1 }}
          contentContainerStyle={s.scroll}
          onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {asunto ? (
            <View style={s.contexto}>
              <Ionicons name="pricetag" size={13} color={colors.marca} />
              <Txt v="small" color={colors.marcaOsc}>
                {asunto}
              </Txt>
            </View>
          ) : null}

          {}
          <View style={s.empuje} />

          {mensajes.length === 0 ? (
            <View style={s.intro}>
              <Ionicons name="lock-closed" size={16} color={colors.textoSuave} />
              <Txt v="small" style={{ textAlign: 'center' }}>
                Conversación privada dentro de BioTour. Responde a tu cliente aquí.
              </Txt>
            </View>
          ) : (
            mensajes.map((m) => <Burbuja key={m.id} m={m} />)
          )}
        </ScrollView>
      )}

      {!cargando && !(error && mensajes.length === 0) ? (
        <View style={[s.barra, { paddingBottom: kb > 0 ? spacing.sm : Math.max(insets.bottom, spacing.sm) }]}>
          {imagen ? (
            <View style={s.previewWrap}>
              <Image source={{ uri: imagen.uri }} style={s.preview} contentFit="cover" />
              <Pressable onPress={() => setImagen(null)} style={s.quitar} hitSlop={8}>
                <Ionicons name="close" size={14} color={colors.blanco} />
              </Pressable>
            </View>
          ) : null}

          <View style={s.fila}>
            <Pressable onPress={adjuntar} style={s.adjBtn} disabled={enviando} hitSlop={6}>
              <Ionicons name="image-outline" size={23} color={colors.marca} />
            </Pressable>
            <TextInput
              value={texto}
              onChangeText={setTexto}
              placeholder="Escribe una respuesta…"
              placeholderTextColor={colors.textoTenue}
              style={s.input}
              multiline
            />
            <Pressable
              onPress={enviar}
              disabled={!puedeEnviar}
              style={({ pressed }) => [
                s.enviar,
                !puedeEnviar && { opacity: 0.4 },
                pressed && { opacity: 0.85 },
              ]}>
              {enviando ? (
                <ActivityIndicator size="small" color={colors.blanco} />
              ) : (
                <Ionicons name="send" size={18} color={colors.blanco} />
              )}
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

function Burbuja({ m }: { m: Mensaje }) {
  return (
    <View style={[s.burbujaCont, { alignItems: m.mio ? 'flex-end' : 'flex-start' }]}>
      <View style={[s.burbuja, m.mio ? s.mia : s.suya]}>
        {m.adjunto ? (
          <Image source={{ uri: m.adjunto }} style={s.adjunto} contentFit="cover" />
        ) : null}
        {m.cuerpo ? (
          <Txt v="body" color={m.mio ? colors.blanco : colors.texto}>
            {m.cuerpo}
          </Txt>
        ) : null}
      </View>
      <Txt v="small" color={colors.textoTenue} style={s.hora}>
        {haceRato(m.creado_en)}
      </Txt>
    </View>
  );
}

const s = StyleSheet.create({
  scroll: { padding: spacing.lg, gap: spacing.xs, flexGrow: 1 },
  empuje: { flex: 1, minHeight: spacing.md },
  contexto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'center',
    backgroundColor: colors.marcaSuave,
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    marginBottom: spacing.md,
  },
  intro: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.fondoOsc,
    padding: spacing.lg,
    borderRadius: radius.md,
    marginTop: spacing.xl,
  },
  burbujaCont: { width: '100%' },
  burbuja: { maxWidth: '82%', paddingVertical: 10, paddingHorizontal: spacing.md, borderRadius: radius.lg },
  mia: { backgroundColor: colors.marca, borderBottomRightRadius: 4, alignSelf: 'flex-end' },
  suya: {
    backgroundColor: colors.blanco,
    borderWidth: 1,
    borderColor: colors.bordeSuave,
    borderBottomLeftRadius: 4,
    alignSelf: 'flex-start',
  },
  adjunto: { width: 200, height: 150, borderRadius: radius.sm, marginBottom: 6, backgroundColor: colors.fondoOsc },
  hora: { marginTop: 2, marginHorizontal: 4 },
  barra: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    backgroundColor: colors.blanco,
    borderTopWidth: 1,
    borderTopColor: colors.bordeSuave,
  },
  fila: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  previewWrap: { width: 72, height: 72, marginBottom: spacing.sm, marginLeft: 44 + spacing.sm },
  preview: { width: 72, height: 72, borderRadius: radius.sm, backgroundColor: colors.fondoOsc },
  quitar: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.marca,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.fondo,
  },
  input: {
    flex: 1,
    maxHeight: 110,
    backgroundColor: colors.fondo,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    fontFamily: 'Quicksand_500Medium',
    fontSize: 15,
    color: colors.texto,
  },
  enviar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.marca,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
