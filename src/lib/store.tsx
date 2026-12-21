import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, ApiError, type ArchivoLocal, type DatosOferta } from './api';
import { useAuth } from './auth';
import type {
  Catalogos,
  Conversacion,
  Oferta,
  Perfil,
  Reserva,
  Resumen,
} from './types';

interface Store {
  cargando: boolean;
  error: string | null;
  resumen: Resumen | null;
  perfil: Perfil | null;
  catalogos: Catalogos | null;
  ofertas: Oferta[];
  reservas: Reserva[];
  conversaciones: Conversacion[];
  mensajesNoLeidos: number;

  recargar: () => Promise<void>;

  ofertaPorId: (id: number) => Oferta | undefined;
  crearOferta: (datos: DatosOferta, fotos?: ArchivoLocal[]) => Promise<void>;
  actualizarOferta: (id: number, datos: Partial<DatosOferta>) => Promise<void>;
  subirFotosOferta: (id: number, fotos: ArchivoLocal[]) => Promise<void>;
  pausarOferta: (id: number) => Promise<void>;
  activarOferta: (id: number) => Promise<void>;

  reservaPorCodigo: (codigo: string) => Reserva | undefined;
  aprobarReserva: (codigo: string) => Promise<string>;
  rechazarReserva: (codigo: string) => Promise<string>;

  actualizarPerfil: (datos: Record<string, unknown>) => Promise<void>;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { autenticado } = useAuth();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [catalogos, setCatalogos] = useState<Catalogos | null>(null);
  const [ofertas, setOfertas] = useState<Oferta[]>([]);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [conversaciones, setConversaciones] = useState<Conversacion[]>([]);

  const recargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const [res, ofs, rvs, convs, perf, cats] = await Promise.all([
        api.resumen().catch(() => null),
        api.ofertas().catch(() => [] as Oferta[]),
        api.reservas().then((r) => r.data).catch(() => [] as Reserva[]),
        api.conversaciones().catch(() => [] as Conversacion[]),
        api.perfil().catch(() => null),
        api.catalogos().catch(() => null),
      ]);
      setResumen(res);
      setOfertas(ofs);
      setReservas(rvs);
      setConversaciones(convs);
      setPerfil(perf);
      setCatalogos(cats);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudieron cargar tus datos.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (autenticado) {
      void recargar();
    } else {
      setResumen(null);
      setPerfil(null);
      setCatalogos(null);
      setOfertas([]);
      setReservas([]);
      setConversaciones([]);
    }

  }, [autenticado, recargar]);

  const ofertaPorId = useCallback((id: number) => ofertas.find((o) => o.id === id), [ofertas]);
  const reservaPorCodigo = useCallback(
    (codigo: string) => reservas.find((r) => r.codigo === codigo),
    [reservas],
  );

  const crearOferta = useCallback(async (datos: DatosOferta, fotos?: ArchivoLocal[]) => {
    const { oferta } = await api.crearOferta(datos, fotos);
    if (oferta) setOfertas((prev) => [oferta, ...prev]);
    void api.resumen().then(setResumen).catch(() => {});
  }, []);

  const actualizarOferta = useCallback(async (id: number, datos: Partial<DatosOferta>) => {
    const { oferta } = await api.actualizarOferta(id, datos);
    setOfertas((prev) => prev.map((o) => (o.id === id ? oferta : o)));
  }, []);

  const subirFotosOferta = useCallback(async (id: number, fotos: ArchivoLocal[]) => {
    await api.subirFotosOferta(id, fotos);

    try {
      const actualizada = await api.oferta(id);
      setOfertas((prev) => prev.map((o) => (o.id === id ? actualizada : o)));
    } catch {

    }
  }, []);

  const pausarOferta = useCallback(async (id: number) => {
    await api.pausarOferta(id);
    const o = await api.oferta(id).catch(() => null);
    if (o) setOfertas((prev) => prev.map((x) => (x.id === id ? o : x)));
  }, []);

  const activarOferta = useCallback(async (id: number) => {
    await api.activarOferta(id);
    const o = await api.oferta(id).catch(() => null);
    if (o) setOfertas((prev) => prev.map((x) => (x.id === id ? o : x)));
  }, []);

  const aplicarReserva = useCallback(async (codigo: string) => {
    const r = await api.reserva(codigo).catch(() => null);
    if (r) setReservas((prev) => prev.map((x) => (x.codigo === codigo ? r : x)));
    void api.resumen().then(setResumen).catch(() => {});
  }, []);

  const aprobarReserva = useCallback(
    async (codigo: string) => {
      const res = await api.aprobarReserva(codigo);
      await aplicarReserva(codigo);
      return res.mensaje;
    },
    [aplicarReserva],
  );

  const rechazarReserva = useCallback(
    async (codigo: string) => {
      const res = await api.rechazarReserva(codigo);
      await aplicarReserva(codigo);
      return res.mensaje;
    },
    [aplicarReserva],
  );

  const actualizarPerfil = useCallback(async (datos: Record<string, unknown>) => {
    const { perfil: p } = await api.actualizarPerfil(datos);
    setPerfil(p);
  }, []);

  const mensajesNoLeidos = useMemo(
    () => conversaciones.reduce((s, c) => s + (c.no_leidos ?? 0), 0),
    [conversaciones],
  );

  const valor = useMemo<Store>(
    () => ({
      cargando,
      error,
      resumen,
      perfil,
      catalogos,
      ofertas,
      reservas,
      conversaciones,
      mensajesNoLeidos,
      recargar,
      ofertaPorId,
      crearOferta,
      actualizarOferta,
      subirFotosOferta,
      pausarOferta,
      activarOferta,
      reservaPorCodigo,
      aprobarReserva,
      rechazarReserva,
      actualizarPerfil,
    }),
    [
      cargando,
      error,
      resumen,
      perfil,
      catalogos,
      ofertas,
      reservas,
      conversaciones,
      mensajesNoLeidos,
      recargar,
      ofertaPorId,
      crearOferta,
      actualizarOferta,
      subirFotosOferta,
      pausarOferta,
      activarOferta,
      reservaPorCodigo,
      aprobarReserva,
      rechazarReserva,
      actualizarPerfil,
    ],
  );

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useStore debe usarse dentro de <StoreProvider>');
  return ctx;
}
