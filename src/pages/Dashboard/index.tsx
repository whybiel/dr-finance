import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

import {
    XAxis,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
} from "recharts";

import {
    TrendingUp,
    Wallet,
    ArrowDownRight,
    PiggyBank,
    AlertTriangle,
    Loader2,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import Config from "../Config";
import Expenses from "../Expenses";

export default function Dashboard() {
    const { user } = useAuth();

    const [salary, setSalary] = useState(0);
    const [goalTarget, setGoalTarget] = useState(0);

    const [expenses, setExpenses] = useState<any[]>([]);
    const [bills, setBills] = useState<any[]>([]);

    const [loading, setLoading] = useState(true);

    const pieColors = ["#38bdf8", "#0ea5e9", "#0284c7", "#0369a1", "#1e3a8a"];

    async function fetchDashboard() {
        if (!user) return;

        setLoading(true);

        const { data: configData } = await supabase
            .from("user_config")
            .select("*")
            .eq("user_id", user.id)
            .maybeSingle();

        if (configData) {
            setSalary(configData.salary ?? 0);
            setGoalTarget(configData.savings_goal ?? 0);
        }

        const { data: expensesData } = await supabase
            .from("expenses")
            .select("*")
            .eq("user_id", user.id)
            .order("expense_date", { ascending: false });

        setExpenses(expensesData ?? []);

        const { data: billsData } = await supabase
            .from("upcoming_bills")
            .select("*")
            .eq("user_id", user.id)
            .order("day", { ascending: true });

        setBills(billsData ?? []);

        setLoading(false);
    }

    useEffect(() => {
        fetchDashboard();
    }, [user]);



    const totalExpenses = expenses.reduce(
        (sum, exp) => sum + Number(exp.amount),
        0
    );

    const fixedExpenses = expenses
        .filter((e) => e.type === "fixed")
        .reduce((sum, e) => sum + Number(e.amount), 0);

    const variableExpenses = expenses
        .filter((e) => e.type === "variable")
        .reduce((sum, e) => sum + Number(e.amount), 0);

    const balance = salary - totalExpenses;

    const savedPercent =
        salary > 0 ? Math.round((balance / salary) * 100) : 0;

    const topExpenses = expenses.slice(0, 5);

    const upcomingBills = bills.slice(0, 5);

    const goalCurrent = balance > 0 ? balance : 0;
    const goalPercent =
        goalTarget > 0 ? Math.round((goalCurrent / goalTarget) * 100) : 0;

    const categoryMap: Record<string, number> = {};

    expenses.forEach((exp) => {
        const cat = exp.category || "Outros";
        categoryMap[cat] = (categoryMap[cat] || 0) + Number(exp.amount);
    });

    const expensesCategories = Object.keys(categoryMap).map((cat) => ({
        name: cat,
        value: categoryMap[cat],
    }));


    const fixedVsVariable = [
        { type: "Fixos", value: fixedExpenses },
        { type: "Variáveis", value: variableExpenses },
    ];


    return (
        <div className="relative p-6 space-y-6">
            {loading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="flex flex-col items-center gap-3 rounded-lg ">
                        <Loader2 className="h-8 w-8 animate-spin text-white" />
                        <p className="text-sm font-medium text-white">
                            Carregando seu Dashboard...
                        </p>
                    </div>
                </div>
            )}

            <div>
                <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
                <p className="text-slate-500">
                    Visão geral das suas finanças neste mês.
                </p>
            </div>

            <div className="flex items-center justify-end flex-wrap gap-2">
                <Config />
                <Expenses handleRefresh={fetchDashboard} />
            </div>

            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm text-slate-500">
                            Receita do mês
                        </CardTitle>
                        <Wallet className="h-5 w-5 text-cyan-500" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">R$ {salary.toFixed(2)}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm text-slate-500">
                            Total de gastos
                        </CardTitle>
                        <ArrowDownRight className="h-5 w-5 text-red-400" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">R$ {totalExpenses.toFixed(2)}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm text-slate-500">
                            Saldo restante
                        </CardTitle>
                        <TrendingUp className="h-5 w-5 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">R$ {balance.toFixed(2)}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm text-slate-500">
                            % Economizado
                        </CardTitle>
                        <PiggyBank className="h-5 w-5 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{savedPercent}%</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Maiores gastos do mês</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {topExpenses.length === 0 && (
                            <p className="text-sm text-slate-500">
                                Nenhum gasto cadastrado ainda.
                            </p>
                        )}

                        {topExpenses.map((exp) => (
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

                <Card>
                    <CardHeader>
                        <CardTitle>Próximas contas a vencer</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {upcomingBills.length === 0 && (
                            <p className="text-sm text-slate-500">
                                Nenhuma conta cadastrada.
                            </p>
                        )}

                        {upcomingBills.map((bill) => (
                            <div
                                key={bill.id}
                                className="flex items-center justify-between border-b pb-2 last:border-none"
                            >
                                <p className="font-medium">{bill.title}</p>
                                <p className="text-slate-500">Dia {bill.day}</p>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Meta mensal de economia</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <p className="text-sm text-slate-500">
                            Meta: R$ {goalTarget.toFixed(2)} — Atual: R${" "}
                            {goalCurrent.toFixed(2)}
                        </p>

                        <Progress value={goalPercent} />

                        <p className="text-sm font-medium">{goalPercent}% concluído</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Alertas inteligentes</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {variableExpenses > fixedExpenses && (
                            <Alert>
                                <AlertTriangle className="h-4 w-4" />
                                <AlertTitle>Atenção</AlertTitle>
                                <AlertDescription>
                                    Seus gastos variáveis estão maiores que os fixos.
                                </AlertDescription>
                            </Alert>
                        )}

                        {balance > goalTarget && (
                            <Alert>
                                <TrendingUp className="h-4 w-4" />
                                <AlertTitle>Bom trabalho</AlertTitle>
                                <AlertDescription>
                                    Você pode atingir sua meta este mês 🎉
                                </AlertDescription>
                            </Alert>
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Gastos por categoria</CardTitle>
                    </CardHeader>
                    <CardContent className="h-72 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={expensesCategories}
                                    dataKey="value"
                                    nameKey="name"
                                    outerRadius={90}
                                >
                                    {expensesCategories.map((_, index) => (
                                        <Cell
                                            key={index}
                                            fill={pieColors[index % pieColors.length]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Fixos vs Variáveis</CardTitle>
                    </CardHeader>
                    <CardContent className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={fixedVsVariable}>
                                <XAxis dataKey="type" />
                                <Tooltip />
                                <Bar
                                    dataKey="value"
                                    fill="#38bdf8"
                                    radius={[8, 8, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
