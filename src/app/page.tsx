import { MedicineStorefront } from "@/components/MedicineStorefront";
import { listAllMedicines } from "@/lib/medicine-store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const medicines = await listAllMedicines();
  return <MedicineStorefront initialMedicines={medicines} />;
}
