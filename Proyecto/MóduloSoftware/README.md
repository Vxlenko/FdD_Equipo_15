# Módulo Software — Sistema de Riego IoT

## Descripción

El módulo software permite visualizar las mediciones de los sensores, supervisar las zonas de riego y configurar parámetros de funcionamiento mediante una interfaz web.

La arquitectura integra un ESP32-S3 como módulo central, nodos ESP32-C3 y una base de datos en Supabase.

## Tecnologías utilizadas

- HTML, CSS y JavaScript: interfaz web.
- ESP-NOW: comunicación entre los módulos ESP32.
- Wi-Fi: conectividad del módulo central.
- Supabase: almacenamiento y consulta de información.
- API REST: intercambio de datos entre la página web y Supabase.

## Estructura del software

La carpeta `PaginaWeb/` contiene:

- `index.html`: punto de entrada.
- `paginas/`: vistas del sistema.
- `css/`: estilos.
- `js/`: lógica de la interfaz y conexión con la API.
- `assets/`: recursos gráficos.
- `supabase/`: scripts SQL relacionados con la base de datos.

## Base de datos — Supabase

**Proyecto:** Riego IoT

**Panel de administración:**

https://supabase.com/dashboard/project/vazvillxcrsnfqplysek

La plataforma permite consultar mediciones, estados de los módulos, información de riego y parámetros de configuración, según la estructura de la base de datos y los permisos establecidos.

## Configuración

La conexión de la página web con Supabase se encuentra definida en:

`PaginaWeb/js/modulos/config.js`

Las operaciones de consulta se implementan en:

`PaginaWeb/js/modulos/api.js`

Antes de ejecutar el sistema, verificar las tablas, los permisos de acceso y las políticas de seguridad de Supabase.

## Seguridad

No se deben publicar contraseñas, claves `service_role`, claves secretas ni credenciales administrativas en el repositorio.

Las claves públicas de acceso deben utilizarse únicamente con políticas de seguridad adecuadas en la base de datos.