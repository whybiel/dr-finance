import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircleIcon } from "lucide-react";

export default function Login() {
    const { signIn } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [showEmptyAlert, setShowEmptyAlert] = useState(false);

    useEffect(() => {
        if (!showEmptyAlert) return;
        const timer = setTimeout(() => setShowEmptyAlert(false), 5000);
        return () => clearTimeout(timer);
    }, [showEmptyAlert]);

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault();
        setErrorMsg("");
        setShowEmptyAlert(false);

        const trimmedEmail = email.trim();
        if (!trimmedEmail || !password) {
            setShowEmptyAlert(true);
            return;
        }

        try {
            await signIn(trimmedEmail, password);
            navigate("/dashboard");
        } catch (err: any) {
            console.log("err", err);
            setErrorMsg(err.message);
        }
    }

    return (
        <div className="relative flex h-screen items-center justify-center overflow-hidden bg-black px-4">
            {/* Background circles */}
            <div className="absolute inset-0">
                <div className="absolute top-20 left-20 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl animate-pulse" />
                <div className="absolute bottom-20 right-20 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl animate-pulse" />
                <div className="absolute top-1/2 left-1/3 h-80 w-80 rounded-full bg-indigo-400/10 blur-3xl" />
            </div>

            {/* Alert */}
            {showEmptyAlert && (
                <Alert
                    variant="destructive"
                    className="fixed top-4 left-4 z-50 max-w-sm shadow-lg"
                >
                    <AlertCircleIcon className="h-4 w-4" />
                    <AlertTitle>Campos obrigatórios</AlertTitle>
                    <AlertDescription>
                        Preencha e-mail e senha para continuar.
                    </AlertDescription>
                </Alert>
            )}

            {/* Card */}
            <form
                onSubmit={handleLogin}
                className="relative z-10 w-full max-w-md space-y-6 rounded-2xl border border-white/10  bg-black/50 p-8 shadow-2xl"
            >

                <div className="space-y-2 text-center">
                    <h1 className="text-3xl font-bold tracking-tight text-white">
                        Dr. Finanças
                    </h1>

                </div>


                <div className="space-y-4">
                    <Input
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="h-11 bg-white/10 text-white placeholder:text-blue-200 border-white/10 focus:border-cyan-400 focus:ring-cyan-400"
                    />

                    <Input
                        placeholder="Senha"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="h-11 bg-white/10 text-white placeholder:text-blue-200 border-white/10 focus:border-cyan-400 focus:ring-cyan-400"
                    />
                </div>


                {errorMsg && (
                    <p className="text-sm text-red-400 text-center">{errorMsg}</p>
                )}


                <Button
                    type="submit"
                    className="w-full h-11 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-blue-950 font-semibold shadow-lg shadow-cyan-500/20 transition"
                >
                    Entrar
                </Button>


                <p className="text-center text-xs text-blue-200">
                    © {new Date().getFullYear()} Dr. Finanças — Todos os direitos reservados.
                </p>
            </form>
        </div>
    );

}
