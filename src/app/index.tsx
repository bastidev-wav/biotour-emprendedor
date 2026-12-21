import { Redirect } from 'expo-router';
import { View } from 'react-native';
import { useAuth } from '@/lib/auth';
import { colors } from '@/theme/colors';
import { Cargando } from '@/components/ui';

export default function Index() {
  const { cargando, autenticado } = useAuth();

  if (cargando) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.fondo }}>
        <Cargando />
      </View>
    );
  }

  return <Redirect href={autenticado ? '/(tabs)' : '/(auth)/login'} />;
}
