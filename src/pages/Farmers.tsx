import { useEffect, useState, useCallback } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db, agregarCaficultor } from "../app/firebase";
import type { Department } from "../model/Deparment";
import type { Town } from "../model/Town";
import type { Farmer } from "../model/Farmer";
import toast, { Toaster } from "react-hot-toast";

export default function Farmers() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [towns, setTowns] = useState<Town[]>([]);
    const [farmers, setFarmers] = useState<Farmer[]>([]);
    const [filteredTowns, setFilteredTowns] = useState<Town[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    const [form, setForm] = useState<Partial<Farmer>>({
        name: "",
        lastName: "",
        idNumber: "",
        phone: "",
        departmentId: "",
        departmentName: "",
        townId: "",
        townName: "",
        gender: "",
        birthDate: "",
        farms: [],
        active: true,
    });

    /**
     * 🔄 Cargar departamentos, municipios y caficultores desde Firestore
     */
    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            // Cargar departamentos ordenados alfabéticamente
            const depQuery = query(collection(db, "departments"), orderBy("name", "asc"));
            const depSnapshot = await getDocs(depQuery);
            const deps = depSnapshot.docs.map((d) => ({
                id: d.id,
                ...d.data()
            } as Department));

            // Cargar municipios ordenados
            const townQuery = query(collection(db, "towns"), orderBy("name", "asc"));
            const townSnapshot = await getDocs(townQuery);
            const tns = townSnapshot.docs.map((d) => ({
                id: d.id,
                ...d.data()
            } as Town));

            // Cargar caficultores ordenados
            const farmersQuery = query(collection(db, "farmers"), orderBy("lastName", "asc"));
            const farmersSnapshot = await getDocs(farmersQuery);
            const frms = farmersSnapshot.docs.map((d) => ({
                id: d.id,
                ...d.data()
            } as Farmer));

            setDepartments(deps);
            setTowns(tns);
            setFarmers(frms);
        } catch (err) {
            console.error("Error cargando datos:", err);
            toast.error("❌ Error al cargar los datos desde Firestore");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Filtrar municipios cuando cambia departmentId
    useEffect(() => {
        if (form.departmentId) {
            setFilteredTowns(towns.filter((t) => t.departmentId === form.departmentId));
        } else {
            setFilteredTowns([]);
        }
    }, [form.departmentId, towns]);

    const handleChange = (field: keyof Farmer, value: string | boolean | string[]) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (
            !form.name?.trim() ||
            !form.lastName?.trim() ||
            !form.idNumber?.trim() ||
            !form.phone?.trim() ||
            !form.departmentId ||
            !form.townId ||
            !form.gender ||
            !form.birthDate
        ) {
            toast.error("Por favor completa todos los campos obligatorios.");
            return;
        }

        const selectedDepartment = departments.find((d) => d.id === form.departmentId);
        const selectedTown = towns.find((t) => t.id === form.townId);

        const newFarmer: Omit<Farmer, 'id'> = {
            name: form.name!.trim(),
            lastName: form.lastName!.trim(),
            idNumber: form.idNumber!.trim(),
            phone: form.phone!.trim(),
            departmentId: form.departmentId!,
            departmentName: selectedDepartment?.name || "",
            townId: form.townId!,
            townName: selectedTown?.name || "",
            gender: form.gender!,
            birthDate: form.birthDate!,
            farms: form.farms ?? [],
            active: form.active ?? true,
        };

        try {
            await agregarCaficultor(newFarmer as Farmer);
            toast.success("✅ Caficultor registrado correctamente");
            // limpiar formulario
            setForm({
                name: "",
                lastName: "",
                idNumber: "",
                phone: "",
                departmentId: "",
                departmentName: "",
                townId: "",
                townName: "",
                gender: "",
                birthDate: "",
                farms: [],
                active: true,
            });
            setFilteredTowns([]);
            await loadData();
        } catch (err) {
            console.error("Error al guardar caficultor:", err);
            toast.error("❌ Error al guardar caficultor");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <Toaster position="top-right" reverseOrder={false} />

            <div className="max-w-5xl mx-auto bg-white shadow-md rounded-2xl p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Registro de Caficultores</h1>

                </div>

                {/* 🟢 Formulario */}
                <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mb-8">
                    {/* Nombre */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Nombre
                        </label>
                        <input
                            type="text"
                            placeholder="Nombre"
                            value={form.name ?? ""}
                            onChange={(e) => handleChange("name", e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                            required
                        />
                    </div>

                    {/* Apellido */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Apellido
                        </label>
                        <input
                            type="text"
                            placeholder="Apellido"
                            value={form.lastName ?? ""}
                            onChange={(e) => handleChange("lastName", e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                            required
                        />
                    </div>

                    {/* Documento */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Número de documento
                        </label>
                        <input
                            type="text"
                            placeholder="Número de documento"
                            value={form.idNumber ?? ""}
                            onChange={(e) => handleChange("idNumber", e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                            required
                        />
                    </div>

                    {/* Teléfono */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Teléfono
                        </label>
                        <input
                            type="text"
                            placeholder="Teléfono"
                            value={form.phone ?? ""}
                            onChange={(e) => handleChange("phone", e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                            required
                        />
                    </div>

                    {/* Género */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Género
                        </label>
                        <div className="relative">
                            <select
                                value={form.gender ?? ""}
                                onChange={(e) => handleChange("gender", e.target.value)}
                                className="appearance-none w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                required
                            >
                                <option value="">Seleccione un género</option>
                                <option value="Masculino">Masculino</option>
                                <option value="Femenino">Femenino</option>
                            </select>
                            <span className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">
                                ▼
                            </span>
                        </div>
                    </div>

                    {/* Fecha de nacimiento */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Fecha de nacimiento
                        </label>
                        <input
                            type="date"
                            value={form.birthDate ?? ""}
                            onChange={(e) => handleChange("birthDate", e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                            required
                        />
                    </div>

                    {/* Departamento */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Departamento
                        </label>
                        <div className="relative">
                            <select
                                value={form.departmentId ?? ""}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        departmentId: e.target.value,
                                        departmentName: departments.find((d) => d.id === e.target.value)?.name || "",
                                        townId: "",
                                        townName: "",
                                    }))
                                }
                                className="appearance-none w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                required
                            >
                                <option value="">Seleccione un departamento</option>
                                {departments.map((d, index) => (
                                    <option key={d.id || `${d.name}-${index}`} value={d.id}>
                                        {d.name}
                                    </option>
                                ))}
                            </select>
                            <span className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">
                                ▼
                            </span>
                        </div>
                    </div>

                    {/* Municipio */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Municipio
                        </label>
                        <div className="relative">
                            <select
                                value={form.townId ?? ""}
                                onChange={(e) => {
                                    const selectedId = e.target.value;
                                    const selected = filteredTowns.find((t) => t.id === selectedId);
                                    setForm((prev) => ({
                                        ...prev,
                                        townId: selectedId,
                                        townName: selected ? selected.name : "",
                                    }));
                                }}
                                disabled={!form.departmentId}
                                className="appearance-none w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition disabled:opacity-60 disabled:cursor-not-allowed"
                                required
                            >
                                <option value="">
                                    {form.departmentId ? "Seleccione un municipio" : "Seleccione un departamento primero"}
                                </option>
                                {filteredTowns.map((t, index) => (
                                    <option key={t.id || `${t.name}-${index}`} value={t.id}>
                                        {t.name}
                                    </option>
                                ))}
                            </select>
                            <span className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">
                                ▼
                            </span>
                        </div>
                    </div>

                    {/* Activo */}
                    <label className="flex items-center gap-2 col-span-1 sm:col-span-2">
                        <input
                            type="checkbox"
                            checked={form.active ?? true}
                            onChange={(e) => handleChange("active", e.target.checked)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <span className="text-gray-700 text-sm">Activo</span>
                    </label>

                    {/* Botón */}
                    <div className="col-span-1 sm:col-span-2 flex justify-center mt-2">
                        <button
                            type="submit"
                            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                        >
                            Guardar caficultor
                        </button>
                    </div>
                </form>

                {/* 🟣 Tabla de caficultores */}
                {loading ? (
                    <p className="text-center text-gray-600">Cargando caficultores...</p>
                ) : (
                    <div className="overflow-x-auto">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">
                            Caficultores Registrados
                        </h2>
                        {farmers.length === 0 ? (
                            <p className="text-gray-600">No hay caficultores registrados.</p>
                        ) : (
                            <table className="w-full border border-gray-200 rounded-lg">
                                <thead className="bg-gray-100">
                                <tr>
                                    <th className="text-left px-4 py-2 border-b">Nombre</th>
                                    <th className="text-left px-4 py-2 border-b">Apellido</th>
                                    <th className="text-left px-4 py-2 border-b">Documento</th>
                                    <th className="text-left px-4 py-2 border-b">Teléfono</th>
                                    <th className="text-left px-4 py-2 border-b">Municipio</th>
                                    <th className="text-left px-4 py-2 border-b">Departamento</th>
                                    <th className="text-left px-4 py-2 border-b">Activo</th>
                                </tr>
                                </thead>
                                <tbody>
                                {farmers.map((f, index) => (
                                    <tr
                                        key={f.id || `${f.idNumber}-${index}`}
                                        className="border-b hover:bg-gray-50"
                                    >
                                        <td className="px-4 py-2">{f.name}</td>
                                        <td className="px-4 py-2">{f.lastName}</td>
                                        <td className="px-4 py-2">{f.idNumber}</td>
                                        <td className="px-4 py-2">{f.phone}</td>
                                        <td className="px-4 py-2">{f.townName}</td>
                                        <td className="px-4 py-2">{f.departmentName}</td>
                                        <td className="px-4 py-2">{f.active ? "✅" : "❌"}</td>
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