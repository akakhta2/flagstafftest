export const Footer = () => {
    return (
        <footer className="border-t">
            <div className="container mx-auto px-6 py-8 text-center text-sm text-muted-foreground">
                <p>
                    © {new Date().getFullYear()} Flagstaff Social. All rights
                    reserved.
                </p>
            </div>
        </footer>
    );
};
