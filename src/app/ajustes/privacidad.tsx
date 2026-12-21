import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Tarjeta, Txt } from '@/components/ui';
import { confirmar } from '@/lib/confirmar';
import { guardarSeguro, leerSeguro } from '@/lib/almacen';
import { API_BASE_URL } from '@/lib/api';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

const SITIO = API_BASE_URL.replace(/\/api\/v1\/?$/, '');
const K_CONSENT = 'bte_consent';

interface Consent {
  analitica: boolean;
  marketing: boolean;
}
const DEFAULT: Consent = { analitica: true, marketing: false };

export default function Privacidad() {
  const [consent, setConsent] = useState<Consent>(DEFAULT);

  useEffect(() => {
    (async () => {
      try {
        const raw = await leerSeguro(K_CONSENT);
        if (raw) setConsent({ ...DEFAULT, ...JSON.parse(raw) });
      } catch {

      }
    })();
  }, []);

  function alternar(k: keyof Consent) {
    setConsent((prev) => {
      const next = { ...prev, [k]: !prev[k] };
      void guardarSeguro(K_CONSENT, JSON.stringify(next));
      return next;
    });
  }

  function eliminarCuenta() {
    confirmar(
      'Eliminar cuenta',
      'Para eliminar tu cuenta y tus datos escríbenos a privacidad@biotour.cl. Procesaremos tu solicitud según la ley 19.628.',
      () => Linking.openURL('mailto:privacidad@biotour.cl?subject=Eliminar%20mi%20cuenta'),
      { aceptar: 'Escribir correo' },
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.fondo }} contentContainerStyle={s.scroll}>
      <Txt v="small" style={{ marginBottom: spacing.md }}>
        Controla cómo usamos tus datos. Tu información de reservas y pagos siempre se trata de forma
        confidencial.
      </Txt>

      <Tarjeta style={{ padding: 0 }}>
        <FilaSwitch
          icono="stats-chart-outline"
          titulo="Analítica de uso"
          detalle="Nos ayuda a mejorar la app con datos anónimos."
          valor={consent.analitica}
          onToggle={() => alternar('analitica')}
        />
        <FilaSwitch
          icono="megaphone-outline"
          titulo="Marketing personalizado"
          detalle="Recibir recomendaciones y campañas según tu actividad."
          valor={consent.marketing}
          onToggle={() => alternar('marketing')}
          ultima
        />
      </Tarjeta>

      <Txt v="h3" style={{ marginTop: spacing.xl, marginBottom: spacing.md }}>
        Documentos
      </Txt>
      <Tarjeta style={{ padding: 0 }}>
        <Enlace
          icono="shield-checkmark-outline"
          texto="Política de privacidad"
          onPress={() => Linking.openURL(`${SITIO}/privacidad`)}
        />
        <Enlace
          icono="document-text-outline"
          texto="Términos para emprendedores"
          onPress={() => Linking.openURL(`${SITIO}/terminos/emprendedores`)}
          ultima
        />
      </Tarjeta>

      <Txt v="h3" style={{ marginTop: spacing.xl, marginBottom: spacing.md }}>
        Tus datos
      </Txt>
      <Tarjeta style={{ padding: 0 }}>
        <Enlace
          icono="trash-outline"
          texto="Eliminar mi cuenta"
          peligro
          onPress={eliminarCuenta}
          ultima
        />
      </Tarjeta>
    </ScrollView>
  );
}

function FilaSwitch({
  icono,
  titulo,
  detalle,
  valor,
  onToggle,
  ultima,
}: {
  icono: keyof typeof Ionicons.glyphMap;
  titulo: string;
  detalle: string;
  valor: boolean;
  onToggle: () => void;
  ultima?: boolean;
}) {
  return (
    <View style={[s.fila, !ultima && s.borde]}>
      <View style={s.icono}>
        <Ionicons name={icono} size={18} color={colors.marca} />
      </View>
      <View style={{ flex: 1 }}>
        <Txt v="bodyStrong">{titulo}</Txt>
        <Txt v="small" style={{ marginTop: 1 }}>
          {detalle}
        </Txt>
      </View>
      <Switch
        value={valor}
        onValueChange={onToggle}
        trackColor={{ true: colors.marca, false: colors.borde }}
        thumbColor={colors.blanco}
      />
    </View>
  );
}

function Enlace({
  icono,
  texto,
  onPress,
  peligro,
  ultima,
}: {
  icono: keyof typeof Ionicons.glyphMap;
  texto: string;
  onPress: () => void;
  peligro?: boolean;
  ultima?: boolean;
}) {
  const color = peligro ? colors.error : colors.texto;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [s.enlace, !ultima && s.borde, pressed && { opacity: 0.6 }]}>
      <Ionicons name={icono} size={20} color={peligro ? colors.error : colors.textoSuave} />
      <Txt v="body" color={color} style={{ flex: 1 }}>
        {texto}
      </Txt>
      <Ionicons name="chevron-forward" size={18} color={colors.textoTenue} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  scroll: { padding: spacing.xl },
  fila: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  borde: { borderBottomWidth: 1, borderBottomColor: colors.bordeSuave },
  icono: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.marcaSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  enlace: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
});
