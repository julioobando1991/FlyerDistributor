-- Añadir campo codigoCampana a la tabla flyers
ALTER TABLE flyers ADD COLUMN IF NOT EXISTS codigo_campana TEXT;

-- Crear tabla locales_geo
CREATE TABLE IF NOT EXISTS locales_geo (
  id SERIAL PRIMARY KEY,
  local_id INTEGER NOT NULL REFERENCES locales(id),
  latitud REAL NOT NULL,
  longitud REAL NOT NULL,
  radio REAL DEFAULT 100
);

-- Añadir nuevos campos a la tabla escaneos
ALTER TABLE escaneos ADD COLUMN IF NOT EXISTS flyer_id INTEGER REFERENCES flyers(id);
ALTER TABLE escaneos ADD COLUMN IF NOT EXISTS local_id INTEGER REFERENCES locales(id);
ALTER TABLE escaneos ADD COLUMN IF NOT EXISTS local_confirmado BOOLEAN DEFAULT FALSE;
ALTER TABLE escaneos ADD COLUMN IF NOT EXISTS latitud REAL;
ALTER TABLE escaneos ADD COLUMN IF NOT EXISTS longitud REAL;
ALTER TABLE escaneos ADD COLUMN IF NOT EXISTS precision REAL;
ALTER TABLE escaneos ADD COLUMN IF NOT EXISTS metodo_identificacion TEXT;

-- Crear tabla notificaciones
CREATE TABLE IF NOT EXISTS notificaciones (
  id SERIAL PRIMARY KEY,
  tipo TEXT NOT NULL,
  mensaje TEXT NOT NULL,
  leida BOOLEAN DEFAULT FALSE,
  fecha TIMESTAMP DEFAULT NOW(),
  detalles JSONB
);