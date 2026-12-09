export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface SignupFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export type SignupErrors = Partial<Record<keyof SignupFormValues, string>>;

export function validateSignup(values: SignupFormValues) {
  const errors: SignupErrors = {};

  const firstName = values.firstName.trim();
  const lastName = values.lastName.trim();
  const email = values.email.trim().toLowerCase();
  const phone = values.phone.trim();

  if (!firstName) errors.firstName = 'First name is required';
  if (!lastName) errors.lastName = 'Last name is required';

  if (!email) errors.email = 'Email is required';
  else if (!EMAIL_REGEX.test(email))
    errors.email = 'Please provide a valid email address';

  // Optional, but validated when present.
  if (phone) {
    if (!/^\d+$/.test(phone))
      errors.phone = 'Phone number should only contain numbers';
    else if (phone.length < 10)
      errors.phone = 'Phone number should be at least 10 digits long';
    else if (phone.length > 15)
      errors.phone = 'Phone number should not exceed 15 digits';
  }

  if (!values.password) errors.password = 'Password is required';
  else if (values.password.length < 6)
    errors.password = 'Password must be at least 6 characters long';

  if (!values.confirmPassword)
    errors.confirmPassword = 'Please confirm your password';
  else if (values.confirmPassword !== values.password)
    errors.confirmPassword = 'Passwords do not match';

  return {
    errors,
    normalized: {
      firstName,
      lastName,
      email,
      phone,
      password: values.password,
      confirmPassword: values.confirmPassword,
    },
  };
}
