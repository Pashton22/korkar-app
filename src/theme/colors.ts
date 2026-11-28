export const Colors = {
  // Brand Anchors
  primary: '#002018',
  primaryContainer: '#00372c',
  onPrimary: '#ffffff',
  onPrimaryContainer: '#71a192',
  primaryFixed: '#bbeddc',
  primaryFixedDim: '#9fd1c1',
  onPrimaryFixed: '#002019',
  onPrimaryFixedVariant: '#1f4f43',
  inversePrimary: '#9fd1c1',

  // Secondary Accents (Warm Amber)
  secondary: '#855400',
  secondaryContainer: '#fcaa33',
  onSecondary: '#ffffff',
  onSecondaryContainer: '#6b4200',
  secondaryFixed: '#ffddb7',
  secondaryFixedDim: '#ffb95d',

  // Tertiary
  tertiary: '#291700',
  tertiaryContainer: '#462a00',
  onTertiary: '#ffffff',
  onTertiaryContainer: '#c78c3b',
  tertiaryFixed: '#ffddb7',
  tertiaryFixedDim: '#fcba64',

  // Surfaces & Backgrounds
  surface: '#f9f9f7',
  surfaceBright: '#f9f9f7',
  surfaceDim: '#dadad8',
  surfaceCream: '#f9f9f7',
  surfaceTint: '#38675a',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#f4f4f2',
  surfaceContainer: '#eeeeec',
  surfaceContainerHigh: '#e8e8e6',
  surfaceContainerHighest: '#e2e3e1',
  surfaceVariant: '#e2e3e1',
  inverseSurface: '#2f3130',
  inverseOnSurface: '#f1f1ef',

  // Text & Outlines
  onSurface: '#1a1c1b',
  onSurfaceVariant: '#404945',
  background: '#f9f9f7',
  onBackground: '#1a1c1b',
  outline: '#707975',
  outlineVariant: '#c0c8c4',

  // Semantic
  success: '#2a6959',
  error: '#ba1a1a',
  errorContainer: '#ffdad6',
  onError: '#ffffff',
  onErrorContainer: '#93000a',

  // Jali & Overlay Textures
  jaliTexture: 'rgba(0, 55, 44, 0.05)',
  shadowAmbient: 'rgba(0, 32, 24, 0.06)',
};

export const Typography = {
  fontFamily: 'System',
  displayLg: { fontSize: 32, lineHeight: 40, fontWeight: '800' as const, letterSpacing: -0.5 },
  displayLgMobile: { fontSize: 26, lineHeight: 34, fontWeight: '800' as const },
  headlineMd: { fontSize: 22, lineHeight: 30, fontWeight: '700' as const },
  headlineSm: { fontSize: 18, lineHeight: 26, fontWeight: '700' as const },
  titleLg: { fontSize: 16, lineHeight: 22, fontWeight: '600' as const },
  bodyLg: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyMd: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const },
  labelMd: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.5 },
  labelSm: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 0.8 },
};

export const Spacing = {
  base: 4,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  stackSm: 8,
  stackMd: 16,
  stackLg: 24,
  marginMobile: 18,
  gutter: 14,
  touchTargetMin: 48,
};

export const Radius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 9999,
};
