import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header, Sidebar } from './components';

import Ellipse from '../../assets/images/svgs/ellipse.svg';
import { TokenValidity } from '../../ui';


interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout = ({ children }: Readonly<DashboardLayoutProps>) => {

  return (
    <div className="min-h-screen bg-[#E7E5E5] flex relative">
      <Sidebar />
      <main className="w-full flex-1 pr-6 overflow-hidden">
        <Header />
        <TokenValidity />
        <Outlet />
      </main>
      <img src={Ellipse} alt="radial-image" className="absolute bottom-0 left-0 pointer-events-none z-0" />
    </div>
  );
};
