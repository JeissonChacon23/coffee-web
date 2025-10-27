import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../app/firebase";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            await signInWithEmailAndPassword(auth, email, password);
            alert("✅ Inicio de sesión exitoso");
        } catch (err) {
            if (err instanceof Error) {
                console.error(err.message);
                setError("Correo o contraseña incorrectos");
            } else {
                console.error(err);
                setError("Ocurrió un error inesperado");
            }
        }
    };

    return (
        <div className="flex h-screen w-screen items-center justify-center bg-gradient-to-br from-neutral-100 via-gray-50 to-white text-gray-900">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(0,0,0,0.05),transparent_70%)] bg-animate" />

            <form
                onSubmit={handleLogin}
                className="relative backdrop-blur-md bg-white/80 border border-gray-200 shadow-xl rounded-2xl p-8 w-full max-w-sm transition-all"
            >
                <h1 className="text-3xl font-semibold text-center mb-8 text-gray-900 tracking-tight">
                    ☕ Coffee Web
                </h1>

                <div className="space-y-4">
                    <input
                        type="email"
                        placeholder="Correo electrónico"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg bg-white/70 focus:outline-none focus:ring-2 focus:ring-gray-800 focus:bg-white"
                        required
                    />

                    <input
                        type="password"
                        placeholder="Contraseña"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg bg-white/70 focus:outline-none focus:ring-2 focus:ring-gray-800 focus:bg-white"
                        required
                    />
                </div>

                {error && (
                    <p className="text-red-600 text-sm text-center mt-3">{error}</p>
                )}

                <button
                    type="submit"
                    className="mt-6 w-full bg-gray-900/90 hover:bg-gray-900 text-white font-semibold py-3 rounded-lg transition-all"
                >
                    Ingresar
                </button>
            </form>
        </div>
    );
}