import { useEffect, useState } from 'react';
import { MOBILE_BREAKPOINT_PX } from '../core/mobileTiers';

export function useMobileMode(forcedMobile: boolean) {
  const [viewportMobile, setViewportMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= MOBILE_BREAKPOINT_PX;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT_PX}px)`);
    const update = () => setViewportMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return {
    isViewportMobile: viewportMobile,
    isMobileMode: forcedMobile || viewportMobile,
  };
}
