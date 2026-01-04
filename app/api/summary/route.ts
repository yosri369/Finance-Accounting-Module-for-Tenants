import { getAuthenticatedUser } from "@/lib/actions/auth";
import { getFinancialSummary } from "@/lib/actions/transactions";
import { NextRequest, NextResponse } from "next/server";

// GET /api/summary?tenantId=... - Get financial summary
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

    const result = await getFinancialSummary(user.id, targetTenantId);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: result.error?.includes("Unauthorized") ? 403 : 400 }
      );
    }

    return NextResponse.json(result.summary);
  } catch (error) {
    console.error("Error fetching summary:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
