import Ellipse from '../../assets/images/svgs/ellipse.svg';

interface OnboardingLayoutProps {
  children: React.ReactNode;
}

export const OnboardingLayout = ({ children }: OnboardingLayoutProps) => {
  return (
    <div className="min-h-screen bg-[#ECECEC] relative p-6">
      <div className="min-h-[calc(100vh-48px)] bg-[#FFFFFF66] rounded-3xl">
        {children}
      </div>
      <img src={Ellipse} alt="radial-image" className="absolute bottom-0 left-0 pointer-events-none" />
    </div>
  );
};
