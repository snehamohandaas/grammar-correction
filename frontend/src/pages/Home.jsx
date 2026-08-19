import Footer from "../components/Footer";
import BackgroundWatermark from "../components/home/BackgroundWatermark";
import CorrectedTextPanel from "../components/home/CorrectedTextPanel";
import ErrorTable from "../components/home/ErrorTable";
import GrammarInputPanel from "../components/home/GrammarInputPanel";
import { useGrammarCheck } from "../hooks/useGrammarCheck";

/** Landing page: enter text, check it, review the edits and the result. */
function Home() {
  const {
    inputText,
    setInputText,
    correctedResult,
    grammarErrors,
    loading,
    checkGrammar,
  } = useGrammarCheck();

  return (
    <div className="relative flex flex-col min-h-screen bg-gradient-to-br from-white via-green-50 to-emerald-100">
      <BackgroundWatermark />

      <div className="flex-grow relative z-10 pt-24">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-semibold text-gray-800">AI Grammar Corrector</h1>
          <p className="md:text-lg text-gray-500 px-3 md:px-0">
            Use the best free grammar checker online to improve word usage, tense, and{" "}
            <br className="hidden md:block" />
            punctuation for any English text.
          </p>
        </header>

        <main className="mx-auto max-w-5xl px-5 md:px-0">
          <GrammarInputPanel
            value={inputText}
            onChange={setInputText}
            onSubmit={checkGrammar}
            loading={loading}
          />

          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <ErrorTable errors={grammarErrors} />
            <CorrectedTextPanel text={correctedResult} />
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}

export default Home;
