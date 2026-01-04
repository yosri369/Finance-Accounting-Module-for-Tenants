'use client'

import type { FinancialSummary as FinancialSummaryType } from '@/lib/types'

interface FinancialSummaryProps {
  summary: FinancialSummaryType | null
}

export default function FinancialSummary({ summary }: FinancialSummaryProps) {
  if (!summary) {
    return (
      <div className="card">
        <div className="loading">Loading summary...</div>
      </div>
    )
  }

  return (
    <div className="card">
      <h2>Financial Summary</h2>
      <div className="summary-grid">
        <div className="summary-item income">
          <h3>Total Income</h3>
          <div className="value">${summary.totalIncome.toFixed(2)}</div>
        </div>
        <div className="summary-item expense">
          <h3>Total Expenses</h3>
          <div className="value">${summary.totalExpense.toFixed(2)}</div>
        </div>
        <div className="summary-item balance">
          <h3>Balance</h3>
          <div className="value">${summary.balance.toFixed(2)}</div>
        </div>
      </div>
    </div>
  )
}
