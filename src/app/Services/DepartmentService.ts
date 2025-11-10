import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";

// 🟢 Crea la colección "departments" con un registro de prueba
export async function crearColeccionDepartments(): Promise<void> {
    try {
        const ref = collection(db, "departments");

        const docRef = await addDoc(ref, {
            id: crypto.randomUUID(),
            name: "Departamento Inicial",
            code: "DP-000",
            region: "Default",
            capital: "Inicial",
            active: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });

        console.log("✅ Colección 'departments' creada con documento ID:", docRef.id);
        alert("✅ Colección creada correctamente en Firestore");
    } catch (error: any) {
        console.error("❌ Error al crear la colección:", error.message || error);
        alert("❌ No se pudo crear la colección. Revisa la consola.");
    }
}