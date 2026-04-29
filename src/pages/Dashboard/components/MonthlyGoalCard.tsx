import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface MonthlyGoalCardProps {
    goalTarget: number;
    savedThisMonth: number;
    goalPercent: number;
    showGoalInput: boolean;
    goalInputValue: string;
    showSavedMonthInput: boolean;
    savedMonthInputValue: string;
    loadingGoal: boolean;
    loadingSavedMonth: boolean;
    onOpenGoalInput: () => void;
    onSaveGoal: () => void;
    onOpenSavedMonthInput: () => void;
    onSaveSavedMonth: () => void;
    onCancelGoalInput: () => void;
    onCancelSavedMonthInput: () => void;
    onGoalInputChange: (value: string) => void;
    onSavedMonthInputChange: (value: string) => void;
    onMarkGoalComplete: () => void;
}

export function MonthlyGoalCard({
    goalTarget,
    savedThisMonth,
    goalPercent,
    showGoalInput,
    goalInputValue,
    showSavedMonthInput,
    savedMonthInputValue,
    loadingGoal,
    loadingSavedMonth,
    onOpenGoalInput,
    onSaveGoal,
    onOpenSavedMonthInput,
    onSaveSavedMonth,
    onCancelGoalInput,
    onCancelSavedMonthInput,
    onGoalInputChange,
    onSavedMonthInputChange,
    onMarkGoalComplete,
}: MonthlyGoalCardProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Meta mensal de economia</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <p className="text-sm text-slate-500">
                    Meta do mês: R$ {goalTarget.toFixed(2).replace(".", ",")} - Valor acumulado no mês: R${" "}
                    {savedThisMonth.toFixed(2).replace(".", ",")}
                </p>

                <Progress value={Math.min(goalPercent, 100)} />
                <p className="text-sm font-medium">{goalPercent}% da meta concluído</p>

                {showGoalInput ? (
                    <div className="space-y-2 pt-2">
                        <div className="flex h-9 w-full items-center rounded-md border border-input bg-transparent shadow-sm focus-within:ring-1 focus-within:ring-ring">
                            <span className="pl-3 text-sm text-muted-foreground">R$</span>
                            <Input
                                type="text"
                                inputMode="decimal"
                                placeholder="Ex: 2000,00"
                                className="border-0 shadow-none focus-visible:ring-0 pl-2"
                                value={
                                    goalInputValue === ""
                                        ? ""
                                        : (Number(goalInputValue) / 100).toLocaleString("pt-BR", {
                                              minimumFractionDigits: 2,
                                              maximumFractionDigits: 2,
                                          })
                                }
                                onChange={(e) => onGoalInputChange(e.target.value.replace(/\D/g, ""))}
                                autoFocus
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button size="sm" onClick={onSaveGoal} disabled={loadingGoal}>
                                {loadingGoal ? "Salvando..." : "Salvar meta"}
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={onCancelGoalInput}
                                disabled={loadingGoal}
                            >
                                Cancelar
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-wrap gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={onOpenGoalInput}>
                            Definir meta do mês
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={onOpenSavedMonthInput}
                        >
                            Informar acumulado do mês
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            onClick={onMarkGoalComplete}
                            disabled={loadingGoal || goalTarget <= 0}
                        >
                            Meta concluída
                        </Button>
                    </div>
                )}

                {showSavedMonthInput && (
                    <div className="space-y-2 pt-1">
                        <div className="flex h-9 w-full items-center rounded-md border border-input bg-transparent shadow-sm focus-within:ring-1 focus-within:ring-ring">
                            <span className="pl-3 text-sm text-muted-foreground">R$</span>
                            <Input
                                type="text"
                                inputMode="decimal"
                                placeholder="Ex: 1500,00"
                                className="border-0 shadow-none focus-visible:ring-0 pl-2"
                                value={
                                    savedMonthInputValue === ""
                                        ? ""
                                        : (Number(savedMonthInputValue) / 100).toLocaleString("pt-BR", {
                                              minimumFractionDigits: 2,
                                              maximumFractionDigits: 2,
                                          })
                                }
                                onChange={(e) =>
                                    onSavedMonthInputChange(e.target.value.replace(/\D/g, ""))
                                }
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button size="sm" onClick={onSaveSavedMonth} disabled={loadingSavedMonth}>
                                {loadingSavedMonth ? "Salvando..." : "Salvar acumulado do mês"}
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={onCancelSavedMonthInput}
                                disabled={loadingSavedMonth}
                            >
                                Cancelar
                            </Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
