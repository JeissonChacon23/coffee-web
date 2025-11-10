export interface Farm {
    id?: string;
    name: string;
    vereda: string;
    crops: string[]; // Array de cultivos asociados a la finca
    altitude: string; // Altura sobre el nivel del mar (msnm)
    departmentId: string;
    departmentName: string;
    townId: string;
    townName: string;
    ownerId: string; // ID del caficultor propietario
    ownerName: string; // Nombre completo del propietario
    active: boolean;
}