export interface ThemeColors {
  background: string;
  surface: string;
  surfaceHover: string;
  primaryText: string;
  secondaryText: string;
  accent: string;
  accentHover: string;
  border: string;
  glassBg: string;
  glassBorder: string;
  shadowColor: string;
}

export interface ThemeTypography {
  fontFamilyHeading: string;
  fontFamilyBody: string;
  fontFamilyMono: string;
  headingWeight: string;
  letterSpacingHeading: string;
  uppercaseHeadings: boolean;
  lineHeightHeading: string;
}

export interface ThemeBorderRadius {
  card: string;
  button: string;
  badge: string;
}

export interface ThemeShadows {
  card: string;
  cardHover: string;
  button: string;
  glow: string;
}

export interface Theme {
  id: 'dark' | 'light' | 'cyberpunk' | 'luxury';
  name: string;
  mood: string;
  colors: ThemeColors;
  typography: ThemeTypography;
  borderRadius: ThemeBorderRadius;
  shadows: ThemeShadows;
}
