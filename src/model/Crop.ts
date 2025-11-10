export interface Crop {
    id?: string;
    cropNumber: string; // Número secuencial corto (C001, C002, etc.)
    departmentId: string;
    departmentName: string;
    townId: string;
    townName: string;
    farmerId: string; // ID del caficultor
    farmerName: string; // Nombre completo del caficultor
    farmId: string; // ID de la finca
    farmName: string; // Nombre de la finca
    altitude: string; // Altura sobre el nivel del mar (msnm)
    variety: string; // Variedad de café (Caturra, Castillo, Colombia, etc.)
    active: boolean;
}