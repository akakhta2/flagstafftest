import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

import { useStorage } from "../../shared";
import { useEffect } from "react";

export const TokenValidity: React.FC = () => {
    const { getItem, clearAll } = useStorage();
    const ONE_SECOND_IN_MILI_SECONDS = 1000;
    const navigate = useNavigate();

    useEffect(() => {
        const token = getItem("token");
        if (token) {
            const decodedToken = jwtDecode(token as string);
            const userTokenExpiration = decodedToken?.exp ?? 0;
            const currentTime = Date.now() / ONE_SECOND_IN_MILI_SECONDS;

            if (userTokenExpiration < currentTime) {
                clearAll();
                navigate('/auth/login');
            } else {
                const timeUntilExpiration = (userTokenExpiration - currentTime) * ONE_SECOND_IN_MILI_SECONDS;
                setTimeout(() => {
                    clearAll();
                    navigate('/auth/login');
                }, timeUntilExpiration);
            }
        } else {
            navigate('/auth/login');
        }
    }, [clearAll, navigate, getItem]);

    return <></>;
};