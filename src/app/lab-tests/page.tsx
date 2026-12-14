import { Metadata } from "next";
import LabTestsClient from "./LabTestsClient";

export const metadata: Metadata = {
  title: "Lab Tests & Health Checkups | MED GHAR Siliguri",
  description:
    "Book diagnostic lab tests and full body health checkups with free home sample collection in Siliguri.",
};

export default function LabTestsPage() {
  return <LabTestsClient />;
}
