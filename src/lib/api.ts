import Constants from 'expo-constants';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';
import type {
  Calificacion,
  Catalogos,
  Conversacion,
  Hilo,
  Meta,
  Oferta,
  Perfil,
  Resena,
  Reserva,
  Resumen,
  Sesion,
  Usuario,
} from './types';

const API_REMOTA: string =
  (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ??
  'https://biotourchile.cl/api/v1';

export const API_BASE_URL: string =
  Platform.OS === 'web' && __DEV__ ? 'http://localhost:8788/api/v1' : API_REMOTA;

export class ApiError extends Error {
  codigo: string;
  http: number;
  detalles?: Record<string, string>;
  constructor(codigo: string, mensaje: string, http: number, detalles?: Record<string, string>) {
    super(mensaje);
    this.name = 'ApiError';
    this.codigo = codigo;
    this.http = http;
    this.detalles = detalles;
  }
}

let accessToken: string | null = null;
let refreshToken: string | null = null;
let onTokens: ((access: string, refresh: string) => void) | null = null;
let onLogout: (() => void) | null = null;

export function configurarTokens(access: string | null, refresh: string | null) {
  accessToken = access;
  refreshToken = refresh;
}

export function registrarCallbacks(cbs: {
  onTokens?: (access: string, refresh: string) => void;
  onLogout?: () => void;
}) {
  onTokens = cbs.onTokens ?? null;
  onLogout = cbs.onLogout ?? null;
}

function qs(query?: Record<string, string | number | undefined | null>): string {
  if (!query) return '';
  const p = new URLSearchParams();
  Object.entries(query).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.append(k, String(v));
  });
  const s = p.toString();
  return s ? `?${s}` : '';
}

interface Opciones {
  query?: Record<string, string | number | undefined | null>;
  body?: unknown;
  form?: FormData;
  auth?: boolean;
  _reintento?: boolean;
}

async function crudo<T>(
  metodo: string,
  ruta: string,
  opts: Opciones = {},
): Promise<{ data: T; meta?: Meta }> {
  const { query, body, form, auth = true } = opts;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;

  let payload: BodyInit | undefined;
  if (form) {
    payload = form;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let resp: Response;
  try {
    resp = await fetch(`${API_BASE_URL}/${ruta}${qs(query)}`, { method: metodo, headers, body: payload });
  } catch {
    throw new ApiError('red', 'No se pudo conectar con BioTour. Revisa tu conexión.', 0);
  }

  if (resp.status === 401 && auth && !opts._reintento && refreshToken) {
    const ok = await refrescar();
    if (ok) return crudo<T>(metodo, ruta, { ...opts, _reintento: true });
    onLogout?.();
    throw new ApiError('sesion_expirada', 'Tu sesión expiró. Vuelve a ingresar.', 401);
  }

  let json: any = null;
  try {
    json = await resp.json();
  } catch {

  }

  if (!resp.ok || (json && json.ok === false)) {
    const e = json?.error ?? {};
    throw new ApiError(e.codigo ?? 'error', e.mensaje ?? 'Ocurrió un error.', resp.status, e.detalles);
  }

  return { data: json?.data as T, meta: json?.meta as Meta | undefined };
}

async function refrescar(): Promise<boolean> {
  if (!refreshToken) return false;
  try {
    const resp = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    const json = await resp.json();
    if (!resp.ok || json?.ok === false) return false;
    accessToken = json.data.access_token;
    refreshToken = json.data.refresh_token;
    onTokens?.(accessToken!, refreshToken!);
    return true;
  } catch {
    return false;
  }
}

async function get<T>(ruta: string, query?: Opciones['query'], auth = true) {
  return crudo<T>('GET', ruta, { query, auth });
}
async function post<T>(ruta: string, body?: unknown, auth = true) {
  return (await crudo<T>('POST', ruta, { body, auth })).data;
}
async function put<T>(ruta: string, body?: unknown) {
  return (await crudo<T>('PUT', ruta, { body })).data;
}
async function del<T>(ruta: string, body?: unknown) {
  return (await crudo<T>('DELETE', ruta, { body })).data;
}

export interface DatosOferta {
  nombre: string;
  descripcion: string;
  precio_base: number;
  capacidad: number;
  unidad_precio: string;
  categoria_id?: number;
  comuna_id?: number;

  etiquetas?: number[];
}

export interface ArchivoLocal {
  uri: string;
  nombre?: string;
  tipo?: string;
}

async function anexarArchivo(form: FormData, campo: string, a: ArchivoLocal): Promise<void> {
  const nombre = a.nombre ?? 'archivo.jpg';
  if (Platform.OS === 'web') {
    const blob = await fetch(a.uri).then((r) => r.blob());
    form.append(campo, blob, nombre);
  } else {
    form.append(campo, { uri: a.uri, name: nombre, type: a.tipo ?? 'image/jpeg' } as unknown as Blob);
  }
}

async function subirFotoNativa(ruta: string, a: ArchivoLocal): Promise<void> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  const res = await FileSystem.uploadAsync(`${API_BASE_URL}/${ruta}`, a.uri, {
    httpMethod: 'POST',
    uploadType: FileSystem.FileSystemUploadType.MULTIPART,
    fieldName: 'fotos[]',
    mimeType: a.tipo ?? 'image/jpeg',
    headers,
  });
  if (res.status < 200 || res.status >= 300) {
    throw new ApiError('subida_foto', 'No se pudo subir la foto.', res.status);
  }
}

export const api = {

  async login(email: string, password: string): Promise<Sesion> {
    return post<Sesion>('auth/login', { email, password }, false);
  },
  async logout(): Promise<void> {
    try {
      if (refreshToken) await post('auth/logout', { refresh_token: refreshToken }, false);
    } catch {

    }
  },
  async me(): Promise<Usuario> {
    return (await get<Usuario>('auth/me')).data;
  },

  async resumen(): Promise<Resumen> {
    return (await get<Resumen>('emprendedor/resumen')).data;
  },
  async catalogos(): Promise<Catalogos> {
    return (await get<Catalogos>('emprendedor/catalogos')).data;
  },

  async resenas(): Promise<{ calificacion: Calificacion; items: Resena[] }> {
    return (await get<{ calificacion: Calificacion; items: Resena[] }>('emprendedor/resenas')).data;
  },
  async perfil(): Promise<Perfil> {
    return (await get<Perfil>('emprendedor/perfil')).data;
  },

  async registrarDispositivo(token: string, plataforma?: string): Promise<void> {
    await post('emprendedor/dispositivo', { token, plataforma });
  },

  async eliminarDispositivo(token: string): Promise<void> {
    await del('emprendedor/dispositivo', { token });
  },
  async actualizarPerfil(datos: Record<string, unknown>): Promise<{ perfil: Perfil; mensaje: string }> {
    return put('emprendedor/perfil', datos);
  },

  async ofertas(): Promise<Oferta[]> {
    return (await get<Oferta[]>('emprendedor/ofertas')).data;
  },
  async oferta(id: number): Promise<Oferta> {
    return (await get<Oferta>(`emprendedor/ofertas/${id}`)).data;
  },
  async crearOferta(
    datos: DatosOferta,
    fotos?: ArchivoLocal[],
  ): Promise<{ oferta: Oferta | null; mensaje: string }> {

    const res = await post<{ oferta: Oferta | null; mensaje: string }>('emprendedor/ofertas', datos);
    const oferta = res?.oferta ?? null;
    if (oferta?.id && fotos && fotos.length > 0) {
      try {
        await this.subirFotosOferta(oferta.id, fotos);
        const completa = await this.oferta(oferta.id);
        return { oferta: completa, mensaje: res.mensaje };
      } catch (e) {

        if (__DEV__) console.warn('No se pudieron subir las fotos al crear la oferta:', e);
      }
    }
    return res;
  },
  async actualizarOferta(id: number, datos: Partial<DatosOferta>): Promise<{ oferta: Oferta; mensaje: string }> {
    return put(`emprendedor/ofertas/${id}`, datos);
  },

  async subirFotosOferta(id: number, fotos: ArchivoLocal[]): Promise<{ fotos: number; mensaje: string }> {
    const ruta = `emprendedor/ofertas/${id}/fotos`;
    if (Platform.OS !== 'web') {

      let subidas = 0;
      for (const f of fotos) {
        await subirFotoNativa(ruta, f);
        subidas++;
      }
      return { fotos: subidas, mensaje: `Se subieron ${subidas} foto(s).` };
    }
    const form = new FormData();
    for (const f of fotos) await anexarArchivo(form, 'fotos[]', f);
    return (await crudo<{ fotos: number; mensaje: string }>('POST', ruta, { form })).data;
  },
  async pausarOferta(id: number): Promise<{ id: number; estado: string; mensaje: string }> {
    return post(`emprendedor/ofertas/${id}/pausar`);
  },
  async activarOferta(id: number): Promise<{ id: number; estado: string; mensaje: string }> {
    return post(`emprendedor/ofertas/${id}/activar`);
  },

  async reservas(estado?: string): Promise<{ data: Reserva[]; meta?: Meta }> {
    return get<Reserva[]>('emprendedor/reservas', estado ? { estado } : undefined);
  },
  async reserva(codigo: string): Promise<Reserva> {
    return (await get<Reserva>(`emprendedor/reservas/${codigo}`)).data;
  },
  async aprobarReserva(codigo: string): Promise<{ codigo: string; estado: string; mensaje: string }> {
    return post(`emprendedor/reservas/${codigo}/aprobar`);
  },
  async rechazarReserva(codigo: string): Promise<{ codigo: string; estado: string; mensaje: string }> {
    return post(`emprendedor/reservas/${codigo}/rechazar`);
  },

  async conversacionDeReserva(codigo: string): Promise<{ conversacion_id: number }> {
    return post(`emprendedor/reservas/${codigo}/conversacion`);
  },

  async conversaciones(): Promise<Conversacion[]> {
    return (await get<Conversacion[]>('conversaciones')).data;
  },
  async conversacion(id: number): Promise<Hilo> {
    return (await get<Hilo>(`conversaciones/${id}`)).data;
  },
  async enviarMensaje(
    id: number,
    cuerpo: string,
    imagen?: ArchivoLocal | null,
  ): Promise<{ mensaje: string }> {
    if (imagen?.uri) {
      const form = new FormData();
      if (cuerpo) form.append('cuerpo', cuerpo);
      await anexarArchivo(form, 'adjunto', imagen);
      return (await crudo<{ mensaje: string }>('POST', `conversaciones/${id}/mensajes`, { form })).data;
    }
    return post(`conversaciones/${id}/mensajes`, { cuerpo });
  },

  async ping(): Promise<unknown> {
    return (await get('ping', undefined, false)).data;
  },
};
