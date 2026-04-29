import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { getOrCreateMonthlySummary } from "@/lib/monthlySummary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Plus, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

 
const MOCK_CATEGORIES = [
    { id: "alimentacao", name: "Alimentação", color: "#22c55e" },
    { id: "transporte", name: "Transporte", color: "#3b82f6" },
    { id: "saude", name: "Saúde", color: "#ef4444" },
    { id: "educacao", name: "Educação", color: "#8b5cf6" },
    { id: "lazer", name: "Lazer", color: "#f59e0b" },
    { id: "moradia", name: "Moradia", color: "#06b6d4" },
    { id: "outros", name: "Outros", color: "#64748b" },
] as const;

interface ExpensesProps {
    handleRefresh: () => void;
    selectedMonth?: Date;
    monthlySummaryId?: string | null;
}

function getDateInputValue(targetMonth?: Date) {
    const sourceDate = targetMonth ?? new Date();
    const date = new Date(sourceDate.getFullYear(), sourceDate.getMonth(), 1);
    return date.toISOString().split("T")[0];
}

export default function Expenses({
    handleRefresh,
    selectedMonth,
    monthlySummaryId,
}: ExpensesProps) {
    const { user } = useAuth();

    const [title, setTitle] = useState("");
    const [amount, setAmount] = useState("");
    const [type, setType] = useState<"fixed" | "variable">("variable");
    const [category, setCategory] = useState("");
    const [categoryOpen, setCategoryOpen] = useState(false);
    const categoryRef = useRef<HTMLDivElement>(null);
    const [date, setDate] = useState(getDateInputValue(selectedMonth));
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (categoryRef.current && !categoryRef.current.contains(event.target as Node)) {
                setCategoryOpen(false);
            }
        }
        if (categoryOpen) document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [categoryOpen]);

    const selectedCategory = MOCK_CATEGORIES.find((c) => c.name === category);

    function handleSucess() {
        toast.success("Gasto adicionado com sucesso!");
        setTitle("");
        setAmount("");
        setCategory("");
        setDate(getDateInputValue(selectedMonth));
        handleRefresh();
    }

    useEffect(() => {
        setDate(getDateInputValue(selectedMonth));
    }, [selectedMonth]);

    async function handleAddExpense(e: React.FormEvent) {
        e.preventDefault();
        if (!user) return;

        setLoading(true);
        try {
            let resolvedMonthlySummaryId = monthlySummaryId;
            if (!resolvedMonthlySummaryId) {
                const monthData = await getOrCreateMonthlySummary(
                    user.id,
                    selectedMonth ?? new Date(date)
                );
                resolvedMonthlySummaryId = monthData.id;
            }

            const { error } = await supabase.from("expenses").insert([
                {
                    user_id: user.id,
                    monthly_summary_id: resolvedMonthlySummaryId,
                    title,
                    amount: amount === "" ? 0 : Number(amount) / 100,
                    type,
                    category,
                    expense_date: date,
                },
            ]);

            if (error) {
                alert("Erro ao adicionar gasto: " + error.message);
                return;
            }

            handleSucess();
        } catch (error) {
            console.error("Erro ao salvar gasto mensal:", error);
            alert("Erro ao adicionar gasto neste mês.");
        } finally {
            setLoading(false);
        }
    }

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

                                <div className="flex h-9 w-full items-center rounded-md border border-input bg-transparent shadow-sm focus-within:ring-1 focus-within:ring-ring">
                                    <span className="pl-3 text-sm text-muted-foreground">R$</span>
                                    <Input
                                        type="text"

                                        inputMode="decimal"
                                        placeholder="Valor (ex: 250,00"
                                        className="border-0 shadow-none focus-visible:ring-0 pl-2"
                                        value={amount === "" ? "" : (Number(amount) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
                                        required
                                    />
                                </div>

                                <div ref={categoryRef} className="relative">
                                    <label className="text-sm font-medium text-muted-foreground mb-1.5 block">
                                        Categoria
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setCategoryOpen((o) => !o)}
                                        className={cn(
                                            "flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-1 text-left text-sm shadow-sm transition-colors hover:bg-accent/50",
                                            "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                        )}
                                    >
                                        {selectedCategory ? (
                                            <span
                                                className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium text-white"
                                                style={{ backgroundColor: selectedCategory.color, borderColor: selectedCategory.color }}
                                            >
                                                {selectedCategory.name}
                                            </span>
                                        ) : (
                                            <span className="text-muted-foreground">Selecione a categoria</span>
                                        )}
                                        <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", categoryOpen && "rotate-180")} />
                                    </button>
                                    {categoryOpen && (
                                        <div className="absolute z-50 mt-1 w-full rounded-md border border-input bg-popover p-1.5 shadow-md">
                                            <div className="flex flex-wrap gap-2">
                                                {MOCK_CATEGORIES.map((cat) => (
                                                    <button
                                                        key={cat.id}
                                                        type="button"
                                                        onClick={() => {
                                                            setCategory(cat.name);
                                                            setCategoryOpen(false);
                                                        }}
                                                        className={cn(
                                                            "inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium text-white transition-opacity hover:opacity-90",
                                                            selectedCategory?.id === cat.id && "ring-2 ring-offset-2 ring-offset-background"
                                                        )}
                                                        style={{ backgroundColor: cat.color, borderColor: cat.color }}
                                                    >
                                                        {cat.name}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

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


                </div>
            </DialogContent>
        </Dialog>
    );
}
