import { useEffect, useState } from 'react';
import { Animated } from 'react-native';

/** Off-screen start/end offset of the sheet — taller than any sheet it slides. */
const HIDDEN_OFFSET = 300;
const CLOSE_DURATION_MS = 220;

/**
 * A bottom sheet whose content is described by `T` (null = closed), with a
 * slide-up entrance and a slide-down exit that unmounts only once it finishes.
 */
export function useSlideUpSheet<T>() {
  const [content, setContent] = useState<T | null>(null);
  const [translateY] = useState(() => new Animated.Value(HIDDEN_OFFSET));

  // Run the slide-up entrance *after* the modal mounts. Starting a native-driven
  // animation synchronously when opening (before the render commits) is unreliable
  // on the New Architecture / release builds — the sheet's native node doesn't exist
  // yet, so the animation is dropped and the sheet never appears.
  useEffect(() => {
    if (content === null) return;
    translateY.setValue(HIDDEN_OFFSET);
    let anim: Animated.CompositeAnimation | undefined;
    const raf = requestAnimationFrame(() => {
      anim = Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 4 });
      anim.start();
    });
    return () => { cancelAnimationFrame(raf); anim?.stop(); };
  }, [content, translateY]);

  const close = (onDone?: () => void) => {
    Animated.timing(translateY, { toValue: HIDDEN_OFFSET, duration: CLOSE_DURATION_MS, useNativeDriver: true }).start(() => {
      setContent(null);
      onDone?.();
    });
  };

  return { content, open: setContent, close, translateY };
}
