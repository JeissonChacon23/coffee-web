// src/components/DashboardLayout.tsx
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../app/firebase";

export default function DashboardLayout() {
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = async () => {
        await signOut(auth);
        navigate("/login");
    };

    // ✅ Helper mejorado: reconoce rutas que empiezan por el path
    const isActive = (path: string) => location.pathname.startsWith(path);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* 🔹 Encabezado */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        {/* 🔸 Logo */}
                        <Link
                            to="/dashboard"
                            className="text-2xl font-bold text-gray-900 hover:text-blue-600 transition-colors"
                        >
                            ☕ Town's Coffee
                        </Link>

                        {/* 🔸 Navegación */}
                        <nav className="flex items-center gap-1">
                            <NavLink to="/departments" active={isActive("/departments")}>
                                Departamentos
                            </NavLink>
                            <NavLink to="/towns" active={isActive("/towns")}>
                                Municipios
                            </NavLink>
                            <NavLink to="/farmers" active={isActive("/farmers")}>
                                Caficultores
                            </NavLink>
                            <NavLink to="/farms" active={isActive("/farms")}>
                                Fincas
                            </NavLink>
                            <NavLink to="/crops" active={isActive("/crops")}>
                                Cultivos
                            </NavLink>
                            <NavLink to="/coffee" active={isActive("/coffee")}>
                                Café
                            </NavLink>
                        </nav>

                        {/* 🔸 Usuario y logout */}
                        <div className="flex items-center gap-4">
                            <button
                                onClick={handleLogout}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                            >
                                Cerrar sesión
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* 🔹 Contenido */}
            <main className="max-w-7xl mx-auto px-6 py-8">
                <Outlet />
            </main>
        </div>
    );
}

// 🔸 Componente auxiliar para los links de navegación
function NavLink({
                     to,
                     active,
                     children,
                 }: {
    to: string;
    active: boolean;
    children: React.ReactNode;
}) {
    return (
        <Link
            to={to}
            className={`
                px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${
                active
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
            }
            `}
        >
            {children}
        </Link>
    );
}