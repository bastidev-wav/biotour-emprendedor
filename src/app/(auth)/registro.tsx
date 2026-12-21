import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { router, Stack } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Boton, Tarjeta, Txt } from '@/components/ui';
import { API_BASE_URL } from '@/lib/api';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

const SITIO = API_BASE_URL.replace(/\/api\/v1\/?$/, '');

const PASOS = [
  {
    icono: 'document-text-outline' as const,
    titulo: 'Postula tu emprendimiento',
    detalle: 'Completa el formulario “Suma tu negocio” en el portal web de BioTour con los datos de tu empresa.',
  },
  {
    icono: 'shield-checkmark-outline' as const,
    titulo: 'Revisión y aprobación',
    detalle: 'El equipo de BioTour valida tu emprendimiento y crea tu cuenta de rol emprendedor.',
  },
  {
    icono: 'phone-portrait-outline' as const,
    titulo: 'Ingresa a la app',
    detalle: 'Cuando tu cuenta esté activa, inicia sesión aquí con tu correo y contraseña.',
  },
];

export default function Registro() {
  function abrirPortal() {
    Linking.openURL(`${SITIO}/suma-tu-negocio`).catch(() => {});
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.fondo }}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Suma tu negocio',
          headerStyle: { backgroundColor: colors.fondo },
          headerShadowVisible: false,
        }}
      />
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <Txt v="h2">Lleva tu negocio a BioTour</Txt>
        <Txt v="small" style={{ marginTop: 4, marginBottom: spacing.lg, maxWidth: 340 }}>
          Las cuentas de emprendedor se habilitan tras una breve revisión. Así funciona:
        </Txt>

        <View style={{ gap: spacing.md }}>
          {PASOS.map((p, i) => (
            <Tarjeta key={p.titulo}>
              <View style={s.paso}>
                <View style={s.num}>
                  <Txt v="bodyStrong" color={colors.blanco}>
                    {i + 1}
                  </Txt>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={s.pasoTitulo}>
                    <Ionicons name={p.icono} size={18} color={colors.marca} />
                    <Txt v="bodyStrong" style={{ flex: 1 }}>
                      {p.titulo}
                    </Txt>
                  </View>
                  <Txt v="small" style={{ marginTop: 4 }}>
                    {p.detalle}
                  </Txt>
                </View>
              </View>
            </Tarjeta>
          ))}
        </View>

        <Boton
          titulo="Ir a “Suma tu negocio”"
          onPress={abrirPortal}
          icono={<Ionicons name="open-outline" size={18} color={colors.blanco} />}
          style={{ marginTop: spacing.xl }}
        />
        <Boton
          titulo="Ya tengo cuenta, iniciar sesión"
          variante="contorno"
          onPress={() => router.replace('/(auth)/login')}
          style={{ marginTop: spacing.md }}
        />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  scroll: { padding: spacing.xl, paddingTop: spacing.lg },
  paso: { flexDirection: 'row', gap: spacing.md },
  num: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: colors.marca,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pasoTitulo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
