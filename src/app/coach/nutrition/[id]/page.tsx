import { notFound } from "next/navigation";
import { getMember, getPlan } from "@/lib/data";
import { PlanEditor } from "./PlanEditor";

export const metadata = { title: "Plan alimentaire" };

export default async function PlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const plan = await getPlan(id);
  if (!plan) notFound();
  const member = plan.memberId ? await getMember(plan.memberId) : null;
  return <PlanEditor plan={plan} member={member && { id: member.id, name: member.name }} />;
}
