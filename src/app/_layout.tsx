import { Caveat_600SemiBold } from '@expo-google-fonts/caveat';
import {
  Oswald_500Medium,
  Oswald_600SemiBold,
  Oswald_700Bold,
} from '@expo-google-fonts/oswald';
import {
  Quicksand_500Medium,
  Quicksand_600SemiBold,
  Quicksand_700Bold,
} from '@expo-google-fonts/quicksand';
import { useFonts } from 'expo-font';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/lib/auth';
import { alTocarNotificacion, type DatosNotificacion, respuestaInicial } from '@/lib/push';
import { StoreProvider } from '@/lib/store';
import { colors } from '@/theme/colors';

function navegarDesde(data: DatosNotificacion) {
  if (data?.tipo === 'reserva' && data?.codigo) {
    router.push(`/reserva/${String(data.codigo)}`);
  } else if (data?.tipo === 'mensaje' && data?.conversacion_id) {
    router.push(`/chat/${String(data.conversacion_id)}`);
  }
}

function NavegadorPush() {
  useEffect(() => {
    respuestaInicial().then((data) => {
      if (data) setTimeout(() => navegarDesde(data), 300);
    });
    return alTocarNotificacion(navegarDesde);
  }, []);
  return null;
}

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fuentesListas] = useFonts({
    Oswald_500Medium,
    Oswald_600SemiBold,
    Oswald_700Bold,
    Quicksand_500Medium,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
    Caveat_600SemiBold,
  });

  useEffect(() => {
    if (fuentesListas) SplashScreen.hideAsync().catch(() => {});
  }, [fuentesListas]);

  if (!fuentesListas) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <StoreProvider>
            <NavegadorPush />
            <StatusBar style="dark" />
            <Stack
              screenOptions={{
                headerStyle: { backgroundColor: colors.fondo },
                headerTintColor: colors.marca,
                headerTitleStyle: { fontFamily: 'Oswald_600SemiBold', color: colors.texto },
                headerShadowVisible: false,
                contentStyle: { backgroundColor: colors.fondo },
              }}>
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="(auth)" options={{ headerShown: false }} />
              <Stack.Screen name="oferta/[id]" options={{ title: 'Experiencia' }} />
              <Stack.Screen
                name="oferta/nueva"
                options={{ title: 'Nueva experiencia', presentation: 'modal' }}
              />
              <Stack.Screen name="reserva/[codigo]" options={{ title: 'Detalle de reserva' }} />
              <Stack.Screen name="chat/[id]" options={{ title: 'Conversación' }} />
              <Stack.Screen name="resenas" options={{ title: 'Reseñas de clientes' }} />
              <Stack.Screen name="ajustes/notificaciones" options={{ title: 'Notificaciones' }} />
              <Stack.Screen name="ajustes/pagos" options={{ title: 'Datos de pago' }} />
              <Stack.Screen name="ajustes/ayuda" options={{ title: 'Ayuda y soporte' }} />
              <Stack.Screen name="ajustes/privacidad" options={{ title: 'Privacidad' }} />
            </Stack>
          </StoreProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
