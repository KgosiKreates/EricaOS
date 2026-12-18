import Landing from "../pages/Landing";
import Register from "../pages/Register";
import Login from "../pages/Login";

import GuestRoute from "./GuestRoute";
import ProtectedRoute from "./ProtectedRoute";
import AuthLayout from "../layouts/AuthLayout";
import DashLayout from "../layouts/DashLayout";

import { logout } from "../utils/authService";
import { createBrowserRouter, createRoutesFromElements, Navigate, Route } from "react-router-dom";
import Dashboard from "../pages/Dashboard";
import Lexicon from "../pages/Lexicon";
import Contacts from "../pages/Contacts";

function Logout() {
    logout();
    return <Navigate to="/login" />;
}

export const router = createBrowserRouter(
    createRoutesFromElements(
        <>
            <Route path="/" element={<Landing />} />

            <Route element={<AuthLayout />}>
                <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
                <Route path="/sign-up" element={<GuestRoute><Register /></GuestRoute>} />
            </Route>

            <Route path="/dashboard" element={<ProtectedRoute><DashLayout /></ProtectedRoute>}>
                <Route index element={<Dashboard />}/>
                <Route path="lexicon" element={<Lexicon />}/>
                <Route path="contacts" element={<Contacts />}/>
            </Route>

            <Route path="/logout" element={<Logout />} />
        </>
    )
)