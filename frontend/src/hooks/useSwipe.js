import { useRef } from 'react';

export function useSwipe({ onLeft, onRight, threshold = 42 }) {
  const startX = useRef(null);

  return {
    onPointerDown: (event) => {
      startX.current = event.clientX;
    },
    onPointerUp: (event) => {
      if (startX.current === null) {
        return;
      }
      const distance = event.clientX - startX.current;
      startX.current = null;
      if (Math.abs(distance) < threshold) {
        return;
      }
      if (distance < 0) {
        onLeft?.();
      } else {
        onRight?.();
      }
    },
  };
}
