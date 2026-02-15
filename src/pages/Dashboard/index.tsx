import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

import { Loader2 } from "lucide-react";

import Config from "../Config";
import Expenses from "../Expenses";
import {
    SummaryCards,
    TopExpensesCard,
    UpcomingBillsCard,
    SavingsGoalCard,
    SmartAlertsCard,
    ExpensesByCategoryCard,
    FixedVsVariableCard,
} from "./components";

export default function Dashboard() {
    const { user } = useAuth();

    const [salary, setSalary] = useState(0);
    const [goalTarget, setGoalTarget] = useState(0);
    const [investedValue, setInvestedValue] = useState(0);

    const [expenses, setExpenses] = useState<any[]>([]);
    const [bills, setBills] = useState<any[]>([]);

    const [loading, setLoading] = useState(true);
    const [showSavedInput, setShowSavedInput] = useState(false);
    const [savedInputValue, setSavedInputValue] = useState("");
    const [loadingSaved, setLoadingSaved] = useState(false);

    async function fetchDashboard() {
        if (!user) return;

        setLoading(true);

        const { data: configData } = await supabase
            .from("user_config")
            .select("*")
            .eq("user_id", user.id)
            .maybeSingle();

        if (configData) {
            setSalary(configData.salary ?? 0);
            setGoalTarget(configData.savings_goal ?? 0);
            setInvestedValue(configData.invested_value ?? 0);
        }

        const { data: expensesData } = await supabase
            .from("expenses")
            .select("*")
            .eq("user_id", user.id)
            .order("expense_date", { ascending: false });

        setExpenses(expensesData ?? []);

        const { data: billsData } = await supabase
            .from("upcoming_bills")
            .select("*")
            .eq("user_id", user.id)
            .order("day", { ascending: true });

        setBills(billsData ?? []);

        setLoading(false);
    }

    function openSavedInput() {
        setSavedInputValue(investedValue > 0 ? String(Math.round(investedValue * 100)) : "");
        setShowSavedInput(true);
    }

    async function handleSaveValorJuntado() {
        if (!user) return;
        const valueReais = savedInputValue === "" ? 0 : Number(savedInputValue) / 100;
        setLoadingSaved(true);
        const { error } = await supabase
            .from("user_config")
            .update({ invested_value: valueReais })
            .eq("user_id", user.id);
        setLoadingSaved(false);
        if (error) {
            alert("Erro ao salvar: " + error.message);
            return;
        }
        setInvestedValue(valueReais);
        setShowSavedInput(false);
        setSavedInputValue("");
    }

    useEffect(() => {
        fetchDashboard();
    }, [user]);



    const totalExpenses = expenses.reduce(
        (sum, exp) => sum + Number(exp.amount),
        0
    );

    const fixedExpenses = expenses
        .filter((e) => e.type === "fixed")
        .reduce((sum, e) => sum + Number(e.amount), 0);

    const variableExpenses = expenses
        .filter((e) => e.type === "variable")
        .reduce((sum, e) => sum + Number(e.amount), 0);

    const balance = salary - totalExpenses - goalTarget;

    const savedPercent =
        salary > 0 ? Math.round((balance / salary) * 100) : 0;

    const topExpenses = expenses.slice(0, 5);

    const upcomingBills = bills.slice(0, 5);

    const goalCurrent = investedValue;
    const goalPercent =
        goalTarget > 0 ? Math.round((goalCurrent / goalTarget) * 100) : 0;

    const categoryMap: Record<string, number> = {};

    expenses.forEach((exp) => {
        const cat = exp.category || "Outros";
        categoryMap[cat] = (categoryMap[cat] || 0) + Number(exp.amount);
    });

    const expensesCategories = Object.keys(categoryMap).map((cat) => ({
        name: cat,
        value: categoryMap[cat],
    }));


    const fixedVsVariable = [
        { type: "Fixos", value: fixedExpenses },
        { type: "Variáveis", value: variableExpenses },
    ];


    return (
        <div className="relative p-6 space-y-6">
            {loading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="flex flex-col items-center gap-3 rounded-lg ">
                        <Loader2 className="h-8 w-8 animate-spin text-white" />
                        <p className="text-sm font-medium text-white">
                            Carregando seu Dashboard...
                        </p>
                    </div>
                </div>
            )}

            <div>
                <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
                <p className="text-slate-500">
                    Visão geral das suas finanças neste mês.
                </p>
            </div>

            <div className="flex items-center justify-end flex-wrap gap-2">
                <Config handleRefresh={fetchDashboard} />
                <Expenses handleRefresh={fetchDashboard} />
            </div>

            <SummaryCards
                salary={salary}
                totalExpenses={totalExpenses}
                balance={balance}
                savedPercent={savedPercent}
            />

            <div className="grid gap-4 md:grid-cols-2">
                <TopExpensesCard expenses={topExpenses} />
                <UpcomingBillsCard bills={upcomingBills} />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <SavingsGoalCard
                    goalTarget={goalTarget}
                    goalCurrent={goalCurrent}
                    goalPercent={goalPercent}
                    showSavedInput={showSavedInput}
                    savedInputValue={savedInputValue}
                    loadingSaved={loadingSaved}
                    onOpenSavedInput={openSavedInput}
                    onSaveValorJuntado={handleSaveValorJuntado}
                    onCancelSavedInput={() => {
                        setShowSavedInput(false);
                        setSavedInputValue("");
                    }}
                    onSavedInputChange={setSavedInputValue}
                />
                <SmartAlertsCard
                    variableExpenses={variableExpenses}
                    fixedExpenses={fixedExpenses}
                    balance={balance}
                    goalTarget={goalTarget}
                />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <ExpensesByCategoryCard data={expensesCategories} />
                <FixedVsVariableCard data={fixedVsVariable} />
            </div>
        </div>
    );
}
