/**
 * Test: Financial Calculations
 * 
 * This test verifies that financial summary calculations are correct:
 * - Total income is sum of all income transactions
 * - Total expense is sum of all expense transactions
 * - Balance is total income minus total expenses
 */

import { getFinancialSummary } from "@/lib/actions/transactions"


jest.mock('@/lib/supabase/server', () => ({
  createClient: jest.fn(() => ({
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => Promise.resolve({
          data: [
            { type: 'income', amount: 1000.50 },
            { type: 'income', amount: 500.25 },
            { type: 'expense', amount: 200.75 },
            { type: 'expense', amount: 150.00 },
            { type: 'expense', amount: 50.50 }
          ],
          error: null
        }))
      }))
    }))
  }))
}))

jest.mock('@/lib/auth', () => ({
  getAuthenticatedUser: jest.fn(() => Promise.resolve({
    id: 'user-1',
    email: 'user1@test.com',
    tenantId: 'tenant-1'
  })),
  verifyTenantAccess: jest.fn(() => Promise.resolve(true)),
  userHasRole: jest.fn(() => Promise.resolve(true))
}))

describe('Financial Calculations', () => {
  it('should calculate total income correctly', async () => {
    const result = await getFinancialSummary('user-1', 'tenant-1')
    
    expect(result.success).toBe(true)
    expect(result.summary).toBeDefined()
    
    // Expected: 1000.50 + 500.25 = 1500.75
    expect(result.summary?.totalIncome).toBe(1500.75)
  })

  it('should calculate total expenses correctly', async () => {
    const result = await getFinancialSummary('user-1', 'tenant-1')
    
    expect(result.success).toBe(true)
    expect(result.summary).toBeDefined()
    
    // Expected: 200.75 + 150.00 + 50.50 = 401.25
    expect(result.summary?.totalExpense).toBe(401.25)
  })

  it('should calculate balance correctly', async () => {
    const result = await getFinancialSummary('user-1', 'tenant-1')
    
    expect(result.success).toBe(true)
    expect(result.summary).toBeDefined()
    
    // Expected: 1500.75 - 401.25 = 1099.50
    expect(result.summary?.balance).toBe(1099.5)
  })

  it('should handle zero transactions', async () => {
    // Mock empty transactions
    const { createClient } = require('@/lib/supabase/server')
    jest.mocked(createClient).mockReturnValueOnce({
      from: jest.fn(() => ({
        select: jest.fn(() => ({
          eq: jest.fn(() => Promise.resolve({
            data: [],
            error: null
          }))
        }))
      }))
    })

    const result = await getFinancialSummary('user-1', 'tenant-1')
    
    expect(result.success).toBe(true)
    expect(result.summary?.totalIncome).toBe(0)
    expect(result.summary?.totalExpense).toBe(0)
    expect(result.summary?.balance).toBe(0)
  })

  it('should round amounts to 2 decimal places', async () => {
    const result = await getFinancialSummary('user-1', 'tenant-1')
    
    expect(result.success).toBe(true)
    expect(result.summary).toBeDefined()
    
    // Check that values are properly rounded
    const income = result.summary?.totalIncome || 0
    const expense = result.summary?.totalExpense || 0
    const balance = result.summary?.balance || 0
    
    expect(income.toString().split('.')[1]?.length || 0).toBeLessThanOrEqual(2)
    expect(expense.toString().split('.')[1]?.length || 0).toBeLessThanOrEqual(2)
    expect(balance.toString().split('.')[1]?.length || 0).toBeLessThanOrEqual(2)
  })
})
