'use client'

import type { Transaction } from '@/lib/types'

interface TransactionListProps {
  transactions: Transaction[]
}

export default function TransactionList({ transactions }: TransactionListProps) {
  if (transactions.length === 0) {
    return <p>No transactions found.</p>
  }

  return (
    <table className="transactions-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Type</th>
          <th>Category</th>
          <th>Description</th>
          <th>Amount</th>
        </tr>
      </thead>
      <tbody>
        {transactions.map((transaction) => (
          <tr key={transaction.id}>
            <td>{new Date(transaction.date).toLocaleDateString()}</td>
            <td>
              <span className={`badge ${transaction.type}`}>
                {transaction.type}
              </span>
            </td>
            <td>{transaction.category}</td>
            <td>{transaction.description || '-'}</td>
            <td>${parseFloat(transaction.amount.toString()).toFixed(2)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
