"use server";

import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedUser, verifyTenantAccess } from "@/lib/actions/auth";
import type {
  CreateTransactionInput,
  FinancialSummary,
  Transaction,
} from "@/lib/types";

/**
 * Create a new transaction
 */
export async function createTransaction(
  userId: string,
  tenantId: string,
  data: CreateTransactionInput
): Promise<{ success: boolean; transaction?: Transaction; error?: string }> {
  // Verify user has access to tenant and is a treasurer
  const hasAccess = await verifyTenantAccess(userId, tenantId, "treasurer");
  if (!hasAccess) {
    return {
      success: false,
      error: "Unauthorized: You must be a treasurer to create transactions",
    };
  }

  // Validate input
  if (data.amount <= 0) {
    return {
      success: false,
      error: "Amount must be positive",
    };
  }

  if (!data.category || data.category.trim() === "") {
    return {
      success: false,
      error: "Category is required",
    };
  }

  if (!data.date) {
    return {
      success: false,
      error: "Date is required",
    };
  }

  const supabase = await createClient();

  const { data: transaction, error } = await supabase
    .from("transactions")
    .insert({
      tenant_id: tenantId,
      type: data.type,
      amount: data.amount,
      category: data.category,
      description: data.description || null,
      date: data.date,
      created_by: userId,
    })
    .select()
    .single();

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  return {
    success: true,
    transaction: transaction as Transaction,
  };
}

/**
 * Get transactions for a tenant
 */
export async function getTransactions(
  userId: string,
  tenantId: string
): Promise<{ success: boolean; transactions?: Transaction[]; error?: string }> {
  // Verify user has access to tenant (read access)
  const hasAccess = await verifyTenantAccess(userId, tenantId);

  if (!hasAccess) {
    return {
      success: false,
      error: "Unauthorized: You do not have access to this tenant",
    };
  }

  const supabase = await createClient();

  const { data: transactions, error } = await supabase
    .from("transactions")
    .select("*")
    .eq("tenant_id", tenantId)
    .order("date", { ascending: false });

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  return {
    success: true,
    transactions: transactions as Transaction[],
  };
}

/**
 * Get financial summary for a tenant
 */
export async function getFinancialSummary(
  userId: string,
  tenantId: string
): Promise<{ success: boolean; summary?: FinancialSummary; error?: string }> {
  // Verify user has access to tenant (read access)
  const hasAccess = await verifyTenantAccess(userId, tenantId);

  if (!hasAccess) {
    return {
      success: false,
      error: "Unauthorized: You do not have access to this tenant",
    };
  }

  const supabase = await createClient();

  // Get all transactions for the tenant
  const { data: transactions, error } = await supabase
    .from("transactions")
    .select("type, amount")
    .eq("tenant_id", tenantId);

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  // Calculate totals
  let totalIncome = 0;
  let totalExpense = 0;

  transactions?.forEach((transaction) => {
    const amount = parseFloat(transaction.amount.toString());
    if (transaction.type === "income") {
      totalIncome += amount;
    } else {
      totalExpense += amount;
    }
  });

  const balance = totalIncome - totalExpense;

  return {
    success: true,
    summary: {
      totalIncome: Math.round(totalIncome * 100) / 100,
      totalExpense: Math.round(totalExpense * 100) / 100,
      balance: Math.round(balance * 100) / 100,
    },
  };
}
