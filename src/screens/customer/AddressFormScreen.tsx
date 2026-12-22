import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Building2,
  ChevronLeft,
  Globe,
  Hash,
  Home,
  Map,
  MapPin,
  Phone,
  User,
} from 'lucide-react-native';
import { useDispatch, useSelector } from 'react-redux';
import AppTextInput from '../../components/common/AppTextInput';
import PrimaryButton from '../../components/common/PrimaryButton';
import {
  createAddress,
  selectAddresses,
  selectIsAddressSaving,
  updateAddress,
} from '../../redux/slices/addressSlice';
import {
  setBillingAddress,
  setShippingAddress,
} from '../../redux/slices/checkoutSlice';
import type { AppDispatch } from '../../redux/store';
import type { AddressInput } from '../../types/api.types';
import type { RootStackParamList } from '../../types';
import { colors, radius, spacing } from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'AddressForm'>;

type FormValues = {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const AddressFormScreen = ({ route, navigation }: Props) => {
  const { mode, addressId } = route.params;
  const dispatch = useDispatch<AppDispatch>();

  const saving = useSelector(selectIsAddressSaving);

  const addresses = useSelector(selectAddresses);
  const existingAddress = addressId
    ? addresses.find(address => address._id === addressId) ?? null
    : null;

  const [form, setForm] = useState<FormValues>(() => ({
    fullName: existingAddress?.fullName ?? '',
    phone: existingAddress?.phone ?? '',
    addressLine: existingAddress?.addressLine ?? '',
    city: existingAddress?.city ?? '',
    state: existingAddress?.state ?? '',
    postalCode: existingAddress?.postalCode ?? '',
    country: existingAddress?.country ?? '',
  }));

  const [errors, setErrors] = useState<FormErrors>({});

  const isEditing = Boolean(addressId);

  const updateField = (key: keyof FormValues) => (value: string) => {
    setForm(current => ({ ...current, [key]: value }));
    setErrors(current =>
      current[key] ? { ...current, [key]: undefined } : current,
    );
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};

    const required: (keyof FormValues)[] = [
      'fullName',
      'phone',
      'addressLine',
      'city',
      'state',
      'postalCode',
      'country',
    ];

    required.forEach(key => {
      if (!form[key].trim()) {
        next[key] = 'This field is required';
      }
    });

    return next;
  };

  const handleSave = async () => {
    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) return;

    const payload: AddressInput = {
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      addressLine: form.addressLine.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      postalCode: form.postalCode.trim(),
      country: form.country.trim(),
    };

    try {
      if (addressId) {
        await dispatch(
          updateAddress({ id: addressId, input: payload }),
        ).unwrap();
        navigation.goBack();
        return;
      }

      const created = await dispatch(createAddress(payload)).unwrap();

      const selected =
        created.find(address => address.addressType === mode) ?? created[0];

      if (!selected) {
        throw new Error('Address was not returned by the server');
      }

      dispatch(
        mode === 'shipping'
          ? setShippingAddress(selected._id)
          : setBillingAddress(selected._id),
      );

      // Checkout sits below AddressList in the stack, so this pops back to it.
      navigation.popTo('Checkout');
    } catch (message) {
      Alert.alert('Could not save address', String(message));
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" />

      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={8}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <ChevronLeft size={22} color={colors.text} />
        </Pressable>

        <Text style={styles.topBarTitle}>
          {isEditing ? 'Edit address' : 'New address'}
        </Text>
      </View>

      <KeyboardAvoidingView
        style={styles.safe}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <AppTextInput
              label="Full name"
              icon={User}
              value={form.fullName}
              onChangeText={updateField('fullName')}
              error={errors.fullName}
              placeholder="John Doe"
              autoCapitalize="words"
              textContentType="name"
            />

            <AppTextInput
              label="Phone"
              icon={Phone}
              value={form.phone}
              onChangeText={updateField('phone')}
              error={errors.phone}
              placeholder="1 555 000 1234"
              keyboardType="phone-pad"
              textContentType="telephoneNumber"
            />

            <AppTextInput
              label="Address"
              icon={Home}
              value={form.addressLine}
              onChangeText={updateField('addressLine')}
              error={errors.addressLine}
              placeholder="123 Main Street"
              textContentType="streetAddressLine1"
            />

            <AppTextInput
              label="City"
              icon={MapPin}
              value={form.city}
              onChangeText={updateField('city')}
              error={errors.city}
              placeholder="New York"
              autoCapitalize="words"
              textContentType="addressCity"
            />

            <AppTextInput
              label="State / Province"
              icon={Map}
              value={form.state}
              onChangeText={updateField('state')}
              error={errors.state}
              placeholder="NY"
              autoCapitalize="words"
              textContentType="addressState"
            />

            <AppTextInput
              label="Postal code"
              icon={Hash}
              value={form.postalCode}
              onChangeText={updateField('postalCode')}
              error={errors.postalCode}
              placeholder="10001"
              autoCapitalize="characters"
              textContentType="postalCode"
            />

            <AppTextInput
              label="Country"
              icon={Globe}
              value={form.country}
              onChangeText={updateField('country')}
              error={errors.country}
              placeholder="United States"
              autoCapitalize="words"
              textContentType="countryName"
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton
            title={isEditing ? 'Save changes' : 'Add address'}
            loading={saving}
            loadingTitle="Saving..."
            onPress={handleSave}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgDark },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.7 },
  topBarTitle: { flex: 1, fontSize: 16, fontWeight: '600', color: colors.text },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: colors.bgDark,
  },
});

export default AddressFormScreen;
