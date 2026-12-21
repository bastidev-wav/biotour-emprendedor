import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Boton, Insignia, Tarjeta, Txt, Vacio } from '@/components/ui';
import { api } from '@/lib/api';
import { avisar, confirmar } from '@/lib/confirmar';
import { clp, rangoFechas } from '@/lib/format';
import { googleCalendarUrl } from '@/lib/calendario';
import { estiloReserva, reservaPendiente } from '@/lib/estados';
import { useStore } from '@/lib/store';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

export default function DetalleReserva() {
  const { codigo } = useLocalSearchParams<{ codigo: string }>();
  const { reservaPorCodigo, aprobarReserva, rechazarReserva, conversaciones } = useStore();
  const insets = useSafeAreaInsets();
  const [procesando, setProcesando] = useState(false);

  const reserva = reservaPorCodigo(codigo);

  if (!reserva) {
    return (
      <Vacio
        icono={<Ionicons name="alert-circle-outline" size={40} color={colors.textoTenue} />}
        titulo="Reserva no encontrada"
      />
    );
  }

  const est = estiloReserva(reserva.estado, reserva.estado_nombre);
  const pendiente = reservaPendiente(reserva.estado);
  const confirmada = reserva.estado === 'reservada' || reserva.estado === 'completada';
  const cliente = reserva.viajero.nombre ?? 'Viajero';

  function agendarGoogle() {
    const url = googleCalendarUrl({
      titulo: `Reserva BioTour · ${reserva!.oferta.nombre ?? 'Experiencia'}`,
      inicio: reserva!.fecha_inicio,
      fin: reserva!.fecha_fin,
      detalles: `Cliente: ${cliente}\nPersonas: ${reserva!.personas}\nCódigo: ${reserva!.codigo}`,
    });
    if (url) Linking.openURL(url).catch(() => {});
  }

  async function aprobar() {
    setProcesando(true);
    try {
      const msg = await aprobarReserva(reserva!.codigo);
      avisar('Reserva aprobada', msg);
    } catch (e) {
      avisar('No se pudo aprobar', e instanceof Error ? e.message : 'Intenta de nuevo.');
    } finally {
      setProcesando(false);
    }
  }

  function rechazar() {
    confirmar(
      'Rechazar reserva',
      '¿Seguro que quieres rechazar esta solicitud?',
      async () => {
        setProcesando(true);
        try {
          const msg = await rechazarReserva(reserva!.codigo);
          avisar('Reserva rechazada', msg);
        } catch (e) {
          avisar('No se pudo rechazar', e instanceof Error ? e.message : 'Intenta de nuevo.');
        } finally {
          setProcesando(false);
        }
      },
      { aceptar: 'Rechazar', cancelar: 'Volver', destructivo: true },
    );
  }

  async function contactar() {
    try {

      const { conversacion_id } = await api.conversacionDeReserva(reserva!.codigo);
      router.push({ pathname: '/chat/[id]', params: { id: String(conversacion_id), titular: cliente } });
    } catch {

      const conv = conversaciones.find((c) => c.titular === cliente);
      if (conv) router.push(`/chat/${conv.id}`);
      else router.push('/mensajes');
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.fondo }}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}>
        <Tarjeta>
          <View style={s.clienteFila}>
            <Avatar nombre={cliente} tam={54} />
            <View style={{ flex: 1 }}>
              <Txt v="h3">{cliente}</Txt>
              <Txt v="small">Código {reserva.codigo}</Txt>
            </View>
            <Insignia texto={est.texto} color={est.color} fondo={est.fondo} />
          </View>
          {reserva.viajero.telefono || reserva.viajero.email ? (
            <View style={s.contacto}>
              {reserva.viajero.telefono ? (
                <View style={s.contactoItem}>
                  <Ionicons name="call-outline" size={15} color={colors.textoSuave} />
                  <Txt v="small" color={colors.texto}>
                    {reserva.viajero.telefono}
                  </Txt>
                </View>
              ) : null}
              {reserva.viajero.email ? (
                <View style={s.contactoItem}>
                  <Ionicons name="mail-outline" size={15} color={colors.textoSuave} />
                  <Txt v="small" color={colors.texto} numberOfLines={1}>
                    {reserva.viajero.email}
                  </Txt>
                </View>
              ) : null}
            </View>
          ) : null}
        </Tarjeta>

        <Tarjeta style={{ marginTop: spacing.md }}>
          <Txt v="overline" style={{ marginBottom: spacing.sm }}>
            Experiencia
          </Txt>
          <Txt v="bodyStrong" style={{ marginBottom: spacing.md }}>
            {reserva.oferta.nombre ?? 'Experiencia'}
          </Txt>

          <Linea icono="calendar-outline" etiqueta="Fechas" valor={rangoFechas(reserva.fecha_inicio, reserva.fecha_fin)} />
          <Linea icono="people-outline" etiqueta="Personas" valor={`${reserva.personas}`} />
          {reserva.codigo_confirmacion ? (
            <Linea icono="key-outline" etiqueta="Palabra clave" valor={reserva.codigo_confirmacion} />
          ) : null}
          <Linea
            icono="cash-outline"
            etiqueta="Monto total"
            valor={clp(reserva.monto_total)}
            resaltado
            ultima
          />
        </Tarjeta>

        <Boton
          titulo="Enviar mensaje al cliente"
          variante="contorno"
          onPress={contactar}
          icono={<Ionicons name="chatbubble-outline" size={18} color={colors.marca} />}
          style={{ marginTop: spacing.lg }}
        />
        {confirmada ? (
          <Boton
            titulo="Agregar a Google Calendar"
            variante="texto"
            onPress={agendarGoogle}
            icono={<Ionicons name="calendar-outline" size={18} color={colors.marca} />}
            style={{ marginTop: spacing.sm }}
          />
        ) : null}
      </ScrollView>

      {pendiente ? (
        <View style={[s.barra, { paddingBottom: insets.bottom + spacing.md }]}>
          <Boton
            titulo="Rechazar"
            variante="peligro"
            onPress={rechazar}
            disabled={procesando}
            style={{ flex: 1 }}
          />
          <Boton
            titulo="Aprobar"
            variante="exito"
            onPress={aprobar}
            cargando={procesando}
            icono={<Ionicons name="checkmark" size={18} color={colors.blanco} />}
            style={{ flex: 1.3 }}
          />
        </View>
      ) : null}
    </View>
  );
}

function Linea({
  icono,
  etiqueta,
  valor,
  resaltado,
  ultima,
}: {
  icono: keyof typeof Ionicons.glyphMap;
  etiqueta: string;
  valor: string;
  resaltado?: boolean;
  ultima?: boolean;
}) {
  return (
    <View style={[s.linea, !ultima && s.lineaBorde]}>
      <Ionicons name={icono} size={18} color={colors.textoSuave} />
      <Txt v="body" style={{ flex: 1 }}>
        {etiqueta}
      </Txt>
      <Txt
        v="bodyStrong"
        color={resaltado ? colors.marca : colors.texto}
        style={resaltado ? { fontSize: 17 } : undefined}>
        {valor}
      </Txt>
    </View>
  );
}

const s = StyleSheet.create({
  clienteFila: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  contacto: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.bordeSuave,
    gap: spacing.sm,
  },
  contactoItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  linea: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  lineaBorde: { borderBottomWidth: 1, borderBottomColor: colors.bordeSuave },
  barra: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.blanco,
    borderTopWidth: 1,
    borderTopColor: colors.bordeSuave,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
});
