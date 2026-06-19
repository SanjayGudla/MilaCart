# ADR-010: Fastify over Express

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 2025-06 |

## Context

The API needs a Node.js HTTP framework for REST endpoints, CORS, and plugin registry decoration.

## Decision

Use **Fastify 5** over Express.

## Consequences

**Positive:**

- Higher throughput and lower overhead than Express
- Built-in schema validation ecosystem (JSON Schema / Ajv)
- `decorate()` pattern cleanly attaches `pluginRegistry` to the instance
- First-class TypeScript support

**Negative:**

- Smaller ecosystem than Express
- Team familiarity may vary
- Plugin middleware patterns differ from Express

## Related

- [API reference](../api/index.md)
