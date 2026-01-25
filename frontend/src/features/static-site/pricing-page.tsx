import { useState } from 'react';

import { Check, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { PagesRoutes } from '../../routes';
import { Button, Card, CardContent } from '../../ui';
import { Header, Footer } from './components';

export default function PricingPage() {
    const navigate = useNavigate();

    const [isYearly, setIsYearly] = useState(false);

    const plans = [
        {
            name: 'Trial',
            subtitle: '14 Days evaluation',
            monthlyPrice: '0',
            yearlyPrice: '0',
            period: 'for 14 days',
            description: '',
            badge: null,
            highlight: false,
            cta: 'Get Started',
            features: [
                'Manage 1 brand',
                'Add 1 team member',
                'Connect 1 social account',
                '15 AI content credits',
                '30 posts each month',
                '25 drafts per post',
                '1 campaigns, 15 posts each',
                '3 trend updates per day',
                '1 months of analytics',
            ],
        },
        {
            name: 'Starter',
            subtitle: 'Individuals - Solo professionals',
            monthlyPrice: '19.99',
            yearlyPrice: '239.99',
            period: '/per month',
            description: 'No feature lookout only volume caps',
            badge: null,
            highlight: false,
            cta: 'Get Started',
            features: [
                'Manage 1 brand',
                'Add 1 team member',
                'Connect 1 social account',
                '120 AI content credits',
                '30 posts each month',
                '100 drafts per post',
                '2 campaigns, 15 posts each',
                '2 trend updates per day',
                '6 months of analytics',
            ],
        },
        {
            name: 'Growth',
            subtitle: 'Brands - Startups Business',
            monthlyPrice: '59.99',
            yearlyPrice: '719.99',
            period: '/per month',
            description: 'Best for multi purpose teams posting daily.',
            badge: null,
            highlight: false,
            bgColor: 'bg-blue-50',
            cta: 'Get Started',
            features: [
                'Manage 1 brand',
                'Add 3 team member',
                'Connect 2 social account',
                '400 AI content credits',
                '160 posts each month',
                '500 drafts per post',
                '4 campaigns, 40 posts each',
                '3 trend updates per day',
                '12 months of analytics',
            ],
        },
        {
            name: 'Pro',
            subtitle: 'Enterprise - Bigger Business',
            monthlyPrice: '199.99',
            yearlyPrice: '2399.99',
            period: '/per month',
            description: 'Best for multi purpose teams posting daily.',
            badge: 'Enterprise Solution',
            badgeColor: 'bg-purple-600',
            highlight: false,
            bgColor: 'bg-purple-50',
            cta: 'Get Started',
            features: [
                'Manage 5 brand',
                'Add 10 team member',
                'Connect 2 social account',
                '2K AI content credits',
                '800 posts each month',
                '2K drafts per post',
                '20 campaigns, 40 posts each',
                '5 trend updates per day',
                '24 months of analytics',
            ],
        },
    ];

    return (
        <div className="min-h-screen bg-background">
            <Header />
            <div className="container mx-auto px-6 py-12">
                <div className="flex items-start justify-between mb-12">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() =>
                                navigate(PagesRoutes.STATIC_SITE_HOME)
                            }
                            className="text-muted-foreground hover:text-foreground"
                        >
                            <ChevronLeft className="h-6 w-6" />
                        </button>
                        <div>
                            <h1 className="font-display font-bold text-4xl">
                                Simple & Fair pricing that you can trust
                            </h1>
                            <p className="text-muted-foreground mt-2">
                                Choose the plan that fits your needs.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 bg-background border rounded-full p-1">
                        <button
                            onClick={() => setIsYearly(false)}
                            className={`px-4 py-2 rounded-full transition ${
                                !isYearly
                                    ? 'bg-background text-foreground'
                                    : 'text-muted-foreground'
                            }`}
                        >
                            Monthly
                        </button>
                        <button
                            onClick={() => setIsYearly(true)}
                            className={`px-4 py-2 rounded-full transition relative ${
                                isYearly
                                    ? 'bg-primary text-foreground'
                                    : 'text-muted-foreground'
                            }`}
                        >
                            Yearly
                            {isYearly && (
                                <span className="absolute -top-2 -right-2 bg-primary text-white text-xs px-2 py-1 rounded-full">
                                    Save 12%
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                <div className="grid md:grid-cols-4 gap-6 mb-12">
                    {plans.map((plan) => {
                        const price = isYearly
                            ? plan.yearlyPrice
                            : plan.monthlyPrice;

                        return (
                            <Card
                                key={plan.name}
                                className={`flex flex-col transition ${plan.bgColor || ''}`}
                            >
                                {plan.badge && (
                                    <div
                                        className={`${plan.badgeColor} text-center py-2 text-sm font-semibold ${plan.badgeColor === 'bg-purple-600' ? 'text-white' : 'text-yellow-900'}`}
                                    >
                                        {plan.badge}
                                    </div>
                                )}

                                <CardContent className="p-6 flex flex-col flex-1">
                                    <h3 className="font-display font-bold text-2xl mb-1">
                                        {plan.name}
                                    </h3>
                                    <p className="text-sm text-muted-foreground mb-4">
                                        {plan.subtitle}
                                    </p>

                                    <div className="flex items-baseline gap-1 mb-1">
                                        <span className="text-sm">$</span>
                                        <span className="font-display font-bold text-4xl">
                                            {price}
                                        </span>
                                        <span className="text-muted-foreground text-sm">
                                            {isYearly && plan.name !== 'Trial'
                                                ? '/per year'
                                                : plan.period}
                                        </span>
                                    </div>

                                    <p className="text-sm text-muted-foreground mb-4">
                                        {plan.description}
                                    </p>

                                    <Button
                                        variant="outline"
                                        className="w-full mb-6"
                                        onClick={() =>
                                            navigate(
                                                `/auth/${PagesRoutes.SIGNUP}`
                                            )
                                        }
                                        data-testid={`button-pricing-${plan.name.toLowerCase()}`}
                                    >
                                        {plan.cta}
                                    </Button>

                                    <ul className="space-y-3">
                                        {plan.features.map((feature, idx) => (
                                            <li
                                                key={idx}
                                                className="flex gap-3 items-start text-sm"
                                            >
                                                <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0" />
                                                <span className="text-foreground">
                                                    {feature}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <div className="bg-purple-50 rounded-lg p-8 flex items-center justify-between">
                    <div>
                        <h3 className="font-display font-bold text-2xl mb-2">
                            Custom solutions built for your scale
                        </h3>
                        <p className="text-muted-foreground">
                            Custom solutions built for your scale. Backed by
                            priority support and enterprise-grade reliability
                        </p>
                    </div>
                    <Button
                        className="bg-primary text-black whitespace-nowrap"
                        onClick={() =>
                            navigate(PagesRoutes.STATIC_SITE_CONTACT)
                        }
                        data-testid="button-talk-specialist"
                    >
                        Talk to a Specialist
                    </Button>
                </div>
            </div>

            <Footer />
        </div>
    );
}
