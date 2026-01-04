"use server";

import { createClient } from "@/lib/supabase/server";
import type { UserRoleType } from "@/lib/types";

export interface AuthUser {
  id: string;
  email: string;
  tenantId: string | null;
}

/**
 * Get the authenticated user and their tenant
 */
export async function getAuthenticatedUser(): Promise<AuthUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  // Get user's tenant_id from public.users table
  const { data: userData, error: userError } = await supabase
    .from("users")
    .select("tenant_id, email")
    .eq("id", user.id)
    .single();
  if (userError || !userData) {
    return null;
  }
  console.log("user", userData);
  return {
    id: user.id,
    email: userData.email,
    tenantId: userData.tenant_id,
  };
}

/**
 * Check if user has a specific role in their tenant
 */
export async function userHasRole(
  userId: string,
  tenantId: string,
  role: UserRoleType
): Promise<boolean> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("tenant_id", tenantId)
    .eq("role", role)
    .single();
console.log(!error && !!data);
  return !error && !!data;
}

/**
 * Verify that user belongs to the tenant and has required permission
 */
export async function verifyTenantAccess(
  userId: string,
  tenantId: string,
  requiredRole?: UserRoleType
): Promise<boolean> {
  const user = await getAuthenticatedUser();

  if (!user || user.id !== userId || user.tenantId !== tenantId) {
    return false;
  }
  
  if (requiredRole) {
    return await userHasRole(userId, tenantId, requiredRole);
  }

  return true;
}
