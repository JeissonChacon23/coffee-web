import { useEffect, useState, useCallback } from "react";
import { collection, getDocs, query, orderBy, addDoc, doc, updateDoc, Timestamp } from "firebase/firestore";
import { db } from "../app/firebase";
import type { Department } from "../model/Deparment";
import type { Town } from "../model/Town";
import type { Farmer } from "../model/Farmer";
import type { Farm } from "../model/Farm";
import type { Crop } from "../model/Crop";
import type { Coffee, ProcessStage } from "../model/Coffee";
import { generateLotNumber, getProcessStageName, getProcessStageColor } from "../model/Coffee";
import toast, { Toaster } from "react-hot-toast";

type ViewMode = "create" | "update";

export default function CoffeeManagement() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [towns, setTowns] = useState<Town[]>([]);
    const [farmers, setFarmers] = useState<Farmer[]>([]);
    const [farms, setFarms] = useState<Farm[]>([]);
    const [crops, setCrops] = useState<Crop[]>([]);
    const [coffees, setCoffees] = useState<Coffee[]>([]);

    const [filteredTowns, setFilteredTowns] = useState<Town[]>([]);
    const [filteredFarmers, setFilteredFarmers] = useState<Farmer[]>([]);
    const [filteredFarms, setFilteredFarms] = useState<Farm[]>([]);
    const [filteredCrops, setFilteredCrops] = useState<Crop[]>([]);

    const [loading, setLoading] = useState<boolean>(true);
    const [viewMode, setViewMode] = useState<ViewMode>("create");
    const [selectedCoffee, setSelectedCoffee] = useState<Coffee | null>(null);

    // Formulario para CREAR nuevo lote
    const [createForm, setCreateForm] = useState({
        departmentId: "",
        townId: "",
        farmerId: "",
        farmId: "",
        cropId: "",
        collectionDate: "",
        collectionWeight: "",
        notes: "",
    });

    // Formulario para ACTUALIZAR proceso
    const [updateForm, setUpdateForm] = useState({
        cherryProcessDate: "",
        cherryWeight: "",
        fermentationStartDate: "",
        fermentationEndDate: "",
        dryingStartDate: "",
        dryingEndDate: "",
        driedWeight: "",
        humidityPercentage: "",
        millingDateTime: "",
        milledWeight: "",
        roastingDateTime: "",
        roastLevel: "",
        roastedWeight: "",
        packagingDateTime: "",
        totalUnits: "",
        notes: "",
    });

    /**
     * 🔄 Cargar todos los datos desde Firestore
     */
    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const depQuery = query(collection(db, "departments"), orderBy("name", "asc"));
            const depSnapshot = await getDocs(depQuery);
            const deps = depSnapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Department));

            const townQuery = query(collection(db, "towns"), orderBy("name", "asc"));
            const townSnapshot = await getDocs(townQuery);
            const tns = townSnapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Town));

            const farmersQuery = query(collection(db, "farmers"), orderBy("lastName", "asc"));
            const farmersSnapshot = await getDocs(farmersQuery);
            const frms = farmersSnapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Farmer));

            const farmsQuery = query(collection(db, "farms"), orderBy("name", "asc"));
            const farmsSnapshot = await getDocs(farmsQuery);
            const fncs = farmsSnapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Farm));

            const cropsQuery = query(collection(db, "crops"), orderBy("cropNumber", "asc"));
            const cropsSnapshot = await getDocs(cropsQuery);
            const crps = cropsSnapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Crop));

            const coffeeQuery = query(collection(db, "coffees"), orderBy("createdAt", "desc"));
            const coffeeSnapshot = await getDocs(coffeeQuery);
            const cffs = coffeeSnapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Coffee));

            setDepartments(deps);
            setTowns(tns);
            setFarmers(frms);
            setFarms(fncs);
            setCrops(crps);
            setCoffees(cffs);
        } catch (err) {
            console.error("Error cargando datos:", err);
            toast.error("❌ Error al cargar los datos");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Filtros en cascada para crear
    useEffect(() => {
        if (createForm.departmentId) {
            setFilteredTowns(towns.filter((t) => t.departmentId === createForm.departmentId));
        } else {
            setFilteredTowns([]);
        }
    }, [createForm.departmentId, towns]);

    useEffect(() => {
        if (createForm.townId) {
            setFilteredFarmers(farmers.filter((f) => f.townId === createForm.townId && f.active));
        } else {
            setFilteredFarmers([]);
        }
    }, [createForm.townId, farmers]);

    useEffect(() => {
        if (createForm.farmerId) {
            setFilteredFarms(farms.filter((f) => f.ownerId === createForm.farmerId && f.active));
        } else {
            setFilteredFarms([]);
        }
    }, [createForm.farmerId, farms]);

    useEffect(() => {
        if (createForm.farmId) {
            setFilteredCrops(crops.filter((c) => c.farmId === createForm.farmId && c.active));
        } else {
            setFilteredCrops([]);
        }
    }, [createForm.farmId, crops]);

    /**
     * 🆕 Crear nuevo lote de café
     */
    const handleCreateSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!createForm.departmentId || !createForm.townId || !createForm.farmerId ||
            !createForm.farmId || !createForm.cropId || !createForm.collectionDate) {
            toast.error("Por favor completa todos los campos obligatorios.");
            return;
        }

        const selectedDepartment = departments.find((d) => d.id === createForm.departmentId);
        const selectedTown = towns.find((t) => t.id === createForm.townId);
        const selectedFarmer = farmers.find((f) => f.id === createForm.farmerId);
        const selectedFarm = farms.find((f) => f.id === createForm.farmId);
        const selectedCrop = crops.find((c) => c.id === createForm.cropId);

        if (!selectedFarm || !selectedCrop) {
            toast.error("Error: Finca o cultivo no encontrado");
            return;
        }

        // Calcular iteración de producción
        const existingLots = coffees.filter(c => c.farmId === createForm.farmId && c.cropId === createForm.cropId);
        const iteration = existingLots.length + 1;

        // Generar código de lote
        const collectionDate = new Date(createForm.collectionDate);
        const lotNumber = generateLotNumber(selectedFarm.name, selectedCrop.cropNumber, iteration, collectionDate);

        const newCoffee: Omit<Coffee, 'id'> = {
            lotNumber,
            departmentId: createForm.departmentId,
            departmentName: selectedDepartment?.name || "",
            townId: createForm.townId,
            townName: selectedTown?.name || "",
            farmerId: createForm.farmerId,
            farmerName: selectedFarmer ? `${selectedFarmer.name} ${selectedFarmer.lastName}` : "",
            farmId: createForm.farmId,
            farmName: selectedFarm.name,
            cropId: createForm.cropId,
            cropNumber: selectedCrop.cropNumber,
            variety: selectedCrop.variety,
            altitude: selectedCrop.altitude,
            productionIteration: iteration,
            collectionDate: Timestamp.fromDate(collectionDate),
            collectionWeight: createForm.collectionWeight ? Number(createForm.collectionWeight) : undefined,
            bagWeight: 453, // Gramos por defecto
            processStage: "collected" as ProcessStage,
            active: true,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now(),
            notes: createForm.notes || undefined,
        };

        try {
            await addDoc(collection(db, "coffees"), newCoffee);
            toast.success(`✅ Lote ${lotNumber} registrado correctamente`);

            setCreateForm({
                departmentId: "",
                townId: "",
                farmerId: "",
                farmId: "",
                cropId: "",
                collectionDate: "",
                collectionWeight: "",
                notes: "",
            });
            setFilteredTowns([]);
            setFilteredFarmers([]);
            setFilteredFarms([]);
            setFilteredCrops([]);
            await loadData();
        } catch (err) {
            console.error("Error al guardar lote:", err);
            toast.error("❌ Error al guardar lote");
        }
    };

    /**
     * 📝 Actualizar proceso de café existente
     */
    const handleUpdateSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedCoffee?.id) {
            toast.error("No hay lote seleccionado");
            return;
        }

        const updates: Partial<Coffee> = {
            updatedAt: Timestamp.now(),
        };

        // Actualizar solo los campos que tienen valor
        if (updateForm.cherryProcessDate) {
            updates.cherryProcessDate = Timestamp.fromDate(new Date(updateForm.cherryProcessDate));
            updates.processStage = "cherried";
        }
        if (updateForm.cherryWeight) updates.cherryWeight = Number(updateForm.cherryWeight);

        if (updateForm.fermentationStartDate) {
            updates.fermentationStartDate = Timestamp.fromDate(new Date(updateForm.fermentationStartDate));
        }
        if (updateForm.fermentationEndDate) {
            updates.fermentationEndDate = Timestamp.fromDate(new Date(updateForm.fermentationEndDate));
            updates.processStage = "fermented";

            // Calcular tiempo de fermentación en horas
            if (updateForm.fermentationStartDate && updateForm.fermentationEndDate) {
                const start = new Date(updateForm.fermentationStartDate).getTime();
                const end = new Date(updateForm.fermentationEndDate).getTime();
                updates.fermentationTimeHours = Math.round((end - start) / (1000 * 60 * 60));
            }
        }

        if (updateForm.dryingStartDate) {
            updates.dryingStartDate = Timestamp.fromDate(new Date(updateForm.dryingStartDate));
            updates.processStage = "drying";
        }
        if (updateForm.dryingEndDate) {
            updates.dryingEndDate = Timestamp.fromDate(new Date(updateForm.dryingEndDate));
            updates.processStage = "dried";
        }
        if (updateForm.driedWeight) updates.driedWeight = Number(updateForm.driedWeight);
        if (updateForm.humidityPercentage) updates.humidityPercentage = Number(updateForm.humidityPercentage);

        if (updateForm.millingDateTime) {
            updates.millingDateTime = Timestamp.fromDate(new Date(updateForm.millingDateTime));
            updates.processStage = "milled";
        }
        if (updateForm.milledWeight) updates.milledWeight = Number(updateForm.milledWeight);

        if (updateForm.roastingDateTime) {
            updates.roastingDateTime = Timestamp.fromDate(new Date(updateForm.roastingDateTime));
            updates.processStage = "roasted";
        }
        if (updateForm.roastLevel) updates.roastLevel = updateForm.roastLevel;
        if (updateForm.roastedWeight) updates.roastedWeight = Number(updateForm.roastedWeight);

        if (updateForm.packagingDateTime) {
            updates.packagingDateTime = Timestamp.fromDate(new Date(updateForm.packagingDateTime));
            updates.processStage = "packaged";
        }
        if (updateForm.totalUnits) {
            updates.totalUnits = Number(updateForm.totalUnits);
            updates.availableUnits = Number(updateForm.totalUnits);
        }

        if (updateForm.notes) updates.notes = updateForm.notes;

        try {
            const coffeeRef = doc(db, "coffees", selectedCoffee.id);
            await updateDoc(coffeeRef, updates);
            toast.success("✅ Proceso actualizado correctamente");

            setUpdateForm({
                cherryProcessDate: "",
                cherryWeight: "",
                fermentationStartDate: "",
                fermentationEndDate: "",
                dryingStartDate: "",
                dryingEndDate: "",
                driedWeight: "",
                humidityPercentage: "",
                millingDateTime: "",
                milledWeight: "",
                roastingDateTime: "",
                roastLevel: "",
                roastedWeight: "",
                packagingDateTime: "",
                totalUnits: "",
                notes: "",
            });
            setSelectedCoffee(null);
            setViewMode("create");
            await loadData();
        } catch (err) {
            console.error("Error al actualizar:", err);
            toast.error("❌ Error al actualizar proceso");
        }
    };

    /**
     * 🔄 Seleccionar café para actualizar
     */
    const selectCoffeeForUpdate = (coffee: Coffee) => {
        setSelectedCoffee(coffee);
        setViewMode("update");

        // Pre-llenar formulario con datos existentes
        setUpdateForm({
            cherryProcessDate: coffee.cherryProcessDate ? new Date(coffee.cherryProcessDate.toDate()).toISOString().split('T')[0] : "",
            cherryWeight: coffee.cherryWeight?.toString() || "",
            fermentationStartDate: coffee.fermentationStartDate ? new Date(coffee.fermentationStartDate.toDate()).toISOString().split('T')[0] : "",
            fermentationEndDate: coffee.fermentationEndDate ? new Date(coffee.fermentationEndDate.toDate()).toISOString().split('T')[0] : "",
            dryingStartDate: coffee.dryingStartDate ? new Date(coffee.dryingStartDate.toDate()).toISOString().split('T')[0] : "",
            dryingEndDate: coffee.dryingEndDate ? new Date(coffee.dryingEndDate.toDate()).toISOString().split('T')[0] : "",
            driedWeight: coffee.driedWeight?.toString() || "",
            humidityPercentage: coffee.humidityPercentage?.toString() || "",
            millingDateTime: coffee.millingDateTime ? new Date(coffee.millingDateTime.toDate()).toISOString().slice(0, 16) : "",
            milledWeight: coffee.milledWeight?.toString() || "",
            roastingDateTime: coffee.roastingDateTime ? new Date(coffee.roastingDateTime.toDate()).toISOString().slice(0, 16) : "",
            roastLevel: coffee.roastLevel || "",
            roastedWeight: coffee.roastedWeight?.toString() || "",
            packagingDateTime: coffee.packagingDateTime ? new Date(coffee.packagingDateTime.toDate()).toISOString().slice(0, 16) : "",
            totalUnits: coffee.totalUnits?.toString() || "",
            notes: coffee.notes || "",
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <Toaster position="top-right" reverseOrder={false} />

            <div className="max-w-6xl mx-auto bg-white shadow-md rounded-2xl p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Gestión de Café</h1>
                    <div className="flex gap-2">
                        <button
                            onClick={() => {
                                setViewMode("create");
                                setSelectedCoffee(null);
                            }}
                            className={`px-4 py-2 rounded-lg transition ${
                                viewMode === "create"
                                    ? "bg-blue-600 text-white"
                                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                            }`}
                        >
                            ➕ Nuevo Lote
                        </button>

                    </div>
                </div>

                {/* ===== FORMULARIO: CREAR NUEVO LOTE ===== */}
                {viewMode === "create" && (
                    <form onSubmit={handleCreateSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mb-8 border-b pb-8">
                        <h2 className="col-span-full text-xl font-semibold text-gray-800 mb-2">
                            Registrar Nuevo Lote de Café
                        </h2>

                        {/* Departamento */}
                        <div>
                            <label className="block text-gray-700 text-sm font-medium mb-1">Departamento</label>
                            <div className="relative">
                                <select
                                    value={createForm.departmentId}
                                    onChange={(e) =>
                                        setCreateForm({
                                            ...createForm,
                                            departmentId: e.target.value,
                                            townId: "",
                                            farmerId: "",
                                            farmId: "",
                                            cropId: "",
                                        })
                                    }
                                    className="appearance-none w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                    required
                                >
                                    <option value="">Seleccione un departamento</option>
                                    {departments.map((d, i) => (
                                        <option key={d.id || i} value={d.id}>{d.name}</option>
                                    ))}
                                </select>
                                <span className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">▼</span>
                            </div>
                        </div>

                        {/* Municipio */}
                        <div>
                            <label className="block text-gray-700 text-sm font-medium mb-1">Municipio</label>
                            <div className="relative">
                                <select
                                    value={createForm.townId}
                                    onChange={(e) =>
                                        setCreateForm({
                                            ...createForm,
                                            townId: e.target.value,
                                            farmerId: "",
                                            farmId: "",
                                            cropId: "",
                                        })
                                    }
                                    disabled={!createForm.departmentId}
                                    className="appearance-none w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition disabled:opacity-60 disabled:cursor-not-allowed"
                                    required
                                >
                                    <option value="">
                                        {createForm.departmentId ? "Seleccione un municipio" : "Seleccione departamento primero"}
                                    </option>
                                    {filteredTowns.map((t, i) => (
                                        <option key={t.id || i} value={t.id}>{t.name}</option>
                                    ))}
                                </select>
                                <span className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">▼</span>
                            </div>
                        </div>

                        {/* Caficultor */}
                        <div>
                            <label className="block text-gray-700 text-sm font-medium mb-1">Caficultor</label>
                            <div className="relative">
                                <select
                                    value={createForm.farmerId}
                                    onChange={(e) =>
                                        setCreateForm({
                                            ...createForm,
                                            farmerId: e.target.value,
                                            farmId: "",
                                            cropId: "",
                                        })
                                    }
                                    disabled={!createForm.townId}
                                    className="appearance-none w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition disabled:opacity-60 disabled:cursor-not-allowed"
                                    required
                                >
                                    <option value="">
                                        {createForm.townId ? "Seleccione un caficultor" : "Seleccione municipio primero"}
                                    </option>
                                    {filteredFarmers.map((f, i) => (
                                        <option key={f.id || i} value={f.id}>
                                            {f.name} {f.lastName} - {f.idNumber}
                                        </option>
                                    ))}
                                </select>
                                <span className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">▼</span>
                            </div>
                        </div>

                        {/* Finca */}
                        <div>
                            <label className="block text-gray-700 text-sm font-medium mb-1">Finca</label>
                            <div className="relative">
                                <select
                                    value={createForm.farmId}
                                    onChange={(e) =>
                                        setCreateForm({
                                            ...createForm,
                                            farmId: e.target.value,
                                            cropId: "",
                                        })
                                    }
                                    disabled={!createForm.farmerId}
                                    className="appearance-none w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition disabled:opacity-60 disabled:cursor-not-allowed"
                                    required
                                >
                                    <option value="">
                                        {createForm.farmerId ? "Seleccione una finca" : "Seleccione caficultor primero"}
                                    </option>
                                    {filteredFarms.map((f, i) => (
                                        <option key={f.id || i} value={f.id}>
                                            {f.name} - {f.vereda}
                                        </option>
                                    ))}
                                </select>
                                <span className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">▼</span>
                            </div>
                        </div>

                        {/* Cultivo */}
                        <div>
                            <label className="block text-gray-700 text-sm font-medium mb-1">Cultivo</label>
                            <div className="relative">
                                <select
                                    value={createForm.cropId}
                                    onChange={(e) =>
                                        setCreateForm({
                                            ...createForm,
                                            cropId: e.target.value,
                                        })
                                    }
                                    disabled={!createForm.farmId}
                                    className="appearance-none w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition disabled:opacity-60 disabled:cursor-not-allowed"
                                    required
                                >
                                    <option value="">
                                        {createForm.farmId ? "Seleccione un cultivo" : "Seleccione finca primero"}
                                    </option>
                                    {filteredCrops.map((c, i) => (
                                        <option key={c.id || i} value={c.id}>
                                            {c.cropNumber} - {c.variety}
                                        </option>
                                    ))}
                                </select>
                                <span className="absolute right-3 top-2.5 text-gray-400 pointer-events-none">▼</span>
                            </div>
                        </div>

                        {/* Fecha de colección */}
                        <div>
                            <label className="block text-gray-700 text-sm font-medium mb-1">Fecha de colección *</label>
                            <input
                                type="date"
                                value={createForm.collectionDate}
                                onChange={(e) => setCreateForm({ ...createForm, collectionDate: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                required
                            />
                        </div>

                        {/* Peso de colección */}
                        <div>
                            <label className="block text-gray-700 text-sm font-medium mb-1">Peso cereza (kg) - Opcional</label>
                            <input
                                type="number"
                                step="0.01"
                                placeholder="Ej: 50"
                                value={createForm.collectionWeight}
                                onChange={(e) => setCreateForm({ ...createForm, collectionWeight: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                            />
                        </div>

                        {/* Notas */}
                        <div className="col-span-full">
                            <label className="block text-gray-700 text-sm font-medium mb-1">Notas - Opcional</label>
                            <textarea
                                placeholder="Observaciones sobre la recolección..."
                                value={createForm.notes}
                                onChange={(e) => setCreateForm({ ...createForm, notes: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                rows={3}
                            />
                        </div>

                        <div className="col-span-full flex justify-center mt-2">
                            <button
                                type="submit"
                                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                            >
                                Crear Lote de Café
                            </button>
                        </div>
                    </form>
                )}

                {/* ===== FORMULARIO: ACTUALIZAR PROCESO ===== */}
                {viewMode === "update" && selectedCoffee && (
                    <form onSubmit={handleUpdateSubmit} className="mb-8 border-b pb-8">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold text-gray-800">
                                Actualizar Proceso: <span className="text-blue-600">{selectedCoffee.lotNumber}</span>
                            </h2>
                            <button
                                type="button"
                                onClick={() => {
                                    setViewMode("create");
                                    setSelectedCoffee(null);
                                }}
                                className="text-gray-600 hover:text-gray-800 text-sm"
                            >
                                ✕ Cancelar
                            </button>
                        </div>

                        {/* Info del lote */}
                        <div className="bg-blue-50 p-4 rounded-lg mb-6 grid grid-cols-2 gap-4 text-sm">
                            <div><span className="font-medium">Finca:</span> {selectedCoffee.farmName}</div>
                            <div><span className="font-medium">Cultivo:</span> {selectedCoffee.cropNumber}</div>
                            <div><span className="font-medium">Variedad:</span> {selectedCoffee.variety}</div>
                            <div><span className="font-medium">Estado actual:</span>
                                <span className={`ml-2 px-2 py-1 rounded text-xs ${getProcessStageColor(selectedCoffee.processStage)}`}>
                                    {getProcessStageName(selectedCoffee.processStage)}
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                            {/* Cerezado */}
                            <div className="col-span-full">
                                <h3 className="font-semibold text-gray-700 mb-2 border-b pb-1">📍 Cerezado</h3>
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-1">Fecha de cerezado</label>
                                <input
                                    type="date"
                                    value={updateForm.cherryProcessDate}
                                    onChange={(e) => setUpdateForm({ ...updateForm, cherryProcessDate: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-1">Peso después de cerezado (kg)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="Ej: 45"
                                    value={updateForm.cherryWeight}
                                    onChange={(e) => setUpdateForm({ ...updateForm, cherryWeight: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                />
                            </div>

                            {/* Fermentación */}
                            <div className="col-span-full mt-4">
                                <h3 className="font-semibold text-gray-700 mb-2 border-b pb-1">🧪 Fermentación</h3>
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-1">Inicio de fermentación</label>
                                <input
                                    type="date"
                                    value={updateForm.fermentationStartDate}
                                    onChange={(e) => setUpdateForm({ ...updateForm, fermentationStartDate: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-1">Fin de fermentación</label>
                                <input
                                    type="date"
                                    value={updateForm.fermentationEndDate}
                                    onChange={(e) => setUpdateForm({ ...updateForm, fermentationEndDate: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                />
                            </div>

                            {/* Secado */}
                            <div className="col-span-full mt-4">
                                <h3 className="font-semibold text-gray-700 mb-2 border-b pb-1">☀️ Secado</h3>
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-1">Inicio de secado</label>
                                <input
                                    type="date"
                                    value={updateForm.dryingStartDate}
                                    onChange={(e) => setUpdateForm({ ...updateForm, dryingStartDate: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-1">Fin de secado</label>
                                <input
                                    type="date"
                                    value={updateForm.dryingEndDate}
                                    onChange={(e) => setUpdateForm({ ...updateForm, dryingEndDate: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-1">Peso seco - Pergamino (kg)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="Ej: 30"
                                    value={updateForm.driedWeight}
                                    onChange={(e) => setUpdateForm({ ...updateForm, driedWeight: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-1">Humedad (%)</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    placeholder="Ej: 10.5"
                                    value={updateForm.humidityPercentage}
                                    onChange={(e) => setUpdateForm({ ...updateForm, humidityPercentage: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                />
                            </div>

                            {/* Trillado */}
                            <div className="col-span-full mt-4">
                                <h3 className="font-semibold text-gray-700 mb-2 border-b pb-1">⚙️ Trillado</h3>
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-1">Fecha y hora de trillado</label>
                                <input
                                    type="datetime-local"
                                    value={updateForm.millingDateTime}
                                    onChange={(e) => setUpdateForm({ ...updateForm, millingDateTime: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-1">Peso café verde - Oro (kg)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="Ej: 25"
                                    value={updateForm.milledWeight}
                                    onChange={(e) => setUpdateForm({ ...updateForm, milledWeight: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                />
                            </div>

                            {/* Tostado */}
                            <div className="col-span-full mt-4">
                                <h3 className="font-semibold text-gray-700 mb-2 border-b pb-1">🔥 Tostado</h3>
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-1">Fecha y hora de tostado</label>
                                <input
                                    type="datetime-local"
                                    value={updateForm.roastingDateTime}
                                    onChange={(e) => setUpdateForm({ ...updateForm, roastingDateTime: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-1">Nivel de tostión</label>
                                <input
                                    type="text"
                                    placeholder="Ej: Medio, Claro, Oscuro"
                                    value={updateForm.roastLevel}
                                    onChange={(e) => setUpdateForm({ ...updateForm, roastLevel: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-1">Peso después de tostar (kg)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="Ej: 20"
                                    value={updateForm.roastedWeight}
                                    onChange={(e) => setUpdateForm({ ...updateForm, roastedWeight: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                />
                            </div>

                            {/* Empacado */}
                            <div className="col-span-full mt-4">
                                <h3 className="font-semibold text-gray-700 mb-2 border-b pb-1">📦 Empacado</h3>
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-1">Fecha y hora de empacado</label>
                                <input
                                    type="datetime-local"
                                    value={updateForm.packagingDateTime}
                                    onChange={(e) => setUpdateForm({ ...updateForm, packagingDateTime: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-1">Unidades (bolsas de 453g)</label>
                                <input
                                    type="number"
                                    placeholder="Ej: 44"
                                    value={updateForm.totalUnits}
                                    onChange={(e) => setUpdateForm({ ...updateForm, totalUnits: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                />
                            </div>

                            {/* Notas adicionales */}
                            <div className="col-span-full mt-4">
                                <label className="block text-gray-700 text-sm font-medium mb-1">Notas adicionales</label>
                                <textarea
                                    placeholder="Observaciones sobre el proceso..."
                                    value={updateForm.notes}
                                    onChange={(e) => setUpdateForm({ ...updateForm, notes: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                                    rows={3}
                                />
                            </div>

                            <div className="col-span-full flex justify-center mt-4">
                                <button
                                    type="submit"
                                    className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition font-medium"
                                >
                                    💾 Guardar Actualización
                                </button>
                            </div>
                        </div>
                    </form>
                )}

                {/* ===== TABLA DE LOTES ===== */}
                {loading ? (
                    <p className="text-center text-gray-600">Cargando lotes de café...</p>
                ) : (
                    <div className="overflow-x-auto">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">
                            Lotes de Café Registrados
                        </h2>
                        {coffees.length === 0 ? (
                            <p className="text-gray-600">No hay lotes de café registrados.</p>
                        ) : (
                            <table className="w-full border border-gray-200 rounded-lg">
                                <thead className="bg-gray-100">
                                <tr>
                                    <th className="text-left px-4 py-2 border-b">Lote</th>
                                    <th className="text-left px-4 py-2 border-b">Finca</th>
                                    <th className="text-left px-4 py-2 border-b">Cultivo</th>
                                    <th className="text-left px-4 py-2 border-b">Variedad</th>
                                    <th className="text-left px-4 py-2 border-b">Estado</th>
                                    <th className="text-left px-4 py-2 border-b">Unidades</th>
                                    <th className="text-left px-4 py-2 border-b">Acciones</th>
                                </tr>
                                </thead>
                                <tbody>
                                {coffees.map((c, index) => (
                                    <tr
                                        key={c.id || index}
                                        className="border-b hover:bg-gray-50"
                                    >
                                        <td className="px-4 py-2 font-semibold text-blue-600">{c.lotNumber}</td>
                                        <td className="px-4 py-2">{c.farmName}</td>
                                        <td className="px-4 py-2">{c.cropNumber}</td>
                                        <td className="px-4 py-2">{c.variety}</td>
                                        <td className="px-4 py-2">
                                                <span className={`px-2 py-1 rounded text-xs font-medium ${getProcessStageColor(c.processStage)}`}>
                                                    {getProcessStageName(c.processStage)}
                                                </span>
                                        </td>
                                        <td className="px-4 py-2">
                                            {c.availableUnits !== undefined ? (
                                                <span className="font-medium">{c.availableUnits} / {c.totalUnits || 0}</span>
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-2">
                                            <button
                                                onClick={() => selectCoffeeForUpdate(c)}
                                                className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition"
                                            >
                                                Actualizar
                                            </button>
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