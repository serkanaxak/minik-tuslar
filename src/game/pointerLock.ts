/** Pointer Lock bağlantısı; desteklenmiyorsa ya da reddedilirse sessizce geçer. */
import { useLayoutEffect, useRef } from 'react';
import type { PointerEvent } from 'react';
import {
  lockAllowed,
  releasesPointerLock,
  wantsPointerLock,
} from '../domain/pointerLock';
import type { LockTrigger } from '../domain/pointerLock';

export const DESKTOP_QUERY = '(hover: hover) and (pointer: fine)';

/** Kilit sahneye (`main.stage`) alınır: kilitliyken fare basışı oyuna gider. */
export function requestLock(enabled: boolean, trigger: LockTrigger): void {
  const stage = document.querySelector<HTMLElement>('main.stage');
  if (!stage?.requestPointerLock) return;
  const state = {
    enabled,
    desktop: window.matchMedia(DESKTOP_QUERY).matches,
    locked: document.pointerLockElement !== null,
  };
  if (!wantsPointerLock(state, trigger)) return;
  try {
    // Yeni tarayıcılar Promise döner, eskiler dönmez.
    const result = stage.requestPointerLock() as unknown;
    if (result instanceof Promise) result.catch(() => {});
  } catch {
    /* yok say */
  }
}

function releaseLock(): void {
  if (document.pointerLockElement) document.exitPointerLock?.();
}

/**
 * Oyun etkinken tuş ya da fare basışıyla kilit ister, Esc ile bırakır; soru,
 * ebeveyn ekranı ve tıklanacak şekil varken kilit kalmaz. Dönen işleyici sahnenin basışına bağlanır.
 */
export function usePointerLock(
  enabled: boolean,
  active: boolean,
  clickTargets = false,
) {
  const on = lockAllowed({ enabled, active, clickTargets });
  const onRef = useRef(on);

  useLayoutEffect(() => {
    onRef.current = on;
    if (!on) releaseLock();
  }, [on]);

  useLayoutEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Tam ekranda tarayıcı kısa Esc'i sayfaya bırakabilir: kendimiz bırakırız.
      if (releasesPointerLock(e.key)) releaseLock();
      else requestLock(onRef.current, { type: 'key', key: e.key });
    };
    // İstek yoldayken soru açılmış olabilir.
    const onChange = () => {
      if (!onRef.current) releaseLock();
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerlockchange', onChange);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerlockchange', onChange);
      releaseLock();
    };
  }, []);

  return (e: PointerEvent) => {
    requestLock(onRef.current, {
      type: 'pointer',
      pointerType: e.pointerType,
      onCorner: (e.target as Element).closest('.corner') !== null,
    });
  };
}
