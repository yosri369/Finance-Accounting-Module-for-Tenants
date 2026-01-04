/**
 * Test: Tenant Isolation
 * 
 * This test verifies that users can only access transactions from their own tenant
 * and cannot access transactions from other tenants.
 */

import { createTransaction, getTransactions, getFinancialSummary } from '@/lib/actions/transactions'

// Mock Supabase client
jest.mock('@/lib/supabase/server', () => ({
  createClient: jest.fn(() => ({
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({
            data: { tenant_id: 'tenant-1' },
            error: null
          }))
        })),
        order: jest.fn(() => Promise.resolve({
          data: [
            {
              id: 'txn-1',
              tenant_id: 'tenant-1',
              type: 'income',
              amount: 100,
              category: 'Test',
              description: 'Test transaction',
              date: '2024-01-01',
              created_by: 'user-1',
              created_at: '2024-01-01T00:00:00Z'
            }
          ],
          error: null
        }))
      })),
      insert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({
            data: {
              id: 'txn-1',
              tenant_id: 'tenant-1',
              type: 'income',
              amount: 100,
              category: 'Test',
              description: 'Test transaction',
              date: '2024-01-01',
              created_by: 'user-1',
              created_at: '2024-01-01T00:00:00Z'
            },
            error: null
          }))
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
  verifyTenantAccess: jest.fn((userId: string, tenantId: string) => {
    // Simulate tenant isolation: user-1 can only access tenant-1
    return Promise.resolve(userId === 'user-1' && tenantId === 'tenant-1')
  }),
  userHasRole: jest.fn(() => Promise.resolve(true))
}))

describe('Tenant Isolation', () => {
  it('should allow users to access their own tenant data', async () => {
    const result = await getTransactions('user-1', 'tenant-1')
    
    expect(result.success).toBe(true)
    expect(result.transactions).toBeDefined()
  })

  it('should prevent users from accessing other tenant data', async () => {
    const result = await getTransactions('user-1', 'tenant-2')
    
    expect(result.success).toBe(false)
    expect(result.error).toContain('Unauthorized')
  })

  it('should prevent users from creating transactions for other tenants', async () => {
    const result = await createTransaction('user-1', 'tenant-2', {
      type: 'income',
      amount: 100,
      category: 'Test',
      date: '2024-01-01'
    })
    
    expect(result.success).toBe(false)
    expect(result.error).toContain('Unauthorized')
  })

  it('should prevent users from viewing summary for other tenants', async () => {
    const result = await getFinancialSummary('user-1', 'tenant-2')
    
    expect(result.success).toBe(false)
    expect(result.error).toContain('Unauthorized')
  })
})
