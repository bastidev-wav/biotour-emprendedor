import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';
import { borrarSeguro, guardarSeguro, leerSeguro } from './almacen';
import { api } from './api';

const K_TOKEN = 'bte_push_token';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function projectId(): string | undefined {
  return (
    Constants?.expoConfig?.extra?.eas?.projectId ??
    (Constants as any)?.easConfig?.projectId ??
    undefined
  );
}

async function obtenerToken(): Promise<string | null> {
  if (Platform.OS === 'web' || !Device.isDevice) return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Avisos de BioTour',
      importance: AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#f94a27',
    });
  }

  const { status: actual } = await Notifications.getPermissionsAsync();
  let estado = actual;
  if (estado !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    estado = status;
  }
  if (estado !== 'granted') return null;

  const pid = projectId();
  if (!pid) {
    console.warn('[push] Falta extra.eas.projectId en app.json. Corre `eas init` para habilitar push.');
    return null;
  }

  try {
    const r = await Notifications.getExpoPushTokenAsync({ projectId: pid });
    return r.data;
  } catch (e) {
    console.warn('[push] no se pudo obtener el token:', e);
    return null;
  }
}

export async function sincronizarPush(): Promise<void> {
  try {
    const token = await obtenerToken();
    if (!token) return;
    await guardarSeguro(K_TOKEN, token);
    await api.registrarDispositivo(token, Platform.OS);
  } catch (e) {
    console.warn('[push] sincronizar falló:', e);
  }
}

export async function limpiarPush(): Promise<void> {
  try {
    const token = await leerSeguro(K_TOKEN);
    if (token) {
      await api.eliminarDispositivo(token).catch(() => {});
      await borrarSeguro(K_TOKEN);
    }
  } catch {

  }
}

export type DatosNotificacion = Record<string, unknown>;

export function alTocarNotificacion(manejar: (data: DatosNotificacion) => void): () => void {
  const sub = Notifications.addNotificationResponseReceivedListener((resp) => {
    manejar((resp.notification.request.content.data ?? {}) as DatosNotificacion);
  });
  return () => sub.remove();
}

export async function respuestaInicial(): Promise<DatosNotificacion | null> {
  try {
    const resp = await Notifications.getLastNotificationResponseAsync();
    return resp ? ((resp.notification.request.content.data ?? {}) as DatosNotificacion) : null;
  } catch {
    return null;
  }
}
