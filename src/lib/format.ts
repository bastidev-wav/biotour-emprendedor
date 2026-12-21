export function clp(valor: number): string {
  return '$' + Math.round(valor).toLocaleString('es-CL');
}

const MESES = [
  'ene', 'feb', 'mar', 'abr', 'may', 'jun',
  'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
];

export function fechaCorta(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
  if (isNaN(d.getTime())) return '—';
  return `${d.getDate()} ${MESES[d.getMonth()]}`;
}

export function rangoFechas(inicio: string | null, fin: string | null): string {
  if (!inicio) return '—';
  if (!fin || fin === inicio) return fechaCorta(inicio);
  return `${fechaCorta(inicio)} – ${fechaCorta(fin)}`;
}

export function haceRato(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const seg = Math.floor((Date.now() - d.getTime()) / 1000);
  if (seg < 60) return 'ahora';
  const min = Math.floor(seg / 60);
  if (min < 60) return `hace ${min} min`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `hace ${hr} h`;
  const dias = Math.floor(hr / 24);
  if (dias < 7) return `hace ${dias} d`;
  return fechaCorta(iso.slice(0, 10));
}

export function calif(c: { prom: number; n: number } | null | undefined): string {
  if (!c || !c.n || c.prom <= 0) return '—';
  return c.prom.toFixed(1);
}

export function normaliza(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

export function iniciales(nombre: string): string {
  return nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function unidad(u: string | null): string {
  switch (u) {
    case 'persona':
      return 'por persona';
    case 'noche':
      return 'por noche';
    case 'dia':
      return 'por día';
    case 'actividad':
      return 'por actividad';
    case 'grupo':
      return 'por grupo';
    default:
      return u ?? '';
  }
}
