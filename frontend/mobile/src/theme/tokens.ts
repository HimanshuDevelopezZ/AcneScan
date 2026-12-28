export const Colors = {
  primary: '#776B75',
  onPrimary: '#FFFFFF',
  primaryContainer: '#5E545C',

  surface: '#F0EDE9',
  background: '#F0EDE9',
  onSurface: '#2F282E',
  onSurfaceMuted: '#6A5F68',

  surfaceHigh: '#E5DFE4',
  surfaceBright: '#FAF8F6',
  surfaceVariant: '#DDD6DC',

  outline: '#776B75',
  outlineVariant: '#C9C0C7',

  success: '#2D6A4F',
  warning: '#8C5400',
  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
} as const;

export const Spacing = {
  pageMargin: 20,
  section: 28,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const Radii = {
  sm: 8,
  default: 12,
  md: 16,
  lg: 20,
  xl: 24,
  full: 9999,
} as const;

export const Fonts = {
  regular: 'Nunito_400Regular',
  semiBold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extraBold: 'Nunito_800ExtraBold',
  monoSemiBold: 'SourceCodePro_600SemiBold',
} as const;

export const Typography = {
  displayLg: {
    fontFamily: Fonts.extraBold,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.25,
    color: Colors.onSurface,
  },
  headlineLg: {
    fontFamily: Fonts.extraBold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.25,
    color: Colors.onSurface,
  },
  headlineMd: {
    fontFamily: Fonts.bold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: 0,
    color: Colors.onSurface,
  },
  titleLg: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: 0,
    color: Colors.onSurface,
  },
  titleMd: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: 0,
    color: Colors.onSurface,
  },
  bodyLg: {
    fontFamily: Fonts.regular,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
    color: Colors.onSurface,
  },
  bodyMd: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
    color: Colors.onSurface,
  },
  bodySm: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    letterSpacing: 0.15,
    color: Colors.onSurface,
  },
  labelLg: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.1,
    color: Colors.onSurface,
  },
  labelMd: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.15,
    color: Colors.onSurface,
  },
  labelSm: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
    color: Colors.onSurface,
  },
  monoMd: {
    fontFamily: Fonts.monoSemiBold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
    color: Colors.onSurface,
  },
} as const;
