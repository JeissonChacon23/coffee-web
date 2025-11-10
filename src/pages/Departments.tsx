import { useEffect, useState } from "react";
import { agregarDepartamento, listarDepartamentos } from "../app/firebase";
import type { Department } from "../model/Deparment.ts";
import toast, { Toaster } from "react-hot-toast";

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

    // 🔹 Cargar lista de departamentos
    useEffect(() => {
        async function loadDepartments() {
            try {
                setLoading(true);
                const data = await listarDepartamentos();
                const sorted = data.sort((a, b) => a.name.localeCompare(b.name));
                setDepartments(sorted);
            } catch (error) {
                toast.error("Error al cargar los departamentos");
            } finally {
                setLoading(false);
            }
        }
        loadDepartments();
    }, []);

    // 🔹 Enviar formulario
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!form.name || !form.code || !form.region || !form.capital) {
            toast.error("Por favor, completa todos los campos.");
            return;
        }

        try {
            await agregarDepartamento(form as Department);
            toast.success("Departamento agregado correctamente");

            const updated = await listarDepartamentos();
            const sorted = updated.sort((a, b) => a.name.localeCompare(b.name));
            setDepartments(sorted);

            setForm({
                name: "",
                code: "",
                region: "",
                capital: "",
                active: true,
            });
        } catch (error) {
            toast.error("Error al agregar el departamento");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <Toaster position="top-right" />

            <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-2xl p-8 border border-gray-100">
                <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
                    Registro de Departamentos
                </h1>

                {/* 🟢 Formulario */}
                <form
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-10"
                >
                    {/* Nombre */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">
                            Nombre
                        </label>
                        <input
                            type="text"
                            placeholder="Ej. Santander"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-white text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-amber-400 focus:outline-none"
                        />
                    </div>

                    {/* Código */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">
                            Código
                        </label>
                        <input
                            type="text"
                            placeholder="Ej. 68"
                            value={form.code}
                            onChange={(e) => setForm({ ...form, code: e.target.value })}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-white text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-amber-400 focus:outline-none"
                        />
                    </div>

                    {/* Región */}
                    <div className="relative">
                        <label className="block text-gray-700 font-medium mb-1">
                            Región
                        </label>
                        <select
                            value={form.region}
                            onChange={(e) => setForm({ ...form, region: e.target.value })}
                            className={`w-full border border-gray-300 rounded-lg px-4 py-2 appearance-none bg-white text-gray-700 focus:ring-2 focus:ring-amber-400 focus:outline-none ${
                                !form.region ? "text-gray-400" : ""
                            }`}
                        >
                            <option value="">Seleccione una región</option>
                            <option value="Caribe">Caribe</option>
                            <option value="Pacífico">Pacífico</option>
                            <option value="Orinoquía">Orinoquía</option>
                            <option value="Amazonía">Amazonía</option>
                            <option value="Andina">Andina</option>
                            <option value="Insular">Insular</option>
                        </select>
                        <span className="absolute right-3 top-10 text-gray-400 pointer-events-none">
                            ▾
                        </span>
                    </div>

                    {/* Capital */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">
                            Capital
                        </label>
                        <input
                            type="text"
                            placeholder="Ej. Bucaramanga"
                            value={form.capital}
                            onChange={(e) => setForm({ ...form, capital: e.target.value })}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-white text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-amber-400 focus:outline-none"
                        />
                    </div>

                    {/* Activo */}
                    <label className="flex items-center gap-2 col-span-1 sm:col-span-2 mt-2">
                        <input
                            type="checkbox"
                            checked={form.active}
                            onChange={(e) => setForm({ ...form, active: e.target.checked })}
                        />
                        <span className="text-gray-700">Activo</span>
                    </label>

                    {/* Botón Guardar */}
                    <div className="col-span-1 sm:col-span-2 flex justify-center mt-4">
                        <button
                            type="submit"
                            className="bg-amber-500 text-white px-8 py-2 rounded-lg text-lg font-semibold hover:bg-amber-600 transition-colors shadow-sm disabled:opacity-60"
                            disabled={loading}
                        >
                            {loading ? "Guardando..." : "Guardar Departamento"}
                        </button>
                    </div>
                </form>

                {/* 🟣 Lista de departamentos */}
                {loading ? (
                    <p className="text-center text-gray-500">
                        Cargando departamentos...
                    </p>
                ) : (
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">
                            Departamentos Registrados
                        </h2>

                        {departments.length === 0 ? (
                            <p className="text-gray-500">
                                No hay departamentos registrados.
                            </p>
                        ) : (
                            <div className="overflow-x-auto rounded-lg border border-gray-200">
                                <table className="w-full border-collapse">
                                    <thead className="bg-amber-100 text-gray-800">
                                    <tr>
                                        <th className="text-left px-4 py-2 border-b">
                                            Nombre
                                        </th>
                                        <th className="text-left px-4 py-2 border-b">
                                            Código
                                        </th>
                                        <th className="text-left px-4 py-2 border-b">
                                            Región
                                        </th>
                                        <th className="text-left px-4 py-2 border-b">
                                            Capital
                                        </th>
                                        <th className="text-left px-4 py-2 border-b">
                                            Activo
                                        </th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {departments.map((dep, index) => (
                                        <tr
                                            key={dep.id || index}
                                            className="border-b hover:bg-amber-50"
                                        >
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
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
