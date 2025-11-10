export interface Town {
    id?: string;             // ← Firestore lo genera automáticamente
    name: string;
    departmentId: string;
    departmentName: string;
    postalCode: string;
    active: boolean;
}
