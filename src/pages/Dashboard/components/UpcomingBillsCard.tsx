import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Bill {
    id: string;
    title: string;
    day: number;
}

interface UpcomingBillsCardProps {
    bills: Bill[];
}

export function UpcomingBillsCard({ bills }: UpcomingBillsCardProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Próximas contas a vencer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                {bills.length === 0 && (
                    <p className="text-sm text-slate-500">
                        Nenhuma conta cadastrada.
                    </p>
                )}

                {bills.map((bill) => (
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
    );
}
