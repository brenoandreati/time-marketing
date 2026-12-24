-- Bloco 1 do plano v2: motivo da perda, etiquetas e tarefas.
ALTER TABLE leads ADD COLUMN motivo_perda TEXT;
ALTER TABLE leads ADD COLUMN etiquetas TEXT;   -- JSON: ["indicação","orçamento enviado"]

CREATE TABLE tarefas (
  id INTEGER PRIMARY KEY,
  workspace_id INTEGER NOT NULL REFERENCES workspaces(id),
  lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  vence_em TEXT NOT NULL,                      -- AAAA-MM-DD
  responsavel_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  feita_em TEXT,
  criado_por INTEGER REFERENCES users(id) ON DELETE SET NULL,
  criado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX tarefas_ws_abertas ON tarefas(workspace_id, feita_em, vence_em);
CREATE INDEX tarefas_lead ON tarefas(workspace_id, lead_id);
