import { NextRequest, NextResponse } from "next/server";

import type { CreateTransactionInput } from "@/lib/types";
import { getAuthenticatedUser } from "@/lib/actions/auth";
import { createTransaction, getTransactions } from "@/lib/actions/transactions";

// POST /api/transactions - Create a new transaction
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();

    if (!user || !user.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: CreateTransactionInput = await request.json();

    // Validate required fields
    if (!body.type || !body.amount || !body.category || !body.date) {
      return NextResponse.json(
        { error: "Missing required fields: type, amount, category, date" },
        { status: 400 }
      );
    }

    const result = await createTransaction(user.id, user.tenantId, body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.error?.includes("Unauthorized") ? 403 : 400 }
      );
    }

    return NextResponse.json(result.transaction, { status: 201 });
  } catch (error) {
    console.error("Error creating transaction:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// GET /api/transactions?tenantId=... - Get transactions
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user || !user.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const tenantId = searchParams.get("tenantId");

    // Use user's tenant if not specified, or verify access if specified
    const targetTenantId = tenantId || user.tenantId;

    if (tenantId && tenantId !== user.tenantId) {
      return NextResponse.json(
        { error: "Unauthorized: Cannot access other tenant data" },
        { status: 403 }
      );
    }

    const result = await getTransactions(user.id, targetTenantId);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.error?.includes("Unauthorized") ? 403 : 400 }
      );
    }

    return NextResponse.json(result.transactions || []);
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
