import { router } from 'expo-router';
import { View } from 'react-native';
import { FormOferta } from '@/components/FormOferta';
import type { ArchivoLocal, DatosOferta } from '@/lib/api';
import { useStore } from '@/lib/store';
import { colors } from '@/theme/colors';

export default function NuevaOferta() {
  const { crearOferta } = useStore();

  async function crear(datos: DatosOferta, fotos: ArchivoLocal[]) {
    await crearOferta(datos, fotos);
    router.back();
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.fondo }}>
      <FormOferta onGuardar={crear} textoBoton="Publicar experiencia" />
    </View>
  );
}
