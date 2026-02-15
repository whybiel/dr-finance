import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Expense {
    id: string;
    title: string;
    amount: number | string;
    type: "fixed" | "variable";
}

interface TopExpensesCardProps {
    expenses: Expense[];
}

export function TopExpensesCard({ expenses }: TopExpensesCardProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Maiores gastos do mês</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                {expenses.length === 0 && (
                    <p className="text-sm text-slate-500">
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
                        <p className="font-semibold">R$ {Number(exp.amount).toFixed(2).replace(".", ",")}</p>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}
