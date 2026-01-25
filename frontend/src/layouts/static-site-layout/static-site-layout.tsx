// StaticSiteLayout.tsx
import { ReactNode } from 'react';

import '../../assets/styles/static-site.css';

export const StaticSiteLayout = ({ children }: { children: ReactNode }) => {
    return <div className="static-site">{children}</div>;
};
