import { useNavigate } from 'react-router-dom';
import {
    Calendar,
    Users,
    Sparkles,
    BarChart3,
    CheckCircle,
} from 'lucide-react';

import { Card, CardContent, Button } from '../../ui';
import { PagesRoutes } from '../../routes';

import flagstaffImage from '../../assets/images/pngs/login-page.png';
import { Footer, Header } from './components';

export default function Landing() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-background">
            <Header showLoginButton={true} />
            <div className="relative overflow-hidden mt-0">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background" />
                <div className="relative container mx-auto px-6 py-16">
                    <div className="flex flex-col lg:flex-row items-center gap-12">
                        <div className="flex-1 text-center lg:text-left space-y-8">
                            <div>
                                <h1 className="font-display font-bold text-5xl md:text-6xl lg:text-7xl text-foreground mb-4">
                                    Flagstaff Social
                                </h1>
                                <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl">
                                    AI-powered social media marketing management
                                    platform for modern teams
                                </p>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                                <Button
                                    size="lg"
                                    className="text-lg px-8"
                                    onClick={() =>
                                        navigate(`/auth/${PagesRoutes.SIGNUP}`)
                                    }
                                    data-testid="button-get-started"
                                >
                                    <Sparkles className="mr-2 h-5 w-5" />
                                    Get Started
                                </Button>
                                <Button
                                    size="lg"
                                    variant="outline"
                                    className="text-lg px-8"
                                    onClick={() => {
                                        document
                                            .getElementById('features')
                                            ?.scrollIntoView({
                                                behavior: 'smooth',
                                            });
                                    }}
                                >
                                    Learn More
                                </Button>
                            </div>
                        </div>

                        <div className="flex-1 flex justify-center lg:justify-end">
                            <img
                                src={flagstaffImage}
                                alt="Flagstaff Social Platform"
                                className="w-full max-w-md rounded-2xl shadow-2xl"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div id="features" className="container mx-auto px-6 py-24">
                <div className="text-center mb-16">
                    <h2 className="font-display font-bold text-4xl md:text-5xl mb-4">
                        Everything you need to scale your social media
                    </h2>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Manage campaigns, collaborate with your team, and
                        leverage AI to create engaging content
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Card className="hover-elevate">
                        <CardContent className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-primary/10 w-fit">
                                <Sparkles className="h-6 w-6 text-primary" />
                            </div>
                            <h3 className="font-display font-semibold text-xl">
                                AI-Powered Content
                            </h3>
                            <p className="text-muted-foreground">
                                Generate engaging social media posts and content
                                schedules automatically using advanced AI
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="hover-elevate">
                        <CardContent className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-primary/10 w-fit">
                                <Calendar className="h-6 w-6 text-primary" />
                            </div>
                            <h3 className="font-display font-semibold text-xl">
                                Smart Scheduling
                            </h3>
                            <p className="text-muted-foreground">
                                Automated content calendar with optimal posting
                                times across all platforms
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="hover-elevate">
                        <CardContent className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-primary/10 w-fit">
                                <Users className="h-6 w-6 text-primary" />
                            </div>
                            <h3 className="font-display font-semibold text-xl">
                                Team Collaboration
                            </h3>
                            <p className="text-muted-foreground">
                                Work together seamlessly with workspace
                                visibility and campaign collaboration
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="hover-elevate">
                        <CardContent className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-primary/10 w-fit">
                                <BarChart3 className="h-6 w-6 text-primary" />
                            </div>
                            <h3 className="font-display font-semibold text-xl">
                                Analytics Dashboard
                            </h3>
                            <p className="text-muted-foreground">
                                Track performance metrics and engagement data to
                                optimize your strategy
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="hover-elevate">
                        <CardContent className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-primary/10 w-fit">
                                <CheckCircle className="h-6 w-6 text-primary" />
                            </div>
                            <h3 className="font-display font-semibold text-xl">
                                Approval Workflows
                            </h3>
                            <p className="text-muted-foreground">
                                Review and approve content before publishing
                                with collaborative approval stages
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="hover-elevate">
                        <CardContent className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-primary/10 w-fit">
                                <Sparkles className="h-6 w-6 text-primary" />
                            </div>
                            <h3 className="font-display font-semibold text-xl">
                                Custom Branding
                            </h3>
                            <p className="text-muted-foreground">
                                Personalize campaigns with logos, brand colors,
                                and tone of voice
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="bg-primary/5 border-y">
                <div className="container mx-auto px-6 py-16 text-center">
                    <h2 className="font-display font-bold text-3xl md:text-4xl mb-4">
                        Ready to transform your social media strategy?
                    </h2>
                    <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                        Join teams already using Flagstaff Social to scale their
                        marketing efforts
                    </p>
                    <Button
                        size="lg"
                        className="text-lg px-12"
                        onClick={() => navigate(`/auth/${PagesRoutes.SIGNUP}`)}
                        data-testid="button-cta-signup"
                    >
                        Start Free Today
                    </Button>
                </div>
            </div>

            <Footer />
        </div>
    );
}
