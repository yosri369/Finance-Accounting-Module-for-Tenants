export type TransactionType = "income" | "expense";
export type UserRoleType = "treasurer" | "viewer";

export interface Tenant {
  id: string;
  name: string;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  tenant_id: string | null;
  created_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  tenant_id: string;
  role: UserRoleType;
  created_at: string;
}

export interface Transaction {
  id: string;
  tenant_id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string | null;
  date: string;
  created_by: string | null;
  created_at: string;
}

export interface Document {
  id: string;
  transaction_id: string;
  file_url: string;
  created_at: string;
}

export interface CreateTransactionInput {
  type: TransactionType;
  amount: number;
  category: string;
  description?: string;
  date: string;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}
