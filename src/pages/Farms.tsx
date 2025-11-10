import { useEffect, useState, useCallback } from "react";
import { collection, getDocs, query, orderBy, doc, updateDoc, arrayUnion, addDoc } from "firebase/firestore";
import { db } from "../app/firebase";
import type { Department } from "../model/Deparment";
import type { Town } from "../model/Town";
import type { Farmer } from "../model/Farmer";
import type { Farm } from "../model/Farm";
import toast, { Toaster } from "react-hot-toast";

export default function Farms() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [towns, setTowns] = useState<Town[]>([]);
    const [farmers, setFarmers] = useState<Farmer[]>([]);
    const [farms, setFarms] = useState<Farm[]>([]);
    const [filteredTowns, setFilteredTowns] = useState<Town[]>([]);
    const [filteredFarmers, setFilteredFarmers] = useState<Farmer[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    const [form, setForm] = useState<Partial<Farm>>({
        name: "",
        vereda: "",
        crops: [],
        altitude: "",
        departmentId: "",
        departmentName: "",
        townId: "",
        townName: "",
        ownerId: "",
        ownerName: "",
        active: true,
    });

    /**
     * 🔄 Cargar departamentos, municipios, caficultores y fincas desde Firestore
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

            // Cargar fincas ordenadas
            const farmsQuery = query(collection(db, "farms"), orderBy("name", "asc"));
            const farmsSnapshot = await getDocs(farmsQuery);
            const fncs = farmsSnapshot.docs.map((d) => ({
                id: d.id,
                ...d.data()
            } as Farm));

            setDepartments(deps);
            setTowns(tns);
            setFarmers(frms);
            setFarms(fncs);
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

    // Filtrar caficultores cuando cambia townId
    useEffect(() => {
        if (form.townId) {
            setFilteredFarmers(farmers.filter((f) => f.townId === form.townId && f.active));
        } else {
            setFilteredFarmers([]);
        }
    }, [form.townId, farmers]);

    const handleChange = (field: keyof Farm, value: string | boolean | string[]) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (
            !form.name?.trim() ||
            !form.vereda?.trim() ||
            !form.altitude?.trim() ||
            !form.departmentId ||
            !form.townId ||
            !form.ownerId
        ) {
            toast.error("Por favor completa todos los campos obligatorios.");
            return;
        }

        const selectedDepartment = departments.find((d) => d.id === form.departmentId);
        const selectedTown = towns.find((t) => t.id === form.townId);
        const selectedOwner = farmers.find((f) => f.id === form.ownerId);

        const newFarm: Omit<Farm, 'id'> = {
            name: form.name!.trim(),
            vereda: form.vereda!.trim(),
            crops: form.crops ?? [],
            altitude: form.altitude!.trim(),
            departmentId: form.departmentId!,
            departmentName: selectedDepartment?.name || "",
            townId: form.townId!,
            townName: selectedTown?.name || "",
            ownerId: form.ownerId!,
            ownerName: selectedOwner ? `${selectedOwner.name} ${selectedOwner.lastName}` : "",
            active: form.active ?? true,
        };

        try {
            // Guardar finca en Firestore
            const farmRef = await addDoc(collection(db, "farms"), newFarm);

            // Actualizar el array de farms en el caficultor propietario
            const farmerRef = doc(db, "farmers", form.ownerId!);
            await updateDoc(farmerRef, {
                farms: arrayUnion(farmRef.id)
            });

            toast.success("✅ Finca registrada correctamente");

            // Limpiar formulario
            setForm({
                name: "",
                vereda: "",
                crops: [],
                altitude: "",
                departmentId: "",
                departmentName: "",
                townId: "",
                townName: "",
                ownerId: "",
                ownerName: "",
                active: true,
            });
            setFilteredTowns([]);
            setFilteredFarmers([]);
            await loadData();
        } catch (err) {
            console.error("Error al guardar finca:", err);
            toast.error("❌ Error al guardar finca");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <Toaster position="top-right" reverseOrder={false} />

            <div className="max-w-5xl mx-auto bg-white shadow-md rounded-2xl p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Registro de Fincas</h1>
                    <button
                        onClick={loadData}
                        className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
                    >
                        🔄 Actualizar
                    </button>
                </div>

                {/* 🟢 Formulario */}
                <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mb-8">

                    {/* Nombre de la finca */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Nombre de la finca
                        </label>
                        <input
                            type="text"
                            placeholder="Nombre de la finca"
                            value={form.name ?? ""}
                            onChange={(e) => handleChange("name", e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50
                       text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500
                       focus:bg-white transition"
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
                                        departmentName:
                                            departments.find((d) => d.id === e.target.value)?.name || "",
                                        townId: "",
                                        townName: "",
                                        ownerId: "",
                                        ownerName: "",
                                    }))
                                }
                                className="appearance-none w-full border border-gray-300 rounded-lg px-4 py-2
                           bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500
                           focus:bg-white transition"
                                required
                            >
                                <option value="">Seleccione un departamento</option>
                                {departments.map((d, index) => (
                                    <option key={d.id || `${d.name}-${index}`} value={d.id}>
                                        {d.name}
                                    </option>
                                ))}
                            </select>
                            <span className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">▼</span>
                        </div>
                    </div>

                    {/* Vereda */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Vereda
                        </label>
                        <input
                            type="text"
                            placeholder="Vereda"
                            value={form.vereda ?? ""}
                            onChange={(e) => handleChange("vereda", e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50
                       text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500
                       focus:bg-white transition"
                            required
                        />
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
                                        ownerId: "",
                                        ownerName: "",
                                    }));
                                }}
                                disabled={!form.departmentId}
                                className="appearance-none w-full border border-gray-300 rounded-lg px-4 py-2
                           bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500
                           focus:bg-white transition disabled:opacity-60 disabled:cursor-not-allowed"
                                required
                            >
                                <option value="">
                                    {form.departmentId
                                        ? "Seleccione un municipio"
                                        : "Seleccione un departamento primero"}
                                </option>
                                {filteredTowns.map((t, index) => (
                                    <option key={t.id || `${t.name}-${index}`} value={t.id}>
                                        {t.name}
                                    </option>
                                ))}
                            </select>
                            <span className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">▼</span>
                        </div>
                    </div>

                    {/* Altura (msnm) */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Altura (msnm)
                        </label>
                        <input
                            type="text"
                            placeholder="Ej: 1500"
                            value={form.altitude ?? ""}
                            onChange={(e) => handleChange("altitude", e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50
                       text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500
                       focus:bg-white transition"
                            required
                        />
                    </div>

                    {/* Propietario (Caficultor) */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Propietario (Caficultor)
                        </label>
                        <div className="relative">
                            <select
                                value={form.ownerId ?? ""}
                                onChange={(e) => {
                                    const selectedId = e.target.value;
                                    const selected = filteredFarmers.find((f) => f.id === selectedId);
                                    setForm((prev) => ({
                                        ...prev,
                                        ownerId: selectedId,
                                        ownerName: selected
                                            ? `${selected.name} ${selected.lastName}`
                                            : "",
                                    }));
                                }}
                                disabled={!form.townId}
                                className="appearance-none w-full border border-gray-300 rounded-lg px-4 py-2
                           bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500
                           focus:bg-white transition disabled:opacity-60 disabled:cursor-not-allowed"
                                required
                            >
                                <option value="">
                                    {form.townId
                                        ? "Seleccione un propietario"
                                        : "Seleccione un municipio primero"}
                                </option>
                                {filteredFarmers.map((f, index) => (
                                    <option key={f.id || `${f.idNumber}-${index}`} value={f.id}>
                                        {f.name} {f.lastName} - {f.idNumber}
                                    </option>
                                ))}
                            </select>
                            <span className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">▼</span>
                        </div>
                        {filteredFarmers.length === 0 && form.townId && (
                            <p className="text-xs text-gray-500 mt-1">
                                No hay caficultores registrados en este municipio
                            </p>
                        )}
                    </div>

                    {/* Activo */}
                    <label className="flex items-center gap-2 col-span-1 sm:col-span-2 mt-2">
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
                            Guardar finca
                        </button>
                    </div>
                </form>


                {/* 🟣 Tabla de fincas */}
                {loading ? (
                    <p className="text-center text-gray-600">Cargando fincas...</p>
                ) : (
                    <div className="overflow-x-auto">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">
                            Fincas Registradas
                        </h2>
                        {farms.length === 0 ? (
                            <p className="text-gray-600">No hay fincas registradas.</p>
                        ) : (
                            <table className="w-full border border-gray-200 rounded-lg">
                                <thead className="bg-gray-100">
                                <tr>
                                    <th className="text-left px-4 py-2 border-b">Nombre</th>
                                    <th className="text-left px-4 py-2 border-b">Vereda</th>
                                    <th className="text-left px-4 py-2 border-b">Altura (msnm)</th>
                                    <th className="text-left px-4 py-2 border-b">Municipio</th>
                                    <th className="text-left px-4 py-2 border-b">Departamento</th>
                                    <th className="text-left px-4 py-2 border-b">Propietario</th>
                                    <th className="text-left px-4 py-2 border-b">Activo</th>
                                </tr>
                                </thead>
                                <tbody>
                                {farms.map((f, index) => (
                                    <tr
                                        key={f.id || `${f.name}-${index}`}
                                        className="border-b hover:bg-gray-50"
                                    >
                                        <td className="px-4 py-2">{f.name}</td>
                                        <td className="px-4 py-2">{f.vereda}</td>
                                        <td className="px-4 py-2">{f.altitude}</td>
                                        <td className="px-4 py-2">{f.townName}</td>
                                        <td className="px-4 py-2">{f.departmentName}</td>
                                        <td className="px-4 py-2">{f.ownerName}</td>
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