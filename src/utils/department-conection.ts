// Función para agregar un documento
import {getDocs, collection, type DocumentData} from "firebase/firestore";
import type {Department} from "../model/Deparment.ts";
import {db} from "../app/firebase.ts";




// Cargar departamentos
export const fetchDepartments = async () => {
    try {
        console.log("📥 Cargando departamentos...");

        const querySnapshot = await getDocs(collection(db, "departments"));
        const list: Department[] = querySnapshot.docs.map((doc) => {
            const data = doc.data() as DocumentData;
            return {
                id: doc.id,
                name: data.name || "",
                code: data.code || "",
                region: data.region || "",
                capital: data.capital || "",
                area_km2: data.area_km2 || 0,
                population: data.population || 0,
                active: data.active ?? true,
                createdAt: data.createdAt,
                updatedAt: data.updatedAt,
            };
        });
        console.log("✅ Departamentos cargados:", list);
        return list;

    } catch (error) {
        console.error("❌ Error al cargar:", error);
        const errorMessage = error instanceof Error ? error.message : "Error desconocido";
        alert("Error al cargar departamentos: " + errorMessage);
    }

};
