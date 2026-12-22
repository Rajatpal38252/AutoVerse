# AutoVerse — REST API Documentation

Base URL (local): `http://localhost:5000/api/v1`

All responses follow a consistent JSON envelope:

```json
{
  "success": true,
  "message": "Descriptive status message",
  "data": { ... },
  "meta": { ... }
}
```

Errors return:

```json
{
  "success": false,
  "message": "Readable error message",
  "errors": [{ "field": "email", "message": "Please provide a valid email address" }]
}
```

---

## Health

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | API status, uptime, environment, MongoDB state |

## Authentication

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register a new user (`name`, `email`, `password`) |
| `POST` | `/auth/login` | Public | Authenticate user, returns JWT + HttpOnly cookie |
| `POST` | `/auth/logout` | Public | Clears authentication cookie |
| `GET` | `/auth/me` | User | Fetch current authenticated user profile |

## Users

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/users/me` | User | Current user profile + counts (`favourites`, `comparisons`, `reviews`) |
| `PATCH` | `/users/me` | User | Update `name`, `avatar`, or `preferences` |

## Vehicles

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/vehicles` | Public | List with filters (`search`, `brand`, `bodyType`, `fuelType`, `transmission`, `minPrice`, `maxPrice`, `minHp`, `seats`, `electric`, `featured`, `sort`, `page`, `limit`) |
| `GET` | `/vehicles/summary` | Public | Aggregate catalog counts by body type, fuel type, and price bounds |
| `GET` | `/vehicles/:id` | Public | Fetch vehicle by ObjectId or slug + related vehicles |
| `POST` | `/vehicles` | Admin | Create new vehicle |
| `PATCH` | `/vehicles/:id` | Admin | Update vehicle |
| `DELETE` | `/vehicles/:id` | Admin | Delete vehicle & associated references |

## Brands

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/brands` | Public | List all brands with live `vehicleCount` |
| `GET` | `/brands/:id` | Public | Brand profile by ObjectId or slug + brand vehicles |
| `POST` | `/brands` | Admin | Create brand |
| `PATCH` | `/brands/:id` | Admin | Update brand |
| `DELETE` | `/brands/:id` | Admin | Delete brand (blocked if vehicles exist) |

## Reviews

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/vehicles/:id/reviews` | Public | Approved reviews for a vehicle (all statuses for admin) |
| `POST` | `/vehicles/:id/reviews` | User | Publish review (1 per user per vehicle) |
| `GET` | `/reviews/mine` | User | Current user's reviews |
| `PATCH` | `/reviews/:id` | Owner/Admin | Edit review |
| `DELETE` | `/reviews/:id` | Owner/Admin | Delete review |

## Favourites (My Garage)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/favourites` | User | List user's saved vehicles |
| `POST` | `/favourites` | User | Save `{ vehicleId }` |
| `DELETE` | `/favourites/:vehicleId` | User | Remove saved vehicle |

## Comparisons

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/comparisons` | User | User's saved comparison history |
| `POST` | `/comparisons` | User | Save `{ vehicleIds: [id1, id2, ...] }` (2 or 3 distinct IDs) |
| `DELETE` | `/comparisons/:id` | Owner/Admin | Remove comparison entry |

## Recommendations (Rule-Based)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/recommendations` | Public | Deterministic weighted scoring using `budgetMax`, `bodyTypes`, `fuelTypes`, `minSeats`, `drivingStyle`, `priorities`, `limit` |

## Administration

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/admin/stats` | Admin | Live MongoDB counts, brand/fuel distributions, recent users & reviews |
| `GET` | `/admin/users` | Admin | Paginated/filtered user list |
| `PATCH` | `/admin/users/:id` | Admin | Update user `role` or `isActive` (self-lockout prevented) |
| `GET` | `/admin/reviews` | Admin | Moderation list filtered by `status` |
| `PATCH` | `/admin/reviews/:id` | Admin | Set `moderationStatus` (`approved`, `pending`, `rejected`) |
| `GET` | `/admin/messages` | Admin | View contact form submissions |

## Contact

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/contact` | Public | Submit inquiry (`name`, `email`, `subject`, `message`) |
