# ADR-007: No Authentication in MVP

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2025-06 |

## Context

MilaCart's core value is frictionless collaborative cart sharing. Adding auth (login, OAuth, sessions) significantly increases complexity for an MVP.

## Decision

No user authentication. Carts are created anonymously. The `ownerId` field exists in the schema but is unused by the web app.

Access model:

| URL | Access |
|-----|--------|
| `/carts/{id}` | Anyone with ID can manage (no protection) |
| `/share/{slug}` | Anyone with slug can view |

## Consequences

**Positive:**

- Fastest path to usable product
- No session management, no auth provider setup
- Share links work without accounts

**Negative:**

- Cart IDs are not secret — not suitable for sensitive data
- No per-user cart lists
- `ownerId` field is dead code until auth is added

## Future

When auth is added:

- Set `ownerId` on cart creation
- Filter `GET /api/carts?ownerId=`
- Optionally protect `/carts/{id}` routes

## Related

- [Database — Cart model](../api/database.md)
