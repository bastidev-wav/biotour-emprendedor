export type Rol = 'viajero' | 'pyme' | 'admin';

export interface Usuario {
  id: number;
  nombre: string;
  apellidos: string;
  email: string;
  rol: Rol;
  telefono: string | null;
  avatar: string | null;
  pyme_id: number | null;
}

export interface Sesion {
  access_token: string;
  refresh_token: string;
  token_type: 'Bearer';
  expires_in: number;
  usuario: Usuario;
}

export interface Calificacion {
  prom: number;
  n: number;
}

export interface Resumen {
  emprendimiento: string;
  plan: string | null;
  reservas_pendientes: number;
  ofertas_publicadas: number;
  ventas_concretadas: number;
  monto_vendido: number;
  ticket_promedio: number;
  calificacion: Calificacion | null;
}

export interface Resena {
  id: number;
  estrellas: number;
  comentario: string | null;
  autor: string | null;
  oferta: string | null;
  creada_en: string | null;
}

export type EstadoOfertaCod = 'publicada' | 'inactiva' | 'borrador' | string;

export interface Oferta {
  id: number;
  slug: string | null;
  nombre: string;
  descripcion: string;
  precio: number;
  unidad_precio: 'noche' | 'persona' | 'dia' | 'actividad' | string;
  capacidad: number;
  disponible: boolean;
  comuna: string | null;
  comuna_id: number | null;
  categoria: string | null;
  categoria_id: number | null;
  estado: { codigo: EstadoOfertaCod | null; nombre: string | null };
  imagen: string | null;
  creado_en: string | null;

  imagenes?: string[];
  etiqueta_ids?: number[];
}

export type EstadoReservaCod =
  | 'pendiente'
  | 'por_validar'
  | 'reservada'
  | 'completada'
  | 'cancelada'
  | string;

export interface Reserva {
  codigo: string;
  estado: EstadoReservaCod | null;
  estado_nombre: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  personas: number;
  monto_total: number;
  codigo_confirmacion: string | null;
  expira_en: string | null;
  creado_en: string | null;
  oferta: { id: number | null; nombre: string | null };
  viajero: { nombre: string | null; email: string | null; telefono: string | null };
}

export interface Perfil {
  id: number;
  nombre_fantasia: string;
  razon_social: string | null;
  descripcion: string;
  comuna: string | null;
  comuna_id: number | null;
  region: string | null;
  direccion: string | null;
  telefono_contacto: string | null;
  web: string | null;
  logo: string | null;
  plan: string | null;
  plan_slug: string | null;
  calificacion?: Calificacion | null;
}

export interface Comuna {
  id: number;
  nombre: string;
}
export interface Categoria {
  id: number;
  nombre: string;
  slug: string;
  icono: string | null;
}
export interface Etiqueta {
  id: number;
  nombre: string;
}

export interface Catalogos {
  comunas: Comuna[];
  categorias: Categoria[];
  etiquetas: Etiqueta[];
  unidades: string[];
}

export interface Conversacion {
  id: number;
  titular: string;
  oferta: string | null;
  asunto: string | null;
  ultimo: string;
  ultimo_en: string | null;
  no_leidos: number;
  actualizada_en: string | null;
}

export interface Mensaje {
  id: number;
  cuerpo: string;
  adjunto: string | null;
  mio: boolean;
  autor: string | null;
  leido: boolean;
  creado_en: string;
}

export interface Hilo {
  conversacion_id: number;
  asunto: string | null;
  mensajes: Mensaje[];
}

export interface Meta {
  total?: number;
  pendientes?: number;
  filtro?: string;
  pagina?: number;
  por_pagina?: number;
  total_paginas?: number;
}
