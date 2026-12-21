function soloFecha(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso.slice(0, 10) + 'T00:00:00');
  if (isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}${m}${day}`;
}

function sumarDia(yyyymmdd: string, dias = 1): string {
  const y = Number(yyyymmdd.slice(0, 4));
  const m = Number(yyyymmdd.slice(4, 6)) - 1;
  const d = Number(yyyymmdd.slice(6, 8));
  const fecha = new Date(y, m, d + dias);
  const yy = fecha.getFullYear();
  const mm = String(fecha.getMonth() + 1).padStart(2, '0');
  const dd = String(fecha.getDate()).padStart(2, '0');
  return `${yy}${mm}${dd}`;
}

export function googleCalendarUrl(opts: {
  titulo: string;
  inicio: string | null;
  fin: string | null;
  detalles?: string;
  lugar?: string;
}): string | null {
  const ini = soloFecha(opts.inicio);
  if (!ini) return null;
  const finBase = soloFecha(opts.fin) ?? ini;

  const fin = sumarDia(finBase, 1);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: opts.titulo,
    dates: `${ini}/${fin}`,
  });
  if (opts.detalles) params.append('details', opts.detalles);
  if (opts.lugar) params.append('location', opts.lugar);

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
