Overview
- React adapter for @diademwom/icon-resolver: a provider, the <Icon> and <ResolvedIconView> components, and hooks.

Conventions
- Resolution logic stays in @diademwom/icon-resolver; this package only renders ResolvedIcon results.
- No runtime dependencies. React and the core are peer dependencies.
- Render every ResolvedIcon kind exhaustively (assertNever). Images only via <img> or a CSS mask, and svg bodies only from the core.
- Components must render on the server: DOM access only inside effects or event handlers.
- Strict TypeScript, no `any`, explicit return types. Lint: typescript-eslint strictTypeChecked plus react-hooks.

File Index
- src/context.tsx: IconResolverProvider, useIconResolver, useIcon, useIconExplanation
- src/Icon.tsx: <Icon value> component (resolves via the provider)
- src/ResolvedIconView.tsx: Renders a ResolvedIcon (font, svg, image with fallbackSrc or tint mask, text, none)
- src/useFontAwesomeKit.ts: Loads a Font Awesome kit script once per page
- src/index.ts: Public exports
- test/: vitest + jsdom + Testing Library suites, using the real published core
- package.json / tsconfig*.json / eslint.config.js / vitest.config.ts: tooling; published publicly to npmjs (publishConfig access: public)
- .github/workflows: CI (Node 22 and 24) and release (npm trusted publishing on v* tags)
- CHANGELOG.md: release notes
- LICENSE: MIT, © Shalar

Last Updated: 2026-11-24
