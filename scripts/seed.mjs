// Crée le compte coach, la bibliothèque d'exercices, des modèles de programmes et de plans alimentaires.
// Avec SEED_DEMO=1 : ajoute 3 membres de démonstration (mot de passe demo1234) avec leur programme et un historique.
// Sans effet si le compte coach existe déjà.
import { neon, neonConfig } from "@neondatabase/serverless";
if (process.env.NEON_HTTP_ENDPOINT) neonConfig.fetchEndpoint = process.env.NEON_HTTP_ENDPOINT;
import { randomBytes, scryptSync } from "node:crypto";

const env = (k, d) => process.env[k] ?? d;
const url = env("DATABASE_URL");
if (!url) { console.error("DATABASE_URL manquant"); process.exit(1); }
const sql = neon(url);
const q = (text, params = []) => sql.query(text, params);

function hash(password) {
  const salt = randomBytes(16);
  const h = scryptSync(password.normalize("NFKC"), salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return `scrypt$16384$8$1$${salt.toString("base64")}$${h.toString("base64")}`;
}

const coachEmail = env("COACH_EMAIL", "coach@atollform-park-vitrolles.fr").toLowerCase();
const coachPassword = env("COACH_PASSWORD");
if (!coachPassword || coachPassword.length < 8) { console.error("COACH_PASSWORD (8 caractères min.) manquant"); process.exit(1); }
if ((await q("SELECT 1 FROM users WHERE email = $1", [coachEmail])).length) {
  console.log("Le compte coach existe déjà : rien à faire.");
  process.exit(0);
}
await q("INSERT INTO users (email, password_hash, name, role) VALUES ($1, $2, $3, 'coach')", [coachEmail, hash(coachPassword), env("COACH_NAME", "Coach")]);

const EX = [
  ["Presse à cuisses", "Jambes", "Machine presse 45°", "Pieds largeur bassin, ne pas verrouiller les genoux en haut, descendre jusqu'à 90°."],
  ["Squat barre", "Jambes", "Rack à squat", "Dos gainé, regard devant, genoux dans l'axe des pieds."],
  ["Leg curl allongé", "Jambes", "Machine leg curl", "Hanches collées au banc, remonter les talons vers les fessiers, contrôler la descente."],
  ["Leg extension", "Jambes", "Machine leg extension", "Dos plaqué, tendre les jambes sans à-coup, 1 s de pause en haut."],
  ["Développé couché", "Pectoraux", "Banc + barre", "Omoplates serrées, barre au niveau des pectoraux, pieds au sol."],
  ["Pec deck", "Pectoraux", "Machine butterfly", "Coudes légèrement fléchis, serrer les pectoraux en fin de mouvement."],
  ["Tirage vertical", "Dos", "Poulie haute", "Tirer la barre vers le haut de la poitrine, coudes vers le bas."],
  ["Rowing assis machine", "Dos", "Machine rowing", "Poitrine contre l'appui, ramener les coudes vers l'arrière."],
  ["Développé militaire haltères", "Épaules", "Haltères + banc", "Assis dos droit, pousser au-dessus de la tête sans cambrer."],
  ["Élévations latérales", "Épaules", "Haltères", "Monter jusqu'à l'horizontale, coudes légèrement fléchis."],
  ["Curl biceps poulie", "Bras", "Poulie basse", "Coudes fixes le long du corps, monter sans balancer."],
  ["Extension triceps poulie", "Bras", "Poulie haute + corde", "Coudes collés, écarter la corde en bas."],
  ["Gainage planche", "Abdos", "Tapis", "Corps aligné, serrer abdos et fessiers, respirer."],
  ["Vélo elliptique", "Cardio", "Elliptique", "Rythme modéré, pouvoir parler pendant l'effort."],
];
// Photos de démo livrées dans public/demo (à remplacer par les vraies photos des machines de la salle)
const PHOTOS = { "Presse à cuisses": "presse-a-cuisses", "Squat barre": "squat-barre", "Leg curl allongé": "leg-curl", "Leg extension": "leg-extension", "Développé couché": "developpe-couche" };
const ids = {};
for (const [name, muscle, equipment, cues] of EX) {
  const photo = PHOTOS[name] ? `/demo/${PHOTOS[name]}.jpg` : null;
  const [r] = await q("INSERT INTO exercises (name, muscle, equipment, cues, media_url, media_type) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id", [name, muscle, equipment, cues, photo, photo ? "image" : null]);
  ids[name] = r.id;
}
const it = (n, sets, reps, rest, kg, note = "") => ({ exerciseId: ids[n], sets, reps, rest, kg, tempo: "2-0-2", note });
const PROGRAMS = [
  ["Full body débutant", "Remise en forme", 6, [
    { name: "Séance A", items: [it("Presse à cuisses", 3, "12", 90, 60), it("Tirage vertical", 3, "12", 90, 35), it("Développé couché", 3, "10", 90, 30), it("Élévations latérales", 3, "15", 60, 5), it("Gainage planche", 3, "40 s", 45, 0)] },
    { name: "Séance B", items: [it("Leg curl allongé", 3, "12", 75, 25), it("Rowing assis machine", 3, "12", 90, 40), it("Pec deck", 3, "12", 75, 30), it("Curl biceps poulie", 3, "12", 60, 15), it("Vélo elliptique", 1, "15 min", 0, 0, "Retour au calme")] },
  ]],
  ["Prise de masse — Push / Pull / Legs", "Prise de muscle", 8, [
    { name: "Push", items: [it("Développé couché", 4, "6-8", 150, 60), it("Développé militaire haltères", 4, "8-10", 120, 18), it("Pec deck", 3, "12", 75, 40), it("Élévations latérales", 4, "15", 60, 8), it("Extension triceps poulie", 3, "12", 60, 20)] },
    { name: "Pull", items: [it("Tirage vertical", 4, "8-10", 120, 50), it("Rowing assis machine", 4, "10", 120, 55), it("Curl biceps poulie", 3, "12", 60, 20)] },
    { name: "Legs", items: [it("Squat barre", 4, "6-8", 180, 70), it("Presse à cuisses", 3, "10", 120, 120), it("Leg curl allongé", 3, "12", 75, 35), it("Leg extension", 3, "15", 60, 40)] },
  ]],
];
const progIds = [];
for (const [name, goal, weeks, days] of PROGRAMS) {
  const [r] = await q("INSERT INTO programs (name, goal, weeks, days) VALUES ($1,$2,$3,$4) RETURNING id", [name, goal, weeks, JSON.stringify(days)]);
  progIds.push({ id: r.id, name, goal, weeks, days });
}
const PLANS = [
  ["Recomposition 2 200 kcal", 2200, 150, 230, 70, [
    { name: "Petit-déjeuner", time: "7:30", foods: "80 g flocons d'avoine\n250 ml lait demi-écrémé\n1 banane\n1 c. à s. beurre de cacahuète" },
    { name: "Déjeuner", time: "12:30", foods: "150 g poulet\n200 g riz cuit\nLégumes à volonté\n1 c. à s. huile d'olive" },
    { name: "Collation", time: "16:30", foods: "1 skyr ou fromage blanc\n1 poignée d'amandes\n1 fruit" },
    { name: "Dîner", time: "20:00", foods: "150 g saumon ou œufs\n200 g pommes de terre\nSalade verte" },
  ], "Boire 2 L d'eau par jour. Protéines à chaque repas."],
  ["Sèche 1 800 kcal", 1800, 160, 150, 60, [
    { name: "Petit-déjeuner", time: "7:30", foods: "3 œufs\n1 tranche pain complet\n1 kiwi" },
    { name: "Déjeuner", time: "12:30", foods: "150 g dinde\n120 g quinoa cuit\nBrocolis" },
    { name: "Collation", time: "16:30", foods: "Shaker whey + eau\n1 pomme" },
    { name: "Dîner", time: "19:30", foods: "200 g cabillaud\nHaricots verts\n1 yaourt nature" },
  ], "Pas de sucres rapides le soir. 10 000 pas par jour."],
];
const planIds = [];
for (const [name, kcal, p, c, f, meals, tips] of PLANS) {
  const [r] = await q("INSERT INTO nutrition_plans (name, kcal, protein, carbs, fat, meals, tips) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id", [name, kcal, p, c, f, JSON.stringify(meals), tips]);
  planIds.push({ id: r.id, name, kcal, p, c, f, meals, tips });
}
console.log("✓ Coach, exercices et modèles créés");

if (env("SEED_DEMO") === "1") {
  const demo = [
    ["Sarah Martin", "sarah@demo.fr", "Perte de poids", "Débutante", 68, 0, 1, "Super semaine Sarah ! On monte la presse à 65 kg mardi.", [12, 10, 7, 5, 3]],
    ["Karim Benali", "karim@demo.fr", "Prise de muscle", "Intermédiaire", 76, 1, 0, "Pense à bien dormir, on attaque la semaine 3.", [13, 11, 9, 6, 4, 2]],
    ["Julie Roux", "julie@demo.fr", "Remise en forme", "Débutante", 61, null, null, "", []],
  ];
  const pw = hash("demo1234");
  for (const [name, email, goal, level, w, pi, ni, note, ago] of demo) {
    const [u] = await q("INSERT INTO users (email, password_hash, name, goal, level, coach_note) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id", [email, pw, name, goal, level, note]);
    const first = name.split(" ")[0];
    if (pi !== null) {
      const t = progIds[pi];
      const [p] = await q("INSERT INTO programs (name, goal, weeks, days, member_id) VALUES ($1,$2,$3,$4,$5) RETURNING id", [`${t.name} — ${first}`, t.goal, t.weeks, JSON.stringify(t.days), u.id]);
      await q("UPDATE users SET program_id = $1 WHERE id = $2", [p.id, u.id]);
      for (const [i, d] of ago.entries()) {
        const di = i % t.days.length, day = t.days[di];
        const sets = day.items.map((x) => Array.from({ length: x.sets }, () => ({ kg: x.kg + Math.floor(i / 2) * 2.5, reps: parseInt(x.reps) || 10, done: true })));
        const vol = sets.flat().reduce((a, s) => a + s.kg * s.reps, 0);
        await q("INSERT INTO workout_logs (member_id, program_id, day_index, day_name, exercises, sets, duration_min, volume_kg, finished_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8, now() - make_interval(days => $9))",
          [u.id, p.id, di, day.name, JSON.stringify(day.items.map((x) => ({ exerciseId: x.exerciseId, name: EX.find((e) => ids[e[0]] === x.exerciseId)[0] }))), JSON.stringify(sets), 52 + i * 2, vol, d]);
      }
    }
    if (ni !== null) {
      const t = planIds[ni];
      const [n] = await q("INSERT INTO nutrition_plans (name, kcal, protein, carbs, fat, meals, tips, member_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id", [`${t.name} — ${first}`, t.kcal, t.p, t.c, t.f, JSON.stringify(t.meals), t.tips, u.id]);
      await q("UPDATE users SET nutrition_id = $1 WHERE id = $2", [n.id, u.id]);
    }
    for (const [k, d] of [28, 21, 14, 7, 0].entries()) {
      await q("INSERT INTO weights (member_id, day, kg) VALUES ($1, (now() AT TIME ZONE 'Europe/Paris')::date - $2::int, $3)", [u.id, d, (w - k * 0.4).toFixed(1)]);
    }
  }
  console.log("✓ 3 membres de démo (sarah@demo.fr, karim@demo.fr, julie@demo.fr — mot de passe demo1234)");
}
