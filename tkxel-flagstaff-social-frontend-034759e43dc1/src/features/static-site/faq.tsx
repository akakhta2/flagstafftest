import { useNavigate } from 'react-router-dom';

import { Button, Card, CardContent } from '../../ui';
import { PagesRoutes } from '../../routes';
import { Footer, Header } from './components';

const faqs = [
    {
        category: 'Getting Started',
        items: [
            {
                q: 'How do I sign up?',
                a: "Click 'Get Started' and follow our 8-step onboarding flow. It takes about 5 minutes to get your first campaign running.",
            },
            {
                q: 'Do I need to connect my social media accounts?',
                a: "Yes, you'll connect your Twitter, Facebook, Instagram, and LinkedIn accounts during onboarding so we can post on your behalf.",
            },
            {
                q: 'Is there a free trial?',
                a: 'Yes! All new users get a 14-day free trial with full access to Flagstaff Social. No credit card required.',
            },
        ],
    },
    {
        category: 'Features',
        items: [
            {
                q: 'How does the AI content generation work?',
                a: 'We use GPT-4 to analyze your brand, target audience, and campaign goals. The AI generates platform-optimized posts with relevant hashtags.',
            },
            {
                q: 'Can I schedule posts in advance?',
                a: 'Absolutely! Our smart scheduler lets you schedule posts weeks or months in advance. The algorithm recommends optimal posting times.',
            },
            {
                q: 'What platforms do you support?',
                a: "We support Facebook, Instagram, Twitter/X, and LinkedIn. We're constantly adding new platforms.",
            },
            {
                q: 'Can multiple team members edit the same campaign?',
                a: 'Yes! Create workspaces and invite team members with different permission levels (viewer, editor, admin, owner).',
            },
        ],
    },
    {
        category: 'Billing & Account',
        items: [
            {
                q: 'How is my billing handled?',
                a: 'We use Stripe for secure payment processing. Your subscription renews monthly or annually, depending on your chosen plan.',
            },
            {
                q: 'Can I cancel anytime?',
                a: 'Yes, you can cancel your subscription at any time. Your account remains active until the end of your billing period.',
            },
            {
                q: 'Do you have enterprise pricing?',
                a: 'Yes! We offer custom enterprise plans for agencies and large organizations. Contact our sales team for details.',
            },
            {
                q: 'What payment methods do you accept?',
                a: 'We accept all major credit cards (Visa, Mastercard, American Express) through Stripe.',
            },
        ],
    },
    {
        category: 'Support & Security',
        items: [
            {
                q: 'How do I get help?',
                a: 'Starter plans include email support. Professional and Enterprise plans get priority email and chat support.',
            },
            {
                q: 'Is my data secure?',
                a: 'Yes! We use industry-standard encryption and host on secure cloud infrastructure. Your social media credentials are encrypted and never shared.',
            },
            {
                q: 'What happens to my data if I cancel?',
                a: 'Your data is retained for 30 days after cancellation. You can request a data export at any time.',
            },
            {
                q: 'Do you have a privacy policy?',
                a: 'Yes, you can read our full privacy policy on our contact page.',
            },
        ],
    },
];

export default function FAQ() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <div className="container mx-auto px-6 py-16">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h1 className="font-display font-bold text-5xl md:text-6xl mb-4">
                        Frequently Asked Questions
                    </h1>
                    <p className="text-xl text-muted-foreground">
                        Find answers to common questions about Flagstaff Social
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-6 py-16">
                <div className="space-y-12">
                    {faqs.map((section) => (
                        <div key={section.category}>
                            <h2 className="font-display font-bold text-2xl mb-6">
                                {section.category}
                            </h2>
                            <div className="space-y-4">
                                {section.items.map((item, idx) => (
                                    <Card key={idx} className="hover-elevate">
                                        <CardContent className="p-6">
                                            <h3 className="font-display font-semibold text-lg mb-3">
                                                {item.q}
                                            </h3>
                                            <p className="text-muted-foreground">
                                                {item.a}
                                            </p>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-primary/5 border-y py-16 my-16">
                <div className="container mx-auto px-6 text-center">
                    <h2 className="font-display font-bold text-3xl mb-4">
                        Didn't find your answer?
                    </h2>
                    <p className="text-lg text-muted-foreground mb-6">
                        Our support team is happy to help
                    </p>
                    <Button
                        size="lg"
                        variant="outline"
                        onClick={() =>
                            navigate(PagesRoutes.STATIC_SITE_CONTACT)
                        }
                    >
                        Contact Us
                    </Button>
                </div>
            </div>

            <Footer />
        </div>
    );
}
