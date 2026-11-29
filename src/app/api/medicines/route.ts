import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  BulkMedicineInput,
  bulkAddMedicines,
  listAllMedicines,
} from "@/lib/medicine-store";

export async function GET() {
  const medicines = await listAllMedicines();
  return NextResponse.json({
    medicines,
    customCount: medicines.filter((m) => m.isCustomAdded).length,
  });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { medicines?: BulkMedicineInput[] };
    if (!Array.isArray(body.medicines) || body.medicines.length === 0) {
      return NextResponse.json(
        { error: "Provide at least one medicine in the bulk list." },
        { status: 400 }
      );
    }

    const result = await bulkAddMedicines(body.medicines);
    const medicines = await listAllMedicines();

    return NextResponse.json(
      {
        addedCount: result.added.length,
        skippedCount: result.skipped.length,
        added: result.added,
        skipped: result.skipped,
        medicines,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to process bulk medicine upload." },
      { status: 500 }
    );
  }
}
