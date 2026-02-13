import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";

export default function Expenses() {
    const { user } = useAuth();

    const [title, setTitle] = useState("");
    const [amount, setAmount] = useState("");
    const [type, setType] = useState<"fixed" | "variable">("variable");
    const [category, setCategory] = useState("");
    const [date, setDate] = useState("");

    const [expenses, setExpenses] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);


    async function fetchExpenses() {
        if (!user) return;

        const { data, error } = await supabase
            .from("expenses")
            .select("*")
            .eq("user_id", user.id)
            .order("expense_date", { ascending: false });

        if (error) console.log(error);

        if (data) setExpenses(data);
    }

    async function handleAddExpense(e: React.FormEvent) {
        e.preventDefault();
        if (!user) return;

        setLoading(true);

        const { error } = await supabase.from("expenses").insert([
            {
                user_id: user.id,
                title,
                amount: Number(amount),
                type,
                category,
                expense_date: date,
            },
        ]);

        setLoading(false);

        if (error) {
            alert("Erro ao adicionar gasto: " + error.message);
            return;
        }


        setTitle("");
        setAmount("");
        setCategory("");
        setDate("");


        fetchExpenses();
    }

    useEffect(() => {
        fetchExpenses();
    }, [user]);

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="h-4 w-4" />
                    <span>Adicionar gasto</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="p-6 space-y-6">
                    <div>
                        <h1 className="text-3xl font-bold">Gastos</h1>
                        <p className="text-slate-500">
                            Adicione e acompanhe seus gastos fixos e variáveis.
                        </p>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Novo gasto</CardTitle>
                        </CardHeader>

                        <CardContent>
                            <form onSubmit={handleAddExpense} className="space-y-4">
                                <Input
                                    placeholder="Título (ex: Mercado)"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                />

                                <Input
                                    placeholder="Valor (ex: 250)"
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    required
                                />

                                <Input
                                    placeholder="Categoria (ex: Alimentação)"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                />

                                <Input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    required
                                />

                                <div className="flex gap-3">
                                    <Button
                                        type="button"
                                        variant={type === "fixed" ? "default" : "outline"}
                                        onClick={() => setType("fixed")}
                                    >
                                        Fixo
                                    </Button>

                                    <Button
                                        type="button"
                                        variant={type === "variable" ? "default" : "outline"}
                                        onClick={() => setType("variable")}
                                    >
                                        Variável
                                    </Button>
                                </div>

                                <Button disabled={loading} className="w-full">
                                    {loading ? "Salvando..." : "Adicionar gasto"}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Seus gastos</CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-3">
                            {expenses.length === 0 && (
                                <p className="text-slate-500 text-sm">
                                    Nenhum gasto cadastrado ainda.
                                </p>
                            )}

                            {expenses.map((exp) => (
                                <div
                                    key={exp.id}
                                    className="flex items-center justify-between border-b pb-2 last:border-none"
                                >
                                    <div>
                                        <p className="font-medium">{exp.title}</p>
                                        <Badge variant="secondary">
                                            {exp.type === "fixed" ? "Fixo" : "Variável"}
                                        </Badge>
                                    </div>

                                    <p className="font-semibold">R$ {exp.amount}</p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </DialogContent>
        </Dialog>
    );
}
