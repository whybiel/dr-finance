import { supabase } from "@/lib/supabase";

export interface MonthlySummary {
    id: string;
    user_id: string;
    month: number;
    year: number;
    salary: number | null;
    invested_value: number | null;
    savings_goal: number | null;
    saved_this_month: number | null;
}

export async function getPreviousMonthlySummary(userId: string, targetMonth: Date) {
    const previousMonthDate = new Date(targetMonth.getFullYear(), targetMonth.getMonth() - 1, 1);
    const previousMonth = previousMonthDate.getMonth() + 1;
    const previousYear = previousMonthDate.getFullYear();

    const { data, error } = await supabase
        .from("monthly_summary")
        .select("*")
        .eq("user_id", userId)
        .eq("month", previousMonth)
        .eq("year", previousYear)
        .maybeSingle();

    if (error) {
        throw error;
    }

    return (data as MonthlySummary | null) ?? null;
}

export async function getOrCreateMonthlySummary(userId: string, targetMonth: Date) {
    const month = targetMonth.getMonth() + 1;
    const year = targetMonth.getFullYear();

    const { data: existingSummary, error: selectError } = await supabase
        .from("monthly_summary")
        .select("*")
        .eq("user_id", userId)
        .eq("month", month)
        .eq("year", year)
        .maybeSingle();

    if (selectError) {
        throw selectError;
    }

    if (existingSummary) {
        return existingSummary as MonthlySummary;
    }

    const previousSummary = await getPreviousMonthlySummary(userId, targetMonth);

    const { data: createdSummary, error: insertError } = await supabase
        .from("monthly_summary")
        .insert({
            user_id: userId,
            month,
            year,
            salary: previousSummary?.salary ?? 0,
            invested_value: previousSummary?.invested_value ?? 0,
            savings_goal: previousSummary?.savings_goal ?? 0,
            saved_this_month: 0,
        })
        .select("*")
        .single();

    if (insertError) {
        throw insertError;
    }

    return createdSummary as MonthlySummary;
}
