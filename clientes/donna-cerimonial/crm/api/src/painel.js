// Números do Painel e itens da Agenda. Datas no horário de Brasília (UTC-3, sem horário de verão).
import { ErroValidacao } from './leads.js';

const MES = /^\d{4}-(0[1-9]|1[0-2])$/;
const mesBR = (col) => `strftime('%Y-%m', ${col}, '-3 hours')`;
const conferirMes = (mes) => { if (!MES.test(String(mes))) throw new ErroValidacao('Mês inválido.'); return mes; };

export async function numeros(env, ws, mes) {
  conferirMes(mes);
  const noMes = (etapa) => `id IN (SELECT lead_id FROM etapas_log WHERE workspace_id = ? AND etapa = '${etapa}' AND ${mesBR('entrou_em')} = ?)`;
  const [novos, ganhos, perdas, agora, origens, tempos] = await env.DB.batch([
    env.DB.prepare(`SELECT COUNT(*) AS n FROM leads WHERE workspace_id = ? AND ${mesBR('criado_em')} = ?`).bind(ws, mes),
    env.DB.prepare(`SELECT COUNT(*) AS n, COALESCE(SUM(valor_contrato), 0) AS valor FROM leads WHERE workspace_id = ? AND ${noMes('fechado')}`).bind(ws, ws, mes),
    env.DB.prepare(`SELECT COALESCE(motivo_perda, 'Sem motivo') AS motivo, COUNT(*) AS n FROM leads WHERE workspace_id = ? AND etapa = 'perdido' AND ${noMes('perdido')}
      GROUP BY 1 ORDER BY n DESC`).bind(ws, ws, mes),
    env.DB.prepare('SELECT etapa, COUNT(*) AS n FROM leads WHERE workspace_id = ? GROUP BY etapa').bind(ws),
    env.DB.prepare(`SELECT origem, COUNT(*) AS total, SUM(etapa IN ('fechado','realizado')) AS ganhos FROM leads
      WHERE workspace_id = ? AND criado_em >= strftime('%Y-%m-%dT%H:%M:%fZ','now','-12 months') GROUP BY origem ORDER BY total DESC`).bind(ws),
    // Tempo em cada etapa = até a próxima mudança do mesmo contato.
    env.DB.prepare(`SELECT etapa, AVG(dias) AS dias, COUNT(*) AS n FROM (
        SELECT etapa, julianday(LEAD(entrou_em) OVER (PARTITION BY lead_id ORDER BY entrou_em, id)) - julianday(entrou_em) AS dias
        FROM etapas_log WHERE workspace_id = ? AND entrou_em >= strftime('%Y-%m-%dT%H:%M:%fZ','now','-12 months'))
      WHERE dias IS NOT NULL GROUP BY etapa`).bind(ws),
  ]);
  const porEtapa = Object.fromEntries(agora.results.map((r) => [r.etapa, r.n]));
  return {
    mes,
    novos: novos.results[0].n,
    em_aberto: ['novo', 'atendimento', 'orcamento', 'visita'].reduce((t, e) => t + (porEtapa[e] || 0), 0),
    ganhos: ganhos.results[0].n,
    valor_fechado: ganhos.results[0].valor,
    perdidos: perdas.results.reduce((t, r) => t + r.n, 0),
    motivos: perdas.results,
    por_etapa: porEtapa,
    origens: origens.results,
    tempo_etapa: tempos.results,
  };
}

export async function agenda(env, ws, mes) {
  conferirMes(mes);
  const [visitas, eventos, tarefas] = await env.DB.batch([
    env.DB.prepare(`SELECT id, nome, tipo_evento, etapa, visita_em FROM leads WHERE workspace_id = ? AND etapa != 'perdido' AND substr(visita_em, 1, 7) = ? ORDER BY visita_em`).bind(ws, mes),
    env.DB.prepare(`SELECT id, nome, tipo_evento, etapa, data_evento, convidados FROM leads WHERE workspace_id = ? AND etapa != 'perdido' AND substr(data_evento, 1, 7) = ? ORDER BY data_evento`).bind(ws, mes),
    env.DB.prepare(`SELECT t.id, t.titulo, t.vence_em, t.responsavel_id, l.id AS lead_id, l.nome AS lead_nome FROM tarefas t JOIN leads l ON l.id = t.lead_id AND l.workspace_id = t.workspace_id
      WHERE t.workspace_id = ? AND t.feita_em IS NULL AND substr(t.vence_em, 1, 7) = ? ORDER BY t.vence_em`).bind(ws, mes),
  ]);
  return { mes, visitas: visitas.results, eventos: eventos.results, tarefas: tarefas.results };
}

// "Essa data está livre?": eventos (não perdidos) marcados para o dia.
export async function data(env, ws, dia) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dia)) || isNaN(Date.parse(dia))) throw new ErroValidacao('Data inválida.');
  const { results } = await env.DB.prepare(`SELECT id, nome, tipo_evento, etapa FROM leads WHERE workspace_id = ? AND etapa != 'perdido' AND data_evento = ? ORDER BY etapa`).bind(ws, dia).all();
  return results;
}
