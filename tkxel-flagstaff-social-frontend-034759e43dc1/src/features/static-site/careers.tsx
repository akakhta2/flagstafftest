import { useNavigate } from 'react-router-dom';
import { MapPin, Briefcase } from 'lucide-react';

import { Button, Card, CardContent } from '../../ui';
import { PagesRoutes } from '../../routes';
import { Footer, Header } from './components';

const jobs = [
    {
        title: 'Senior Full-Stack Engineer',
        department: 'Engineering',
        location: 'Remote',
        type: 'Full-time',
        description:
            'Join our engineering team to build the next generation of social media marketing tools.',
    },
    {
        title: 'Product Manager',
        department: 'Product',
        location: 'Remote',
        type: 'Full-time',
        description:
            'Lead the vision and strategy for our core product features and roadmap.',
    },
    {
        title: 'Customer Success Manager',
        department: 'Customer Success',
        location: 'Remote',
        type: 'Full-time',
        description:
            'Help our customers succeed and grow with Flagstaff Social.',
    },
    {
        title: 'Marketing Specialist',
        department: 'Marketing',
        location: 'Remote',
        type: 'Full-time',
        description:
            'Drive growth and build our brand through strategic marketing initiatives.',
    },
];

export default function Careers() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <div className="container mx-auto px-6 py-16">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h1 className="font-display font-bold text-5xl md:text-6xl mb-4">
                        Join Our Team
                    </h1>
                    <p className="text-xl text-muted-foreground">
                        Help us build the future of social media marketing
                    </p>
                </div>
            </div>

            <div className="bg-primary/5 border-y py-16 mb-16">
                <div className="container mx-auto px-6">
                    <div className="max-w-3xl mx-auto">
                        <h2 className="font-display font-bold text-3xl mb-6">
                            Why Join Flagstaff Social?
                        </h2>
                        <div className="grid md:grid-cols-2 gap-8">
                            <div>
                                <h3 className="font-display font-semibold text-lg mb-2">
                                    Innovative Product
                                </h3>
                                <p className="text-muted-foreground">
                                    Work on cutting-edge AI and social media
                                    technology that's changing how teams market
                                    online.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-display font-semibold text-lg mb-2">
                                    Great Team
                                </h3>
                                <p className="text-muted-foreground">
                                    Collaborate with passionate, talented people
                                    who are excited about what they do.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-display font-semibold text-lg mb-2">
                                    Remote First
                                </h3>
                                <p className="text-muted-foreground">
                                    Work from anywhere. We believe in
                                    flexibility and trust our team to do their
                                    best work.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-display font-semibold text-lg mb-2">
                                    Growth Opportunity
                                </h3>
                                <p className="text-muted-foreground">
                                    Join an early-stage startup with massive
                                    growth potential and room for advancement.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 py-16">
                <h2 className="font-display font-bold text-3xl mb-12">
                    Open Positions
                </h2>
                <div className="grid md:grid-cols-2 gap-6">
                    {jobs.map((job, idx) => (
                        <Card key={idx} className="hover-elevate flex flex-col">
                            <CardContent className="p-6 flex-1 flex flex-col">
                                <h3 className="font-display font-bold text-xl mb-2">
                                    {job.title}
                                </h3>
                                <div className="flex flex-wrap gap-3 mb-4">
                                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                                        <Briefcase className="h-4 w-4" />
                                        {job.department}
                                    </span>
                                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                                        <MapPin className="h-4 w-4" />
                                        {job.location}
                                    </span>
                                    <span className="text-sm bg-primary/10 px-3 py-1 rounded-full text-primary">
                                        {job.type}
                                    </span>
                                </div>
                                <p className="text-muted-foreground mb-6 flex-1">
                                    {job.description}
                                </p>
                                <Button variant="outline" className="w-full">
                                    View Details
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

            <div className="container mx-auto px-6 py-8 text-center">
                <p className="text-muted-foreground mb-4">
                    Don't see your perfect role? We're always looking for
                    talented people.
                </p>
                <Button
                    variant="outline"
                    onClick={() => navigate(PagesRoutes.STATIC_SITE_CONTACT)}
                >
                    Send us your resume
                </Button>
            </div>

            <Footer />
        </div>
    );
}
