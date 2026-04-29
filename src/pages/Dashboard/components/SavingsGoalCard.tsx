import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SavingsGoalCardProps {
    goalTarget: number;
    goalCurrent: number;
    goalPercent: number;
    showSavedInput: boolean;
    savedInputValue: string;
    loadingSaved: boolean;
    onOpenSavedInput: () => void;
    onSaveValorJuntado: () => void;
    onCancelSavedInput: () => void;
    onSavedInputChange: (value: string) => void;
}

export function SavingsGoalCard({
    goalTarget,
    goalCurrent,
    goalPercent,
    showSavedInput,
    savedInputValue,
    loadingSaved,
    onOpenSavedInput,
    onSaveValorJuntado,
    onCancelSavedInput,
    onSavedInputChange,
}: SavingsGoalCardProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Meta mensal de economia</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <p className="text-sm text-slate-500">
                    Meta do mês: R$ {goalTarget.toFixed(2).replace(".", ",")} — Valor investido acumulado: R${" "}
                    {goalCurrent.toFixed(2).replace(".", ",")}
                </p>

                <Progress value={Math.min(goalPercent, 100)} />

                <p className="text-sm font-medium">{goalPercent}% da meta concluído</p>

                {showSavedInput ? (
                    <div className="space-y-2 pt-2">
                        <div className="flex h-9 w-full items-center rounded-md border border-input bg-transparent shadow-sm focus-within:ring-1 focus-within:ring-ring">
                            <span className="pl-3 text-sm text-muted-foreground">R$</span>
                            <Input
                                type="text"
                                inputMode="decimal"
                                placeholder="Ex: 1000,00"
                                className="border-0 shadow-none focus-visible:ring-0 pl-2"
                                value={savedInputValue === "" ? "" : (Number(savedInputValue) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                onChange={(e) => onSavedInputChange(e.target.value.replace(/\D/g, ""))}
                                autoFocus
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button size="sm" onClick={onSaveValorJuntado} disabled={loadingSaved}>
                                {loadingSaved ? "Salvando..." : "Salvar"}
                            </Button>
                            <Button size="sm" variant="outline" onClick={onCancelSavedInput} disabled={loadingSaved}>
                                Cancelar
                            </Button>
                        </div>
                    </div>
                ) : (
                    <Button type="button" variant="outline" size="sm" onClick={onOpenSavedInput}>
                        Atualizar valor investido acumulado
                    </Button>
                )}
            </CardContent>
        </Card>
    );
}
