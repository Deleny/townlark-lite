/**
 * A close likeness of the iOS 26 tab bar for browsers, which have no Liquid Glass of their own.
 *
 * Press and hold, then slide: the marker lifts into a lens that follows the finger, and only what is inside it takes the
 * theme color. The lens holds a second, tinted copy of the icons, lined up with the plain ones, and an SVG filter bends
 * that copy at the rim. `backdrop-filter: url()` would be shorter, but only Chrome draws it, and Safari matters most here.
 *
 * Two rules keep Safari happy: nothing inside the filter may be moved with a transform, and the lens sits on whole pixels.
 */
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

import * as lens from '@/lib/lens';
import { barGap } from '@/lib/useBarSpace';
import { useApp } from '@/state/AppState';

import { GLASS_CSS, glassColors } from './glassStyles';
import { TABS } from './tabs';
import { Icon } from './ui';

const ZOOM = 1.12;
const EDGE = 16; // spare room around the lens picture, for when it stretches
const RIM = 18; // how wide the bent rim is, in pixels
const BEND = 10; // twice the largest shift at the very edge, in pixels
const FRINGE = [1, 1.08, 1.16]; // red, green and blue bend a little differently, like in real glass
const MAX_BAR = 420;

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function GlassTabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { theme, t } = useApp();
  const id = `lens${useId().replace(/[^\w]/g, '')}`;
  const tabs = TABS.map((tab) => ({ ...tab, route: state.routes.find((route) => route.name === tab.name) }));
  const count = tabs.length;
  const active = Math.max(0, tabs.findIndex((tab) => tab.route?.key === state.routes[state.index]?.key));

  const go = (index: number) => {
    const route = tabs[index]?.route;
    if (!route) return;
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (index !== active && !event.defaultPrevented) navigateToTab(route.key);
  };

  const dock = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const edge = useRef<HTMLDivElement>(null);
  const plain = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const rest = useRef<HTMLDivElement>(null);
  const bent = useRef<HTMLDivElement>(null);
  const tinted = useRef<HTMLDivElement>(null);
  const rim = useRef<HTMLDivElement>(null);
  const filter = useRef<SVGFilterElement>(null);
  const [width, setWidth] = useState(0);

  // Everything that changes on every frame lives here, outside React.
  const move = useRef({ x: { at: 0, speed: 0 }, lift: { at: 0, speed: 0 }, to: 0, held: false, frame: 0, last: 0, next: -1, touched: -1000 });
  const latest = useRef({ go, active });
  useEffect(() => {
    latest.current = { go, active };
  });

  useLayoutEffect(() => {
    const element = dock.current;
    if (!element) return;
    const measure = () => setWidth(Math.round(Math.min(MAX_BAR, element.clientWidth - 40)));
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(element);
    return () => watcher.disconnect();
  }, []);

  const big = lens.lifted(width || 300, count);
  const picture = { width: Math.round((big.width + EDGE) / ZOOM / 2) * 2, height: Math.round((big.height + EDGE) / ZOOM / 2) * 2 };

  const draw = () => {
    const { x, lift } = move.current;
    if (!width || !glass.current || !rim.current || !plain.current || !bent.current || !tinted.current || !rest.current || !bar.current) return;
    const up = Math.max(0, lift.at);
    const size = lens.lensSize(lift.at, x.speed, width, count);
    const center = Math.round(x.at);
    const box = { width: Math.round(size.width / 2) * 2, height: Math.round(size.height / 2) * 2 };
    for (const element of [glass.current, rim.current]) {
      element.style.left = `${center - box.width / 2}px`;
      element.style.top = `${(lens.BAR_HEIGHT - box.height) / 2}px`;
      element.style.width = `${box.width}px`;
      element.style.height = `${box.height}px`;
      element.style.borderRadius = `${Math.min(box.width, box.height) / 2}px`;
    }
    const clip = `path(evenodd, "${lens.outsideLens(center, lens.BAR_HEIGHT / 2, box, width)}")`;
    plain.current.style.clipPath = clip;
    if (edge.current) edge.current.style.clipPath = clip;
    tinted.current.style.left = `${picture.width / 2 - center}px`;
    tinted.current.style.top = `${(picture.height - lens.BAR_HEIGHT) / 2}px`;
    bent.current.style.transform = `scale(${1 + (ZOOM - 1) * up})`;
    // At rest there is no filter at all, so the text is as sharp as the rest of the page.
    bent.current.style.filter = up > 0.02 ? `url(#${id})` : 'none';
    filter.current?.querySelectorAll('feDisplacementMap').forEach((node, i) => {
      node.setAttribute('scale', String(Math.min(1.1, up) * BEND * (FRINGE[i] ?? 1)));
    });
    rest.current.style.opacity = String(Math.max(0, 1 - up * 1.4));
    rim.current.style.opacity = String(Math.min(1, up * 1.4));
    bar.current.style.transform = `scale(${1 + 0.022 * up})`;
  };

  const tick = (now: number) => {
    const m = move.current;
    const seconds = Math.min(0.032, Math.max(0.001, (now - m.last) / 1000));
    m.last = now;
    if (calm()) {
      m.x = { at: m.to, speed: 0 };
      m.lift = { at: m.held ? 1 : 0, speed: 0 };
    } else {
      m.x = lens.spring(m.x, m.to, seconds, m.held ? 1100 : 420, m.held ? 1 : 0.86);
      const near = Math.abs(m.x.at - m.to) < lens.itemWidth(width, count) * 0.4;
      m.lift = lens.spring(m.lift, m.held || !near ? 1 : 0, seconds, m.held ? 520 : 380, m.held ? 0.72 : 0.9);
    }
    const still = Math.abs(m.x.at - m.to) < 0.4 && Math.abs(m.x.speed) < 6;
    // Like on the iPhone, the page changes once the lens has landed.
    if (!m.held && m.next >= 0 && Math.abs(m.x.at - m.to) < 2) {
      const next = m.next;
      m.next = -1;
      latest.current.go(next);
    }
    const settled = still && Math.abs(m.lift.at - (m.held ? 1 : 0)) < 0.004 && Math.abs(m.lift.speed) < 0.05;
    if (settled) {
      m.x = { at: m.to, speed: 0 };
      m.lift = { at: m.held ? 1 : 0, speed: 0 };
    }
    draw();
    m.frame = settled ? 0 : requestAnimationFrame(tick);
  };
  const start = () => {
    const m = move.current;
    if (m.frame) return;
    m.last = performance.now();
    m.frame = requestAnimationFrame(tick);
  };

  // A new width or number of tabs: draw a new lens picture and put the marker in its place.
  useLayoutEffect(() => {
    if (!width) return;
    const canvas = document.createElement('canvas');
    canvas.width = picture.width;
    canvas.height = picture.height;
    const map = lens.lensMap(picture, { width: big.width / ZOOM, height: big.height / ZOOM }, RIM);
    canvas.getContext('2d')?.putImageData(new ImageData(map, picture.width, picture.height), 0, 0);
    filter.current?.querySelector('feImage')?.setAttribute('href', canvas.toDataURL());
    const m = move.current;
    m.to = lens.centerOf(latest.current.active, width, count);
    m.x = { at: m.to, speed: 0 };
    const hold = /[?&]lens=([\d.]+)/.exec(location.search); // TEMPORARY
    if (hold) { m.held = true; m.to = lens.centerOf(Number(hold[1]), width, count); start(); } // TEMPORARY
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, count]);

  // The page changed in some other way, such as a button on the home screen.
  useEffect(() => {
    const m = move.current;
    if (!width || m.held || m.next >= 0) return;
    m.to = lens.centerOf(active, width, count);
    start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useEffect(() => () => {
    cancelAnimationFrame(move.current.frame);
    move.current.frame = 0;
  }, []);

  const place = (event: PointerEvent) => {
    const box = bar.current!.getBoundingClientRect();
    return ((event.clientX - box.left) / box.width) * width;
  };
  const press = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !event.isPrimary || !width) return;
    const m = move.current;
    event.currentTarget.setPointerCapture(event.pointerId);
    m.held = true;
    m.next = -1;
    m.to = lens.clampX(place(event), width, count);
    start();
  };
  const slide = (event: PointerEvent) => {
    if (!move.current.held || !event.isPrimary) return;
    move.current.to = lens.clampX(place(event), width, count);
    start();
  };
  const release = (event: PointerEvent, cancelled = false) => {
    const m = move.current;
    if (!m.held || !event.isPrimary) return;
    const index = cancelled ? active : lens.indexAt(place(event), width, count);
    m.held = false;
    m.touched = performance.now();
    m.to = lens.centerOf(index, width, count);
    m.next = cancelled ? -1 : index;
    start();
  };
  // A click with no press before it comes from a keyboard or a screen reader.
  const click = (index: number) => {
    if (performance.now() - move.current.touched > 700) go(index);
  };
  const keys = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const by = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!by) return;
    event.preventDefault();
    const other = event.currentTarget.parentElement?.children[(index + by + count) % count];
    if (other instanceof HTMLElement) other.focus();
  };

  const items = (color: string) =>
    tabs.map((tab) => (
      <div key={tab.name} className="tl-item" style={{ color }}>
        <Icon name={tab.icon} size={25} color={color} />
        <span>{t(tab.label)}</span>
      </div>
    ));

  return (
    <div ref={dock} className="tl-dock" style={{ ...glassColors(theme), height: lens.BAR_HEIGHT + barGap(insets.bottom) + 18 }}>
      <style href="townlark-glass" precedence="default">{GLASS_CSS}</style>
      <svg width="0" height="0" aria-hidden style={{ position: 'absolute' }}>
        <filter
          ref={filter} id={id} x="0" y="0" width={picture.width} height={picture.height}
          filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feImage x="0" y="0" width={picture.width} height={picture.height} preserveAspectRatio="none" result="map" />
          {['1 0 0 0 0 0 0 0 0 0 0 0 0 0 0', '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0', '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0'].flatMap((only, i) => [
            <feDisplacementMap key={`d${i}`} in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G" result={`d${i}`} />,
            <feColorMatrix key={`c${i}`} in={`d${i}`} type="matrix" values={`${only} 0 0 0 1 0`} result={`c${i}`} />,
          ])}
          <feBlend in="c0" in2="c1" mode="screen" result="rg" />
          <feBlend in="rg" in2="c2" mode="screen" />
        </filter>
      </svg>
      <div className="tl-fade" />
      <div
        ref={bar} className="tl-bar" style={{ width, visibility: width ? 'visible' : 'hidden' }}
        onPointerDown={press} onPointerMove={slide} onPointerUp={(event) => release(event)} onPointerCancel={(event) => release(event, true)}
        onContextMenu={(event) => event.preventDefault()}>
        <div className="tl-body tl-glass" />
        <div ref={edge} className="tl-body tl-edge" />
        <div ref={plain} className="tl-items" style={{ width }} aria-hidden>{items(theme.ink)}</div>
        <div ref={glass} className="tl-lens" aria-hidden>
          <div ref={rest} className="tl-rest" />
          <div
            ref={bent} className="tl-bent"
            style={{ width: picture.width, height: picture.height, marginLeft: -picture.width / 2, marginTop: -picture.height / 2 }}>
            <div ref={tinted} className="tl-items" style={{ width }}>{items(theme.glassTint)}</div>
          </div>
        </div>
        <div ref={rim} className="tl-rim" />
        <div className="tl-hits" role="tablist">
          {tabs.map((tab, index) => (
            <button
              key={tab.name} type="button" role="tab" className="tl-hit" aria-label={t(tab.label)} aria-selected={index === active}
              tabIndex={index === active ? 0 : -1} onClick={() => click(index)} onKeyDown={(event) => keys(event, index)} />
          ))}
        </div>
      </div>
    </div>
  );
}
