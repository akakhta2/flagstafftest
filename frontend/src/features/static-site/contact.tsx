import { Mail, MessageSquare, Phone } from 'lucide-react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

import { Button, Card, CardContent, Input, Textarea } from '../../ui';
import { Footer, Header } from './components';
import toastHelper from '../../lib/tostify.helper';

const schema = yup.object().shape({
    name: yup
        .string()
        .required(
            'This field is required. Please complete all mandatory fields before proceeding.'
        ),
    email: yup
        .string()
        .required(
            'This field is required. Please complete all mandatory fields before proceeding.'
        )
        .matches(
            /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
            'Please enter a valid email address.'
        ),
    subject: yup
        .string()
        .required(
            'This field is required. Please complete all mandatory fields before proceeding.'
        ),
    message: yup
        .string()
        .max(280, 'Message cannot exceed 280 characters')
        .required(
            'This field is required. Please complete all mandatory fields before proceeding.'
        ),
});

export default function Contact() {
    const {
        register,
        handleSubmit: submitHandler,
        formState: { errors, isValid },
    } = useForm({
        resolver: yupResolver(schema),
        mode: 'onChange',
    });
    const onSubmit = () => {
        toastHelper.info(
            'You cannot send message yet, please try again later.'
        );
    };

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <div className="container mx-auto px-6 py-16">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h1 className="font-display font-bold text-5xl md:text-6xl mb-4">
                        Get In Touch
                    </h1>
                    <p className="text-xl text-muted-foreground">
                        Have questions? We'd love to hear from you. Send us a
                        message and we'll respond as soon as possible.
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-6 mb-16">
                <div className="grid md:grid-cols-3 gap-6 mb-16">
                    <Card className="hover-elevate">
                        <CardContent className="p-6 text-center">
                            <div className="p-3 rounded-lg bg-primary/10 w-fit mx-auto mb-4">
                                <Mail className="h-6 w-6 text-primary" />
                            </div>
                            <h3 className="font-display font-semibold text-lg mb-2">
                                Email
                            </h3>
                            <p className="text-muted-foreground">
                                support@flagstaffsocial.com
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="hover-elevate">
                        <CardContent className="p-6 text-center">
                            <div className="p-3 rounded-lg bg-primary/10 w-fit mx-auto mb-4">
                                <MessageSquare className="h-6 w-6 text-primary" />
                            </div>
                            <h3 className="font-display font-semibold text-lg mb-2">
                                Chat
                            </h3>
                            <p className="text-muted-foreground">
                                Live chat available during business hours
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="hover-elevate">
                        <CardContent className="p-6 text-center">
                            <div className="p-3 rounded-lg bg-primary/10 w-fit mx-auto mb-4">
                                <Phone className="h-6 w-6 text-primary" />
                            </div>
                            <h3 className="font-display font-semibold text-lg mb-2">
                                Sales
                            </h3>
                            <p className="text-muted-foreground">
                                sales@flagstaffsocial.com
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="container mx-auto px-6 py-16">
                <div className="max-w-2xl mx-auto">
                    <Card>
                        <CardContent className="p-8">
                            <h2 className="font-display font-bold text-2xl mb-6">
                                Send us a message
                            </h2>
                            <form
                                onSubmit={submitHandler(onSubmit)}
                                className="space-y-3"
                            >
                                <div className="grid md:grid-cols-2 gap-6">
                                    <Input
                                        label="Name"
                                        name="name"
                                        placeholder="Your name"
                                        register={register}
                                        error={errors.name}
                                    />
                                    <Input
                                        label="Email"
                                        name="email"
                                        placeholder="Your@email.com"
                                        register={register}
                                        error={errors.email}
                                    />
                                </div>
                                <Input
                                    label="Subject"
                                    name="subject"
                                    placeholder="What's this about?"
                                    register={register}
                                    error={errors.subject}
                                />
                                <Textarea
                                    label="Message"
                                    name="message"
                                    placeholder="Tell us more..."
                                    rows={3}
                                    register={register}
                                    error={errors.message}
                                />

                                <Button
                                    type="submit"
                                    size="lg"
                                    className="w-full"
                                    disabled={!isValid}
                                    data-testid="button-contact-submit"
                                >
                                    Send Message
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <Footer />
        </div>
    );
}
