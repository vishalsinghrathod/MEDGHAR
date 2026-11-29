import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteCustomCatalogMedicine } from "@/lib/medicine-store";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const deleted = await deleteCustomCatalogMedicine(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Custom medicine not found (built-in catalog items cannot be deleted)." },
        { status: 404 }
      );
    }
    return NextResponse.json({ deleted: true, id });
  } catch {
    return NextResponse.json({ error: "Failed to delete medicine." }, { status: 500 });
  }
}
