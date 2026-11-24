import { useState, type CSSProperties, type ReactElement } from 'react';
import type { ResolvedIcon } from '@diademwom/icon-resolver';

export interface IconDisplayProps {
  /** Accessible name. Omit for decorative icons, which are then hidden from assistive tech. */
  readonly label?: string;
  /** Width and height (font size for font and text icons). Numbers are pixels. Defaults to 1em. */
  readonly size?: number | string;
  readonly className?: string;
  readonly style?: CSSProperties;
  /**
   * Colour single-colour image icons (e.g. cached mdi-/si- SVGs) with a CSS mask. `true` uses
   * `currentColor`. Only affects `image` icons; `svg` and `font` icons already follow `color`.
   */
  readonly tint?: boolean | string;
  /** Called when an image icon (and its fallbackSrc, if any) fails to load. */
  readonly onImageError?: () => void;
}

export interface ResolvedIconViewProps extends IconDisplayProps {
  readonly icon: ResolvedIcon;
}

type A11y =
  | { readonly role: 'img'; readonly 'aria-label': string }
  | { readonly 'aria-hidden': true };

function accessibility(label: string | undefined): A11y {
  return label === undefined || label === '' ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label };
}

function dimension(size: number | string | undefined): string | number {
  return size ?? '1em';
}

function assertNever(value: never): never {
  throw new Error(`Unhandled icon kind: ${JSON.stringify(value)}`);
}

/** Renders an already-resolved icon. Needs no provider. */
export function ResolvedIconView(props: ResolvedIconViewProps): ReactElement | null {
  const { icon, label, size, className, style } = props;
  const a11y = accessibility(label);
  switch (icon.kind) {
    case 'font':
      return <i className={className === undefined ? icon.className : `${icon.className} ${className}`} style={{ fontSize: size, ...style }} {...a11y} />;
    case 'svg': {
      const dim = dimension(size);
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox={icon.viewBox}
          width={dim}
          height={dim}
          fill="currentColor"
          focusable="false"
          className={className}
          style={style}
          {...a11y}
          // Safe: svg bodies come only from trusted icon packages or the local generator, never from user input.
          dangerouslySetInnerHTML={{ __html: icon.body }}
        />
      );
    }
    case 'image':
      return props.tint === undefined || props.tint === false
        ? <ImageIcon {...props} src={icon.src} fallbackSrc={icon.fallbackSrc} />
        : <MaskIcon {...props} src={icon.src} color={props.tint === true ? 'currentColor' : props.tint} />;
    case 'text':
      return <span className={className} style={{ fontSize: size, lineHeight: 1, ...style }} {...a11y}>{icon.text}</span>;
    case 'none':
      return null;
    default:
      return assertNever(icon);
  }
}

interface ImageIconProps extends IconDisplayProps {
  readonly src: string;
  readonly fallbackSrc: string | undefined;
}

/** `<img>` (which never runs scripts inside SVG files), switching once to `fallbackSrc` on error. */
function ImageIcon(props: ImageIconProps): ReactElement {
  // Remount when the source changes so a previous failure doesn't stick.
  return <ImageIconInner key={`${props.src}\n${props.fallbackSrc ?? ''}`} {...props} />;
}

function ImageIconInner({ src, fallbackSrc, label, size, className, style, onImageError }: ImageIconProps): ReactElement {
  const [current, setCurrent] = useState(src);
  const dim = dimension(size);
  const handleError = (): void => {
    if (fallbackSrc !== undefined && current !== fallbackSrc) {
      setCurrent(fallbackSrc);
    } else {
      onImageError?.();
    }
  };
  return (
    <img
      src={current}
      alt={label ?? ''}
      {...(label === undefined || label === '' ? { 'aria-hidden': true } : {})}
      width={typeof dim === 'number' ? dim : undefined}
      height={typeof dim === 'number' ? dim : undefined}
      className={className}
      style={{ ...(typeof dim === 'number' ? {} : { width: dim, height: dim }), objectFit: 'contain', ...style }}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={handleError}
    />
  );
}

interface MaskIconProps extends IconDisplayProps {
  readonly src: string;
  readonly color: string;
}

/** Paints `color` through the image's shape. The URL is quoted as a CSS string, so it can't break out. */
function MaskIcon({ src, color, label, size, className, style }: MaskIconProps): ReactElement {
  const dim = dimension(size);
  const mask = `url(${JSON.stringify(src)}) center / contain no-repeat`;
  return (
    <span
      className={className}
      style={{ display: 'inline-block', width: dim, height: dim, backgroundColor: color, mask, WebkitMask: mask, ...style }}
      {...accessibility(label)}
    />
  );
}
