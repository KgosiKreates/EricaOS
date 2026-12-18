import { Navigate } from "react-router-dom";
import { useEffect, useState, type ReactNode } from "react";
import { REFRESH_TOKEN } from "../api/constants";

function ProtectedRoute({ children }: { children: ReactNode }) {
    const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

    useEffect(() => {
        const refreshToken = localStorage.getItem(REFRESH_TOKEN);
        setIsAuthorized(!!refreshToken);
    }, []);

    if (isAuthorized === null) {
        <Navigate to="/login" replace />
    }

    return isAuthorized
        ? children
        : <Navigate to="/login" replace />;
}

export default ProtectedRoute;