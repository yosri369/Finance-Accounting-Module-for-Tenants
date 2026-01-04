"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import TransactionForm from "@/components/TransactionForm";
import TransactionList from "@/components/TransactionList";
import FinancialSummary from "@/components/FinancialSummary";
import type {
  Transaction,
  FinancialSummary as FinancialSummaryType,
} from "@/lib/types";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<FinancialSummaryType | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (user) {
      fetchTransactions();
      fetchSummary();
    }
  }, [user, refreshKey]);

  async function checkUser() {
    const supabase = createClient();
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (authUser) {
      // Get user's tenant info
      const { data: userData } = await supabase
        .from("users")
        .select("*")
        .eq("id", authUser.id)
        .single();

      setUser({ ...authUser, ...userData });
    }

    setLoading(false);
  }

  async function fetchTransactions() {
    try {
      const response = await fetch("/api/transactions");
      if (response.ok) {
        const data = await response.json();
        setTransactions(data);
      }
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  }

  async function fetchSummary() {
    try {
      const response = await fetch("/api/summary");
      if (response.ok) {
        const data = await response.json();
        setSummary(data);
      }
    } catch (error) {
      console.error("Error fetching summary:", error);
    }
  }

  function handleTransactionCreated() {
    setRefreshKey((prev) => prev + 1);
  }

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.reload();
  }

  if (!user) {
    return (
      <div className="container">
        <div className="header">
          <h1>Finance & Accounting Module</h1>
          <p>Sign in to access your tenant's financial data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <h1>Finance & Accounting Module</h1>
            <p>Welcome, {user.email}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="button button-secondary"
            style={{ marginTop: "10px" }}
          >
            Sign Out
          </button>
        </div>
      </div>

      <FinancialSummary summary={summary} />

      <div className="card">
        <h2>Add Transaction</h2>
        <TransactionForm onTransactionCreated={handleTransactionCreated} />
      </div>

      <div className="card">
        <h2>Transactions</h2>
        <TransactionList transactions={transactions} />
      </div>
    </div>
  );
}
