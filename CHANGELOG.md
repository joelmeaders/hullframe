# Changelog

## 0.7.3

- ci(release): retry npm verification after publishing

## 0.7.2

- chore(release): test automatic npm publishing

## 0.7.1

- ci(release): publish Hullframe to npm

## 0.7.0

- feat(hullframe): add terminal, productivity and interaction controls
- feat(interaction): add 15 controls and a live Control Console
- ci(release): validate each version in a combined pull request
- docs(storybook): show how to use the controls in HTML, React, Vue and Angular
- test(interaction): cover pointer cancellation, keyboard controls, form data and six palettes

## 0.6.0

- feat(productivity): add 13 productivity components and a Project Manager workspace
- docs(storybook): add productivity guides and examples for HTML, React, Vue and Angular
- fix(docs): serve example pages as UTF-8
- test(productivity): cover keyboard workflows, large lists, typed events and six palettes

## 0.5.1

- perf(package): reduce component and package sizes
- perf(components): bind layout sizes and optional attributes without extra Lit directives
- build(package): compact static styles, JavaScript and metadata and exclude the build report

## 0.5.0

- feat(terminal): add terminal components and the Developer Workbench
- perf(terminal): page large inputs and preserve JSON selection during live updates
- fix(package): isolate the terminal React wrapper from other component imports
- fix(docs): preserve whitespace in multiline framework examples
- test(terminal): cover keyboard controls, motion preferences and live data

## 0.4.1

- fix(a11y): keep text readable throughout entrance animations
- test(layout): measure demo width after the first resize frame

## 0.4.0

- feat(instrumentation): add charts, displays, and an operations center
- perf(instrumentation): reuse chart paths and skip updates to paused event lists
- test(docs): check contrast and browser zoom in groups of up to 30 manuals
- test: check instrument keyboard access, live updates and narrow layouts

## 0.3.1

- fix(layout): align app shell titles and equalize vertical button widths

## 0.3.0

- feat(app): add application layouts, navigation, and action menus
- feat(breadcrumb): let users expand intermediate locations
- docs: show the application components together in Storybook
- test: remove duplicate checks and verify user outcomes across the catalog

## 0.2.0

- feat(button): add hold-to-confirm actions
- test: move the Storybook test server outside the Windows dynamic port range
- docs: map agent tasks to the source, tests, and release guide
- ci: require a changelog entry and a matching version for each update

## 0.1.4

- chore: rename the package to `@joelmeaders/hullframe` and move Storybook to the Hullframe URL

## 0.1.3

- fix: correct Linux accessibility checks for the previous package

## 0.1.2

- ci: update Actions and improve browser failure reports

## 0.1.1

- fix: keep enlarged alert icons visible

## 0.1.0

- ci: add Storybook deployment and package releases
