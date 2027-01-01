import { useEffect, useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// كنحفظو بلاصة الـscroll ديال كل صفحة
const positions = new Map();

function ScrollToTop() {
  const { key } = useLocation();
  const navigationType = useNavigationType();

  // كنمنعو المتصفح يبدّل الـscroll بوحدو
  useEffect(() => {
    if (!('scrollRestoration' in window.history)) return;

    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';

    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  useLayoutEffect(() => {
    // رجوع = البلاصة القديمة، صفحة جديدة = الفوق
    const target =
      navigationType === 'POP' ? positions.get(key) ?? 0 : 0;

    const deadline = performance.now() + 3000;
    let restoring = true;
    let frameId = 0;

    const stop = () => {
      restoring = false;
      cancelAnimationFrame(frameId);
    };

    const save = () => {
      if (!restoring) positions.set(key, window.scrollY);
    };

    // كنعاودو نجربو حتى يتحملو المنتوجات
    const restore = () => {
      window.scrollTo({ top: target, left: 0, behavior: 'instant' });

      const reached = Math.abs(window.scrollY - target) <= 2;

      if (reached || performance.now() > deadline) {
        restoring = false;
        return;
      }

      frameId = requestAnimationFrame(restore);
    };

    window.addEventListener('scroll', save, { passive: true });
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });

    restore();

    return () => {
      stop();
      window.removeEventListener('scroll', save);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
    };
  }, [key, navigationType]);

  return null;
}

export default ScrollToTop;