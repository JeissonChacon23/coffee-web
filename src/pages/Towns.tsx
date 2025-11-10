import { useEffect, useState, useCallback } from "react";
import { query, orderBy, collection, getDocs } from "firebase/firestore";
import toast, { Toaster } from "react-hot-toast";
import { agregarMunicipio, db } from "../app/firebase";
import type { Department } from "../model/Deparment";
import type { Town } from "../model/Town";

export default function Towns() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [towns, setTowns] = useState<Town[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [form, setForm] = useState<Partial<Town>>({
        name: "",
        departmentId: "",
        departmentName: "",
        postalCode: "",
        active: true,
    });

    /**
     * 🔄 Cargar departamentos y municipios desde Firestore
     */
    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            // Cargar departamentos ordenados alfabéticamente
            const depQuery = query(collection(db, "departments"), orderBy("name", "asc"));
            const depSnapshot = await getDocs(depQuery);
            const depData: Department[] = depSnapshot.docs.map((doc) => ({
                id: doc.id,
                ...(doc.data() as Omit<Department, "id">),
            }));
            setDepartments(depData);

            // Cargar municipios ordenados
            const townsQuery = query(collection(db, "towns"), orderBy("name", "asc"));
            const townsSnapshot = await getDocs(townsQuery);
            const townsData: Town[] = townsSnapshot.docs.map((doc) => ({
                id: doc.id,
                ...(doc.data() as Omit<Town, "id">),
            }));
            setTowns(townsData);
        } catch (error) {
            console.error("Error cargando datos:", error);
            toast.error("❌ Error al cargar los datos desde Firestore");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    /**
     * 📝 Registrar nuevo municipio
     */
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!form.departmentId || !form.name?.trim() || !form.postalCode?.trim()) {
            toast.error("Por favor completa todos los campos obligatorios.");
            return;
        }

        const department = departments.find((d) => d.id === form.departmentId);
        const newTown: Town = {
            name: form.name!.trim(),
            departmentId: form.departmentId!,
            departmentName: department ? department.name : "",
            postalCode: form.postalCode!.trim(),
            active: form.active ?? true,
        };


        try {
            await agregarMunicipio(newTown);
            toast.success("✅ Municipio registrado correctamente");
            setForm({
                name: "",
                departmentId: "",
                departmentName: "",
                postalCode: "",
                active: true,
            });
            await loadData();
        } catch (err) {
            console.error("Error al agregar municipio:", err);
            toast.error("❌ Error al registrar el municipio");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            {/* Toaster para notificaciones */}
            <Toaster position="top-right" reverseOrder={false} />

            <div className="max-w-4xl mx-auto bg-white shadow-md rounded-2xl p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">
                        Registro de Municipios
                    </h1>

                </div>

                {/* 🟢 Formulario */}
                <form
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mb-8"
                >
                    {/* 🔹 Departamento */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Departamento
                        </label>
                        <div className="relative">
                            <select
                                value={form.departmentId}
                                onChange={(e) =>
                                    setForm({ ...form, departmentId: e.target.value })
                                }
                                className="appearance-none w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                required
                            >
                                <option value="">Seleccione un departamento</option>
                                {departments.map((dep, index) => (
                                    <option key={dep.id || `${dep.name}-${index}`} value={dep.id}>
                                        {dep.name}
                                    </option>
                                ))}
                            </select>
                            <span className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">
                                ▼
                            </span>
                        </div>
                    </div>

                    {/* 🔹 Código Postal */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Código postal
                        </label>
                        <input
                            type="text"
                            placeholder="Código postal"
                            value={form.postalCode}
                            onChange={(e) =>
                                setForm({ ...form, postalCode: e.target.value })
                            }
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                            required
                        />
                    </div>

                    {/* 🔹 Nombre del municipio */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Nombre del municipio
                        </label>
                        <input
                            type="text"
                            placeholder="Nombre del municipio"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                            required
                        />
                    </div>

                    {/* Espaciador */}
                    <div></div>

                    {/* 🔹 Activo */}
                    <label className="flex items-center gap-2 col-span-1 sm:col-span-2">
                        <input
                            type="checkbox"
                            checked={form.active}
                            onChange={(e) =>
                                setForm({ ...form, active: e.target.checked })
                            }
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <span className="text-gray-700 text-sm">Activo</span>
                    </label>

                    {/* 🔹 Botón Guardar */}
                    <div className="col-span-1 sm:col-span-2 flex justify-center mt-2">
                        <button
                            type="submit"
                            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                        >
                            Guardar municipio
                        </button>
                    </div>
                </form>

                {/* 🟣 Tabla de municipios */}
                {loading ? (
                    <p className="text-center text-gray-600">Cargando municipios...</p>
                ) : (
                    <div className="overflow-x-auto">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">
                            Municipios Registrados
                        </h2>
                        {towns.length === 0 ? (
                            <p className="text-gray-600">No hay municipios registrados.</p>
                        ) : (
                            <table className="w-full border border-gray-200 rounded-lg">
                                <thead className="bg-gray-100">
                                <tr>
                                    <th className="text-left px-4 py-2 border-b">Municipio</th>
                                    <th className="text-left px-4 py-2 border-b">Código Postal</th>
                                    <th className="text-left px-4 py-2 border-b">Departamento</th>
                                    <th className="text-left px-4 py-2 border-b">Activo</th>
                                </tr>
                                </thead>
                                <tbody>
                                {towns.map((t, index) => (
                                    <tr
                                        key={t.id || `${t.name}-${index}`}
                                        className="border-b hover:bg-gray-50"
                                    >
                                        <td className="px-4 py-2">{t.name}</td>
                                        <td className="px-4 py-2">{t.postalCode}</td>
                                        <td className="px-4 py-2">{t.departmentName}</td>
                                        <td className="px-4 py-2">{t.active ? "✅" : "❌"}</td>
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

