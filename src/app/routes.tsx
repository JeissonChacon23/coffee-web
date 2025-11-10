import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import type { User } from "firebase/auth";
import { auth } from "./firebase";

// 🔹 Páginas
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Departments from "../pages/Departments";
import Towns from "../pages/Towns";
import Farmers from "../pages/Farmers"; // ← NUEVA PÁGINA DE CAFICULTORES
import Farms from "../pages/Farms";
// 🔹 Layout principal del dashboard
import DashboardLayout from "../components/DashboardLayout";
import Crops from "../pages/Crops.tsx";
import CoffeeManagement from "../pages/Coffee.tsx";

export default function AppRoutes() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    // 🔹 Verificar autenticación
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center text-gray-500">
                Cargando...
            </div>
        );
    }

    return (
        <BrowserRouter>
            <Routes>
                {/* 🔹 Ruta pública de login */}
                <Route
                    path="/login"
                    element={!user ? <Login /> : <Navigate to="/dashboard" replace />}
                />

                {/* 🔹 Rutas internas protegidas */}
                {user && (
                    <Route element={<DashboardLayout />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/departments" element={<Departments />} />
                        <Route path="/towns" element={<Towns />} />
                        <Route path="/farmers" element={<Farmers />} /> {/* ← NUEVA RUTA */}
                        <Route path="/farms" element={<Farms />} /> {/* ← NUEVA RUTA */}
                        <Route path="/crops" element={<Crops />} /> {/* ← NUEVA RUTA */}
                        <Route path="/coffee" element={<CoffeeManagement />} /> {/* ← NUEVA RUTA */}
                    </Route>
                )}

                {/* 🔹 Redirección por defecto */}
                <Route
                    path="*"
                    element={<Navigate to={user ? "/dashboard" : "/login"} replace />}
                />
            </Routes>
        </BrowserRouter>
    );
}