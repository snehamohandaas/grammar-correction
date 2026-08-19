import { useEffect } from "react";

/**
 * Prevent the page behind a modal from scrolling while it is open.
 *
 * Restores the previous value rather than hardcoding "auto", so nesting and
 * unmounting do not clobber an existing overflow style.
 *
 * @param {boolean} locked Whether scrolling should currently be blocked.
 */
export function useBodyScrollLock(locked) {
  useEffect(() => {
    if (!locked) {
      return undefined;
    }
    const previous = document.body.style.overflowY;
    document.body.style.overflowY = "hidden";
    return () => {
      document.body.style.overflowY = previous;
    };
  }, [locked]);
}

export default useBodyScrollLock;
