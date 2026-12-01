# Project memory

## Product intent & audience

- **LKstore** — an online store web application built with Vite + React.
- Likely e-commerce oriented; homepage includes a brand introduction section.

## Brand personality & voice

- Brand name displayed as plain text: "LKstore".
- Text-only branding preferred over brand image (image explicitly removed).

## Visual design & UX direction

- Shared header and footer components with text-based "LKstore" link.
- Homepage retains brand introduction copy without imagery.
- Stack: JSX + Tailwind CSS, React hooks, Lucide React icons.
- Imports use `@/` path alias (maps to `src/`).
- A shared branding file/component centralizes header/footer brand presentation.

## Decisions, constraints & rationale

- Brand image removed from homepage and shared header/footer per user request; kept text name and intro copy.
- No extra UI/icon packages beyond Lucide React unless explicitly requested.
- Build verified clean after image removal.

## Open questions & assumptions

- Store product category/catalog scope is unspecified.
- Full page inventory beyond homepage unknown.
- Brand color palette and typography not yet established or inferred.