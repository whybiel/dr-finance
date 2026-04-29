import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { getOrCreateMonthlySummary } from "@/lib/monthlySummary";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Settings, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface UpcomingBill {
    id?: string;
    title: string;
    day: number;
}

interface ConfigProps {
    handleRefresh?: () => void;
    selectedMonth?: Date;
}

export default function Config({ handleRefresh, selectedMonth }: ConfigProps) {
    const { user } = useAuth();

    const [salary, setSalary] = useState("");
    const [investedValue, setInvestedValue] = useState("");
    const [savingsGoal, setSavingsGoal] = useState("");

    const [billTitle, setBillTitle] = useState("");
    const [billDay, setBillDay] = useState("");

    const [bills, setBills] = useState<UpcomingBill[]>([]);
    const [loadingConfig, setLoadingConfig] = useState(false);
    const [loadingBill, setLoadingBill] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);

    const targetMonth = selectedMonth ?? new Date();

    async function fetchConfig() {
        if (!user) return;
        try {
            const monthData = await getOrCreateMonthlySummary(user.id, targetMonth);
            const {
                salary: monthSalary,
                invested_value: monthInvested,
                savings_goal: monthSavingsGoal,
            } = monthData;

            setSalary(monthSalary != null ? String(Math.round(Number(monthSalary) * 100)) : "");
            setInvestedValue(
                monthInvested != null ? String(Math.round(Number(monthInvested) * 100)) : ""
            );
            setSavingsGoal(
                monthSavingsGoal != null ? String(Math.round(Number(monthSavingsGoal) * 100)) : ""
            );
        } catch (error) {
            console.error("Erro ao buscar configuração mensal:", error);
            toast.error("Não foi possível carregar a configuração do mês.");
        }
    }

    async function fetchBills() {
        if (!user) return;

        const { data, error } = await supabase
            .from("upcoming_bills")
            .select("id, title, day")
            .eq("user_id", user.id)
            .order("day", { ascending: true });

        if (error) {
            console.error("Erro ao buscar contas:", error);
            return;
        }

        if (data) setBills(data as UpcomingBill[]);
    }

    async function handleSaveConfig(e: React.FormEvent) {
        e.preventDefault();
        if (!user) return;

        setLoadingConfig(true);
        let error: { message: string } | null = null;
        try {
            const monthData = await getOrCreateMonthlySummary(user.id, targetMonth);

            const { error: updateError } = await supabase.from("monthly_summary").update(
                {
                    salary: salary === "" ? 0 : Number(salary) / 100,
                    invested_value: investedValue === "" ? 0 : Number(investedValue) / 100,
                    savings_goal: savingsGoal === "" ? 0 : Number(savingsGoal) / 100,
                }
            )
                .eq("id", monthData.id)
                .eq("user_id", user.id);
            error = updateError;
        } catch (exception) {
            error = { message: "Falha ao criar/buscar o mês selecionado." };
            console.error(exception);
        }

        setLoadingConfig(false);

        if (error) {
            alert("Erro ao salvar configuração: " + error.message);
            return;
        }

        toast.success("Configuração salva com sucesso!");
        fetchConfig();
    }

    async function handleAddBill(e: React.FormEvent) {
        e.preventDefault();
        if (!user) return;

        const day = Number(billDay);
        if (day < 1 || day > 31) {
            alert("Dia deve ser entre 1 e 31.");
            return;
        }

        setLoadingBill(true);

        const { error } = await supabase.from("upcoming_bills").insert([
            {
                user_id: user.id,
                title: billTitle.trim(),
                day,
            },
        ]);

        setLoadingBill(false);

        if (error) {
            alert("Erro ao adicionar conta: " + error.message);
            return;
        }

        setBillTitle("");
        setBillDay("");
        fetchBills();
    }

    async function handleRemoveBill(billId: string) {
        if (!user) return;

        const { error } = await supabase
            .from("upcoming_bills")
            .delete()
            .eq("id", billId)
            .eq("user_id", user.id);

        if (error) {
            alert("Erro ao remover conta: " + error.message);
            return;
        }

        fetchBills();
    }

    useEffect(() => {
        fetchConfig();
        fetchBills();
    }, [user, selectedMonth]);

    return (
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) handleRefresh?.(); }}>
            <DialogTrigger asChild>
                <Button variant="outline">
                    <Settings className="h-4 w-4" />
                    <span>Configurações</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="space-y-6">
                    <div>
                        <h2 className="text-2xl font-bold">Configurações</h2>
                        <p className="text-slate-500 text-sm">
                            Ajuste salário, investimentos, meta de economia e contas a vencer.
                        </p>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Dados financeiros</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSaveConfig} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="salary">Salário Líquido (R$)</Label>
                                    <div className="flex h-9 w-full items-center rounded-md border border-input bg-transparent shadow-sm focus-within:ring-1 focus-within:ring-ring">
                                        <span className="pl-3 text-sm text-muted-foreground">R$</span>
                                        <Input
                                            id="salary"
                                            type="text"
                                            inputMode="decimal"
                                            placeholder="Ex: 5.200,00"
                                            className="border-0 shadow-none focus-visible:ring-0 pl-2"
                                            value={salary === "" ? "" : (Number(salary) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            onChange={(e) => setSalary(e.target.value.replace(/\D/g, ""))}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="invested">Valor investido (R$)</Label>
                                    <div className="flex h-9 w-full items-center rounded-md border border-input bg-transparent shadow-sm focus-within:ring-1 focus-within:ring-ring">
                                        <span className="pl-3 text-sm text-muted-foreground">R$</span>
                                        <Input
                                            id="invested"
                                            type="text"
                                            inputMode="decimal"
                                            placeholder="Ex: 500,00"
                                            className="border-0 shadow-none focus-visible:ring-0 pl-2"
                                            value={investedValue === "" ? "" : (Number(investedValue) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            onChange={(e) => setInvestedValue(e.target.value.replace(/\D/g, ""))}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="savings">Meta mensal de economia (R$)</Label>
                                    <div className="flex h-9 w-full items-center rounded-md border border-input bg-transparent shadow-sm focus-within:ring-1 focus-within:ring-ring">
                                        <span className="pl-3 text-sm text-muted-foreground">R$</span>
                                        <Input
                                            id="savings"
                                            type="text"
                                            inputMode="decimal"
                                            placeholder="Ex: 1.000,00"
                                            className="border-0 shadow-none focus-visible:ring-0 pl-2"
                                            value={savingsGoal === "" ? "" : (Number(savingsGoal) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            onChange={(e) => setSavingsGoal(e.target.value.replace(/\D/g, ""))}
                                        />
                                    </div>
                                </div>
                                <Button type="submit" disabled={loadingConfig}>
                                    {loadingConfig ? "Salvando..." : "Salvar configuração"}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Contas a vencer</CardTitle>
                            <p className="text-sm text-slate-500 font-normal">
                                Cadastre o nome da conta e o dia do vencimento (1 a 31).
                            </p>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <form onSubmit={handleAddBill} className="flex flex-wrap gap-3 items-end">
                                <div className="space-y-1.5 flex-1 min-w-[160px]">
                                    <Label htmlFor="bill-title">Conta</Label>
                                    <Input
                                        id="bill-title"
                                        placeholder="Ex: Netflix, Aluguel"
                                        value={billTitle}
                                        onChange={(e) => setBillTitle(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5 w-24">
                                    <Label htmlFor="bill-day">Dia</Label>
                                    <Input
                                        id="bill-day"
                                        type="number"
                                        min="1"
                                        max="31"
                                        placeholder="10"
                                        value={billDay}
                                        onChange={(e) => setBillDay(e.target.value)}
                                        required
                                    />
                                </div>
                                <Button type="submit" disabled={loadingBill}>
                                    <Plus className="h-4 w-4" />
                                    Adicionar
                                </Button>
                            </form>

                            <div className="space-y-2">
                                {bills.length === 0 ? (
                                    <p className="text-slate-500 text-sm">
                                        Nenhuma conta cadastrada.
                                    </p>
                                ) : (
                                    <ul className="space-y-2">
                                        {bills.map((bill) => (
                                            <li
                                                key={bill.id ?? `${bill.title}-${bill.day}`}
                                                className="flex items-center justify-between py-2 border-b last:border-0"
                                            >
                                                <span className="font-medium">{bill.title}</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-slate-500 text-sm">
                                                        Dia {bill.day}
                                                    </span>
                                                    {bill.id && (
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                                                            onClick={() => handleRemoveBill(bill.id!)}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </DialogContent>
        </Dialog>
    );
}
