export interface Farmer {
    id?: string;
    name: string;
    lastName: string;
    idNumber: string;
    phone: string;
    departmentId: string;
    departmentName: string;
    townId: string;
    townName: string;
    gender: string; // ← tipo string simple
    birthDate: string;
    farms: string[]; // IDs de fincas asociadas
    active: boolean;
}