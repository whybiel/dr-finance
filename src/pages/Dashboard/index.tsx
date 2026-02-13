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
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";



export default function Dashboard() {

    const summary = {
        income: 5200,
        expenses: 3450,
        balance: 1750,
        savedPercent: 33,
    };



    const expensesCategories = [
        { name: "Mercado", value: 28 },
        { name: "Transporte", value: 15 },
        { name: "Lazer", value: 17 },
        { name: "Assinaturas", value: 10 },
        { name: "Outros", value: 30 },
    ];

    const fixedVsVariable = [
        { type: "Fixos", value: 2200 },
        { type: "Variáveis", value: 1250 },
    ];

    const topExpenses = [
        { title: "Aluguel", amount: 1200, type: "Fixo" },
        { title: "Mercado", amount: 650, type: "Variável" },
        { title: "Cartão", amount: 430, type: "Variável" },
        { title: "Internet", amount: 120, type: "Fixo" },
        { title: "Netflix", amount: 55, type: "Fixo" },
    ];

    const upcomingBills = [
        { title: "Netflix", day: 10 },
        { title: "Aluguel", day: 5 },
        { title: "Cartão de Crédito", day: 15 },
    ];

    const goal = {
        target: 1000,
        current: 650,
    };

    const goalPercent = Math.round((goal.current / goal.target) * 100);


    const pieColors = ["#38bdf8", "#0ea5e9", "#0284c7", "#0369a1", "#1e3a8a"];

    return (
        <div className="p-6 space-y-6">

            <div>
                <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
                <p className="text-slate-500">
                    Visão geral das suas finanças neste mês.
                </p>
            </div>
            {/* <div className="flex items-center justify-end gap-2">
                <Config />
                <Expenses />
            </div> */}

            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm text-slate-500">
                            Receita do mês
                        </CardTitle>
                        <Wallet className="h-5 w-5 text-cyan-500" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">R$ {summary.income}</p>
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
                        <p className="text-2xl font-bold">R$ {summary.expenses}</p>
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
                        <p className="text-2xl font-bold">R$ {summary.balance}</p>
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
                        <p className="text-2xl font-bold">{summary.savedPercent}%</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Maiores gastos do mês</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {topExpenses.map((exp) => (
                            <div
                                key={exp.title}
                                className="flex items-center justify-between border-b pb-2 last:border-none"
                            >
                                <div>
                                    <p className="font-medium">{exp.title}</p>
                                    <Badge variant="secondary">{exp.type}</Badge>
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
                        {upcomingBills.map((bill) => (
                            <div
                                key={bill.title}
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
                            Meta: R$ {goal.target} — Atual: R$ {goal.current}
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
                        <Alert>
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>Atenção</AlertTitle>
                            <AlertDescription>
                                Gastos variáveis aumentaram 20% este mês.
                            </AlertDescription>
                        </Alert>

                        <Alert>
                            <TrendingUp className="h-4 w-4" />
                            <AlertTitle>Bom trabalho</AlertTitle>
                            <AlertDescription>
                                Você economizou mais que no mês passado 🎉
                            </AlertDescription>
                        </Alert>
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
                                <Bar dataKey="value" fill="#38bdf8" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
