import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { COPY_FEEDBACK_MS } from "../constants";

/**
 * Copy text to the clipboard and expose a short-lived "copied" flag.
 *
 * @returns {{copied: boolean, copy: (text: string) => Promise<void>}}
 */
export function useCopyToClipboard() {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  const copy = useCallback(async (text) => {
    if (!text) {
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), COPY_FEEDBACK_MS);
    } catch {
      // Clipboard access is denied outside secure contexts (non-HTTPS origins).
      toast.error("Could not copy to the clipboard.");
    }
  }, []);

  return { copied, copy };
}

export default useCopyToClipboard;
