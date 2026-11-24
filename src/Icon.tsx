import type { ReactElement } from 'react';
import type { IconContext } from '@diademwom/icon-resolver';
import { useIcon } from './context.js';
import { ResolvedIconView, type IconDisplayProps } from './ResolvedIconView.js';

export interface IconProps extends IconDisplayProps {
  /** Icon string as an admin typed it, e.g. `mdi-alien`, `favicon`, `:rocket:`. Empty renders nothing. */
  readonly value: string | null | undefined;
  /** Item details for `favicon` and `generative`, e.g. `{ url: item.url }`. */
  readonly context?: IconContext;
}

/** Resolves an icon string with the provider's resolver and renders it. */
export function Icon({ value, context, ...display }: IconProps): ReactElement | null {
  const icon = useIcon(value, context);
  return <ResolvedIconView icon={icon} {...display} />;
}
