import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Boton, Campo, Chip, Insignia, Tarjeta, Txt } from '@/components/ui';
import { guardarSeguro, leerSeguro } from '@/lib/almacen';
import { formatearRut, rutValido } from '@/lib/rut';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/tokens';

const K_PAGO = 'bte_cuenta_pago';

const TIPOS = ['Cuenta Corriente', 'Cuenta Vista', 'Cuenta RUT', 'Ahorro'];

interface CuentaPago {
  banco: string;
  tipo: string;
  numero: string;
  titular: string;
  rut: string;
}

const VACIA: CuentaPago = { banco: '', tipo: TIPOS[0], numero: '', titular: '', rut: '' };

export default function Pagos() {
  const [cuenta, setCuenta] = useState<CuentaPago>(VACIA);
  const [guardada, setGuardada] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await leerSeguro(K_PAGO);
        if (raw) {
          setCuenta({ ...VACIA, ...JSON.parse(raw) });
          setGuardada(true);
        }
      } catch {

      }
    })();
  }, []);

  function set<K extends keyof CuentaPago>(k: K, v: CuentaPago[K]) {
    setCuenta((prev) => ({ ...prev, [k]: v }));
  }

  async function guardar() {
    if (!cuenta.banco.trim() || !cuenta.numero.trim() || !cuenta.titular.trim()) {
      setAviso('Completa banco, número de cuenta y titular.');
      return;
    }
    if (!/^\d{5,20}$/.test(cuenta.numero.replace(/\D/g, ''))) {
      setAviso('El número de cuenta debe tener entre 5 y 20 dígitos.');
      return;
    }
    if (cuenta.rut.trim() && !rutValido(cuenta.rut)) {
      setAviso('El RUT del titular no es válido. Revisa el dígito verificador.');
      return;
    }
    setAviso(null);
    await guardarSeguro(K_PAGO, JSON.stringify(cuenta));
    setGuardada(true);
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.fondo }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.cabecera}>
          <Txt v="small" style={{ flex: 1 }}>
            Cuenta donde BioTour depositará los pagos de tus reservas.
          </Txt>
          {guardada ? (
            <Insignia texto="Guardada" color={colors.exito} fondo={colors.exitoSuave} />
          ) : null}
        </View>

        <Tarjeta style={{ marginBottom: spacing.lg }}>
          <Txt style={s.etiqueta}>Tipo de cuenta</Txt>
          <View style={s.chips}>
            {TIPOS.map((t) => (
              <Chip key={t} texto={t} activo={cuenta.tipo === t} onPress={() => set('tipo', t)} />
            ))}
          </View>

          <Campo
            etiqueta="Banco"
            placeholder="Ej: Banco Estado"
            value={cuenta.banco}
            onChangeText={(v) => set('banco', v)}
          />
          <Campo
            etiqueta="Número de cuenta"
            placeholder="00000000000"
            keyboardType="number-pad"
            value={cuenta.numero}
            onChangeText={(v) => set('numero', v)}
          />
          <Campo
            etiqueta="Titular"
            placeholder="Nombre del titular"
            value={cuenta.titular}
            onChangeText={(v) => set('titular', v)}
          />
          <Campo
            etiqueta="RUT del titular"
            placeholder="12.345.678-9"
            value={cuenta.rut}
            onChangeText={(v) => set('rut', formatearRut(v))}
            autoCapitalize="characters"
            maxLength={12}
            style={{ marginBottom: 0 }}
          />
        </Tarjeta>

        {aviso ? (
          <Txt v="small" color={colors.error} style={{ marginBottom: spacing.md }}>
            {aviso}
          </Txt>
        ) : null}

        <Boton titulo="Guardar cuenta" onPress={guardar} />

        <View style={s.nota}>
          <Ionicons name="lock-closed-outline" size={16} color={colors.textoSuave} />
          <Txt v="small" color={colors.textoSuave} style={{ flex: 1 }}>
            Tus datos bancarios se guardan solo en este dispositivo. BioTour verifica la cuenta antes
            del primer depósito.
          </Txt>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  scroll: { padding: spacing.xl },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  etiqueta: {
    fontFamily: 'Quicksand_600SemiBold',
    fontSize: 13,
    color: colors.textoSuave,
    marginBottom: spacing.sm,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  nota: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.fondoOsc,
    borderRadius: 12,
  },
});
