# StrongTrack API

API REST para registrar y consultar entrenamientos personales. Permite crear, leer, actualizar y eliminar entrenamientos guardados en una base de datos MySQL.

## Tecnologías

- Node.js y Express 5
- MySQL (librería mysql2, con pool de conexiones)
- dotenv para las variables de entorno
- Postman para probar los endpoints

## Instalación

Requisitos: Node.js y un servidor MySQL en marcha.

```bash
git clone https://github.com/LauraMartinezPerez/API-StrongTrack.git
cd API-StrongTrack
npm install
```

1. Crea la base de datos ejecutando `db/strongtrack_db.sql` en MySQL (por ejemplo, desde MySQL Workbench). El script crea las tablas y carga datos de ejemplo.
2. Copia `.env_example` como `.env` y rellena tus datos:

```
PORT=4001
DB_HOST=127.0.0.1
DB_USER=tu_usuario
DB_PASSWORD=tu_contraseña
DB_NAME=strongtrack_db
```

3. Arranca el servidor:

```bash
npm start
```

La API queda disponible en `http://localhost:4001`.

## Endpoints

| Método | Ruta | Qué hace |
| --- | --- | --- |
| GET | `/strongtrack/entrenamientos` | Devuelve todos los entrenamientos, del más reciente al más antiguo |
| GET | `/strongtrack/entrenamientos/:id` | Devuelve un entrenamiento por su id |
| POST | `/strongtrack/entrenamientos` | Crea un entrenamiento |
| PUT | `/strongtrack/entrenamientos/:id` | Actualiza un entrenamiento |
| DELETE | `/strongtrack/entrenamientos/:id` | Elimina un entrenamiento |

Campos de un entrenamiento:

| Campo | Obligatorio | Ejemplo |
| --- | --- | --- |
| `fecha` | Sí | `"2025-06-01"` |
| `grupo_muscular` | Sí | `"Piernas"` |
| `equipamiento` | Sí | `"Barra, Banco"` |
| `series` | Sí | `4` |
| `repeticiones` | Sí | `10` |
| `descripcion` | No | `"Sentadilla con barra"` |
| `tiempo_descanso` | No | `"00:01:30"` |
| `fk_usuario` | No | `1` (id de un usuario existente) |

Ejemplo de petición POST:

```json
{
  "fecha": "2025-06-01",
  "grupo_muscular": "Piernas",
  "equipamiento": "Barra",
  "series": 4,
  "repeticiones": 10,
  "tiempo_descanso": "00:01:30"
}
```

Todas las respuestas tienen el mismo formato: `success` (true o false) y, según el caso, `result`, `message` o `id`.

| Código | Cuándo |
| --- | --- |
| 200 / 201 | Operación correcta / entrenamiento creado |
| 400 | Faltan campos obligatorios, id no válido o JSON mal formado |
| 404 | El entrenamiento o la ruta no existen |
| 500 | Error interno (por ejemplo, de la base de datos) |

## Próximos pasos

- Registro e inicio de sesión de usuarios con JWT y contraseñas cifradas con bcrypt
- Despliegue en un servidor
- Interfaz web para usar la API
