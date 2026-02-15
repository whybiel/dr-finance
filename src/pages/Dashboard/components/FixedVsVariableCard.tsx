import { XAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface FixedVsVariableItem {
    type: string;
    value: number;
}

interface FixedVsVariableCardProps {
    data: FixedVsVariableItem[];
}

export function FixedVsVariableCard({ data }: FixedVsVariableCardProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Fixos vs Variáveis</CardTitle>
            </CardHeader>
            <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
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
    );
}
