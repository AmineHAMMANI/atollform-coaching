import { requireMember } from "@/lib/auth/session";
import { getMember, getPlan, nutritionDay } from "@/lib/data";
import { todayParis } from "@/lib/format";
import { NutritionToday } from "./NutritionToday";
import { Locked } from "@/components/Locked";
import { memberAccess } from "@/lib/access";

export const metadata = { title: "Nutrition" };

export default async function MemberNutrition() {
  const user = await requireMember();
  const member = await getMember(user.id);
  if (member && !memberAccess(member).active) return <Locked what="Nutrition" end={member.subscriptionEnd} />;
  const plan = member?.nutritionId ? await getPlan(member.nutritionId) : null;
  if (!plan)
    return <main className="wrap page"><h1>Nutrition</h1><p className="muted">Ton coach n&apos;a pas encore créé ton plan alimentaire.</p></main>;
  const today = await nutritionDay(user.id, todayParis());
  return (
    <main className="wrap page" style={{ maxWidth: 760 }}>
      <h1>Mon alimentation</h1>
      <div className="card" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 8, textAlign: "center" }}>
        {[[plan.kcal, "kcal"], [`${plan.protein} g`, "protéines"], [`${plan.carbs} g`, "glucides"], [`${plan.fat} g`, "lipides"]].map(([v, l]) => (
          <div key={String(l)}><b className="ttl" style={{ display: "block", fontSize: 26, color: "var(--y)", margin: 0 }}>{v}</b><span className="sm muted">{l}</span></div>
        ))}
      </div>
      <NutritionToday meals={plan.meals} done={today.mealsDone} water={today.water} />
      {plan.tips && <div className="card note"><b>Conseils du coach</b><p style={{ margin: "4px 0 0", whiteSpace: "pre-line" }}>{plan.tips}</p></div>}
    </main>
  );
}
