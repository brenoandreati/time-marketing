-- Base do CRM. Toda tabela de dados tem workspace_id.
CREATE TABLE workspaces (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  criado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  workspace_id INTEGER NOT NULL REFERENCES workspaces(id),
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  senha_hash TEXT NOT NULL,
  papel TEXT NOT NULL CHECK (papel IN ('admin','atendente')),
  falhas_login INTEGER NOT NULL DEFAULT 0,
  bloqueado_ate TEXT,
  criado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- Guarda só o SHA-256 do token do cookie, nunca o token.
CREATE TABLE sessoes (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  workspace_id INTEGER NOT NULL REFERENCES workspaces(id),
  expira_em TEXT NOT NULL,
  criado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX sessoes_user ON sessoes(user_id);

CREATE TABLE leads (
  id INTEGER PRIMARY KEY,
  workspace_id INTEGER NOT NULL REFERENCES workspaces(id),
  nome TEXT NOT NULL,
  telefone TEXT,                       -- E.164 sem "+", ex. 5527999990000
  tipo_evento TEXT NOT NULL CHECK (tipo_evento IN ('Casamento','15 anos','Bodas','Corporativo','Outro')),
  data_evento TEXT,                    -- AAAA-MM-DD
  convidados INTEGER,
  valor_contrato INTEGER,              -- em centavos
  etapa TEXT NOT NULL DEFAULT 'novo' CHECK (etapa IN ('novo','atendimento','orcamento','visita','fechado','realizado','perdido')),
  origem TEXT NOT NULL CHECK (origem IN ('Instagram','WhatsApp','Indicação','Google','Outro')),
  visita_em TEXT,                      -- AAAA-MM-DDTHH:MM, horário de Brasília
  notas TEXT,
  responsavel_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  robo_pausado INTEGER NOT NULL DEFAULT 0,
  criado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  atualizado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX leads_ws_etapa ON leads(workspace_id, etapa);
CREATE INDEX leads_ws_tel ON leads(workspace_id, telefone);

CREATE TABLE mensagens (
  id INTEGER PRIMARY KEY,
  workspace_id INTEGER NOT NULL REFERENCES workspaces(id),
  lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  direcao TEXT NOT NULL CHECK (direcao IN ('entrada','saida')),
  autor TEXT NOT NULL CHECK (autor IN ('cliente','robo','humano')),
  texto TEXT,
  wa_message_id TEXT UNIQUE,
  enviado_em TEXT NOT NULL,
  status TEXT
);
CREATE INDEX mensagens_lead ON mensagens(workspace_id, lead_id, enviado_em);

CREATE TABLE historico (
  id INTEGER PRIMARY KEY,
  workspace_id INTEGER NOT NULL REFERENCES workspaces(id),
  lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  acao TEXT NOT NULL,
  criado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX historico_lead ON historico(workspace_id, lead_id, criado_em);

INSERT INTO workspaces (id, nome) VALUES (1, 'Donna Cerimonial & Eventos');
