# GetMap - Product Requirement Document (PRD)

## 1. Executive Summary

**Product Name:** GetMap  
**Version:** 1.0 (MVP)  
**Last Updated:** January 6, 2026

### Vision Statement

GetMap is an invite-only web application that helps drivers find streets with all-day free parking by identifying locations that lack parking restriction signs. The app aggregates parking sign data and displays a visual map of unrestricted parking zones. (don't right this on the website)

### Problem Statement

Urban drivers spend an average of 17 minutes searching for parking, with many streets having complex, time-limited restrictions. However, some streets have no restrictions at all—offering free, all-day parking. This information is scattered and hard to find.

### Solution

GetMap scrapes and aggregates public street parking sign data to create a comprehensive map showing:

- ✅ Streets with **no parking signs** (all-day free parking)
- ⚠️ Streets with **time-limited restrictions**
- 🚫 Streets with **no parking zones**

---

## 2. User Personas

### Primary Persona: Urban Commuter

- **Name:** Alex, 32
- **Occupation:** Software Developer
- **Pain Points:** Wastes 20+ minutes daily finding parking near office
- **Goals:** Find reliable free parking spots to save money and time
- **Tech Savvy:** High

### Secondary Persona: Gig Worker

- **Name:** Maria, 28
- **Occupation:** Delivery Driver / Rideshare
- **Pain Points:** Gets parking tickets frequently, needs quick stops
- **Goals:** Know safe spots to park without risking tickets
- **Tech Savvy:** Medium

### Tertiary Persona: Casual Driver

- **Name:** James, 45
- **Occupation:** Small Business Owner
- **Pain Points:** Occasional downtown trips, unfamiliar with parking rules
- **Goals:** Stress-free parking when visiting new areas
- **Tech Savvy:** Low-Medium

---

## 3. Functional Requirements

### 3.1 Authentication & Access

| ID     | Requirement                                                          | Priority |
| ------ | -------------------------------------------------------------------- | -------- |
| FR-1.1 | Users must sign in via Clerk authentication (username/password only) | P0       |
| FR-1.2 | New registrations require invite code                                | P0       |
| FR-1.3 | Users can manage profile and preferences                             | P1       |
| FR-1.4 | Session management with secure token handling                        | P0       |

### 3.2 Interactive Map

| ID     | Requirement                                                | Priority |
| ------ | ---------------------------------------------------------- | -------- |
| FR-2.1 | Display interactive map using MapLibre GL JS (open source) | P0       |
| FR-2.2 | Color-coded street segments showing parking availability   | P0       |
| FR-2.3 | Pan, zoom, and geolocation support                         | P0       |
| FR-2.4 | Filter by parking type (free, restricted, no-parking)      | P1       |
| FR-2.5 | Search by address or neighborhood                          | P0       |
| FR-2.6 | Display current user location                              | P0       |

### 3.3 Parking Data Display

| ID     | Requirement                                              | Priority |
| ------ | -------------------------------------------------------- | -------- |
| FR-3.1 | Show parking availability status for each street segment | P0       |
| FR-3.2 | Display sign details when clicking on a street           | P1       |
| FR-3.3 | Show time-based restrictions if applicable               | P1       |
| FR-3.4 | Display data confidence/freshness indicator              | P2       |

### 3.4 User Features

| ID     | Requirement                                            | Priority |
| ------ | ------------------------------------------------------ | -------- |
| FR-4.1 | Save favorite locations                                | P1       |
| FR-4.2 | Report incorrect data or new signs                     | P2       |
| FR-4.3 | View recently searched locations                       | P1       |
| FR-4.4 | Receive notifications for nearby free parking (future) | P3       |

### 3.5 Data Collection (Backend)

| ID     | Requirement                                      | Priority |
| ------ | ------------------------------------------------ | -------- |
| FR-5.1 | Integrate with public parking sign APIs/datasets | P0       |
| FR-5.2 | Web scraping pipeline for sign data              | P1       |
| FR-5.3 | Data normalization and geocoding                 | P0       |
| FR-5.4 | Manual data entry for crowdsourced reports       | P2       |

---

## 4. Non-Functional Requirements

### 4.1 Performance

- Map loads within 2 seconds on 4G connection
- API responses < 500ms for search queries
- Support 1,000 concurrent users (MVP)

### 4.2 Security

- Auth via Clerk with OAuth 2.0 / JWT
- HTTPS everywhere
- Rate limiting on API endpoints
- Input sanitization for all user inputs

### 4.3 Scalability

- Horizontal scaling via Vercel serverless
- Database read replicas for high traffic
- CDN for static assets

### 4.4 Accessibility

- WCAG 2.1 AA compliance
- Keyboard navigation support
- Screen reader friendly

---

## 5. MVP Scope Definition

### In Scope (v1.0)

- [x] Invite-only user authentication
- [x] Interactive map with parking overlays
- [x] Search by location
- [x] Color-coded street segments
- [x] Basic street detail view
- [x] Mobile-responsive design

### Out of Scope (Future)

- [ ] Mobile native apps (iOS/Android)
- [ ] Push notifications
- [ ] Crowdsourced data verification
- [ ] Parking meter payments
- [ ] Real-time occupancy detection
- [ ] Monetization / Premium features

---

## 6. User Stories

### Epic 1: Authentication

```
US-1.1: As a new user, I want to sign up with an invite code so that I can access the exclusive platform.
US-1.2: As a returning user, I want to sign in quickly so that I can access my saved locations.
US-1.3: As a user, I want to sign out securely so that my account remains protected.
```

### Epic 2: Map Interaction

```
US-2.1: As a user, I want to see a map of my current area so that I can find parking nearby.
US-2.2: As a user, I want to see color-coded streets so that I can quickly identify free parking.
US-2.3: As a user, I want to zoom and pan the map so that I can explore different neighborhoods.
US-2.4: As a user, I want to search for an address so that I can find parking at my destination.
```

### Epic 3: Parking Information

```
US-3.1: As a user, I want to tap a street to see parking details so that I understand the rules.
US-3.2: As a user, I want to see if a street has any signs so that I know if it's truly free.
US-3.3: As a user, I want to filter by parking type so that I only see relevant results.
```

### Epic 4: Personalization

```
US-4.1: As a user, I want to save favorite spots so that I can find them quickly later.
US-4.2: As a user, I want to see my search history so that I can revisit recent locations.
```

---

## 7. Success Metrics

| Metric                     | Target (3 months post-launch) |
| -------------------------- | ----------------------------- |
| Monthly Active Users (MAU) | 500+                          |
| Avg. Session Duration      | 3+ minutes                    |
| User Retention (D7)        | 40%+                          |
| Data Accuracy Reports      | < 5% error rate               |
| App Load Time (P95)        | < 3 seconds                   |

---

## 8. Technical Constraints

- **Maps API:** Google Maps Platform or MapLibre (open source alternative)
- **Auth:** Clerk (required per spec)
- **Database:** Neon PostgreSQL with Drizzle ORM
- **Hosting:** Vercel + GitHub
- **Framework:** Next.js 14+ with App Router
- **Styling:** Shadcn/ui + Tailwind CSS

---

## 9. Risks & Mitigations

| Risk                          | Impact | Probability | Mitigation                                |
| ----------------------------- | ------ | ----------- | ----------------------------------------- |
| Parking sign data unavailable | High   | Medium      | Start with open data cities (NYC, SF, LA) |
| Google Maps API costs         | Medium | High        | Use MapLibre as fallback                  |
| Low data accuracy             | High   | Medium      | Implement user feedback loop              |
| Invite system gaming          | Low    | Low         | Rate limit invites per user               |

---

## 10. Timeline (Estimated)

| Phase             | Duration | Deliverables                       |
| ----------------- | -------- | ---------------------------------- |
| Planning & Design | 1 week   | PRD, Design Docs, Wireframes       |
| Core Development  | 3 weeks  | Auth, Map, Basic Data Display      |
| Data Integration  | 2 weeks  | Scraping Pipeline, API Integration |
| Testing & Polish  | 1 week   | QA, Performance Optimization       |
| Beta Launch       | —        | Invite-only release                |

---

## Appendix A: Glossary

- **Street Segment:** A section of road between two intersections
- **Parking Sign:** Any regulatory sign governing parking rules
- **Free Parking Zone:** Street segment with no parking restrictions
- **Invite Code:** Alphanumeric code required for new user registration
