import { Timestamp } from "firebase/firestore";

export type ProcessStage =
    | "collected"      // Recolectado
    | "cherried"       // Cerezado
    | "fermented"      // Fermentado
    | "drying"         // En secado
    | "dried"          // Secado completo
    | "milled"         // Trillado
    | "roasted"        // Tostado
    | "packaged";      // Empacado

export interface Coffee {
    id?: string;
    lotNumber: string; // Ej: "LA-C001-1-20250101" (Finca-Cultivo-Iteración-Fecha)

    // ===== ORIGEN (Obligatorio al crear) =====
    departmentId: string;
    departmentName: string;
    townId: string;
    townName: string;
    farmerId: string;
    farmerName: string;
    farmId: string;
    farmName: string;
    cropId: string;
    cropNumber: string;
    variety: string; // Tomado del cultivo
    altitude: string; // Tomado del cultivo

    // Iteración de producción para esta finca/cultivo
    productionIteration: number; // 1, 2, 3...

    // ===== PROCESO: RECOLECCIÓN (Obligatorio al crear) =====
    collectionDate: Timestamp; // Fecha de colección
    collectionWeight?: number; // Peso del café cereza en kg (opcional)

    // ===== PROCESO: CEREZADO (Opcional) =====
    cherryProcessDate?: Timestamp; // Fecha de cerezado
    cherryWeight?: number; // Peso después de cerezado en kg

    // ===== PROCESO: FERMENTACIÓN (Opcional) =====
    fermentationStartDate?: Timestamp;
    fermentationEndDate?: Timestamp;
    fermentationTimeHours?: number; // Calculado automáticamente

    // ===== PROCESO: SECADO (Opcional) =====
    dryingStartDate?: Timestamp;
    dryingEndDate?: Timestamp;
    driedWeight?: number; // Peso del café seco (pergamino)
    humidityPercentage?: number; // % de humedad final

    // ===== PROCESO: TRILLADO (Opcional) =====
    millingDateTime?: Timestamp;
    milledWeight?: number; // Peso del café verde (oro)

    // ===== PROCESO: TOSTADO (Opcional) =====
    roastingDateTime?: Timestamp;
    roastLevel?: string; // Claro, Medio, Oscuro, etc.
    roastedWeight?: number; // Peso después de tostar

    // ===== PROCESO: EMPACADO (Opcional) =====
    packagingDateTime?: Timestamp;
    bagWeight: number; // 453 gramos por defecto
    totalUnits?: number; // Número total de bolsas producidas
    availableUnits?: number; // Bolsas disponibles (para inventario)

    // ===== ESTADO Y CONTROL =====
    processStage: ProcessStage; // Estado actual del proceso
    active: boolean;
    createdAt: Timestamp; // Fecha de creación del registro
    updatedAt: Timestamp; // Última actualización

    // ===== NOTAS (Opcional) =====
    notes?: string; // Observaciones generales del lote
}

// Función helper para generar el código de lote
export function generateLotNumber(
    farmName: string,
    cropNumber: string,
    iteration: number,
    date: Date
): string {
    // Tomar primeras 2 letras de la finca (mayúsculas)
    const farmInitials = farmName.substring(0, 2).toUpperCase();

    // Formatear fecha como YYYYMMDD
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}${month}${day}`;

    // Formato: FINCA-CULTIVO-ITERACION-FECHA
    return `${farmInitials}-${cropNumber}-${iteration}-${dateStr}`;
}

// Función helper para obtener el nombre legible del estado
export function getProcessStageName(stage: ProcessStage): string {
    const stages: Record<ProcessStage, string> = {
        collected: "Recolectado",
        cherried: "Cerezado",
        fermented: "Fermentado",
        drying: "En Secado",
        dried: "Secado",
        milled: "Trillado",
        roasted: "Tostado",
        packaged: "Empacado"
    };
    return stages[stage];
}

// Función helper para obtener el color del badge según el estado
export function getProcessStageColor(stage: ProcessStage): string {
    const colors: Record<ProcessStage, string> = {
        collected: "bg-yellow-100 text-yellow-800",
        cherried: "bg-orange-100 text-orange-800",
        fermented: "bg-purple-100 text-purple-800",
        drying: "bg-blue-100 text-blue-800",
        dried: "bg-cyan-100 text-cyan-800",
        milled: "bg-green-100 text-green-800",
        roasted: "bg-amber-100 text-amber-800",
        packaged: "bg-emerald-100 text-emerald-800"
    };
    return colors[stage];
}