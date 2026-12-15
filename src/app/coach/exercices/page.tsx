import { listExercises } from "@/lib/data";
import { ExerciseLibrary } from "./ExerciseLibrary";

export const metadata = { title: "Exercices" };

export default async function Exercises() {
  return <ExerciseLibrary exercises={await listExercises()} />;
}
