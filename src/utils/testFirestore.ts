import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../app/firebase";

export async function testFirestoreWrite() {
    console.log("🧪 Iniciando prueba de escritura...");
    console.log("👤 Usuario actual:", auth.currentUser?.email);
    console.log("🔥 Firestore DB:", db.app.name);

    const testDept = {
        name: "Antioquia",
        code: "05",
        region: "Andina",
        capital: "Medellín",
        area_km2: 63612,
        population: 6500000,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
    };

    try {
        console.log("📦 Datos a guardar:", testDept);

        const docRef = await addDoc(collection(db, "departments"), testDept);

        console.log("✅ ¡ÉXITO! Documento creado con ID:", docRef.id);
        alert("✅ Documento creado: " + docRef.id + "\n\nRefresca Firebase Console para verlo");

        return { success: true, id: docRef.id };
    } catch (error: any) {
        console.error("❌ ERROR COMPLETO:", error);
        console.error("❌ Código:", error.code);
        console.error("❌ Mensaje:", error.message);
        console.error("❌ Stack:", error.stack);

        alert("❌ ERROR:\n" +
            "Código: " + error.code + "\n" +
            "Mensaje: " + error.message);

        return { success: false, error: error.message };
    }
}