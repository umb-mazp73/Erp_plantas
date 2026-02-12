import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { AuthService } from "../services/authService";

interface PrivateRouteProps {
    children: ReactNode;
    role?: "admin" | "usuario";
}

export default function PrivateRoute({ children, role }: PrivateRouteProps) {

    if (!AuthService.isAuthenticated()) {
        return <Navigate to="/login" replace />;
    }

    const user = AuthService.getUser();

    if (role && user?.rol !== role) {

        if (user?.rol === "admin") {
            return <Navigate to="/dashboard" replace />;
        } else {
            return <Navigate to="/facturacion" replace />;
        }
    }

    return <>{children}</>;
}
