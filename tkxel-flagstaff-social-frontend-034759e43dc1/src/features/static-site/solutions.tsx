import {
    Calendar,
    Users,
    Sparkles,
    BarChart3,
    CheckCircle,
    Target,
    TrendingUp,
    Zap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { Button, Card, CardContent } from '../../ui';
import { PagesRoutes } from '../../routes';
import { Footer, Header } from './components';

export default function Solutions() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <div className="container mx-auto px-6 py-16">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h1 className="font-display font-bold text-5xl md:text-6xl mb-4">
                        How Flagstaff Social Works For Your Business
                    </h1>
                    <p className="text-xl text-muted-foreground">
                        Discover how our platform empowers teams to create,
                        schedule, and analyze social media content like never
                        before
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-6 py-16">
                <div className="grid md:grid-cols-2 gap-12 mb-16">
                    <div className="space-y-6">
                        <div className="flex gap-4">
                            <div className="p-3 rounded-lg bg-primary/10 h-fit">
                                <Sparkles className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-display font-bold text-2xl mb-2">
                                    AI-Powered Content Generation
                                </h3>
                                <p className="text-muted-foreground">
                                    Let GPT-4 create engaging, on-brand social
                                    media posts tailored to your audience. Save
                                    hours on content creation while maintaining
                                    consistency.
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-6">
                        <div className="flex gap-4">
                            <div className="p-3 rounded-lg bg-primary/10 h-fit">
                                <Calendar className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-display font-bold text-2xl mb-2">
                                    Smart Scheduling
                                </h3>
                                <p className="text-muted-foreground">
                                    Schedule posts across Facebook, Instagram,
                                    Twitter, and LinkedIn with optimal posting
                                    times. The algorithm learns when your
                                    audience is most engaged.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="flex gap-4">
                            <div className="p-3 rounded-lg bg-primary/10 h-fit">
                                <Users className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-display font-bold text-2xl mb-2">
                                    Team Collaboration
                                </h3>
                                <p className="text-muted-foreground">
                                    Create workspaces for your team. Assign
                                    roles, manage permissions, and work together
                                    seamlessly on campaigns and content
                                    approval.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="flex gap-4">
                            <div className="p-3 rounded-lg bg-primary/10 h-fit">
                                <BarChart3 className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-display font-bold text-2xl mb-2">
                                    Real-Time Analytics
                                </h3>
                                <p className="text-muted-foreground">
                                    Track performance metrics including reach,
                                    engagement, likes, and shares. Understand
                                    what resonates with your audience.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                    <Card className="hover-elevate">
                        <CardContent className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-primary/10 w-fit">
                                <CheckCircle className="h-6 w-6 text-primary" />
                            </div>
                            <h3 className="font-display font-semibold text-xl">
                                Approval Workflows
                            </h3>
                            <p className="text-muted-foreground">
                                Built-in approval stages ensure quality control
                                before content goes live
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="hover-elevate">
                        <CardContent className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-primary/10 w-fit">
                                <Target className="h-6 w-6 text-primary" />
                            </div>
                            <h3 className="font-display font-semibold text-xl">
                                Brand Consistency
                            </h3>
                            <p className="text-muted-foreground">
                                Maintain your brand voice and aesthetics across
                                all platforms automatically
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="hover-elevate">
                        <CardContent className="p-6 space-y-4">
                            <div className="p-3 rounded-lg bg-primary/10 w-fit">
                                <TrendingUp className="h-6 w-6 text-primary" />
                            </div>
                            <h3 className="font-display font-semibold text-xl">
                                Growth Insights
                            </h3>
                            <p className="text-muted-foreground">
                                Get recommendations to improve engagement and
                                grow your following
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="bg-primary/5 border-y py-16 my-16">
                <div className="container mx-auto px-6">
                    <h2 className="font-display font-bold text-4xl mb-12 text-center">
                        Perfect For
                    </h2>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <div className="p-4 rounded-lg bg-primary/10 w-fit mx-auto mb-4">
                                <Users className="h-8 w-8 text-primary" />
                            </div>
                            <h3 className="font-display font-bold text-xl mb-2">
                                Marketing Teams
                            </h3>
                            <p className="text-muted-foreground">
                                Collaborate on campaigns, manage multiple
                                clients, and scale your content production
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="p-4 rounded-lg bg-primary/10 w-fit mx-auto mb-4">
                                <Zap className="h-8 w-8 text-primary" />
                            </div>
                            <h3 className="font-display font-bold text-xl mb-2">
                                Agencies
                            </h3>
                            <p className="text-muted-foreground">
                                Manage multiple client accounts with separate
                                workspaces and customized branding
                            </p>
                        </div>
                        <div className="text-center">
                            <div className="p-4 rounded-lg bg-primary/10 w-fit mx-auto mb-4">
                                <TrendingUp className="h-8 w-8 text-primary" />
                            </div>
                            <h3 className="font-display font-bold text-xl mb-2">
                                Businesses
                            </h3>
                            <p className="text-muted-foreground">
                                Build your social presence with consistent,
                                engaging content without the overhead
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 py-16 text-center">
                <h2 className="font-display font-bold text-4xl mb-4">
                    Ready to transform your social media?
                </h2>
                <p className="text-lg text-muted-foreground mb-8">
                    Join teams already using Flagstaff Social to scale their
                    marketing efforts
                </p>
                <Button
                    size="lg"
                    className="px-12"
                    onClick={() => navigate(`/auth/${PagesRoutes.SIGNUP}`)}
                >
                    Start Your Free Trial
                </Button>
            </div>

            <Footer />
        </div>
    );
}
