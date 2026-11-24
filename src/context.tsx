import { createContext, useContext, useMemo, type ReactElement, type ReactNode } from 'react';
import type { IconContext, IconExplanation, IconResolver, ResolvedIcon } from '@diademwom/icon-resolver';

const ResolverContext = createContext<IconResolver | null>(null);

export interface IconResolverProviderProps {
  /** Build it once at app startup; changing it re-resolves every icon below. */
  readonly resolver: IconResolver;
  readonly children?: ReactNode;
}

/** Supplies the app's IconResolver to `<Icon>`, `useIcon` and `useIconExplanation`. */
export function IconResolverProvider({ resolver, children }: IconResolverProviderProps): ReactElement {
  return <ResolverContext.Provider value={resolver}>{children}</ResolverContext.Provider>;
}

/** The resolver from the nearest IconResolverProvider. Throws a clear error if there is none. */
export function useIconResolver(): IconResolver {
  const resolver = useContext(ResolverContext);
  if (resolver === null) {
    throw new Error('No IconResolver found: wrap your app in <IconResolverProvider resolver={...}>.');
  }
  return resolver;
}

/** Explains how a value resolved, including why a fallback was used. For admin forms. */
export function useIconExplanation(value: string | null | undefined, context?: IconContext): IconExplanation {
  const resolver = useIconResolver();
  const url = context?.url;
  const seed = context?.seed;
  return useMemo(() => {
    const ctx: IconContext = { ...(url === undefined ? {} : { url }), ...(seed === undefined ? {} : { seed }) };
    return resolver.explain(value, ctx);
  }, [resolver, value, url, seed]);
}

/** Resolves a value to an icon. Stable across renders while the inputs are unchanged. */
export function useIcon(value: string | null | undefined, context?: IconContext): ResolvedIcon {
  return useIconExplanation(value, context).icon;
}
