import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Tarjeta, Txt } from '@/components/ui';
import { API_BASE_URL } from '@/lib/api';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

const SITIO = API_BASE_URL.replace(/\/api\/v1\/?$/, '');
const EMAIL = 'soporte@biotour.cl';

const FAQS: { p: string; r: string }[] = [
  {
    p: '¿Cómo apruebo una reserva?',
    r: 'En la pestaña Reservas abre la solicitud pendiente y toca “Aprobar”. El viajero recibe la confirmación y un plazo para pagar.',
  },
  {
    p: '¿Cómo publico una experiencia?',
    r: 'Desde el Panel o la pestaña Experiencias toca “Publicar”, completa los datos y guarda. Aparecerá en el buscador de inmediato.',
  },
  {
    p: '¿Cuándo recibo los pagos?',
    r: 'BioTour transfiere a la cuenta registrada en “Datos de pago” una vez que la reserva se completa, según el plazo de tu plan.',
  },
  {
    p: '¿Puedo pausar una experiencia?',
    r: 'Sí. Entra al detalle de la experiencia y toca “Pausar”: dejará de mostrarse en el buscador sin perder su información.',
  },
];

export default function Ayuda() {
  const [abierta, setAbierta] = useState<number | null>(0);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.fondo }} contentContainerStyle={s.scroll}>
      <Txt v="h3" style={{ marginBottom: spacing.md }}>
        Preguntas frecuentes
      </Txt>
      <Tarjeta style={{ padding: 0 }}>
        {FAQS.map((f, i) => {
          const open = abierta === i;
          return (
            <Pressable
              key={f.p}
              onPress={() => setAbierta(open ? null : i)}
              style={[s.faq, i < FAQS.length - 1 && s.borde]}>
              <View style={s.faqTop}>
                <Txt v="bodyStrong" style={{ flex: 1 }}>
                  {f.p}
                </Txt>
                <Ionicons
                  name={open ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={colors.textoTenue}
                />
              </View>
              {open ? (
                <Txt v="small" style={{ marginTop: spacing.sm }}>
                  {f.r}
                </Txt>
              ) : null}
            </Pressable>
          );
        })}
      </Tarjeta>

      <Txt v="h3" style={{ marginTop: spacing.xl, marginBottom: spacing.md }}>
        Contáctanos
      </Txt>
      <Tarjeta style={{ padding: 0 }}>
        <Contacto
          icono="mail-outline"
          texto="Escríbenos un correo"
          detalle={EMAIL}
          onPress={() => Linking.openURL(`mailto:${EMAIL}`)}
        />
        <Contacto
          icono="logo-whatsapp"
          texto="WhatsApp de soporte"
          detalle="+56 9 1234 5678"
          onPress={() => Linking.openURL('https://wa.me/56912345678')}
        />
        <Contacto
          icono="help-buoy-outline"
          texto="Centro de ayuda"
          detalle="Guías para emprendedores"
          onPress={() => Linking.openURL(`${SITIO}/suma-tu-negocio`)}
          ultima
        />
      </Tarjeta>
    </ScrollView>
  );
}

function Contacto({
  icono,
  texto,
  detalle,
  onPress,
  ultima,
}: {
  icono: keyof typeof Ionicons.glyphMap;
  texto: string;
  detalle: string;
  onPress: () => void;
  ultima?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [s.contacto, !ultima && s.borde, pressed && { opacity: 0.6 }]}>
      <View style={s.icono}>
        <Ionicons name={icono} size={18} color={colors.marca} />
      </View>
      <View style={{ flex: 1 }}>
        <Txt v="bodyStrong">{texto}</Txt>
        <Txt v="small" style={{ marginTop: 1 }}>
          {detalle}
        </Txt>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textoTenue} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  scroll: { padding: spacing.xl },
  faq: { padding: spacing.lg },
  faqTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  borde: { borderBottomWidth: 1, borderBottomColor: colors.bordeSuave },
  contacto: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  icono: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.marcaSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
