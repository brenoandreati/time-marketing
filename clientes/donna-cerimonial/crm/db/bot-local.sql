-- Só para testes locais: cópia do formato das tabelas do robô donna-whatsapp (lido do código dele em 22/12/2026).
CREATE TABLE IF NOT EXISTS contatos (wa_id TEXT PRIMARY KEY, nome_perfil TEXT, estado TEXT, dados TEXT, origem TEXT, etiqueta TEXT,
  aguardando_humano INTEGER DEFAULT 0, pausado_ate INTEGER DEFAULT 0, optout INTEGER DEFAULT 0, erros INTEGER DEFAULT 0, simulado INTEGER DEFAULT 0,
  criado_em INTEGER, atualizado_em INTEGER, ultima_entrada INTEGER);
CREATE TABLE IF NOT EXISTS mensagens (id INTEGER PRIMARY KEY AUTOINCREMENT, wa_id TEXT, direcao TEXT, autor TEXT, conteudo TEXT, wamid TEXT UNIQUE, erro TEXT, criado_em INTEGER);
