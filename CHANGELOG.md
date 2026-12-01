# Changelog

## 0.2.2

- First release published from GitHub Actions with npm trusted publishing (provenance attached).
- The development lockfile resolves @diademwom/icon-resolver from npmjs. No code changes.

## 0.2.1

First public release on npmjs.

- `publishConfig` no longer points at a private registry; the package is published with `access: public`.
- Declares `engines.node >=22`, and adds a changelog, keywords, homepage and issue links.
- Tested against `@diademwom/icon-resolver` 0.3.3 from npmjs.

## 0.2.0

- Rewritten for `@diademwom/icon-resolver` 0.3: `IconResolverProvider`, `useIcon`, `useIconExplanation`, `<Icon>`, `ResolvedIconView` and `useFontAwesomeKit`.
