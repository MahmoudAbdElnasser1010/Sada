import { notFound } from "next/navigation";
import { ConsultationDetail } from "@/components/ConsultationDetail";
import { CONSULTATIONS, getConsultation } from "@/lib/data";

export function generateStaticParams() {
  return CONSULTATIONS.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = getConsultation(id);
  return { title: c ? `${c.title} · Sada` : "Consultation · Sada" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = getConsultation(id);
  if (!c) notFound();
  return <ConsultationDetail id={c.id} />;
}
