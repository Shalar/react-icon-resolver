import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import type { ReactElement, ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ResolvedIcon } from '@diademwom/icon-resolver';
import { Icon, IconResolverProvider, ResolvedIconView, useIcon, useIconExplanation, useFontAwesomeKit } from '../src/index.js';
import { resetFontAwesomeKitsForTests } from '../src/useFontAwesomeKit.js';
import { makeResolver } from './setup.js';

afterEach(() => {
  cleanup();
  resetFontAwesomeKitsForTests();
  document.head.innerHTML = '';
});

const resolver = makeResolver();
function withResolver({ children }: { readonly children?: ReactNode }): ReactElement {
  return <IconResolverProvider resolver={resolver}>{children}</IconResolverProvider>;
}
function renderIcon(element: ReactElement): HTMLElement {
  return render(element, { wrapper: withResolver }).container;
}

describe('<Icon> with the real resolver', () => {
  it('font: Font Awesome classes merged with className', () => {
    const el = renderIcon(<Icon value="fab fa-github" className="big" />).querySelector('i');
    expect(el?.className).toBe('fab fa-github big');
    expect(el?.getAttribute('aria-hidden')).toBe('true');
  });

  it('svg: inline body with viewBox, sized', () => {
    const svg = renderIcon(<Icon value="generative" context={{ seed: 'nas' }} size={32} />).querySelector('svg');
    expect(svg?.getAttribute('viewBox')).toBe('0 0 5 5');
    expect(svg?.getAttribute('width')).toBe('32');
    expect(svg?.innerHTML).toMatch(/^<path fill="hsl\(/);
  });

  it('image: <img> with lazy loading and no referrer', () => {
    const img = renderIcon(<Icon value="custom:logo" label="Logo" />).querySelector('img');
    expect(img?.getAttribute('src')).toBe('/uploads/logo.png');
    expect(img?.getAttribute('alt')).toBe('Logo');
    expect(img?.getAttribute('loading')).toBe('lazy');
    expect(img?.getAttribute('referrerpolicy')).toBe('no-referrer');
  });

  it('text: emoji as a text node', () => {
    renderIcon(<Icon value="U+1F680" label="Rocket" />);
    expect(screen.getByRole('img', { name: 'Rocket' }).textContent).toBe('🚀');
  });

  it('none: empty values render nothing', () => {
    for (const value of ['', '   ', null, undefined]) {
      expect(renderIcon(<Icon value={value} />).innerHTML).toBe('');
    }
  });

  it('unknown strings render the configured fallback', () => {
    expect(renderIcon(<Icon value="definitely nonsense" />).querySelector('i')?.className).toBe('fas fa-circle-question');
  });

  it('favicon uses the item URL from context', () => {
    const img = renderIcon(<Icon value="favicon" context={{ url: 'https://nas.lan:5000/x' }} />).querySelector('img');
    expect(img?.getAttribute('src')).toBe('https://nas.lan:5000/favicon.ico');
  });

  it('cacheUrl routes images to the app', () => {
    const cached = makeResolver({ cache: true });
    const { container } = render(<IconResolverProvider resolver={cached}><Icon value="hl-plex" /></IconResolverProvider>);
    expect(container.querySelector('img')?.getAttribute('src')).toBe('/icons/hl/plex');
  });

  it('throws a clear error without a provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Icon value="fa-rocket" />)).toThrow(/IconResolverProvider/);
  });
});

describe('<ResolvedIconView>', () => {
  const image: ResolvedIcon = { kind: 'image', src: 'https://cdn.example/a.svg', fallbackSrc: 'https://cdn.example/a.png' };

  it('switches to fallbackSrc once, then reports the error', () => {
    const onImageError = vi.fn();
    const { container } = render(<ResolvedIconView icon={image} onImageError={onImageError} />);
    const img = container.querySelector('img');
    if (img === null) throw new Error('no img');
    fireEvent.error(img);
    expect(img.getAttribute('src')).toBe('https://cdn.example/a.png');
    expect(onImageError).not.toHaveBeenCalled();
    fireEvent.error(img);
    expect(img.getAttribute('src')).toBe('https://cdn.example/a.png');
    expect(onImageError).toHaveBeenCalledTimes(1);
  });

  it('a new icon resets a previous failure', () => {
    const { container, rerender } = render(<ResolvedIconView icon={image} />);
    const first = container.querySelector('img');
    if (first === null) throw new Error('no img');
    fireEvent.error(first);
    rerender(<ResolvedIconView icon={{ kind: 'image', src: 'https://cdn.example/b.svg' }} />);
    expect(container.querySelector('img')?.getAttribute('src')).toBe('https://cdn.example/b.svg');
  });

  it('without fallbackSrc, reports the first error', () => {
    const onImageError = vi.fn();
    const { container } = render(<ResolvedIconView icon={{ kind: 'image', src: '/x.png' }} onImageError={onImageError} />);
    const img = container.querySelector('img');
    if (img === null) throw new Error('no img');
    fireEvent.error(img);
    expect(onImageError).toHaveBeenCalledTimes(1);
  });

  it('tint paints through a CSS mask with a quoted URL', () => {
    const tricky: ResolvedIcon = { kind: 'image', src: "/icons/mdi/a\") , url(\"https://evil.example/x.svg" };
    const { container } = render(<ResolvedIconView icon={tricky} tint="#f80" size={24} label="Alien" />);
    const span = container.querySelector('span');
    expect(span?.getAttribute('role')).toBe('img');
    expect(span?.getAttribute('aria-label')).toBe('Alien');
    expect(span?.style.backgroundColor).toBe('rgb(255, 136, 0)');
    const mask = span?.getAttribute('style') ?? '';
    // The whole src is one CSS string; the injected url( stays inside the quotes.
    expect(mask).toContain(JSON.stringify(tricky.src));
    expect(container.querySelector('img')).toBeNull();
  });

  it('tint={true} uses currentColor', () => {
    const { container } = render(<ResolvedIconView icon={image} tint />);
    expect(container.querySelector('span')?.style.backgroundColor).toBe('currentcolor');
  });

  it('decorative by default, labelled when asked', () => {
    const font: ResolvedIcon = { kind: 'font', className: 'fas fa-bolt' };
    expect(render(<ResolvedIconView icon={font} />).container.querySelector('i')?.getAttribute('aria-hidden')).toBe('true');
    render(<ResolvedIconView icon={font} label="Power" />);
    expect(screen.getByRole('img', { name: 'Power' }).tagName).toBe('I');
  });

  it('string sizes apply as CSS, number sizes as attributes', () => {
    const { container } = render(<ResolvedIconView icon={{ kind: 'image', src: '/a.png' }} size="2rem" />);
    const img = container.querySelector('img');
    expect(img?.style.width).toBe('2rem');
    expect(img?.hasAttribute('width')).toBe(false);
  });
});

describe('hooks', () => {
  it('useIcon is stable for equal inputs and updates when they change', () => {
    const { result, rerender } = renderHook(({ value, url }: { value: string; url: string }) => useIcon(value, { url }), {
      wrapper: withResolver,
      initialProps: { value: 'favicon', url: 'https://a.example' },
    });
    const first = result.current;
    rerender({ value: 'favicon', url: 'https://a.example' });
    expect(result.current).toBe(first);
    rerender({ value: 'favicon', url: 'https://b.example' });
    expect(result.current).not.toBe(first);
    expect(result.current).toMatchObject({ kind: 'image', src: 'https://b.example/favicon.ico' });
  });

  it('useIconExplanation reports why a fallback was used', () => {
    const { result } = renderHook(() => useIconExplanation('mdi-../x'), { wrapper: withResolver });
    expect(result.current).toMatchObject({ usedFallback: true, reason: 'unsafe' });
  });
});

describe('useFontAwesomeKit', () => {
  const kit = 'https://kit.fontawesome.com/13014ae648.js';

  function Kit({ url }: { readonly url: string | undefined }): null {
    useFontAwesomeKit(url);
    return null;
  }

  it('adds the kit script once, however many components ask', () => {
    render(<><Kit url={kit} /><Kit url={kit} /></>);
    const scripts = document.head.querySelectorAll('script');
    expect(scripts).toHaveLength(1);
    expect(scripts[0]?.getAttribute('src')).toBe(kit);
    expect(scripts[0]?.getAttribute('crossorigin')).toBe('anonymous');
  });

  it('ignores missing and non-kit URLs', () => {
    act(() => {
      render(<><Kit url={undefined} /><Kit url="http://kit.fontawesome.com/13014ae648.js" /><Kit url="https://evil.example/x.js" /><Kit url="javascript:alert(1)" /></>);
    });
    expect(document.head.querySelectorAll('script')).toHaveLength(0);
  });
});

describe('server rendering', () => {
  it('renders every kind to HTML without touching the DOM', () => {
    const html = renderToString(
      <IconResolverProvider resolver={resolver}>
        <Icon value="fa-rocket" />
        <Icon value="generative" context={{ seed: 's' }} />
        <Icon value="custom:logo" />
        <Icon value=":rocket:" />
        <Icon value="" />
      </IconResolverProvider>,
    );
    expect(html).toContain('class="fas fa-rocket"');
    expect(html).toContain('<svg');
    expect(html).toContain('src="/uploads/logo.png"');
    expect(html).toContain('fa-circle-question'); // :rocket: without shortcode data falls back
  });
});
