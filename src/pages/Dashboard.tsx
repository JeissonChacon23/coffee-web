// src/pages/Dashboard.tsx
// src/pages/Dashboard.tsx
import { Link } from "react-router-dom";
import { auth } from "../app/firebase";

export default function Dashboard() {
    return (
        <div className="space-y-8">
            {/* 🎯 Bienvenida */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    Bienvenido al Panel de Administración
                </h1>
                <p className="text-gray-600">
                    Gestiona todos los aspectos de Town's Coffee desde aquí
                </p>
                <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                    <span>👤 Usuario:</span>
                    <span className="font-medium text-gray-700">
                        {auth.currentUser?.email}
                    </span>
                </div>
            </div>

            {/* 📊 Tarjetas de acceso rápido */}
            <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Acceso Rápido
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <DashboardCard
                        to="/departments"
                        icon="🗺️"
                        title="Departamentos"
                        description="Gestionar departamentos de Colombia"
                        color="blue"
                    />
                    <DashboardCard
                        to="/municipalities"
                        icon="🏙️"
                        title="Municipios"
                        description="Administrar municipios"
                        color="green"
                        disabled
                    />
                    <DashboardCard
                        to="/farmers"
                        icon="👨‍🌾"
                        title="Caficultores"
                        description="Registrar y gestionar caficultores"
                        color="orange"
                        disabled
                    />
                    <DashboardCard
                        to="/farms"
                        icon="🏡"
                        title="Fincas"
                        description="Administrar fincas cafeteras"
                        color="purple"
                        disabled
                    />
                    <DashboardCard
                        to="/crops"
                        icon="🌱"
                        title="Cultivos"
                        description="Gestionar cultivos de café"
                        color="teal"
                        disabled
                    />
                    <DashboardCard
                        to="/coffee-types"
                        icon="☕"
                        title="Tipos de Café"
                        description="Catálogo de variedades de café"
                        color="amber"
                        disabled
                    />
                </div>
            </div>

            {/* ℹ️ Instrucciones */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">
                    📋 Orden de registro
                </h3>
                <ol className="text-blue-800 space-y-2 list-decimal list-inside">
                    <li>Primero registra los <strong>Departamentos</strong></li>
                    <li>Luego los <strong>Municipios</strong> (requiere departamento)</li>
                    <li>Después los <strong>Caficultores</strong></li>
                    <li>Luego las <strong>Fincas</strong> (requiere caficultor)</li>
                    <li>Después los <strong>Cultivos</strong> (requiere finca)</li>
                    <li>Finalmente los <strong>Tipos de Café</strong></li>
                </ol>
            </div>
        </div>
    );
}

// Componente de tarjeta
interface DashboardCardProps {
    to: string;
    icon: string;
    title: string;
    description: string;
    color: string;
    disabled?: boolean;
}

function DashboardCard({ to, icon, title, description, color, disabled }: DashboardCardProps) {
    const colorClasses = {
        blue: "from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700",
        green: "from-green-500 to-green-600 hover:from-green-600 hover:to-green-700",
        orange: "from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700",
        purple: "from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700",
        teal: "from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700",
        amber: "from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700",
    };

    if (disabled) {
        return (
            <div className="bg-gray-100 rounded-xl p-6 border-2 border-dashed border-gray-300 opacity-60 cursor-not-allowed">
                <div className="text-4xl mb-3">{icon}</div>
                <h3 className="text-lg font-semibold text-gray-500 mb-2">{title}</h3>
                <p className="text-sm text-gray-400">{description}</p>
                <span className="inline-block mt-4 text-xs text-gray-500 font-medium">
                    Próximamente
                </span>
            </div>
        );
    }

    return (
        <Link
            to={to}
            className={`
                bg-gradient-to-br ${colorClasses[color as keyof typeof colorClasses]}
                rounded-xl p-6 text-white shadow-lg hover:shadow-xl
                transform hover:-translate-y-1 transition-all duration-200
            `}
        >
            <div className="text-4xl mb-3">{icon}</div>
            <h3 className="text-lg font-semibold mb-2">{title}</h3>
            <p className="text-sm text-white/90">{description}</p>
            <div className="mt-4 flex items-center text-sm font-medium">
                Ir al módulo
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
            </div>
        </Link>
    );
}