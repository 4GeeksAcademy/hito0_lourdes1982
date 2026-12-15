# `uis` folder

This folder contains the company's user-facing applications. Each application has its own scope and README; this is the catalogue and shared placement guidance.

## Applications

- [`website/`](./website/): Brasaland's public-facing static website. See its [README](./website/README.md) for pages, behavior, validation, and local run instructions.
- [`talent-pipeline-tracker/`](./talent-pipeline-tracker/): the existing Next.js App Router application for the People & Talent candidate-management exercise. See its [README](./talent-pipeline-tracker/README.md) and the [functional briefing](../BRIEFING-people%26talent.es.md).

## Placement

Put user interfaces in `uis/`, organized by application concern. The `backoffice` location mentioned in older template guidance is a general example, not an existing application or a requirement to create another one. The Talent Pipeline Tracker remains in its existing application directory; do not duplicate its configuration in a new frontend.

Each application README should identify its purpose, technology, commands, relevant API or data dependencies, and links to authoritative requirements. Repository-wide structure and document relationships are indexed in the [root README](../README.md).

> _Spanish version: [README.es.md](./README.es.md)._
