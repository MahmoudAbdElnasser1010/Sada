import { notFound } from "next/navigation";
import { RespondFlow } from "@/components/RespondFlow";
import { CONSULTATIONS, getConsultation } from "@/lib/data";

export function generateStaticParams() {
  return CONSULTATIONS.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = getConsultation(id);
  return { title: c ? `Have your say: ${c.title} · Sada` : "Have your say · Sada" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!getConsultation(id)) notFound();
  return <RespondFlow id={id} />;
}
