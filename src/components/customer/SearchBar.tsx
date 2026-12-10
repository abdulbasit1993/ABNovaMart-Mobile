import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Search } from 'lucide-react-native';
import { colors, radius } from '../../theme';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

const SearchBar = ({
  value,
  onChangeText,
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
        placeholder={placeholder}
        placeholderTextColor={colors.textSubtle}
        selectionColor={colors.primary}
        keyboardAppearance="dark"
        returnKeyType="search"
      />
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
    paddingRight: 16,
    fontSize: 15,
    color: colors.text,
  },
});

export default SearchBar;
