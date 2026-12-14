import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { colors, radius } from '../../theme';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit?: () => void;
  onClear?: () => void;
  placeholder?: string;
}

const SearchBar = ({
  value,
  onChangeText,
  onSubmit,
  onClear,
  placeholder = 'Search',
}: SearchBarProps) => {
  return (
    <View style={styles.field}>
      <View style={styles.icon} pointerEvents="none">
        <Search size={18} color={colors.textSubtle} />
      </View>

      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        placeholder={placeholder}
        placeholderTextColor={colors.textSubtle}
        selectionColor={colors.primary}
        keyboardAppearance="dark"
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel="Search products"
      />

      {value.length > 0 && (
        <Pressable
          style={styles.clear}
          hitSlop={8}
          onPress={onClear}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
        >
          <X size={16} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  field: {
    height: 50,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceInput,
  },
  icon: { position: 'absolute', left: 14 },
  input: {
    flex: 1,
    paddingLeft: 44,
    paddingRight: 44,
    fontSize: 15,
    color: colors.text,
  },
  clear: {
    position: 'absolute',
    right: 14,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default SearchBar;
