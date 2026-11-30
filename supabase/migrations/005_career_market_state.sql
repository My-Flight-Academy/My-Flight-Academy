-- =============================================================================
-- My Flight Academy - Migración 005: estado privado del Mercado Laboral (My Career)
-- =============================================================================
-- OPCIONAL: el Mercado Laboral funciona sin esta tabla (guarda en el navegador).
-- Con ella, el estado se sincroniza con la cuenta del piloto entre dispositivos.
-- Aplicar primero en el proyecto de PRUEBAS. Idempotente. No toca tablas ni políticas existentes.
--
-- Una sola tabla, a propósito: el catálogo de aerolíneas, aeropuertos y rutas es
-- información pública que vive en el código (career/market/data.js) y se puede
-- migrar a tablas más adelante sin rehacer la interfaz.
--
-- Seguridad:
--   * RLS activo. Cada jugador solo lee/escribe SU fila (auth.uid() = user_id).
--   * anon no tiene ningún permiso.
--   * Tamaño limitado a ~1 MB por jugador (CHECK).
--   * No contiene vuelos, horas ni habilitaciones: esos datos se siguen leyendo
--     de la tabla flights con su RLS actual.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.career_market_state (
    user_id    UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    state      JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT career_market_state_size CHECK (octet_length(state::text) <= 1000000)
);

ALTER TABLE public.career_market_state ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.career_market_state FROM anon, PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.career_market_state TO authenticated;

DROP POLICY IF EXISTS career_market_state_select ON public.career_market_state;
DROP POLICY IF EXISTS career_market_state_insert ON public.career_market_state;
DROP POLICY IF EXISTS career_market_state_update ON public.career_market_state;
DROP POLICY IF EXISTS career_market_state_delete ON public.career_market_state;

CREATE POLICY career_market_state_select ON public.career_market_state
    FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY career_market_state_insert ON public.career_market_state
    FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY career_market_state_update ON public.career_market_state
    FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY career_market_state_delete ON public.career_market_state
    FOR DELETE TO authenticated USING (auth.uid() = user_id);