import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Boton, Campo, Cargando, Chip, Tarjeta, Txt } from '@/components/ui';
import { avisar, confirmar } from '@/lib/confirmar';
import { calif, clp } from '@/lib/format';
import { useAuth } from '@/lib/auth';
import { useStore } from '@/lib/store';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

export default function Negocio() {
  const { logout, usuario } = useAuth();
  const { perfil, resumen, catalogos, actualizarPerfil, cargando } = useStore();
  const insets = useSafeAreaInsets();
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [comunaId, setComunaId] = useState<number | null>(null);

  function abrirEdicion() {
    if (!perfil) return;
    setNombre(perfil.nombre_fantasia);
    setDescripcion(perfil.descripcion ?? '');
    setTelefono(perfil.telefono_contacto ?? '');
    setDireccion(perfil.direccion ?? '');
    setComunaId(perfil.comuna_id ?? null);
    setEditando(true);
  }

  async function guardar() {
    setGuardando(true);
    try {
      await actualizarPerfil({
        nombre_fantasia: nombre,
        descripcion,
        telefono_contacto: telefono,
        direccion,
        ...(comunaId ? { comuna_id: comunaId } : {}),
      });
      setEditando(false);
    } catch (e) {
      avisar('No se pudo guardar', e instanceof Error ? e.message : 'Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  }

  function salir() {
    confirmar(
      'Cerrar sesión',
      '¿Seguro que quieres salir de tu cuenta?',
      async () => {
        await logout();
        router.replace('/(auth)/login');
      },
      { aceptar: 'Cerrar sesión', destructivo: true },
    );
  }

  if (!perfil) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.fondo, paddingTop: insets.top }}>
        <Cargando texto={cargando ? 'Cargando tu negocio…' : undefined} />
      </View>
    );
  }

  const comunas = catalogos?.comunas ?? [];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.fondo }}
      contentContainerStyle={{ paddingBottom: spacing.xxl }}
      showsVerticalScrollIndicator={false}>
      <View style={[s.header, { paddingTop: insets.top + spacing.xl }]}>
        <Avatar nombre={perfil.nombre_fantasia} tam={76} />
        <Txt v="h2" color={colors.blanco} numberOfLines={1} style={{ marginTop: spacing.md }}>
          {perfil.nombre_fantasia}
        </Txt>
        <View style={s.ubic}>
          <Ionicons name="location" size={13} color="rgba(255,255,255,0.9)" />
          <Txt v="small" color="rgba(255,255,255,0.9)">
            {[perfil.comuna, perfil.region].filter(Boolean).join(', ') || 'Región del Biobío'}
          </Txt>
        </View>
        {perfil.plan ? (
          <View style={s.plan}>
            <Ionicons name="ribbon-outline" size={13} color={colors.blanco} />
            <Txt v="small" color={colors.blanco} style={{ fontFamily: 'Quicksand_700Bold' }}>
              Plan {perfil.plan}
            </Txt>
          </View>
        ) : null}
      </View>

      <View style={s.cuerpo}>
        <Tarjeta>
          <View style={s.resumen}>
            <Dato valor={clp(resumen?.monto_vendido ?? 0)} etiqueta="Vendido" />
            <Divisor />
            <Dato
              valor={calif(resumen?.calificacion)}
              etiqueta="Calificación"
              onPress={() => router.push('/resenas')}
            />
            <Divisor />
            <Dato valor={String(resumen?.ofertas_publicadas ?? 0)} etiqueta="Activas" />
          </View>
        </Tarjeta>

        <View style={s.seccionHeader}>
          <Txt v="h3">Datos del negocio</Txt>
          {!editando ? (
            <Pressable onPress={abrirEdicion} hitSlop={8}>
              <Txt v="small" color={colors.marca} style={{ fontFamily: 'Quicksand_700Bold' }}>
                Editar
              </Txt>
            </Pressable>
          ) : null}
        </View>

        {editando ? (
          <Tarjeta>
            <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} />
            <Campo
              etiqueta="Teléfono de contacto"
              value={telefono}
              onChangeText={setTelefono}
              keyboardType="phone-pad"
            />
            <Campo etiqueta="Dirección" value={direccion} onChangeText={setDireccion} />
            <Campo
              etiqueta="Descripción"
              value={descripcion}
              onChangeText={setDescripcion}
              multiline
              style={{ height: 110, textAlignVertical: 'top' }}
            />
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
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <Boton
                titulo="Cancelar"
                variante="contorno"
                onPress={() => setEditando(false)}
                style={{ flex: 1 }}
              />
              <Boton titulo="Guardar" onPress={guardar} cargando={guardando} style={{ flex: 1 }} />
            </View>
          </Tarjeta>
        ) : (
          <Tarjeta>
            <InfoFila
              icono="document-text-outline"
              texto={perfil.descripcion || 'Sin descripción todavía.'}
            />
            {perfil.telefono_contacto ? (
              <InfoFila icono="call-outline" texto={perfil.telefono_contacto} />
            ) : null}
            {perfil.direccion ? <InfoFila icono="pin-outline" texto={perfil.direccion} /> : null}
            {perfil.web ? <InfoFila icono="globe-outline" texto={perfil.web} /> : null}
            <InfoFila icono="mail-outline" texto={usuario?.email ?? '—'} ultima />
          </Tarjeta>
        )}

        <View style={s.seccionHeader}>
          <Txt v="h3">Cuenta</Txt>
        </View>
        <Tarjeta style={{ padding: 0 }}>
          <Opcion
            icono="star-outline"
            texto="Reseñas de clientes"
            onPress={() => router.push('/resenas')}
          />
          <Opcion
            icono="notifications-outline"
            texto="Notificaciones"
            onPress={() => router.push('/ajustes/notificaciones')}
          />
          <Opcion
            icono="card-outline"
            texto="Datos de pago"
            onPress={() => router.push('/ajustes/pagos')}
          />
          <Opcion
            icono="help-circle-outline"
            texto="Ayuda y soporte"
            onPress={() => router.push('/ajustes/ayuda')}
          />
          <Opcion
            icono="shield-checkmark-outline"
            texto="Privacidad"
            onPress={() => router.push('/ajustes/privacidad')}
            ultima
          />
        </Tarjeta>

        <Boton
          titulo="Cerrar sesión"
          variante="peligro"
          onPress={salir}
          icono={<Ionicons name="log-out-outline" size={18} color={colors.blanco} />}
          style={{ marginTop: spacing.lg }}
        />
        <Txt v="small" color={colors.textoTenue} style={s.version}>
          BioTour Emprende · v1.0.0
        </Txt>
      </View>
    </ScrollView>
  );
}

function Dato({
  valor,
  etiqueta,
  onPress,
}: {
  valor: string;
  etiqueta: string;
  onPress?: () => void;
}) {
  const contenido = (
    <>
      <Txt v="h3" color={colors.marca} numberOfLines={1}>
        {valor}
      </Txt>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 2 }}>
        <Txt v="small">{etiqueta}</Txt>
        {onPress ? (
          <Ionicons name="chevron-forward" size={12} color={colors.textoTenue} />
        ) : null}
      </View>
    </>
  );
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [{ flex: 1, alignItems: 'center' }, pressed && { opacity: 0.6 }]}>
        {contenido}
      </Pressable>
    );
  }
  return <View style={{ flex: 1, alignItems: 'center' }}>{contenido}</View>;
}

function Divisor() {
  return <View style={s.divisor} />;
}

function InfoFila({
  icono,
  texto,
  ultima,
}: {
  icono: keyof typeof Ionicons.glyphMap;
  texto: string;
  ultima?: boolean;
}) {
  return (
    <View style={[s.infoFila, !ultima && s.conBorde]}>
      <Ionicons name={icono} size={18} color={colors.marca} style={{ marginTop: 2 }} />
      <Txt v="body" color={colors.texto} style={{ flex: 1 }}>
        {texto}
      </Txt>
    </View>
  );
}

function Opcion({
  icono,
  texto,
  onPress,
  ultima,
}: {
  icono: keyof typeof Ionicons.glyphMap;
  texto: string;
  onPress?: () => void;
  ultima?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [s.opcion, !ultima && s.conBorde, pressed && { opacity: 0.6 }]}>
      <Ionicons name={icono} size={20} color={colors.textoSuave} />
      <Txt v="body" style={{ flex: 1 }}>
        {texto}
      </Txt>
      <Ionicons name="chevron-forward" size={18} color={colors.textoTenue} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  header: {
    backgroundColor: colors.marca,
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    gap: 4,
  },
  ubic: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
  },
  cuerpo: { paddingHorizontal: spacing.xl, marginTop: spacing.lg, gap: spacing.md },
  resumen: { flexDirection: 'row', alignItems: 'center' },
  divisor: { width: 1, height: 36, backgroundColor: colors.bordeSuave },
  seccionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  etiqueta: {
    fontFamily: 'Quicksand_600SemiBold',
    fontSize: 13,
    color: colors.textoSuave,
    marginBottom: spacing.sm,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  infoFila: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.md, alignItems: 'flex-start' },
  conBorde: { borderBottomWidth: 1, borderBottomColor: colors.bordeSuave },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 15,
    paddingHorizontal: spacing.lg,
  },
  version: { textAlign: 'center', marginTop: spacing.lg },
});
