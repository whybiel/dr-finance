import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface InvestedValueCardProps {
    investedValue: number;
    showAddInput: boolean;
    addInputValue: string;
    loadingInvested: boolean;
    onOpenAddInput: () => void;
    onSaveAddedValue: () => void;
    onCancelAddInput: () => void;
    onAddInputChange: (value: string) => void;
}

export function InvestedValueCard({
    investedValue,
    showAddInput,
    addInputValue,
    loadingInvested,
    onOpenAddInput,
    onSaveAddedValue,
    onCancelAddInput,
    onAddInputChange,
}: InvestedValueCardProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Economia acumulada</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <p className="text-sm text-slate-500">Total acumulado até o mês selecionado.</p>
                <p className="text-2xl font-bold text-slate-800">
                    R$ {investedValue.toFixed(2).replace(".", ",")}
                </p>

                {showAddInput ? (
                    <div className="space-y-2 pt-1">
                        <div className="flex h-9 w-full items-center rounded-md border border-input bg-transparent shadow-sm focus-within:ring-1 focus-within:ring-ring">
                            <span className="pl-3 text-sm text-muted-foreground">+ R$</span>
                            <Input
                                type="text"
                                inputMode="decimal"
                                placeholder="Ex: 1500,00"
                                className="border-0 shadow-none focus-visible:ring-0 pl-2"
                                value={
                                    addInputValue === ""
                                        ? ""
                                        : (Number(addInputValue) / 100).toLocaleString("pt-BR", {
                                              minimumFractionDigits: 2,
                                              maximumFractionDigits: 2,
                                          })
                                }
                                onChange={(e) => onAddInputChange(e.target.value.replace(/\D/g, ""))}
                                autoFocus
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button size="sm" onClick={onSaveAddedValue} disabled={loadingInvested}>
                                {loadingInvested ? "Salvando..." : "Adicionar valor"}
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={onCancelAddInput}
                                disabled={loadingInvested}
                            >
                                Cancelar
                            </Button>
                        </div>
                    </div>
                ) : (
                    <Button type="button" variant="outline" size="sm" onClick={onOpenAddInput}>
                        Adicionar à economia
                    </Button>
                )}
            </CardContent>
        </Card>
    );
}
