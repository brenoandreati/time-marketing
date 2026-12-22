-- Liga o contato do CRM à conversa do robô (wa_id = número no WhatsApp).
ALTER TABLE leads ADD COLUMN wa_id TEXT;
CREATE UNIQUE INDEX leads_ws_wa ON leads(workspace_id, wa_id);
