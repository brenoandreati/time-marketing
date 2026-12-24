-- Bloco 3 do plano v2: automações de liga/desliga. Sem linha = ligada (vem pronta).
CREATE TABLE automacoes (
  workspace_id INTEGER NOT NULL REFERENCES workspaces(id),
  chave TEXT NOT NULL,
  ativa INTEGER NOT NULL,
  atualizado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (workspace_id, chave)
);
