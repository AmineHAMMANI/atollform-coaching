-- Atoll Form Park — schéma initial
-- Programmes et plans alimentaires : member_id NULL = modèle réutilisable, sinon copie propre à un membre.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  name          text NOT NULL,
  role          text NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'coach')),
  phone         text,
  goal          text,
  level         text,
  coach_note    text NOT NULL DEFAULT '',
  program_id    uuid,
  nutrition_id  uuid,
  created_at    timestamptz NOT NULL DEFAULT now(),
  deleted_at    timestamptz
);

CREATE TABLE exercises (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  muscle     text NOT NULL,
  equipment  text NOT NULL DEFAULT '',
  cues       text NOT NULL DEFAULT '',
  media_url  text,
  media_type text CHECK (media_type IN ('image', 'video')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- days : [{ name, items: [{ exerciseId, sets, reps, rest, kg, tempo, note }] }]
CREATE TABLE programs (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  goal       text NOT NULL DEFAULT '',
  weeks      int  NOT NULL DEFAULT 6,
  member_id  uuid REFERENCES users(id) ON DELETE CASCADE,
  archived   boolean NOT NULL DEFAULT false,
  days       jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX programs_member_idx ON programs(member_id);

-- meals : [{ name, time, foods }]  (foods : un aliment par ligne)
CREATE TABLE nutrition_plans (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  member_id  uuid REFERENCES users(id) ON DELETE CASCADE,
  kcal       int NOT NULL DEFAULT 2000,
  protein    int NOT NULL DEFAULT 120,
  carbs      int NOT NULL DEFAULT 220,
  fat        int NOT NULL DEFAULT 65,
  meals      jsonb NOT NULL DEFAULT '[]',
  tips       text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX nutrition_member_idx ON nutrition_plans(member_id);

ALTER TABLE users
  ADD CONSTRAINT users_program_fk   FOREIGN KEY (program_id)   REFERENCES programs(id)        ON DELETE SET NULL,
  ADD CONSTRAINT users_nutrition_fk FOREIGN KEY (nutrition_id) REFERENCES nutrition_plans(id) ON DELETE SET NULL;

-- sets : [[{ kg, reps, done }]] — une liste de séries par exercice, dans l'ordre de la séance
CREATE TABLE workout_logs (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  program_id   uuid REFERENCES programs(id) ON DELETE SET NULL,
  day_index    int  NOT NULL,
  day_name     text NOT NULL,
  exercises    jsonb NOT NULL DEFAULT '[]', -- [{ exerciseId, name }] figé au moment de la séance
  sets         jsonb NOT NULL DEFAULT '[]',
  duration_min int  NOT NULL,
  volume_kg    numeric NOT NULL DEFAULT 0,
  finished_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX workout_logs_member_idx ON workout_logs(member_id, finished_at DESC);

CREATE TABLE weights (
  member_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day       date NOT NULL,
  kg        numeric(5,1) NOT NULL CHECK (kg > 20 AND kg < 400),
  PRIMARY KEY (member_id, day)
);

CREATE TABLE nutrition_days (
  member_id  uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day        date NOT NULL,
  meals_done int[] NOT NULL DEFAULT '{}',
  water      int NOT NULL DEFAULT 0,
  PRIMARY KEY (member_id, day)
);
