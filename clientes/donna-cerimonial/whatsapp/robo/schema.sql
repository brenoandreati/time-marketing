CREATE TABLE IF NOT EXISTS contatos (
  wa_id TEXT PRIMARY KEY,
  nome_perfil TEXT,
  estado TEXT,
  dados TEXT,
  origem TEXT,
  etiqueta TEXT,
  aguardando_humano INTEGER DEFAULT 0,
  pausado_ate INTEGER DEFAULT 0,
  optout INTEGER DEFAULT 0,
  erros INTEGER DEFAULT 0,
  simulado INTEGER DEFAULT 0,
  criado_em INTEGER,
  atualizado_em INTEGER,
  ultima_entrada INTEGER
);
CREATE TABLE IF NOT EXISTS mensagens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  wa_id TEXT NOT NULL,
  direcao TEXT NOT NULL,   -- entrada | saida
  autor TEXT NOT NULL,     -- cliente | robo | equipe | sistema
  conteudo TEXT NOT NULL,  -- JSON da mensagem
  wamid TEXT UNIQUE,
  erro TEXT,
  criado_em INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_msg_contato ON mensagens (wa_id, id);
CREATE INDEX IF NOT EXISTS idx_contatos_atual ON contatos (atualizado_em);
