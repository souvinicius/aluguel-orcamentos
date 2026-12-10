import { notFound } from "next/navigation";
import { DetalhesOrcamento } from "@/features/orcamento/components/DetalhesOrcamento";

export default async function PaginaDetalhesOrcamento({ params }: PageProps<"/orcamento/[id]">) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  return <DetalhesOrcamento id={id} />;
}
