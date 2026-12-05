# RIEGO IoT

Abre `index.html` para ver el resumen. Sirve la carpeta completa por HTTP en local o en el alojamiento del proyecto. La conexión existente se configura en `js/modulos/config.js`.

Para activar el control de bombas, aplica una vez `supabase/schema.sql` en tu proyecto. La web lee las mediciones, el estado de las bombas y las sesiones. En **Control de riego**, el código de control permite ajustar el objetivo y enviar órdenes por zona. La central consulta las órdenes desde Supabase y envía el estado observado del módulo de bombas.
