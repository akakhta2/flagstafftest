import { useMatches, Link, useLocation } from 'react-router-dom';
import type { Location } from 'react-router-dom';

import Chevron from '../../../assets/images/svgs/breadcrumb-chevron.svg';

export interface Handle {
    breadcrumb?: string | ((match: any, location: Location) => string);
}

export const BreadcrumbMenu = () => {
    const matches = useMatches();
    const location = useLocation();

    const crumbs = matches.filter(
        (match) => (match.handle as Handle)?.breadcrumb
    );

    return (
        <nav
            className="flex items-center text-base text-[#4B5565] font-medium"
            aria-label="Breadcrumb"
        >
            {crumbs.map((match, index) => {
                const isLast = index === crumbs.length - 1;

                const breadcrumb = (match.handle as Handle)?.breadcrumb;

                const label =
                    typeof breadcrumb === 'function'
                        ? breadcrumb(match, location)
                        : breadcrumb;

                return (
                    <div key={match.pathname} className="flex items-center">
                        {isLast ? (
                            <span className="font-medium text-[#545BD1]">
                                {label}
                            </span>
                        ) : (
                            <Link
                                to={
                                    match.pathname === '/'
                                        ? 'home'
                                        : match.pathname
                                }
                                className="hover:text-indigo-600 transition-colors"
                            >
                                {label}
                            </Link>
                        )}
                        {!isLast && (
                            <img src={Chevron} alt="chevron" className="mx-3" />
                        )}
                    </div>
                );
            })}
        </nav>
    );
};
