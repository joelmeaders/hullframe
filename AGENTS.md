# Repository instructions

- Do nothing destructive without the user's express written consent. E2E tests may remove their own test data.
- Always apply the Simplified Technical English skill. Do not announce it.
- Place worktrees under `{RepositoryName}-worktrees/{WorktreeName}`.
- Preserve Hullframe's terminal-inspired design, public APIs, and unrelated changes.
- Commit each completed request after its required validation passes. Include only changes for that request.
- Preserve component features. Use size measurements to find unnecessary complexity, not to remove features to meet a fixed budget.
- Keep per-component imports for native elements and React wrappers. Verify retained bundle modules from an installed package, including required component dependencies. A small import must not retain unrelated components.

## Product identity

- Use Hullframe for the product name and `@joelmeaders/hullframe` for package imports.
- Preserve public `t-*` element and event names, `T*` component and React wrapper names, `--t-*` CSS properties, and `.t-*` classes. Keep compatibility aliases when renaming other public symbols.
- Use the Hullframe repository and GitHub Pages URLs in documentation and package metadata.

## Accessibility is a requirement

Target WCAG 2.2 Level AA for the component library and its examples. Accessibility fixes take priority over new components.
Include accessibility in implementation, stories, tests, documentation, and review. Do not defer it to a final audit.

Read the [component review rules](docs/accessibility.md#component-review-rules) before changing controls, styles, examples, or tests. Apply all relevant rules. Record manual evidence and gaps in that guide.

## Work and verification

- Start with `git status --short`. Keep unrelated edits. Read the readable-code skill before editing code. Test public behavior. Avoid new layers and extra documentation unless the task needs them.
- Use Node 24.15 or newer within Node 24. On a fresh checkout run `npm ci`, `npx playwright install`, then `npm run build`.
- Edit Lit elements in `src/components` and shared behavior in `src/internal`. Check [framework integration](docs/frameworks.md) for adapters. Do not edit generated output in `dist` or `storybook-static`.
- Add browser regressions in `tests` and examples in `stories`. Run `npx playwright test tests/<name>.spec.ts`, `npm run test:a11y`, and `npm run test:stories`.
- Follow [release preparation](docs/releasing.md#record-each-update) for every PR. Update the changelog and both version files. Use a Conventional Commit subject for the squash merge.
- Run `npm run check` before handoff. Report failures and checks you could not run. Do not publish or push a tag unless asked.

## Documentation is part of each component

- Use Storybook as the component documentation entry point. Do not add a second documentation system without a demonstrated need.
- Each component needs a guide in `.storybook/docs/catalog.ts`: purpose, usage, a complete example, events or form behavior, and accessibility guidance. Keep one example recipe and generate the HTML/JS/CSS, Angular, Vue, and React versions from it.
- Document public slots, events, CSS parts, and component CSS properties in source JSDoc. Keep private implementation details out of the published manifest.
- Give each custom event a typed `@fires {CustomEvent<Payload>}` annotation. Use `CustomEvent<null>` for no payload. Generate manifest and React handler types from the same declaration. Keep payload type regressions in the installed-package check.
- Keep project setup and icon-provider instructions in the shared Markdown guides. Storybook must display those guides where users need them, including icon registration and imports on both icon component pages.
- Preserve the global framework selector across component navigation. Clearly distinguish framework integration code from the shared Web Component preview.
- Run `npm run test:docs` after the package build. It compiles and renders all framework examples. Built Storybook documentation, switcher, accessibility, and reflow checks run in `npm run test:production` and the full check.

## References

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- [Project accessibility evidence and manual checks](docs/accessibility.md)
