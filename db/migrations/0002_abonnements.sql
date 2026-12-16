-- Abonnements et désactivation des comptes membres
-- subscription_end NULL = abonnement sans date de fin (actif) ; date passée = abonnement expiré
-- disabled_at non NULL = compte désactivé par le coach : connexion refusée
ALTER TABLE users ADD COLUMN subscription_end date;
ALTER TABLE users ADD COLUMN disabled_at timestamptz;

-- Limite des tentatives de connexion (anti force brute)
CREATE TABLE login_attempts (
  email text NOT NULL,
  ok boolean NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX login_attempts_email_idx ON login_attempts(email, at DESC);
