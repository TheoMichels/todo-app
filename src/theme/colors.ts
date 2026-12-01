export const gradient = {
  colors: ["#EAD6EE", "#A0F1EA", "#F5E6E8", "#D5E1FA"] as const,
  locations: [0, 0.3, 0.7, 1] as const,
  start: { x: 0.0, y: 0.0 },
  end: { x: 1.0, y: 1.0 },
};

export const colors = {
  // Brand
  brand: "#072939",
  brandMuted: "#1D4E60",

  // Primary & accents
  primary: "#5E5CE6",
  primaryLight: "#7D7AFF",
  primarySoft: "#EEF0FF",
  primaryBackground: "#F5F5FF",

  // Text
  textPrimary: "#072939",
  textSecondary: "#50646F",
  textMuted: "#8B99A3",
  textOnBrand: "#FFFFFF",

  // Glassmorphic surfaces & panels
  panel: "rgba(255, 255, 255, 0.55)",
  panelSubtle: "rgba(255, 255, 255, 0.45)",
  surface: "rgba(255, 255, 255, 0.50)",
  surfaceActive: "#FFFFFF",
  border: "rgba(255, 255, 255, 0.40)",
  borderStrong: "rgba(255, 255, 255, 0.70)",
  divider: "rgba(7, 41, 57, 0.08)",

  // Status & Highlights
  warning: "#D97706",
  warningSoft: "#FEF3C7",
  danger: "#C0392B",
  dangerSoft: "#FEE2E2",
  positive: "#1F7A5C",
  positiveSoft: "#D1FAE5",

  // Modal backdrop
  backdrop: "rgba(7, 41, 57, 0.20)",

  // Backward-compatibility aliases
  accent: "#5E5CE6",
  accentSoft: "#7D7AFF",
  urgent: "#C0392B",
  overlayPanel: "rgba(255, 255, 255, 0.75)",
  sidebar: "rgba(255, 255, 255, 0.45)",

  action: "#5E5CE6",
  dangerAction: "#C0392B",
  sectionBadgeText: "#072939",
  fieldBorder: "rgba(255, 255, 255, 0.40)",
  badgeBorder: "rgba(255, 255, 255, 0.60)",
  raisedPanel: "rgba(255, 255, 255, 0.95)",
  panelShadow: "0px 16px 32px rgba(147, 165, 206, 0.20)",
  warningText: "#78350F",
  warningDetail: "#92400E",
  warningBorder: "rgba(217, 119, 6, 0.35)",
  dangerBorder: "rgba(192, 57, 43, 0.25)",
  positiveBorder: "rgba(31, 122, 92, 0.25)",
  tabsBackground: "rgba(7, 41, 57, 0.06)",
  selectedBadge: "rgba(255, 255, 255, 0.20)",
  errorBackground: "rgba(255, 107, 129, 0.14)",
};

export const darkGradient = {
  ...gradient,
  colors: ["#141326", "#101F2A", "#171C2F", "#111A2A"] as const,
};

export const darkColors: typeof colors = {
  brand: "#DBE7FB",
  brandMuted: "#AFC6DC",
  primary: "#B7B6FF",
  primaryLight: "#CECCFF",
  primarySoft: "#343052",
  primaryBackground: "#1C253B",
  textPrimary: "#F1F4FC",
  textSecondary: "#CBD6E8",
  textMuted: "#A7B6CD",
  textOnBrand: "#FFFFFF",
  panel: "rgba(27, 38, 57, 0.82)",
  panelSubtle: "rgba(37, 49, 71, 0.79)",
  surface: "rgba(42, 54, 77, 0.86)",
  surfaceActive: "#34435E",
  border: "rgba(179, 196, 231, 0.20)",
  borderStrong: "rgba(179, 196, 231, 0.42)",
  divider: "rgba(179, 196, 231, 0.17)",
  warning: "#FFD68F",
  warningSoft: "#402D20",
  danger: "#FFA9B1",
  dangerSoft: "#452831",
  positive: "#9AE4C5",
  positiveSoft: "#1C3C36",
  backdrop: "rgba(4, 8, 18, 0.62)",
  accent: "#B7B6FF",
  accentSoft: "#CECCFF",
  urgent: "#FFA9B1",
  overlayPanel: "#25324A",
  sidebar: "rgba(26, 37, 55, 0.90)",
  action: "#5650CD",
  dangerAction: "#A63D50",
  sectionBadgeText: colors.sectionBadgeText,
  fieldBorder: "rgba(179, 196, 231, 0.36)",
  badgeBorder: "rgba(179, 196, 231, 0.28)",
  raisedPanel: "#26334A",
  panelShadow: "0px 16px 32px rgba(0, 0, 0, 0.40)",
  warningText: "#FFE9BE",
  warningDetail: "#FFD68F",
  warningBorder: "rgba(255, 214, 143, 0.36)",
  dangerBorder: "rgba(255, 169, 177, 0.36)",
  positiveBorder: "rgba(154, 228, 197, 0.36)",
  tabsBackground: "#192338",
  selectedBadge: colors.selectedBadge,
  errorBackground: "#452831",
};

export function createThemedStyles<T>(createStyles: (palette: typeof colors) => T) {
  return { light: createStyles(colors), dark: createStyles(darkColors) };
}

export const shadows = {
  sm: {
    shadowColor: "transparent",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  md: {
    shadowColor: "transparent",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  lg: {
    shadowColor: "transparent",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
};

export const radius = { sm: 12, md: 16, lg: 20, xl: 24 };
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

// Fonds opaques pour conserver le contraste des noms de section.
export const sectionBadgeColors = [
  "#C9E0F5", "#DCCCF0", "#BFE8D4", "#F6D2B2", "#F2C7D8", "#DDE3B0", "#BFE3E7", "#E8D0B8",
  "#C9D1FA", "#E9C9EF", "#C4E6B5", "#F3E0A8", "#F0C2B8", "#D3DBC1", "#B8DED5", "#E3CFB6",
];

// Le tri rend l’attribution indépendante de l’ordre de chargement des sections.
export function sectionBadgeColorsById(ids: string[]): Record<string, string> {
  const assigned: Record<string, string> = {};
  [...new Set(ids)].sort().forEach((id, index) => {
    assigned[id] = sectionBadgeColors[index % sectionBadgeColors.length];
  });
  return assigned;
}
