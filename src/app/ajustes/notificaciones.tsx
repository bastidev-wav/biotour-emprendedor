import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Tarjeta, Txt } from '@/components/ui';
import { guardarSeguro, leerSeguro } from '@/lib/almacen';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/tokens';

const K_PREFS = 'bte_notif_prefs';

interface Prefs {
  reservas: boolean;
  mensajes: boolean;
  resenas: boolean;
  novedades: boolean;
  resumen: boolean;
}

const DEFAULT: Prefs = {
  reservas: true,
  mensajes: true,
  resenas: true,
  novedades: false,
  resumen: true,
};

const ITEMS: { clave: keyof Prefs; icono: keyof typeof Ionicons.glyphMap; titulo: string; detalle: string }[] = [
  { clave: 'reservas', icono: 'calendar-outline', titulo: 'Nuevas reservas', detalle: 'Avísame cuando reciba una solicitud de reserva.' },
  { clave: 'mensajes', icono: 'chatbubble-outline', titulo: 'Mensajes', detalle: 'Notificaciones cuando un cliente me escribe.' },
  { clave: 'resenas', icono: 'star-outline', titulo: 'Reseñas', detalle: 'Cuando un viajero califica una experiencia.' },
  { clave: 'resumen', icono: 'bar-chart-outline', titulo: 'Resumen semanal', detalle: 'Un correo con el desempeño de tu negocio.' },
  { clave: 'novedades', icono: 'megaphone-outline', titulo: 'Novedades BioTour', detalle: 'Consejos, campañas y novedades de la plataforma.' },
];

export default function Notificaciones() {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT);

  useEffect(() => {
    (async () => {
      try {
        const raw = await leerSeguro(K_PREFS);
        if (raw) setPrefs({ ...DEFAULT, ...JSON.parse(raw) });
      } catch {

      }
    })();
  }, []);

  function alternar(clave: keyof Prefs) {
    setPrefs((prev) => {
      const next = { ...prev, [clave]: !prev[clave] };
      void guardarSeguro(K_PREFS, JSON.stringify(next));
      return next;
    });
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.fondo }} contentContainerStyle={s.scroll}>
      <Txt v="small" style={{ marginBottom: spacing.md }}>
        Elige qué avisos quieres recibir en este dispositivo.
      </Txt>
      <Tarjeta style={{ padding: 0 }}>
        {ITEMS.map((it, i) => (
          <View key={it.clave} style={[s.fila, i < ITEMS.length - 1 && s.borde]}>
            <View style={s.icono}>
              <Ionicons name={it.icono} size={18} color={colors.marca} />
            </View>
            <View style={{ flex: 1 }}>
              <Txt v="bodyStrong">{it.titulo}</Txt>
              <Txt v="small" style={{ marginTop: 1 }}>
                {it.detalle}
              </Txt>
            </View>
            <Switch
              value={prefs[it.clave]}
              onValueChange={() => alternar(it.clave)}
              trackColor={{ true: colors.marca, false: colors.borde }}
              thumbColor={colors.blanco}
            />
          </View>
        ))}
      </Tarjeta>
      <Txt v="small" color={colors.textoTenue} style={{ marginTop: spacing.lg, textAlign: 'center' }}>
        Las preferencias se guardan en este dispositivo.
      </Txt>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { padding: spacing.xl },
  fila: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  borde: { borderBottomWidth: 1, borderBottomColor: colors.bordeSuave },
  icono: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.marcaSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
