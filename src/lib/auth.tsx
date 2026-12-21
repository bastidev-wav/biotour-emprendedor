import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { borrarSeguro, guardarSeguro, leerSeguro } from './almacen';
import { api, ApiError, configurarTokens, registrarCallbacks } from './api';
import { limpiarPush, sincronizarPush } from './push';
import type { Sesion, Usuario } from './types';

const K_ACCESS = 'bte_access';
const K_REFRESH = 'bte_refresh';
const K_USUARIO = 'bte_usuario';

export class RolInvalidoError extends Error {
  constructor() {
    super('Esta cuenta no es un emprendimiento. Usa la app de viajeros de BioTour.');
    this.name = 'RolInvalidoError';
  }
}

interface AuthCtx {
  cargando: boolean;
  usuario: Usuario | null;
  autenticado: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refrescarUsuario: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

const guardar = guardarSeguro;
const borrar = borrarSeguro;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [cargando, setCargando] = useState(true);
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  const aplicarSesion = useCallback(async (s: Sesion) => {
    configurarTokens(s.access_token, s.refresh_token);
    setUsuario(s.usuario);
    await guardar(K_ACCESS, s.access_token);
    await guardar(K_REFRESH, s.refresh_token);
    await guardar(K_USUARIO, JSON.stringify(s.usuario));

    void sincronizarPush();
  }, []);

  const cerrarLocal = useCallback(async () => {
    configurarTokens(null, null);
    setUsuario(null);
    await borrar(K_ACCESS);
    await borrar(K_REFRESH);
    await borrar(K_USUARIO);
  }, []);

  useEffect(() => {
    registrarCallbacks({
      onTokens: (access, refresh) => {
        void guardar(K_ACCESS, access);
        void guardar(K_REFRESH, refresh);
      },
      onLogout: () => {
        void cerrarLocal();
      },
    });
  }, [cerrarLocal]);

  useEffect(() => {
    (async () => {
      try {
        const [access, refresh, usuarioStr] = await Promise.all([
          leerSeguro(K_ACCESS),
          leerSeguro(K_REFRESH),
          leerSeguro(K_USUARIO),
        ]);
        if (access && refresh) {
          configurarTokens(access, refresh);
          if (usuarioStr) setUsuario(JSON.parse(usuarioStr) as Usuario);
          try {
            const u = await api.me();
            if (u.rol !== 'pyme') {
              await cerrarLocal();
            } else {
              setUsuario(u);
              await guardar(K_USUARIO, JSON.stringify(u));
            }
          } catch (e) {
            if (e instanceof ApiError && e.http === 401) await cerrarLocal();
          }
        }
      } finally {
        setCargando(false);
      }
    })();
  }, [cerrarLocal]);

  const login = useCallback(
    async (email: string, password: string) => {
      const s = await api.login(email, password);
      if (s.usuario.rol !== 'pyme') {

        configurarTokens(null, null);
        throw new RolInvalidoError();
      }
      await aplicarSesion(s);
    },
    [aplicarSesion],
  );

  const logout = useCallback(async () => {
    await limpiarPush();
    await api.logout();
    await cerrarLocal();
  }, [cerrarLocal]);

  const refrescarUsuario = useCallback(async () => {
    try {
      const u = await api.me();
      setUsuario(u);
      await guardar(K_USUARIO, JSON.stringify(u));
    } catch {

    }
  }, []);

  const valor = useMemo<AuthCtx>(
    () => ({ cargando, usuario, autenticado: !!usuario, login, logout, refrescarUsuario }),
    [cargando, usuario, login, logout, refrescarUsuario],
  );

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
