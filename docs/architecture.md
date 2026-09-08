# OneHub architecture

## Overview

OneHub is organized as a client layer, an API layer, domain applications, and a
shared PostgreSQL data store. Customers can use the web application or the AI
interface; both clients use the same API contracts and authorization rules.

```mermaid
flowchart TB
    onehub["ONEHUB"]

    subgraph clients["Client layer"]
        web["Web app<br/>React + TypeScript"]
        ai["AI interface<br/>Chat + voice"]
    end

    api["API layer<br/>Django REST Framework"]

    subgraph identity["Identity"]
        users["Users"]
        roles["Roles"]
        profiles["Profiles"]
        auth["Authentication"]
    end

    subgraph platform["Platform services"]
        search["Search"]
        location["Location"]
        booking["Booking"]
        payments["Payments"]
        notifications["Notifications"]
        reviews["Reviews"]
    end

    subgraph domains["Service domains"]
        shopping["Shopping"]
        doctor["Doctor"]
        mechanic["Mechanic"]
    end

    database[("PostgreSQL")]

    onehub --> web
    onehub --> ai
    web --> api
    ai --> api
    api --> identity
    api --> platform
    api --> domains
    identity --> database
    platform --> database
    domains --> database
```

## Layers and responsibilities

### Client layer

- **Web app**: the React and TypeScript browser application in
  [frontend/](../frontend/). It is responsible for presentation, client-side
  state, and calling the REST API.
- **AI interface**: the planned conversational interface for chat and voice.
  It should use the same API layer as the web app rather than accessing the
  database or domain models directly.

### API layer

The Django project in [backend/config/](../backend/config/) is the single
boundary between clients and server-side capabilities. It owns URL routing,
authentication middleware, REST Framework defaults, permissions, validation,
and serialization.

Current API prefixes are:

| Prefix | Responsibility | Implementation |
| --- | --- | --- |
| `/api/auth/` | Login and token operations | `apps.authentication` |
| `/api/providers/` | Provider onboarding and management | `apps.providers` |
| `/admin/` | Django administration | Django admin |

All REST endpoints currently default to JWT authentication and authenticated
access unless an endpoint explicitly overrides that policy.

### Identity

Identity is implemented in [backend/apps/users/](../backend/apps/users/):

- `User` is the custom authentication model and uses email as the login
  identifier.
- `Role` and `UserRole` provide many-to-many application-level authorization.
- `CustomerProfile` stores customer-specific information separately from
  authentication data.
- `ProviderProfile` stores provider business information and verification
  status.

The authentication API is implemented in
[backend/apps/authentication/](../backend/apps/authentication/), with JWT
authentication configured in
[backend/config/settings.py](../backend/config/settings.py).

### Platform services

Search, location, booking, payments, notifications, and reviews are shared
capabilities intended to be consumed by multiple service domains. They should
remain independently testable and expose domain-neutral APIs where practical.
These modules are not yet present in the repository.

### Service domains

Shopping, doctor, and mechanic are independently scoped product domains. Each
domain should own its domain models, serializers, views, URLs, and tests while
reusing identity and platform services through explicit interfaces. These
modules are not yet present in the repository.

### Persistence

PostgreSQL is the production database configured by
[backend/config/settings.py](../backend/config/settings.py). Django migrations
define the schema, and database credentials are supplied through environment
variables. The checked-in SQLite file is a local development artifact and is
not the target production store.

## Request flow

1. A user interacts with the web app or the AI interface.
2. The client sends an HTTP request to the Django REST API.
3. Django middleware applies security, CORS, session, and authentication
   processing.
4. REST Framework authenticates the JWT and evaluates endpoint permissions.
5. The relevant identity, platform, or service-domain application validates the
   request and executes business logic.
6. The application reads or writes PostgreSQL through Django models.
7. A serializer returns a stable JSON response to the client.

## Dependency rules

The following rules keep the architecture modular as the platform grows:

1. Clients depend on API contracts, never on Django models or PostgreSQL.
2. Service domains depend on shared identity and platform interfaces, not on
   another domain's internal models.
3. Authentication and authorization are centralized in the identity layer.
4. Domain modules own their business rules and persistence models.
5. Cross-cutting integrations such as payments and notifications are accessed
   through service interfaces so providers can change without rewriting
   domain logic.

## Implementation status

| Area | Status |
| --- | --- |
| React web application shell | Present; currently the Vite starter screen |
| Django REST API | Present |
| Custom user model and roles | Present |
| JWT authentication | Present |
| Provider API | Present |
| PostgreSQL configuration | Present |
| AI chat and voice interface | Planned |
| Search and location services | Planned |
| Booking, payments, notifications, and reviews | Planned |
| Shopping, doctor, and mechanic domains | Planned |

The diagram describes the intended platform shape, while this table makes the
distinction between implemented components and planned components explicit.
