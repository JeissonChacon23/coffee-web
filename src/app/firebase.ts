import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import {
    getFirestore,
    type Firestore,
    collection,
    addDoc,
    getDocs,
    serverTimestamp,
} from "firebase/firestore";
import type {Department} from "../model/Deparment.ts";

// 🔧 Configuración de Firebase usando variables de entorno
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// ✅ Inicializar Firebase
const app: FirebaseApp = initializeApp(firebaseConfig);
export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);

console.log("✅ Firebase App inicializada:", app.name);
console.log("✅ Auth inicializado");
console.log("✅ Firestore inicializado");

// 🟢 Función para agregar un departamento
export async function agregarDepartamento(department?: Partial<Department>): Promise<void> {
    try {
        const ref = collection(db, "departments");

        // Si no hay parámetros, generamos un departamento de prueba
        const newDepartment:Department = {
            id: crypto.randomUUID(),
            name: department?.name || "Departamento de Prueba",
            code: department?.code || "DP-001",
            region: department?.region || "Región Andina",
            capital: department?.capital || "Ciudad Prueba",
            active: department?.active ?? true,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        const docRef = await addDoc(ref, {
            ...newDepartment,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });

        console.log("✅ Departamento agregado con ID:", docRef.id);
    } catch (error) {
        console.error("❌ Error al agregar departamento:", error);
    }
}

// 🟣 Función para listar todos los departamentos
export async function listarDepartamentos(): Promise<Department[]> {
    try {
        const ref = collection(db, "departments");
        const snapshot = await getDocs(ref);
        const departamentos: Department[] = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...(doc.data() as Department),
        }));
        console.log("📋 Departamentos:", departamentos);
        return departamentos;
    } catch (error) {
        console.error("❌ Error al listar departamentos:", error);
        return [];
    }
}