/* Configuración. La clave "publishable" es pública por diseño: la seguridad real
   la dan las políticas RLS de Supabase (ver supabase/schema.sql). */
window.R = {
  config: {
    SUPABASE_URL: 'https://vazvillxcrsnfqplysek.supabase.co',
    SUPABASE_KEY: 'sb_publishable_6iiQWpFWTXCgZf2k4J89UQ_b0CRyX38',
    POLL_MS: 1000,          // consulta automática cada segundo
    ONLINE_CENTRAL_S: 20,   // el firmware sube datos cada 5 s
    ONLINE_MODULO_S: 45,
    LIMITE_FILAS: 1000,
  },
  state: {
    estado: 'cargando', error: null, ultima: null,
    centrales: [], central: null, medicion: null, gps: null, modulos: [],
    umbrales: null,
  },
  pages: {},
};
