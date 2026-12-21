import { Alert, Platform } from 'react-native';

export function confirmar(
  titulo: string,
  mensaje: string,
  onAceptar: () => void,
  opts?: { aceptar?: string; cancelar?: string; destructivo?: boolean },
): void {
  const aceptar = opts?.aceptar ?? 'Aceptar';
  if (Platform.OS === 'web') {
    const ok = globalThis.confirm?.(`${titulo}\n\n${mensaje}`);
    if (ok) onAceptar();
    return;
  }
  Alert.alert(titulo, mensaje, [
    { text: opts?.cancelar ?? 'Cancelar', style: 'cancel' },
    { text: aceptar, style: opts?.destructivo ? 'destructive' : 'default', onPress: onAceptar },
  ]);
}

export function avisar(titulo: string, mensaje?: string): void {
  if (Platform.OS === 'web') {
    globalThis.alert?.(mensaje ? `${titulo}\n\n${mensaje}` : titulo);
    return;
  }
  Alert.alert(titulo, mensaje);
}
