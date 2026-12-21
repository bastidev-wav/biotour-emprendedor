import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { useStore } from '@/lib/store';
import { colors } from '@/theme/colors';

function Punto() {
  return (
    <View
      style={{
        position: 'absolute',
        top: 2,
        right: -6,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.marca,
      }}
    />
  );
}

export default function TabsLayout() {
  const { resumen, mensajesNoLeidos } = useStore();
  const pendientes = resumen?.reservas_pendientes ?? 0;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.marca,
        tabBarInactiveTintColor: colors.textoTenue,
        tabBarStyle: {
          backgroundColor: colors.blanco,
          borderTopColor: colors.bordeSuave,
          height: 62,
          paddingTop: 6,
          paddingBottom: 8,
        },
        tabBarLabelStyle: { fontFamily: 'Quicksand_600SemiBold', fontSize: 11 },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Panel',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid-outline" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="ofertas"
        options={{
          title: 'Experiencias',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="pricetags-outline" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="reservas"
        options={{
          title: 'Reservas',
          tabBarIcon: ({ color, size }) => (
            <View>
              <Ionicons name="calendar-outline" size={size} color={color as string} />
              {pendientes > 0 ? <Punto /> : null}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="mensajes"
        options={{
          title: 'Mensajes',
          tabBarIcon: ({ color, size }) => (
            <View>
              <Ionicons name="chatbubbles-outline" size={size} color={color as string} />
              {mensajesNoLeidos > 0 ? <Punto /> : null}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="negocio"
        options={{
          title: 'Negocio',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="storefront-outline" size={size} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}
