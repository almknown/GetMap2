# GetMap - Backend Documentation

## 1. Tech Stack

| Component | Technology | Rationale |
|-----------|------------|-----------|
| **Framework** | Next.js 14+ (App Router) | Server Components, Server Actions, API routes |
| **Authentication** | Clerk | Managed auth, invite codes, webhooks |
| **Database** | Neon PostgreSQL | Serverless Postgres, connection pooling |
| **ORM** | Drizzle ORM | Type-safe, lightweight, great DX |
| **Maps API** | Google Maps Platform / MapLibre | Street overlays, geocoding, search |
| **Hosting** | Vercel | Edge functions, seamless Next.js integration |
| **Repository** | GitHub | Version control, CI/CD integration |

---

## 2. Database Schema

### Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o{ favorites : has
    users ||--o{ reports : submits
    users ||--o{ invite_codes : owns
    street_segments ||--o{ parking_signs : contains
    street_segments ||--o{ favorites : saved_by
    street_segments ||--o{ reports : has

    users {
        uuid id PK
        string clerk_id UK
        string email UK
        string name
        timestamp created_at
        timestamp updated_at
    }

    invite_codes {
        uuid id PK
        string code UK
        uuid created_by FK
        uuid used_by FK
        boolean is_used
        timestamp created_at
        timestamp used_at
    }

    street_segments {
        uuid id PK
        string segment_id UK
        geometry coordinates
        string street_name
        string city
        string state
        string parking_status
        json sign_data
        float confidence_score
        timestamp data_updated_at
        timestamp created_at
    }

    parking_signs {
        uuid id PK
        uuid segment_id FK
        float latitude
        float longitude
        string sign_type
        string sign_text
        json restrictions
        string source
        timestamp verified_at
    }

    favorites {
        uuid id PK
        uuid user_id FK
        uuid segment_id FK
        string nickname
        timestamp created_at
    }

    reports {
        uuid id PK
        uuid user_id FK
        uuid segment_id FK
        string report_type
        string description
        string status
        timestamp created_at
        timestamp resolved_at
    }
```

### Table Definitions (Drizzle)

```typescript
// schema/users.ts
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  clerkId: text('clerk_id').notNull().unique(),
  email: text('email').notNull().unique(),
  name: text('name'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// schema/invite_codes.ts
export const inviteCodes = pgTable('invite_codes', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: text('code').notNull().unique(),
  createdBy: uuid('created_by').references(() => users.id),
  usedBy: uuid('used_by').references(() => users.id),
  isUsed: boolean('is_used').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  usedAt: timestamp('used_at'),
});

// schema/street_segments.ts
export const streetSegments = pgTable('street_segments', {
  id: uuid('id').defaultRandom().primaryKey(),
  segmentId: text('segment_id').notNull().unique(),
  coordinates: json('coordinates'), // GeoJSON LineString
  streetName: text('street_name'),
  city: text('city'),
  state: text('state'),
  parkingStatus: text('parking_status'), // 'free', 'restricted', 'no_parking'
  signData: json('sign_data'),
  confidenceScore: real('confidence_score'),
  dataUpdatedAt: timestamp('data_updated_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

// schema/favorites.ts
export const favorites = pgTable('favorites', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  segmentId: uuid('segment_id').references(() => streetSegments.id).notNull(),
  nickname: text('nickname'),
  createdAt: timestamp('created_at').defaultNow(),
});
```

---

## 3. API Endpoints

### Authentication (Clerk-managed)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/webhooks/clerk` | Clerk webhook handler |

### Invite Codes
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/invite/validate` | Validate invite code | No |
| POST | `/api/invite/generate` | Generate new invite code | Yes |
| GET | `/api/invite/my-codes` | Get user's generated codes | Yes |

### Street Segments
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/segments` | Get segments in bounding box | Yes |
| GET | `/api/segments/:id` | Get segment details | Yes |
| GET | `/api/segments/search` | Search by address | Yes |

### Favorites
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/favorites` | List user's favorites | Yes |
| POST | `/api/favorites` | Add to favorites | Yes |
| DELETE | `/api/favorites/:id` | Remove from favorites | Yes |

### Reports
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/reports` | Submit data report | Yes |
| GET | `/api/reports/my-reports` | Get user's reports | Yes |

---

## 4. API Request/Response Examples

### GET /api/segments
```typescript
// Request
GET /api/segments?north=40.8&south=40.7&east=-73.9&west=-74.0

// Response
{
  "segments": [
    {
      "id": "seg_123",
      "coordinates": [[[-74.0, 40.75], [-73.99, 40.75]]],
      "streetName": "Oak Street",
      "parkingStatus": "free",
      "confidenceScore": 0.95
    }
  ]
}
```

### POST /api/invite/validate
```typescript
// Request
{ "code": "ABC12345" }

// Response (valid)
{ "valid": true }

// Response (invalid)
{ "valid": false, "error": "Invalid or expired code" }
```

---

## 5. Third-Party Integrations

### Google Maps Platform
- **Maps JavaScript API**: Interactive map rendering
- **Geocoding API**: Address to coordinates
- **Places API**: Address autocomplete

### Alternative: MapLibre GL JS
- Open-source map rendering
- Self-hosted or use MapTiler
- Lower cost, more control

### Data Sources (Future)
- NYC Open Data: Parking sign data
- LA GeoHub: Street parking regulations
- Custom scraping pipeline

---

## 6. Authentication Flow

```mermaid
sequenceDiagram
    User->>App: Click Sign Up
    App->>User: Show invite code input
    User->>App: Enter invite code
    App->>API: POST /api/invite/validate
    API->>DB: Check code validity
    DB-->>API: Code valid
    API-->>App: { valid: true }
    App->>Clerk: Redirect to sign up
    User->>Clerk: Complete registration
    Clerk->>API: Webhook: user.created
    API->>DB: Create user record
    API->>DB: Mark invite as used
    Clerk-->>App: Session token
    App->>Dashboard: Redirect to /dashboard
```

---

## 7. Environment Variables

```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...
CLERK_WEBHOOK_SECRET=whsec_...

# Database
DATABASE_URL=postgres://...@neon.tech/getmap

# Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIza...
# OR for MapLibre
NEXT_PUBLIC_MAPTILER_KEY=...

# App
NEXT_PUBLIC_APP_URL=https://getmap.vercel.app
```

---

## 8. Project Structure

```
get-map/
├── app/
│   ├── (auth)/
│   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   └── sign-up/[[...sign-up]]/page.tsx
│   ├── (dashboard)/
│   │   ├── dashboard/page.tsx
│   │   ├── favorites/page.tsx
│   │   └── profile/page.tsx
│   ├── api/
│   │   ├── webhooks/clerk/route.ts
│   │   ├── invite/[...route].ts
│   │   ├── segments/route.ts
│   │   └── favorites/route.ts
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/           # shadcn components
│   ├── map/          # Map components
│   └── shared/       # Common components
├── db/
│   ├── schema/       # Drizzle schema files
│   ├── migrations/   # Database migrations
│   └── index.ts      # DB client
├── lib/
│   ├── utils.ts
│   └── maps.ts
├── middleware.ts     # Clerk middleware
└── drizzle.config.ts
```

---

## 9. Security Considerations

1. **API Rate Limiting**: Use Vercel Edge Config or Upstash
2. **Input Validation**: Zod schemas for all inputs
3. **SQL Injection**: Drizzle ORM parameterized queries
4. **CORS**: Restrict to app domain
5. **Environment Secrets**: Never expose in client code
