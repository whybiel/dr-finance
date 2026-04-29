import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { getOrCreateMonthlySummary } from "@/lib/monthlySummary";

import { CalendarDays, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

import Config from "../Config";
import Expenses from "../Expenses";
import {
    SummaryCards,
    TopExpensesCard,
    UpcomingBillsCard,
    MonthlyGoalCard,
    InvestedValueCard,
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
    const [showGoalInput, setShowGoalInput] = useState(false);
    const [goalInputValue, setGoalInputValue] = useState("");
    const [showSavedMonthInput, setShowSavedMonthInput] = useState(false);
    const [savedMonthInputValue, setSavedMonthInputValue] = useState("");
    const [showInvestedInput, setShowInvestedInput] = useState(false);
    const [investedInputValue, setInvestedInputValue] = useState("");
    const [loadingGoal, setLoadingGoal] = useState(false);
    const [loadingSavedMonth, setLoadingSavedMonth] = useState(false);
    const [loadingInvested, setLoadingInvested] = useState(false);
    const [savedThisMonth, setSavedThisMonth] = useState(0);
    const [currentMonthlySummaryId, setCurrentMonthlySummaryId] = useState<string | null>(null);
    const [selectedMonth, setSelectedMonth] = useState(() => {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), 1);
    });

    const monthLabel = useMemo(
        () =>
            new Intl.DateTimeFormat("pt-BR", {
                month: "long",
                year: "numeric",
            }).format(selectedMonth),
        [selectedMonth]
    );

    const fetchDashboard = useCallback(async () => {
        if (!user) return;

        setLoading(true);
        try {
            const monthlySummary = await getOrCreateMonthlySummary(user.id, selectedMonth);
            setCurrentMonthlySummaryId(monthlySummary.id);
            setSalary(monthlySummary.salary ?? 0);
            setGoalTarget(monthlySummary.savings_goal ?? 0);
            setInvestedValue(monthlySummary.invested_value ?? 0);
            setSavedThisMonth(monthlySummary.saved_this_month ?? 0);

            const { data: expensesData } = await supabase
                .from("expenses")
                .select("*")
                .eq("user_id", user.id)
                .eq("monthly_summary_id", monthlySummary.id)
                .order("expense_date", { ascending: false });

            setExpenses(expensesData ?? []);

            const { data: billsData } = await supabase
                .from("upcoming_bills")
                .select("*")
                .eq("user_id", user.id)
                .order("day", { ascending: true });

            setBills(billsData ?? []);
        } catch (error) {
            console.error("Erro ao carregar dashboard mensal:", error);
            setExpenses([]);
            setBills([]);
            setCurrentMonthlySummaryId(null);
            setSavedThisMonth(0);
        } finally {
            setLoading(false);
        }
    }, [selectedMonth, user]);

    function openGoalInput() {
        setGoalInputValue(goalTarget > 0 ? String(Math.round(goalTarget * 100)) : "");
        setShowGoalInput(true);
    }

    async function handleSaveGoal() {
        if (!user || !currentMonthlySummaryId) return;
        const valueReais = goalInputValue === "" ? 0 : Number(goalInputValue) / 100;
        setLoadingGoal(true);
        const { error } = await supabase
            .from("monthly_summary")
            .update({ savings_goal: valueReais })
            .eq("id", currentMonthlySummaryId)
            .eq("user_id", user.id);
        setLoadingGoal(false);
        if (error) {
            alert("Erro ao salvar: " + error.message);
            return;
        }
        setGoalTarget(valueReais);
        setShowGoalInput(false);
        setGoalInputValue("");
    }

    function openSavedMonthInput() {
        setSavedMonthInputValue(savedThisMonth > 0 ? String(Math.round(savedThisMonth * 100)) : "");
        setShowSavedMonthInput(true);
    }

    async function handleSaveSavedThisMonth() {
        if (!user || !currentMonthlySummaryId) return;
        const valueReais = savedMonthInputValue === "" ? 0 : Number(savedMonthInputValue) / 100;
        setLoadingSavedMonth(true);
        const { error } = await supabase
            .from("monthly_summary")
            .update({ saved_this_month: valueReais })
            .eq("id", currentMonthlySummaryId)
            .eq("user_id", user.id);
        setLoadingSavedMonth(false);
        if (error) {
            alert("Erro ao salvar acumulado do mês: " + error.message);
            return;
        }
        setSavedThisMonth(valueReais);
        setShowSavedMonthInput(false);
        setSavedMonthInputValue("");
    }

    function openInvestedInput() {
        setInvestedInputValue("");
        setShowInvestedInput(true);
    }

    async function handleSaveAddedInvestedValue() {
        if (!user || !currentMonthlySummaryId) return;
        const addValue = investedInputValue === "" ? 0 : Number(investedInputValue) / 100;
        const updatedInvestedValue = investedValue + addValue;
        setLoadingInvested(true);
        const { error } = await supabase
            .from("monthly_summary")
            .update({ invested_value: updatedInvestedValue })
            .eq("id", currentMonthlySummaryId)
            .eq("user_id", user.id);
        setLoadingInvested(false);
        if (error) {
            alert("Erro ao salvar: " + error.message);
            return;
        }
        setInvestedValue(updatedInvestedValue);
        setShowInvestedInput(false);
        setInvestedInputValue("");
    }

    async function handleMarkGoalComplete() {
        if (!user || !currentMonthlySummaryId) return;
        const targetSavedThisMonth = goalTarget;
        setLoadingGoal(true);
        const { error } = await supabase
            .from("monthly_summary")
            .update({ saved_this_month: targetSavedThisMonth })
            .eq("id", currentMonthlySummaryId)
            .eq("user_id", user.id);
        setLoadingGoal(false);
        if (error) {
            alert("Erro ao concluir meta: " + error.message);
            return;
        }
        setSavedThisMonth(targetSavedThisMonth);
    }

    useEffect(() => {
        fetchDashboard();
    }, [fetchDashboard]);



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

    const balance = salary - totalExpenses;

    const savedPercent =
        salary > 0 ? Math.max(0, Math.round((balance / salary) * 100)) : 0;

    const topExpenses = expenses.slice(0, 5);

    const upcomingBills = bills.slice(0, 5);

    const goalPercent =
        goalTarget > 0 ? Math.round((savedThisMonth / goalTarget) * 100) : 0;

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

    function handlePreviousMonth() {
        setSelectedMonth(
            (currentMonth) =>
                new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
        );
    }

    function handleNextMonth() {
        setSelectedMonth(
            (currentMonth) =>
                new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
        );
    }

    function handleCurrentMonth() {
        const today = new Date();
        setSelectedMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    }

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

            <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1 shadow-sm">
                    <button
                        type="button"
                        onClick={handlePreviousMonth}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100"
                        aria-label="Ir para o mês anterior"
                    >
                        <ChevronLeft className="h-5 w-5" />
                    </button>

                    <div className="flex min-w-[170px] items-center justify-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
                        <CalendarDays className="h-4 w-4 text-slate-500" />
                        <span className="text-sm font-semibold text-slate-700 capitalize">
                            {monthLabel}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={handleNextMonth}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100"
                        aria-label="Ir para o próximo mês"
                    >
                        <ChevronRight className="h-5 w-5" />
                    </button>

                    <button
                        type="button"
                        onClick={handleCurrentMonth}
                        className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
                    >
                        Hoje
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <Config handleRefresh={fetchDashboard} selectedMonth={selectedMonth} />
                    <Expenses
                        handleRefresh={fetchDashboard}
                        selectedMonth={selectedMonth}
                        monthlySummaryId={currentMonthlySummaryId}
                    />
                </div>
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
                <MonthlyGoalCard
                    goalTarget={goalTarget}
                    savedThisMonth={savedThisMonth}
                    goalPercent={goalPercent}
                    showGoalInput={showGoalInput}
                    goalInputValue={goalInputValue}
                    showSavedMonthInput={showSavedMonthInput}
                    savedMonthInputValue={savedMonthInputValue}
                    loadingGoal={loadingGoal}
                    loadingSavedMonth={loadingSavedMonth}
                    onOpenGoalInput={openGoalInput}
                    onSaveGoal={handleSaveGoal}
                    onOpenSavedMonthInput={openSavedMonthInput}
                    onSaveSavedMonth={handleSaveSavedThisMonth}
                    onCancelGoalInput={() => {
                        setShowGoalInput(false);
                        setGoalInputValue("");
                    }}
                    onCancelSavedMonthInput={() => {
                        setShowSavedMonthInput(false);
                        setSavedMonthInputValue("");
                    }}
                    onGoalInputChange={setGoalInputValue}
                    onSavedMonthInputChange={setSavedMonthInputValue}
                    onMarkGoalComplete={handleMarkGoalComplete}
                />
                <InvestedValueCard
                    investedValue={investedValue}
                    showAddInput={showInvestedInput}
                    addInputValue={investedInputValue}
                    loadingInvested={loadingInvested}
                    onOpenAddInput={openInvestedInput}
                    onSaveAddedValue={handleSaveAddedInvestedValue}
                    onCancelAddInput={() => {
                        setShowInvestedInput(false);
                        setInvestedInputValue("");
                    }}
                    onAddInputChange={setInvestedInputValue}
                />
            </div>

            <div className="grid gap-4 md:grid-cols-1">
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
