import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/tokens';

export function Buscador({
  valor,
  onCambiar,
  placeholder = 'Buscar…',
}: {
  valor: string;
  onCambiar: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={s.caja}>
      <Ionicons name="search" size={17} color={colors.textoTenue} />
      <TextInput
        value={valor}
        onChangeText={onCambiar}
        placeholder={placeholder}
        placeholderTextColor={colors.textoTenue}
        style={s.input}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
      />
      {valor.length > 0 ? (
        <Pressable onPress={() => onCambiar('')} hitSlop={8}>
          <Ionicons name="close-circle" size={18} color={colors.textoTenue} />
        </Pressable>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  caja: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.blanco,
    borderWidth: 1,
    borderColor: colors.borde,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.md,
  },
  input: {
    flex: 1,
    padding: 0,
    fontFamily: 'Quicksand_500Medium',
    fontSize: 15,
    color: colors.texto,
  },
});
