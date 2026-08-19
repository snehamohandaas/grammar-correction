import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ErrorBoundary from "./components/ErrorBoundary";
import Header from "./components/Header";
import Home from "./pages/Home";

function App() {
  return (
    <ErrorBoundary>
      <Header />
      <Home />
      {/* Required for react-toastify: without a container mounted, every
          toast.* call is a silent no-op. */}
      <ToastContainer position="top-right" autoClose={4000} newestOnTop />
    </ErrorBoundary>
  );
}

export default App;
