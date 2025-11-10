import { initializeApp } from "firebase/app";
import {addDoc, collection, getDocs, getFirestore, deleteDoc, updateDoc, doc} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import type {Department} from "../model/Deparment.ts";
import type {Town} from "../model/Town.ts";

const firebaseConfig = {
    apiKey: "AIzaSyBAAd2I8liZy_vlfWQbdEr5h6B4dl8vqqU",
    authDomain: "coffee-ios-d5509.firebaseapp.com",
    projectId: "coffee-ios-d5509",
    storageBucket: "coffee-ios-d5509.firebasestorage.app",
    messagingSenderId: "562664599839",
    appId: "1:562664599839:web:1f8c0addaf91948902802a",
    measurementId: "G-PNMZW1LPL8"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };


// 🟢 Agregar un nuevo departamento
export async function agregarDepartamento(dep: Department) {
    try {
        const docRef = await addDoc(collection(db, "departments"), dep);
        console.log("Departamento agregado con ID:", docRef.id);
    } catch (error) {
        console.error("Error agregando departamento:", error);
    }
}

// 🟣 Listar todos los departamentos
export async function listarDepartamentos(): Promise<Department[]> {
    try {
        const snapshot = await getDocs(collection(db, "departments"));
        return snapshot.docs.map((doc) => ({
            id: doc.id,
            ...(doc.data() as Department),
        }));
    } catch (error) {
        console.error("Error listando departamentos:", error);
        return [];
    }
}

export async function eliminarDepartamento(id: string) {
    await deleteDoc(doc(db, "departments", id));
}

export async function actualizarDepartamento(id: string, data: any) {
    await updateDoc(doc(db, "departments", id), data);
}

// 🔹 Listar municipios
export const listarMunicipios = async () => {
    const querySnapshot = await getDocs(collection(db, "towns"));
    return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    }));
};

export const agregarMunicipio = async (town: Town) => {
    try {
        // no incluimos el id, Firestore lo genera solo
        await addDoc(collection(db, "towns"), {
            name: town.name,
            departmentId: town.departmentId,
            departmentName: town.departmentName,
            postalCode: town.postalCode,
            active: town.active,
        });
    } catch (error) {
        console.error("Error al agregar municipio:", error);
        throw error;
    }
};

// ✅ Función para agregar un caficultor
export const agregarCaficultor = async (farmer: any) => {
    try {
        await addDoc(collection(db, "farmers"), farmer);
    } catch (error) {
        console.error("Error al agregar caficultor:", error);
        throw error;
    }
};