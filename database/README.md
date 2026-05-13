# FungiTech — Base de Datos PostgreSQL

El schema y seeds están listos para conectarse cuando se disponga de un backend.
El frontend usa datos simulados que replican exactamente la estructura de estas tablas.

## Requisitos

- PostgreSQL 14+
- `uuid-ossp` extension (incluida en la mayoría de instalaciones)

## Pasos para activar la BD

1. **Crear la base de datos:**
```bash
psql -U postgres
CREATE DATABASE fungitech;
\q
```

2. **Ejecutar el schema:**
```bash
psql -U postgres -d fungitech -f database/schema.sql
```

3. **Cargar datos iniciales:**
```bash
psql -U postgres -d fungitech -f database/seeds.sql
```

4. **Variables de entorno (crear `.env` en la raíz):**
```env
VITE_DB_HOST=localhost
VITE_DB_PORT=5432
VITE_DB_NAME=fungitech
VITE_DB_USER=postgres
VITE_DB_PASSWORD=tu_password
VITE_API_URL=http://localhost:3000/api
```

## Tablas principales

| Tabla | Descripción |
|---|---|
| `users` | Usuarios del sistema |
| `licenses` | Licencias de software/hardware |
| `zones` | Salas de cultivo con configuración de umbrales |
| `devices` | Sensores y actuadores registrados |
| `sensor_readings` | Lecturas de sensores (serie temporal) |
| `actuator_states` | Log de estados de actuadores |
| `alerts` | Historial de alertas y notificaciones |
| `cultivations` | Ciclos de cultivo activos e históricos |
| `harvest_records` | Registro de cosechas |
| `ai_recommendations` | Recomendaciones del asistente IA |
| `daily_reports` | Reportes diarios automáticos |
| `support_tickets` | Tickets de soporte técnico |

## Conexión desde el frontend

Para conectar el frontend a la BD, implementar una API REST o usar un ORM como:
- **Prisma** (recomendado para TypeScript)
- **Drizzle ORM** (más ligero)
- **node-postgres** (directo)

Luego reemplazar los servicios de simulación (`src/services/`) con llamadas a la API.
