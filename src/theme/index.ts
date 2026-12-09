export const colors = {
  // Brand
  primary: '#6D63F2',
  primaryForeground: '#FFFFFF',
  primarySoft: 'rgba(109, 99, 242, 0.2)', // bg-primary/20

  // Auth background gradient
  bgDark: '#0F172A', // slate-900
  bgMid: '#3B0764', // purple-950
  glowPurple: '#A855F7', // purple-500
  glowIndigo: '#6366F1', // indigo-500

  // Glass surfaces
  surface: 'rgba(255, 255, 255, 0.1)',
  surfaceInput: 'rgba(255, 255, 255, 0.05)',
  border: 'rgba(255, 255, 255, 0.2)',

  // Text on dark surfaces
  text: '#FFFFFF',
  textLabel: 'rgba(255, 255, 255, 0.8)',
  textMuted: 'rgba(255, 255, 255, 0.6)',
  textSubtle: 'rgba(255, 255, 255, 0.4)',

  // Feedback
  destructive: '#F87171',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = { md: 10, lg: 14, xl: 20 } as const;

/**
 * Accent per app side. Customer matches the web storefront.
 * TODO: Admin is a PLACEHOLDER accent (teal), swap once the admin theme is decided.
 */
export const accents = {
  customer: colors.primary,
  admin: '#14B8A6',
} as const;
