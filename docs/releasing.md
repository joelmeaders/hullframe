# Release preparation

The [GitHub repository](https://github.com/joelmeaders/hullframe) is public. Hullframe uses the [MIT License](../LICENSE). Third-party assets retain their own terms in [icon credits](icons.md).
The package name is `@joelmeaders/hullframe`. Version tags publish to npm after CI passes.

## Hullframe publication

Hullframe replaces the Terminal Kit and Terminal UI product names. The package name changes from `@joelmeaders/terminalui` to `@joelmeaders/hullframe`, and the preferred standalone browser bundle changes from `dist/terminal.js` to `dist/hullframe.js`. The build also retains the previous standalone filename for compatibility. Public `t-*` APIs remain unchanged. See the [migration notes](https://github.com/joelmeaders/hullframe#migrating-to-hullframe) for the new framework helper names and their compatibility aliases.

## Record each update

Treat one squash merge into main as one update. A source version does not publish a package. After the first npm release, a version tag starts publication.

1. Write a [Conventional Commit](https://www.conventionalcommits.org/en/v1.0.0/) subject for the PR title and squash commit. Use `type(scope): summary`. The scope is optional. Mark breaking changes with `!` before the colon.
2. Apply [Semantic Versioning](https://semver.org/). Use a major bump for breaking changes, even before 1.0. Use a minor bump for `feat`. Use a patch bump for `fix`, `perf`, `docs`, `test`, `ci`, `build`, `chore`, `refactor`, `style`, or `revert`. Lead with the largest bump.
3. Run `npm version minor --no-git-tag-version` for a feature. Use `major` or `patch` for other changes. Commit both version files.
4. Add a section such as `## 0.2.0` at the top of the [changelog](../CHANGELOG.md). Copy the title into the first bullet. Add one subject per extra bullet. Keep earlier sections intact.
5. If a PR combines several updates, keep each version in its own section. CI checks each version in order from the base version. The newest section must start with the PR title.
6. Update the branch if main advances. Check the version again. Squash with the PR title. CI checks the PR against its base and the merged commit against its parent. A failed check blocks deployment and publication.

## Local verification

Use Node 24.15 or newer within Node 24, Node 22.22.3 or newer within Node 22, or Node 26.
The Angular build uses TypeScript 6.0 and Angular compiler 22.1.

1. Run `npm ci`.
2. Run `npx playwright install`.
3. Run `npm run build` to create ESM, declarations, themes, standalone code, metadata, and adapters.
4. Run `npm run check` for formatting, types, browser behavior, stories, production visuals, size, and package checks.
5. Inspect the generated artifact with `npm pack --dry-run`.
6. Run `npm pack` to create a local installable tarball.

The external package test installs the tarball outside this repository. It verifies the license, all component exports, and strict NodeNext type resolution.
It also verifies all 121 React wrapper subpaths, their compatibility with the existing barrel, and retained bundle modules and required dependency closures for every native and React component, including named imports from the React barrel. It tests optional adapter imports, compiles an Angular AOT consumer, and checks standalone browser registration.
The test preserves its temporary consumer path in the output for inspection.

The runtime package depends only on Lit. Framework peers are optional and remain outside the core and standalone bundles.
The standalone bundle includes Lit. Report the complete catalog size without a fixed ceiling. Preserve features and use measurements to find unnecessary code.
The gzip limits are 9,300 bytes for the button, 9,900 bytes for the React button, and 10,500 bytes for the three form controls. The button limits include hold confirmation. React measurements exclude the React runtime.
These budgets exclude theme CSS and fonts. Run `npm run size` for current measurements.

## CI

Linux CI runs Oxlint, Prettier, types, behavior in three browsers, Storybook interactions, package installation, size, and site builds. Run `npm run lint` and `npm run format:check` locally for the same lint and format checks.
Windows CI runs component visual checks in all three browsers and production screenshot comparisons against Windows baselines.
Do not regenerate baselines to hide a defect. Review intended visual changes before accepting new images.
On `main`, all browser jobs and the Windows job must pass before the built Storybook deploys to [GitHub Pages](https://joelmeaders.github.io/hullframe/). Pull requests run the checks without publishing.

## Publish a version with GitHub Actions

1. Follow the update steps above.
2. Run `npm run check` and inspect `npm pack --dry-run`.
3. Commit the version change and merge it into `main`.
4. Create and push a new tag named `v<version>` that matches the package version.

The tag workflow runs all checks again. The publish job checks that the tag matches the package version and belongs to `main` history. It then builds and publishes to npm with OpenID Connect (OIDC).

For the first release, run `npm publish --ignore-scripts` from the verified build with an npm account that owns the scope. Before the first tag release, configure a [trusted publisher](https://docs.npmjs.com/trusted-publishers/) in the npm package settings. Select GitHub Actions, owner `joelmeaders`, repository `hullframe`, and workflow `check.yml`. Allow `npm publish`. Use a new version for the next tag.

Publish each version only once. To release another change, increase the version and create a new tag. See [framework setup](frameworks.md).
