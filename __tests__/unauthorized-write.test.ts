/**
 * Test: Unauthorized Write Prevention
 * 
 * This test verifies that only users with the 'treasurer' role can create transactions,
 * and users with 'viewer' role cannot create transactions.
 */

import { createTransaction } from '@/lib/actions/transactions'

jest.mock('@/lib/supabase/server', () => ({
  createClient: jest.fn(() => ({
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({
            data: { tenant_id: 'tenant-1' },
            error: null
          }))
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
  verifyTenantAccess: jest.fn((userId: string, tenantId: string, requiredRole?: string) => {
    // Simulate RBAC: only user-1 has treasurer role
    if (requiredRole === 'treasurer') {
      return Promise.resolve(userId === 'user-1' && tenantId === 'tenant-1')
    }
    return Promise.resolve(userId === 'user-1' && tenantId === 'tenant-1')
  }),
  userHasRole: jest.fn((userId: string, tenantId: string, role: string) => {
    // user-1 is treasurer, user-2 is viewer
    return Promise.resolve(userId === 'user-1' && role === 'treasurer')
  })
}))

describe('Unauthorized Write Prevention', () => {
  it('should allow treasurer to create transactions', async () => {
    const result = await createTransaction('user-1', 'tenant-1', {
      type: 'income',
      amount: 100,
      category: 'Test',
      date: '2024-01-01'
    })
    
    expect(result.success).toBe(true)
    expect(result.transaction).toBeDefined()
  })

  it('should prevent viewer from creating transactions', async () => {
    // Mock userHasRole to return false for user-2
    const { userHasRole } = require('@/lib/auth')
    jest.mocked(userHasRole).mockResolvedValueOnce(false)
    
    const { verifyTenantAccess } = require('@/lib/auth')
    jest.mocked(verifyTenantAccess).mockResolvedValueOnce(false)
    
    const result = await createTransaction('user-2', 'tenant-1', {
      type: 'income',
      amount: 100,
      category: 'Test',
      date: '2024-01-01'
    })
    
    expect(result.success).toBe(false)
    expect(result.error).toContain('Unauthorized')
    expect(result.error).toContain('treasurer')
  })

  it('should validate transaction amount is positive', async () => {
    const result = await createTransaction('user-1', 'tenant-1', {
      type: 'income',
      amount: -100, // Invalid: negative amount
      category: 'Test',
      date: '2024-01-01'
    })
    
    expect(result.success).toBe(false)
    expect(result.error).toContain('Amount must be positive')
  })

  it('should validate required fields', async () => {
    const result = await createTransaction('user-1', 'tenant-1', {
      type: 'income',
      amount: 100,
      category: '', // Invalid: empty category
      date: '2024-01-01'
    })
    
    expect(result.success).toBe(false)
    expect(result.error).toContain('Category is required')
  })
})
