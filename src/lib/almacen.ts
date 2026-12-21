import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const esWeb = Platform.OS === 'web';

export async function guardarSeguro(clave: string, valor: string): Promise<void> {
  try {
    if (esWeb) {
      globalThis.localStorage?.setItem(clave, valor);
    } else {
      await SecureStore.setItemAsync(clave, valor);
    }
  } catch {

  }
}

export async function leerSeguro(clave: string): Promise<string | null> {
  try {
    if (esWeb) {
      return globalThis.localStorage?.getItem(clave) ?? null;
    }
    return await SecureStore.getItemAsync(clave);
  } catch {
    return null;
  }
}

export async function borrarSeguro(clave: string): Promise<void> {
  try {
    if (esWeb) {
      globalThis.localStorage?.removeItem(clave);
    } else {
      await SecureStore.deleteItemAsync(clave);
    }
  } catch {

  }
}
