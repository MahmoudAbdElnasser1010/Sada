import { OutcomesList } from "@/components/OutcomesList";
import { PageHead } from "@/components/PageHead";

export const metadata = { title: "Outcomes · Sada" };

export default function OutcomesPage() {
  return (
    <>
      <PageHead
        crumbs={[{ label: "Outcomes" }]}
        overline="What changed"
        title="Outcomes of past consultations"
        lede="For every closed consultation the department publishes what it heard and what it decided, including where it did not follow public input and why."
      />
      <OutcomesList />
    </>
  );
}
