import { useEffect, useState, type CSSProperties, type RefObject } from 'react';

export interface DropdownPlacement {
  openUp: boolean;
  style: CSSProperties;
}

const DEFAULT_PLACEMENT: DropdownPlacement = {
  openUp: false,
  style: {},
};

const computePlacement = (el: HTMLElement | null): DropdownPlacement => {
  if (!el || typeof window === 'undefined') return DEFAULT_PLACEMENT;

  const rect = el.getBoundingClientRect();
  const spaceBelow = window.innerHeight - rect.bottom;
  const spaceAbove = rect.top;
  const openUp = spaceBelow < 200 && spaceAbove > spaceBelow;
  const maxHeight = Math.max(96, Math.min(192, (openUp ? spaceAbove : spaceBelow) - 12));

  const style: CSSProperties = {
    position: 'fixed',
    left: rect.left,
    width: rect.width,
    maxHeight,
    ...(openUp
      ? { bottom: window.innerHeight - rect.top }
      : { top: rect.bottom }),
  };

  return { openUp, style };
};

export const useDropdownPosition = (
  anchorRef: RefObject<HTMLElement | null>,
  isOpen: boolean,
): DropdownPlacement => {
  const [placement, setPlacement] = useState<DropdownPlacement>(DEFAULT_PLACEMENT);

  useEffect(() => {
    if (!isOpen) return;

    const update = () => {
      setPlacement(computePlacement(anchorRef.current));
    };

    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [anchorRef, isOpen]);

  return placement;
};
