import { useCallback, useState } from "react";
import { toast } from "react-toastify";
import { grammarAPI } from "../services/allAPI";

/** Map a failed response onto a message worth showing the user. */
function describeFailure(response) {
  if (response.status === 0) {
    return "Could not reach the server. Check that the backend is running.";
  }
  if (response.status === 429) {
    return "Too many requests. Please wait a moment and try again.";
  }
  if (response.status === 503) {
    return "Grammar correction is not configured on the server.";
  }
  if (response.status === 502) {
    return "The grammar provider is temporarily unavailable. Please try again.";
  }
  if (response.data && typeof response.data.text?.[0] === "string") {
    return response.data.text[0];
  }
  if (response.data && typeof response.data.detail === "string") {
    return response.data.detail;
  }
  return "Something went wrong while checking your text.";
}

/**
 * Own the grammar-check request lifecycle: input text, results, errors and
 * loading state. Keeps the page components purely presentational.
 */
export function useGrammarCheck() {
  const [inputText, setInputText] = useState("");
  const [correctedResult, setCorrectedResult] = useState("");
  const [grammarErrors, setGrammarErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  const checkGrammar = useCallback(async () => {
    const text = inputText.trim();
    if (!text) {
      toast.warning("Enter some text to check.");
      return;
    }

    setLoading(true);
    try {
      const response = await grammarAPI({ text });

      if (response.status !== 200) {
        toast.error(describeFailure(response));
        return;
      }

      const results = response.data?.results;
      if (!Array.isArray(results) || results.length === 0) {
        toast.error("The server returned no results.");
        return;
      }

      // Present the whole submission, not only its first sentence.
      setCorrectedResult(results.map((item) => item.Correct).join(" "));
      setGrammarErrors(results.flatMap((item) => item.Errant || []));
    } finally {
      setLoading(false);
    }
  }, [inputText]);

  return {
    inputText,
    setInputText,
    correctedResult,
    grammarErrors,
    loading,
    checkGrammar,
  };
}

export default useGrammarCheck;
