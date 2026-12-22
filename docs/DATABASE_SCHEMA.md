# AutoVerse — Database Schema Documentation

MongoDB Atlas stores data across **7 collections**, modeled with Mongoose 8 ODM.

## Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ REVIEWS : writes
    USERS ||--o{ FAVOURITES : saves
    USERS ||--o{ COMPARISONS : creates
    BRANDS ||--o{ VEHICLES : manufactures
    VEHICLES ||--o{ REVIEWS : receives
    VEHICLES ||--o{ FAVOURITES : saved_in
    VEHICLES }o--o{ COMPARISONS : compared_in

    USERS {
        ObjectId _id
        string name
        string email UK
        string passwordHash
        string role
        boolean isActive
        object preferences
        date createdAt
        date updatedAt
    }

    BRANDS {
        ObjectId _id
        string name UK
        string slug UK
        string country
        number foundedYear
        string description
        string website
    }

    VEHICLES {
        ObjectId _id
        ObjectId brandId FK
        string model
        string slug UK
        string variant
        number year
        number price
        object specifications
        object features
        string bodyType
        string fuelType
        boolean featured
        number ratingAverage
        number ratingCount
    }

    REVIEWS {
        ObjectId _id
        ObjectId userId FK
        ObjectId vehicleId FK
        number rating
        string title
        string comment
        string moderationStatus
    }

    FAVOURITES {
        ObjectId _id
        ObjectId userId FK
        ObjectId vehicleId FK
        date createdAt
    }

    COMPARISONS {
        ObjectId _id
        ObjectId userId FK
        array vehicleIds
        string label
        date createdAt
    }

    CONTACTMESSAGES {
        ObjectId _id
        string name
        string email
        string subject
        string message
        string status
        date createdAt
    }
```

## Indexes & Constraints

| Collection | Index / Constraint | Purpose |
| --- | --- | --- |
| `users` | `email` (unique) | Prevent duplicate registrations |
| `users` | `{ role: 1, createdAt: -1 }` | Efficient admin user listings |
| `brands` | `name` (unique), `slug` (unique) | Prevent duplicate manufacturers & enable clean URLs |
| `vehicles` | `slug` (unique) | Clean SEO-friendly URLs and idempotent seeding |
| `vehicles` | `price`, `specifications.horsepower`, `ratingAverage`, `createdAt` | Fast server-side sorting & range filters |
| `vehicles` | Text index (`model`, `variant`, `description`) | Full-text search support |
| `reviews` | `{ userId: 1, vehicleId: 1 }` (compound unique) | One review per user per vehicle |
| `reviews` | `{ vehicleId: 1, moderationStatus: 1, createdAt: -1 }` | Fast approved review retrieval |
| `favourites` | `{ userId: 1, vehicleId: 1 }` (compound unique) | Prevent duplicate garage entries |
| `comparisons` | `{ userId: 1, createdAt: -1 }` | Fast comparison history lookup |
| `contactmessages` | `status` | Admin triage filtering |

## Referential Integrity Safeguards

- Deleting a **Brand** is blocked (`409 Conflict`) while vehicles still reference it.
- Deleting a **Vehicle** cascades cleanly to remove associated **Reviews**, **Favourites**, and **Comparisons**.
- Creating, updating, moderating, or deleting a **Review** automatically recalculates `ratingAverage` and `ratingCount` on the parent **Vehicle** using a MongoDB aggregation pipeline (`Review.recalculateVehicleRating`).
