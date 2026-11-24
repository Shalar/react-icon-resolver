import { IconResolver, getDefaultProviders, RemoteIconSetProvider, CustomProvider } from '@diademwom/icon-resolver';

/** A real resolver from the published core, like an app would build. */
export function makeResolver(options: { readonly cache?: boolean } = {}): IconResolver {
  return new IconResolver({
    providers: [
      new CustomProvider((id) => (id === 'logo' ? '/uploads/logo.png' : null)),
      ...getDefaultProviders(),
      new RemoteIconSetProvider({ set: 'mdi' }),
    ],
    fallback: 'fa-circle-question',
    ...(options.cache === true ? { cacheUrl: (key: string): string => `/icons/${key}` } : {}),
  });
}
