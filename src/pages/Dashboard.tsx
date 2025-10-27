import { signOut } from "firebase/auth";
import { auth } from "../app/firebase";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
    const navigate = useNavigate();

    const handleLogout = async () => {
        await signOut(auth);
        navigate("/login");
    };

    const user = auth.currentUser;

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-100 via-gray-50 to-gray-100 text-gray-900">
            {/* Navbar */}
            <header className="backdrop-blur-md bg-white/60 border-b border-gray-200 shadow-sm px-6 py-4 flex justify-between items-center">
                <h1 className="text-2xl font-semibold tracking-tight">☕ Town’s Coffee Admin</h1>
                <div className="flex items-center gap-4">
                    {user && (
                        <span className="text-sm text-gray-600">
                            {user.email}
                        </span>
                    )}
                    <button
                        onClick={handleLogout}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200/60 hover:bg-gray-300/60 rounded-xl transition-colors"
                    >
                        Cerrar sesión
                    </button>
                </div>
            </header>

            {/* Contenido principal */}
            <main className="flex-1 flex flex-col items-center justify-center p-8">
                <div className="bg-white/70 backdrop-blur-sm border border-gray-200 rounded-2xl shadow-md p-10 max-w-lg text-center">
                    <h2 className="text-2xl font-semibold mb-4">Bienvenido al panel de administración</h2>
                    <p className="text-gray-600">
                        Aquí podrás gestionar departamentos, municipios, caficultores y más.
                    </p>
                </div>
            </main>
        </div>
    );
}