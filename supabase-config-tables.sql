-- Execute no SQL Editor do Supabase para criar as tabelas do modal de Configurações.
-- Ajuste se você já tiver políticas RLS ou tabelas com outros nomes.

-- Configuração do usuário (uma linha por usuário)
CREATE TABLE IF NOT EXISTS user_config (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  salary NUMERIC(12,2) DEFAULT 0,
  invested_value NUMERIC(12,2) DEFAULT 0,
  savings_goal NUMERIC(12,2) DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contas a vencer (várias por usuário)
CREATE TABLE IF NOT EXISTS upcoming_bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  day INT NOT NULL CHECK (day >= 1 AND day <= 31),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índice para buscar contas do usuário
CREATE INDEX IF NOT EXISTS upcoming_bills_user_id ON upcoming_bills(user_id);

-- RLS: usuário só acessa os próprios dados
ALTER TABLE user_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE upcoming_bills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_config_select_own" ON user_config
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "user_config_upsert_own" ON user_config
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "upcoming_bills_select_own" ON upcoming_bills
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "upcoming_bills_insert_own" ON upcoming_bills
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "upcoming_bills_update_own" ON upcoming_bills
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "upcoming_bills_delete_own" ON upcoming_bills
  FOR DELETE USING (auth.uid() = user_id);
