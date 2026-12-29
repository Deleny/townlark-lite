import type { ReactNode } from 'react';

/** Only drawn where there is glass: see GlassSurface.ios.tsx and GlassSurface.web.tsx. */
export const GlassSurface = ({ children }: { children: ReactNode }): ReactNode => children;
