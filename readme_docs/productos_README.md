# Documentación de Endpoints - Productos

## Descripción
Esta API permite consultar la lista de productos disponibles en el sistema.

## Autenticación y Autorización
- Requiere autenticación JWT
- Requiere contexto de organización válido
- Requiere acceso a la organización

## Headers Requeridos

El token JWT viaja en la cookie `token`, que el back setea al iniciar sesión. No se usa el header `Authorization`.

| Header | Tipo | Descripción |
|--------|------|-------------|
| `x-organizacion-id` | string (UUID) | ID de la organización |

---

## Endpoints

### 1. Listar Productos

**Método:** `GET`  
**Ruta:** `/productos`  
**Middleware:** `authenticate`, `orgContext`, `requireOrgAccess`

#### Request
No requiere parámetros ni body.

#### Ejemplo de Request

```bash
GET /productos
Cookie: token=jwt_token_here
x-organizacion-id: 550e8400-e29b-41d4-a716-446655440000
```

#### Response (200 - OK)

```json
{
  "success": true,
  "message": "Productos obtenidos correctamente",
  "data": [
    {
      "idProducto": "550e8400-e29b-41d4-a716-446655440000",
      "nombre": "Leche Entera",
      "categoria": "leches",
      "esSistema": true,
      "idOrganizacion": null,
      "nombreNormalizado": "leche entera"
    },
    {
      "idProducto": "550e8400-e29b-41d4-a716-446655440001",
      "nombre": "Queso Gouda",
      "categoria": "quesos",
      "esSistema": true,
      "idOrganizacion": null,
      "nombreNormalizado": "queso gouda"
    }
  ]
}
```

#### Posibles Errores

| Código | Mensaje |
|--------|---------|
| 400 | Acceso a organización no válido |
| 401 | Usuario no autenticado |
| 403 | Acceso a organización no válido |

---

## Notas

- Retorna los productos del sistema (`esSistema: true`, comunes a todos) más los productos propios de la organización del usuario
- `categoria` puede ser `quesos`, `leches`, `yogures` u `otros`
- Las respuestas siguen el formato estándar `ApiResponse`