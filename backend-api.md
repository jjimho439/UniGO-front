# Documentación API REST - UniGO Backend

## Configuración General
- **URL Base:** `http://localhost:8080/api` (Ajustar a la IP del servidor/ordenador en desarrollo móvil, ej. `http://192.168.X.X:8080/api`).
- **Content-Type:** `application/json`
- **Autenticación:** Todas las rutas bajo `/user/**` requieren el envío del token de acceso en la cabecera HTTP:
  `Authorization: Bearer <access_token>`

---

## 1. Autenticación (Público)
Rutas base: `/auth`

### 1.1. Iniciar Sesión
- **Método:** `POST`
- **Ruta:** `/auth/login`
- **Body:**
  ```json
  {
    "username": "usuario123",
    "password": "mypassword"
  }
Respuesta Exitosa (200 OK):

JSON
{
  "access": "eyJhbGciOiJIUzI1NiJ9...",
  "refresh": "eyJhbGciOiJIUzI1NiJ9..."
}
1.2. Registro de Usuario
Método: POST

Ruta: /auth/register

Body:

JSON
{
  "nombre": "Juan Pérez",
  "username": "juan.perez",
  "email": "juan@universidad.edu",
  "password": "securepassword"
}
Respuesta Exitosa (200 OK): El token JWT se devuelve en la cabecera de la respuesta (Authorization), no en el body. El body estará vacío. Automáticamente crea el perfil de Pasajero asociado a este usuario.

1.3. Refrescar Token
Método: POST

Ruta: /auth/refresh

Body:

JSON
{
  "refresh": "<tu_refresh_token>"
}
Respuesta Exitosa (200 OK): Devuelve un nuevo objeto con access y refresh.

2. Viajes (/user/viajes)
2.1. Ver Viajes Disponibles (Para Pasajeros)
Método: GET

Ruta: /user/viajes/disponibles

Descripción: Devuelve todos los viajes en estado DISPONIBLE y con fecha de salida posterior a hoy.

Respuesta (200 OK): Array de ViajeResponse.

2.2. Ver Mis Viajes Publicados (Para Conductores)
Método: GET

Ruta: /user/viajes

Respuesta (200 OK): Array de ViajeResponse pertenecientes al conductor autenticado.

2.3. Crear un Viaje (Para Conductores)
Método: POST

Ruta: /user/viajes

Body (ViajeRequest):

JSON
{
  "origen": "Estación de Tren",
  "destino": "Campus Norte",
  "fechaSalida": "2026-10-15",
  "plazasDisponibles": 3,
  "precioPorPlaza": 2.50
}
Respuesta (200 OK): Objeto ViajeResponse del viaje creado (por defecto se crea en estado DISPONIBLE).

2.4. Modificar y Eliminar un Viaje
Modificar: PUT /user/viajes/{idViaje} (Body: ViajeRequest).

Eliminar: DELETE /user/viajes/{idViaje}.

3. Vehículos (/user/vehiculos)
Nota: Un usuario se convierte automáticamente en "Conductor" en la base de datos la primera vez que registra un vehículo.

3.1. Ver Mis Vehículos
Método: GET

Ruta: /user/vehiculos

Respuesta (200 OK): Array de VehiculoResponse.

3.2. Añadir un Vehículo
Método: POST

Ruta: /user/vehiculos

Body (VehiculoRequest):

JSON
{
  "marca": "Toyota",
  "modelo": "Yaris",
  "color": "Gris",
  "matricula": "1234ABC"
}
Respuesta (200 OK): Objeto VehiculoResponse creado.

3.3. Modificar y Eliminar un Vehículo
Modificar: PUT /user/vehiculos/{idVehiculo} (Body: VehiculoRequest).

Eliminar: DELETE /user/vehiculos/{idVehiculo}.

4. Perfiles (Pasajeros y Conductores)
4.1. Obtener mi Perfil de Conductor
Método: GET

Ruta: /user/conductores/me

Respuesta (200 OK): Devuelve ConductorResponse. Da error 404 si el usuario aún no ha registrado vehículos (no es conductor).

4.2. Obtener Perfil de Pasajero por ID de Usuario
Método: GET

Ruta: /user/pasajeros/{idUsuario}

Respuesta (200 OK): Devuelve PasajeroResponse.

5. Modelos de Datos (DTOs)
ViajeResponse
JSON
{
  "id": 1,
  "idConductor": 5,
  "origen": "Texto",
  "destino": "Texto",
  "fechaSalida": "YYYY-MM-DD",
  "plazasDisponibles": 3,
  "precioPorPlaza": 2.5,
  "estadoViaje": "DISPONIBLE", 
  "reservas": [] 
}
(Estados posibles de viaje: DISPONIBLE, COMPLETADO, CANCELADO)

VehiculoResponse
JSON
{
  "id": 1,
  "marca": "Toyota",
  "modelo": "Yaris",
  "color": "Gris"
}
(Nota: La matrícula no se devuelve en el response por privacidad)

ConductorResponse
JSON
{
  "id": 2,
  "idUsuario": 10,
  "nombre": "María López",
  "username": "maria.lopez",
  "reputacion": 4.8,
  "vehiculos": [ /* Array de VehiculoResponse */ ]
}
PasajeroResponse
JSON
{
  "id": 1,
  "idUsuario": 10,
  "nombre": "María López",
  "username": "maria.lopez"
}
Manejo de Errores Comunes
401 Unauthorized: El token JWT no se envió, expiró o tiene un formato incorrecto. El frontend debe redirigir al Login.

404 Not Found: El recurso solicitado (viaje, vehículo, usuario) no existe.

400 Bad Request: Error de validación en los datos enviados o lógica de negocio (ej. el id del path no coincide con el del body).

409 Conflict: Intento de crear un recurso duplicado.