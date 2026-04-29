import { AlertTriangle, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface SmartAlertsCardProps {
    variableExpenses: number;
    fixedExpenses: number;
    balance: number;
    goalTarget: number;
}

export function SmartAlertsCard({
    variableExpenses,
    fixedExpenses,
    balance,
    goalTarget,
}: SmartAlertsCardProps) {
    return (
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

                {goalTarget > 0 && balance >= goalTarget && (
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
    );
}
