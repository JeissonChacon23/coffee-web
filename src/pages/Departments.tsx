import { useEffect, useState } from "react";
import { agregarDepartamento, listarDepartamentos } from "../app/firebase";
import type {Department} from "../model/Deparment.ts";

export default function Departments() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [form, setForm] = useState<Partial<Department>>({
        name: "",
        code: "",
        region: "",
        capital: "",
        active: true,
    });

    // 🔹 Cargar lista de departamentos al iniciar
    useEffect(() => {
        async function loadDepartments() {
            setLoading(true);
            const data = await listarDepartamentos();
            if (data.length === 0) {
                console.log("No hay departamentos, creando uno de prueba...");
                await agregarDepartamento();
                const updated = await listarDepartamentos();
                setDepartments(updated);
            } else {
                setDepartments(data);
            }
            setLoading(false);
        }
        loadDepartments();
    }, []);

    // 🔹 Manejador de envío del formulario
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!form.name || !form.code || !form.region || !form.capital) {
            alert("Por favor, completa todos los campos.");
            return;
        }

        await agregarDepartamento(form as Department);
        const updated = await listarDepartamentos();
        setDepartments(updated);

        setForm({
            name: "",
            code: "",
            region: "",
            capital: "",
            active: true,
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-4xl mx-auto bg-white shadow-md rounded-2xl p-6">
                <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
                    Registro de Departamentos
                </h1>

                {/* 🟢 Formulario */}
                <form
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8"
                >
                    <input
                        type="text"
                        placeholder="Nombre"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="border border-gray-300 rounded-lg px-4 py-2"
                    />
                    <input
                        type="text"
                        placeholder="Código"
                        value={form.code}
                        onChange={(e) => setForm({ ...form, code: e.target.value })}
                        className="border border-gray-300 rounded-lg px-4 py-2"
                    />
                    <input
                        type="text"
                        placeholder="Región"
                        value={form.region}
                        onChange={(e) => setForm({ ...form, region: e.target.value })}
                        className="border border-gray-300 rounded-lg px-4 py-2"
                    />
                    <input
                        type="text"
                        placeholder="Capital"
                        value={form.capital}
                        onChange={(e) => setForm({ ...form, capital: e.target.value })}
                        className="border border-gray-300 rounded-lg px-4 py-2"
                    />

                    <label className="flex items-center gap-2 col-span-1 sm:col-span-2">
                        <input
                            type="checkbox"
                            checked={form.active}
                            onChange={(e) => setForm({ ...form, active: e.target.checked })}
                        />
                        <span>Activo</span>
                    </label>

                    <button
                        type="submit"
                        className="col-span-1 sm:col-span-2 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                    >
                        Guardar Departamento
                    </button>
                </form>

                {/* 🟣 Lista de departamentos */}
                {loading ? (
                    <p className="text-center text-gray-600">Cargando departamentos...</p>
                ) : (
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">
                            Departamentos Registrados
                        </h2>
                        {departments.length === 0 ? (
                            <p className="text-gray-600">No hay departamentos registrados.</p>
                        ) : (
                            <table className="w-full border border-gray-200 rounded-lg">
                                <thead className="bg-gray-100">
                                <tr>
                                    <th className="text-left px-4 py-2 border-b">Nombre</th>
                                    <th className="text-left px-4 py-2 border-b">Código</th>
                                    <th className="text-left px-4 py-2 border-b">Región</th>
                                    <th className="text-left px-4 py-2 border-b">Capital</th>
                                    <th className="text-left px-4 py-2 border-b">Activo</th>
                                </tr>
                                </thead>
                                <tbody>
                                {departments.map((dep) => (
                                    <tr key={dep.id} className="border-b hover:bg-gray-50">
                                        <td className="px-4 py-2">{dep.name}</td>
                                        <td className="px-4 py-2">{dep.code}</td>
                                        <td className="px-4 py-2">{dep.region}</td>
                                        <td className="px-4 py-2">{dep.capital}</td>
                                        <td className="px-4 py-2">
                                            {dep.active ? "✅" : "❌"}
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}