import { useCallback, useRef, useState } from "react";

import { BreadcrumbMenu } from ".";
import ChevronDownIcon from "../../../assets/images/svgs/chevron-down.svg";
import Bell from "../../../assets/images/svgs/bell.svg";
import { useClickOutside, useStorage } from "../../../shared";
import { useNavigate } from "react-router-dom";

export const Header = () => {
    const { clearAll } = useStorage();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useClickOutside(dropdownRef, () => setOpen(false));

    const handleLogoutButtonClick = useCallback(() => {
        clearAll();
        navigate("/auth/login");
        setOpen(false);
    }, []);

    return (
        <header className="w-full h-16 pl-6 flex items-center justify-between">
            <BreadcrumbMenu />
            <div className="flex items-center space-x-4">
                <button
                    title="Notifications"
                    className="w-11 h-11 flex items-center justify-center rounded-full bg-[#FFFFFF66]"
                >
                    <img src={Bell} alt="Notifications" className="pointer-events-none" />
                </button>
                <div className="relative" ref={dropdownRef}>
                    <button
                        onClick={() => setOpen((prev) => !prev)}
                        className="flex items-center space-x-2 focus:outline-none"
                    >
                        <img src={ChevronDownIcon} alt="ChevronDownIcon" className="pointer-events-none" />
                    </button>

                    {/* Dropdown Menu */}
                    {open && (
                        <div className="absolute right-0 mt-2 w-40 bg-white border border-[#9AA4B2E5] rounded-lg shadow-lg py-2 z-50">
                            {/* <button className="block w-full text-left px-4 py-2 hover:bg-gray-100">
                                Profile
                            </button> */}
                            <button className="block w-full text-left px-4 py-2 hover:bg-gray-100 leading-6 tracking-[0.17px] text-[13px] text-[#000000DE]" onClick={handleLogoutButtonClick}>
                                Log out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};
