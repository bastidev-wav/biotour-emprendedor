import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Boton, Campo, Txt } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ver, setVer] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const insets = useSafeAreaInsets();

  async function entrar() {
    setError(null);
    setCargando(true);
    try {
      await login(email.trim(), password);
      router.replace('/(tabs)');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo iniciar sesión.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.fondo }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[s.scroll, { paddingTop: insets.top + spacing.xl }]}
          keyboardShouldPersistTaps="handled">
          <View style={s.marca}>
            <Image source={require('@/assets/images/icon.png')} style={s.logo} contentFit="cover" />
            <Txt v="script" style={s.script}>
              Panel de emprendedores
            </Txt>
            <Txt v="h1" style={{ marginTop: 2 }}>
              Gestiona tu negocio turístico
            </Txt>
            <Txt v="small" style={{ marginTop: 6, maxWidth: 300 }}>
              Administra tus experiencias, reservas y clientes del Biobío en un solo lugar.
            </Txt>
          </View>

          <View style={s.form}>
            <Campo
              etiqueta="Correo"
              placeholder="tucorreo@negocio.cl"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <View>
              <Campo
                etiqueta="Contraseña"
                placeholder="••••••••"
                secureTextEntry={!ver}
                value={password}
                onChangeText={setPassword}
              />
              <Pressable style={s.ojo} onPress={() => setVer((v) => !v)} hitSlop={10}>
                <Ionicons
                  name={ver ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.textoTenue}
                />
              </Pressable>
            </View>

            {error ? (
              <View style={s.alerta}>
                <Ionicons name="alert-circle" size={16} color={colors.error} />
                <Txt v="small" color={colors.error} style={{ flex: 1 }}>
                  {error}
                </Txt>
              </View>
            ) : null}

            <Boton titulo="Ingresar" onPress={entrar} cargando={cargando} />
          </View>

          <View style={s.pie}>
            <Txt v="small">¿Quieres sumar tu negocio?</Txt>
            <Link href="/(auth)/registro" asChild>
              <Pressable hitSlop={8}>
                <Txt v="small" color={colors.marca} style={{ fontFamily: 'Quicksand_700Bold' }}>
                  Más información
                </Txt>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl, gap: spacing.xl },
  marca: { alignItems: 'flex-start' },
  logo: { width: 64, height: 64, borderRadius: radius.lg, marginBottom: spacing.md },
  script: { color: colors.marca },
  form: { gap: spacing.sm },
  ojo: { position: 'absolute', right: 14, top: 38 },
  alerta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.errorSuave,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  pie: { flexDirection: 'row', justifyContent: 'center', gap: 6, alignItems: 'center' },
});
