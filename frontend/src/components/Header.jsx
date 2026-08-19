import { useState } from "react";
import ProductsModal from "./ProductsModal";

/** Fixed top navigation bar with the products modal trigger. */
function Header() {
  const [showProducts, setShowProducts] = useState(false);

  return (
    <div className="relative">
      <nav className="fixed w-full z-50 px-6 py-4 bg-white shadow-md">
        <div className="flex justify-between items-center">
          <a href="/">
            <img src="/logo/pfact_logo.png" alt="Pfactorial" className="h-5" />
          </a>

          <button
            type="button"
            onClick={() => setShowProducts(true)}
            className="px-6 py-2 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-full hover:from-emerald-400 hover:to-green-400 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            Our Products
          </button>
        </div>
      </nav>

      <ProductsModal open={showProducts} onClose={() => setShowProducts(false)} />
    </div>
  );
}

export default Header;
