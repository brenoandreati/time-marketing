-- Bloco 2 do plano v2: registro de quando cada contato entrou em cada etapa (para o Painel).
CREATE TABLE etapas_log (
  id INTEGER PRIMARY KEY,
  workspace_id INTEGER NOT NULL REFERENCES workspaces(id),
  lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  etapa TEXT NOT NULL,
  entrou_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX etapas_log_ws ON etapas_log(workspace_id, etapa, entrou_em);
CREATE INDEX etapas_log_lead ON etapas_log(lead_id, entrou_em);

-- Gatilhos: valem para todo caminho que cria ou move contato (tela, funil e WhatsApp).
CREATE TRIGGER leads_log_criar AFTER INSERT ON leads BEGIN
  INSERT INTO etapas_log (workspace_id, lead_id, etapa) VALUES (NEW.workspace_id, NEW.id, NEW.etapa);
END;
CREATE TRIGGER leads_log_etapa AFTER UPDATE OF etapa ON leads WHEN OLD.etapa != NEW.etapa BEGIN
  INSERT INTO etapas_log (workspace_id, lead_id, etapa) VALUES (NEW.workspace_id, NEW.id, NEW.etapa);
END;

-- Contatos que já existem: entram com a etapa atual na data em que foram criados.
INSERT INTO etapas_log (workspace_id, lead_id, etapa, entrou_em) SELECT workspace_id, id, etapa, criado_em FROM leads;
