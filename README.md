# @diademwom/react-icon-resolver

React components and hooks for rendering [`@diademwom/icon-resolver`](https://github.com/Shalar/icon-resolver)
results. Resolution stays in the core; this package renders each result kind the safe way, in one place.

## Install

Published privately on Verdaccio for now. Add this to your app's `.npmrc` (keep the token in `~/.npmrc`):

```ini
@diademwom:registry=https://registry.example.invalid/
```

```sh
npm install @diademwom/react-icon-resolver @diademwom/icon-resolver
```

React 18.2+ or 19. Both packages are peers, so your app owns the resolver instance and its version.

## Usage

Build the resolver once at startup and provide it:

```tsx
import { IconResolver, getDefaultProviders, RemoteIconSetProvider } from '@diademwom/icon-resolver';
import { IconResolverProvider, Icon } from '@diademwom/react-icon-resolver';

const resolver = new IconResolver({
  providers: [...getDefaultProviders(), new RemoteIconSetProvider({ set: 'mdi' })],
  fallback: 'fa-circle-question',
  cacheUrl: (key) => `/icons/${key}`, // optional: grab-and-cache through your server
});

export function App(): JSX.Element {
  return (
    <IconResolverProvider resolver={resolver}>
      <Icon value={item.icon} context={{ url: item.url }} label={item.name} size={24} />
    </IconResolverProvider>
  );
}
```

`<Icon>` props:

| Prop | Meaning |
|---|---|
| `value` | The icon string, e.g. `mdi-alien`, `favicon`, `:rocket:`. Empty renders nothing |
| `context` | `{ url, seed }`, needed by `favicon` and `generative` |
| `label` | Accessible name. Omit it for decorative icons, which are then `aria-hidden` |
| `size` | Width and height (font size for font and text icons). A number means pixels. Default `1em` |
| `tint` | Colours single-colour **image** icons (cached `mdi-`/`si-` SVGs) with a CSS mask. `true` uses `currentColor` |
| `className`, `style` | Passed to the rendered element |
| `onImageError` | Called when an image, and its `fallbackSrc` if any, fails to load |

How each kind renders:

| Kind | Element |
|---|---|
| `font` | `<i class="…">`. Load Font Awesome Free CSS, or the Pro kit (below) |
| `svg` | `<svg viewBox fill="currentColor">`, with the body only from trusted icon packages or the local generator |
| `image` | `<img loading="lazy" referrerpolicy="no-referrer">`. On error it switches once to `fallbackSrc`. `<img>` never runs scripts inside SVG files. With `tint`, a masked `<span>` instead |
| `text` | `<span>` with the emoji as text |
| `none` | nothing |

Every kind renders on the server (`renderToString`) with no DOM access.

## Hooks and lower-level pieces

- `useIcon(value, context?)` returns the `ResolvedIcon`, memoised on the value, URL and seed.
- `useIconExplanation(value, context?)` returns `{ icon, provider, usedFallback, reason, message }`, for admin forms:

  ```tsx
  const { usedFallback, reason, message } = useIconExplanation(draft.icon, { url: draft.url });
  {usedFallback && <p className="hint">Icon not found ({reason}): {message}</p>}
  ```

- `<ResolvedIconView icon={…} />` renders an icon you already resolved, for example on the server. It needs no provider.
- `useIconResolver()` returns the provider's resolver, and throws a clear error if there's no provider.

## Font Awesome Pro

Validate the licence on the server with the core's `FontAwesomeProvider.create()`, then load the kit in the browser:

```tsx
import { useFontAwesomeKit } from '@diademwom/react-icon-resolver';

useFontAwesomeKit(config.fontAwesomeKitUrl); // e.g. fa.kitScriptUrl from the server
```

The script is added once per page, however many components call the hook. Only
`https://<host>/<10-hex-code>.js` URLs are accepted, and the hook does nothing during server rendering.

## Licence

MIT, © 2026 Shalar (see `LICENSE`).

## Development

```sh
npm run typecheck && npm run lint && npm test   # test builds dist/ first
```
