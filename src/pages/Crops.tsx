import { useEffect, useState, useCallback } from "react";
import { collection, getDocs, query, orderBy, doc, updateDoc, arrayUnion } from "firebase/firestore";
import { db } from "../app/firebase";
import type { Department } from "../model/Deparment";
import type { Town } from "../model/Town";
import type { Farmer } from "../model/Farmer";
import type { Farm } from "../model/Farm";
import type { Crop } from "../model/Crop";
import toast, { Toaster } from "react-hot-toast";

export default function Crops() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [towns, setTowns] = useState<Town[]>([]);
    const [farmers, setFarmers] = useState<Farmer[]>([]);
    const [farms, setFarms] = useState<Farm[]>([]);
    const [crops, setCrops] = useState<Crop[]>([]);
    const [filteredTowns, setFilteredTowns] = useState<Town[]>([]);
    const [filteredFarmers, setFilteredFarmers] = useState<Farmer[]>([]);
    const [filteredFarms, setFilteredFarms] = useState<Farm[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    const [form, setForm] = useState<Partial<Crop>>({
        cropNumber: "",
        departmentId: "",
        departmentName: "",
        townId: "",
        townName: "",
        farmerId: "",
        farmerName: "",
        farmId: "",
        farmName: "",
        altitude: "",
        variety: "",
        active: true,
    });

    /**
     * 🔄 Cargar todos los datos desde Firestore
     */
    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            // Cargar departamentos
            const depQuery = query(collection(db, "departments"), orderBy("name", "asc"));
            const depSnapshot = await getDocs(depQuery);
            const deps = depSnapshot.docs.map((d) => ({
                id: d.id,
                ...d.data()
            } as Department));

            // Cargar municipios
            const townQuery = query(collection(db, "towns"), orderBy("name", "asc"));
            const townSnapshot = await getDocs(townQuery);
            const tns = townSnapshot.docs.map((d) => ({
                id: d.id,
                ...d.data()
            } as Town));

            // Cargar caficultores
            const farmersQuery = query(collection(db, "farmers"), orderBy("lastName", "asc"));
            const farmersSnapshot = await getDocs(farmersQuery);
            const frms = farmersSnapshot.docs.map((d) => ({
                id: d.id,
                ...d.data()
            } as Farmer));

            // Cargar fincas
            const farmsQuery = query(collection(db, "farms"), orderBy("name", "asc"));
            const farmsSnapshot = await getDocs(farmsQuery);
            const fncs = farmsSnapshot.docs.map((d) => ({
                id: d.id,
                ...d.data()
            } as Farm));

            // Cargar cultivos
            const cropsQuery = query(collection(db, "crops"), orderBy("cropNumber", "asc"));
            const cropsSnapshot = await getDocs(cropsQuery);
            const crps = cropsSnapshot.docs.map((d) => ({
                id: d.id,
                ...d.data()
            } as Crop));

            setDepartments(deps);
            setTowns(tns);
            setFarmers(frms);
            setFarms(fncs);
            setCrops(crps);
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

    // Filtrar fincas cuando cambia farmerId
    useEffect(() => {
        if (form.farmerId) {
            setFilteredFarms(farms.filter((f) => f.ownerId === form.farmerId && f.active));
        } else {
            setFilteredFarms([]);
        }
    }, [form.farmerId, farms]);

    /**
     * 🔢 Generar número de cultivo secuencial
     */
    const generateCropNumber = useCallback(() => {
        if (crops.length === 0) {
            return "C001";
        }

        // Obtener el último número de cultivo
        const lastCrop = crops[crops.length - 1];
        const lastNumber = parseInt(lastCrop.cropNumber.replace("C", "")) || 0;
        const newNumber = lastNumber + 1;

        // Formatear con ceros a la izquierda (C001, C002, etc.)
        return `C${newNumber.toString().padStart(3, "0")}`;
    }, [crops]);

    const handleChange = (field: keyof Crop, value: string | boolean) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (
            !form.departmentId ||
            !form.townId ||
            !form.farmerId ||
            !form.farmId ||
            !form.altitude?.trim() ||
            !form.variety?.trim()
        ) {
            toast.error("Por favor completa todos los campos obligatorios.");
            return;
        }

        const selectedDepartment = departments.find((d) => d.id === form.departmentId);
        const selectedTown = towns.find((t) => t.id === form.townId);
        const selectedFarmer = farmers.find((f) => f.id === form.farmerId);
        const selectedFarm = farms.find((f) => f.id === form.farmId);

        // Generar número de cultivo automático
        const cropNumber = generateCropNumber();

        const newCrop: Omit<Crop, 'id'> = {
            cropNumber,
            departmentId: form.departmentId!,
            departmentName: selectedDepartment?.name || "",
            townId: form.townId!,
            townName: selectedTown?.name || "",
            farmerId: form.farmerId!,
            farmerName: selectedFarmer ? `${selectedFarmer.name} ${selectedFarmer.lastName}` : "",
            farmId: form.farmId!,
            farmName: selectedFarm?.name || "",
            altitude: form.altitude!.trim(),
            variety: form.variety!.trim(),
            active: form.active ?? true,
        };

        try {
            // Guardar cultivo en Firestore
            const { addDoc } = await import("firebase/firestore");
            const cropRef = await addDoc(collection(db, "crops"), newCrop);

            // Actualizar el array de crops en la finca
            const farmRef = doc(db, "farms", form.farmId!);
            await updateDoc(farmRef, {
                crops: arrayUnion(cropRef.id)
            });

            toast.success(`✅ Cultivo ${cropNumber} registrado correctamente`);

            // Limpiar formulario
            setForm({
                cropNumber: "",
                departmentId: "",
                departmentName: "",
                townId: "",
                townName: "",
                farmerId: "",
                farmerName: "",
                farmId: "",
                farmName: "",
                altitude: "",
                variety: "",
                active: true,
            });
            setFilteredTowns([]);
            setFilteredFarmers([]);
            setFilteredFarms([]);
            await loadData();
        } catch (err) {
            console.error("Error al guardar cultivo:", err);
            toast.error("❌ Error al guardar cultivo");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <Toaster position="top-right" reverseOrder={false} />

            <div className="max-w-5xl mx-auto bg-white shadow-md rounded-2xl p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Registro de Cultivos</h1>
                    <button
                        onClick={loadData}
                        className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
                    >
                        🔄 Actualizar
                    </button>
                </div>

                {/* 🟢 Formulario */}
                <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mb-8">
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
                                        farmerId: "",
                                        farmerName: "",
                                        farmId: "",
                                        farmName: "",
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
                                        farmerId: "",
                                        farmerName: "",
                                        farmId: "",
                                        farmName: "",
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

                    {/* Caficultor */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Caficultor
                        </label>
                        <div className="relative">
                            <select
                                value={form.farmerId ?? ""}
                                onChange={(e) => {
                                    const selectedId = e.target.value;
                                    const selected = filteredFarmers.find((f) => f.id === selectedId);
                                    setForm((prev) => ({
                                        ...prev,
                                        farmerId: selectedId,
                                        farmerName: selected ? `${selected.name} ${selected.lastName}` : "",
                                        farmId: "",
                                        farmName: "",
                                    }));
                                }}
                                disabled={!form.townId}
                                className="appearance-none w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition disabled:opacity-60 disabled:cursor-not-allowed"
                                required
                            >
                                <option value="">
                                    {form.townId ? "Seleccione un caficultor" : "Seleccione un municipio primero"}
                                </option>
                                {filteredFarmers.map((f, index) => (
                                    <option key={f.id || `${f.idNumber}-${index}`} value={f.id}>
                                        {f.name} {f.lastName} - {f.idNumber}
                                    </option>
                                ))}
                            </select>
                            <span className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">
                                ▼
                            </span>
                        </div>
                    </div>

                    {/* Finca */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Finca
                        </label>
                        <div className="relative">
                            <select
                                value={form.farmId ?? ""}
                                onChange={(e) => {
                                    const selectedId = e.target.value;
                                    const selected = filteredFarms.find((f) => f.id === selectedId);
                                    setForm((prev) => ({
                                        ...prev,
                                        farmId: selectedId,
                                        farmName: selected ? selected.name : "",
                                    }));
                                }}
                                disabled={!form.farmerId}
                                className="appearance-none w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition disabled:opacity-60 disabled:cursor-not-allowed"
                                required
                            >
                                <option value="">
                                    {form.farmerId ? "Seleccione una finca" : "Seleccione un caficultor primero"}
                                </option>
                                {filteredFarms.map((f, index) => (
                                    <option key={f.id || `${f.name}-${index}`} value={f.id}>
                                        {f.name} - {f.vereda}
                                    </option>
                                ))}
                            </select>
                            <span className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">
                                ▼
                            </span>
                        </div>
                    </div>

                    {/* Altura */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Altura (msnm)
                        </label>
                        <input
                            type="text"
                            placeholder="Ej: 1500"
                            value={form.altitude ?? ""}
                            onChange={(e) => handleChange("altitude", e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                            required
                        />
                    </div>

                    {/* Variedad */}
                    <div>
                        <label className="block text-gray-700 text-sm font-medium mb-1">
                            Variedad
                        </label>
                        <input
                            type="text"
                            placeholder="Ej: Caturra, Castillo, Colombia"
                            value={form.variety ?? ""}
                            onChange={(e) => handleChange("variety", e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                            required
                        />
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
                            Guardar cultivo
                        </button>
                    </div>
                </form>

                {/* 🟣 Tabla de cultivos */}
                {loading ? (
                    <p className="text-center text-gray-600">Cargando cultivos...</p>
                ) : (
                    <div className="overflow-x-auto">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">
                            Cultivos Registrados
                        </h2>
                        {crops.length === 0 ? (
                            <p className="text-gray-600">No hay cultivos registrados.</p>
                        ) : (
                            <table className="w-full border border-gray-200 rounded-lg">
                                <thead className="bg-gray-100">
                                <tr>
                                    <th className="text-left px-4 py-2 border-b">Código</th>
                                    <th className="text-left px-4 py-2 border-b">Finca</th>
                                    <th className="text-left px-4 py-2 border-b">Caficultor</th>
                                    <th className="text-left px-4 py-2 border-b">Municipio</th>
                                    <th className="text-left px-4 py-2 border-b">Variedad</th>
                                    <th className="text-left px-4 py-2 border-b">Altura (msnm)</th>
                                    <th className="text-left px-4 py-2 border-b">Activo</th>
                                </tr>
                                </thead>
                                <tbody>
                                {crops.map((c, index) => (
                                    <tr
                                        key={c.id || `${c.cropNumber}-${index}`}
                                        className="border-b hover:bg-gray-50"
                                    >
                                        <td className="px-4 py-2 font-semibold text-blue-600">{c.cropNumber}</td>
                                        <td className="px-4 py-2">{c.farmName}</td>
                                        <td className="px-4 py-2">{c.farmerName}</td>
                                        <td className="px-4 py-2">{c.townName}</td>
                                        <td className="px-4 py-2">{c.variety}</td>
                                        <td className="px-4 py-2">{c.altitude}</td>
                                        <td className="px-4 py-2">{c.active ? "✅" : "❌"}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </div>
        </div>
    )};