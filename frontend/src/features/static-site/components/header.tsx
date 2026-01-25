import { useLocation, useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

import { Button } from '../../../ui';
import { PagesRoutes } from '../../../routes';
import { useCallback } from 'react';

interface HeaderProps {
    showLoginButton?: boolean;
}

export const Header = ({ showLoginButton = false }: Readonly<HeaderProps>) => {
    const navigate = useNavigate();

    const location = useLocation();

    // Helper function to check if current path matches a route
    const isActiveRoute = useCallback(
        (route: string) => {
            return (
                location.pathname === route ||
                location.pathname.startsWith(route + '/')
            );
        },
        [location]
    );

    return (
        <header className="border-b sticky top-0 z-50 bg-background/95 backdrop-blur">
            <div className="container mx-auto px-6 py-4 flex items-center justify-between">
                <div
                    className="flex items-center gap-2 cursor-pointer"
                    onClick={() => navigate(PagesRoutes.STATIC_SITE_HOME)}
                >
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-display font-bold text-xl text-primary">
                        Flagstaff Social
                    </span>
                </div>
                <nav className="hidden md:flex items-center gap-8">
                    <button
                        onClick={() => navigate(PagesRoutes.STATIC_SITE_HOME)}
                        className={`transition ${
                            isActiveRoute(PagesRoutes.STATIC_SITE_HOME)
                                ? 'text-primary font-semibold'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        Home
                    </button>
                    <button
                        onClick={() =>
                            navigate(PagesRoutes.STATIC_SITE_SOLUTIONS)
                        }
                        className={`transition ${
                            isActiveRoute(PagesRoutes.STATIC_SITE_SOLUTIONS)
                                ? 'text-primary font-semibold'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        Solutions
                    </button>
                    <button
                        onClick={() =>
                            navigate(PagesRoutes.STATIC_SITE_PRICING)
                        }
                        className={`transition ${
                            isActiveRoute(PagesRoutes.STATIC_SITE_PRICING)
                                ? 'text-primary font-semibold'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        Pricing
                    </button>
                    <button
                        onClick={() => navigate(PagesRoutes.STATIC_SITE_FAQ)}
                        className={`transition ${
                            isActiveRoute(PagesRoutes.STATIC_SITE_FAQ)
                                ? 'text-primary font-semibold'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        FAQ
                    </button>
                    <button
                        onClick={() =>
                            navigate(PagesRoutes.STATIC_SITE_CAREERS)
                        }
                        className={`transition ${
                            isActiveRoute(PagesRoutes.STATIC_SITE_CAREERS)
                                ? 'text-primary font-semibold'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        Careers
                    </button>
                    <button
                        onClick={() =>
                            navigate(PagesRoutes.STATIC_SITE_CONTACT)
                        }
                        className={`transition ${
                            isActiveRoute(PagesRoutes.STATIC_SITE_CONTACT)
                                ? 'text-primary font-semibold'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        Contact
                    </button>
                </nav>
                {showLoginButton ? (
                    <Button
                        size="sm"
                        onClick={() => navigate(PagesRoutes.AUTH_LOGIN)}
                        data-testid="button-header-login"
                    >
                        Login
                    </Button>
                ) : (
                    <Button
                        size="sm"
                        onClick={() => navigate(`/auth/${PagesRoutes.SIGNUP}`)}
                    >
                        Get Started
                    </Button>
                )}
            </div>
        </header>
    );
};
