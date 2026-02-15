import { Wallet, ArrowDownRight, TrendingUp, PiggyBank } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SummaryCardsProps {
    salary: number;
    totalExpenses: number;
    balance: number;
    savedPercent: number;
}

export function SummaryCards({
    salary,
    totalExpenses,
    balance,
    savedPercent,
}: SummaryCardsProps) {
    return (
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
    );
}
