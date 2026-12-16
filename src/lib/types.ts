export const MUSCLES = ["Jambes", "Pectoraux", "Dos", "Épaules", "Bras", "Abdos", "Cardio", "Full body"] as const;
export const GOALS = ["Perte de poids", "Prise de muscle", "Remise en forme", "Performance", "Rééducation"] as const;
export const LEVELS = ["Débutant", "Débutante", "Intermédiaire", "Confirmé"] as const;

export interface Exercise {
  id: string;
  name: string;
  muscle: string;
  equipment: string;
  cues: string;
  mediaUrl: string | null;
  mediaType: "image" | "video" | null;
}

export interface ProgramItem {
  exerciseId: string;
  sets: number;
  reps: string;
  rest: number;
  kg: number;
  tempo: string;
  note: string;
}
export interface ProgramDay {
  name: string;
  items: ProgramItem[];
}
export interface Program {
  id: string;
  name: string;
  goal: string;
  weeks: number;
  memberId: string | null;
  days: ProgramDay[];
}

export interface Meal {
  name: string;
  time: string;
  foods: string;
}
export interface NutritionPlan {
  id: string;
  name: string;
  memberId: string | null;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  meals: Meal[];
  tips: string;
}

export interface Member {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  goal: string | null;
  level: string | null;
  coachNote: string;
  programId: string | null;
  nutritionId: string | null;
  /** YYYY-MM-DD ; null = abonnement sans date de fin */
  subscriptionEnd: string | null;
  /** compte désactivé par le coach */
  disabled: boolean;
}

export interface LoggedSet {
  kg: number;
  reps: number;
  done: boolean;
}
export interface WorkoutLog {
  id: string;
  programId: string | null;
  dayIndex: number;
  dayName: string;
  exercises: { exerciseId: string; name: string }[];
  sets: LoggedSet[][];
  durationMin: number;
  volumeKg: number;
  finishedAt: string;
}
