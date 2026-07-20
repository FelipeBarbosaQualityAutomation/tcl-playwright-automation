export const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 768, height: 1024 },
  mobileSafari: { width: 390, height: 844 },
  mobileChrome: { width: 412, height: 915 },
  mobileSmall: { width: 375, height: 667 },
} as const;

export type ViewportName = keyof typeof VIEWPORTS;
