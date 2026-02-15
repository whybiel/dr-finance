import { Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const PIE_COLORS = ["#38bdf8", "#0ea5e9", "#0284c7", "#0369a1", "#1e3a8a"];

interface CategoryData {
    name: string;
    value: number;
}

interface ExpensesByCategoryCardProps {
    data: CategoryData[];
}

export function ExpensesByCategoryCard({ data }: ExpensesByCategoryCardProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Gastos por categoria</CardTitle>
            </CardHeader>
            <CardContent className="h-72 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            dataKey="value"
                            nameKey="name"
                            outerRadius={90}
                        >
                            {data.map((_, index) => (
                                <Cell
                                    key={index}
                                    fill={PIE_COLORS[index % PIE_COLORS.length]}
                                />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}
