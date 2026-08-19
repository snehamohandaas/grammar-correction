/** Site footer with the copyright notice. */
function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full py-3 bg-green-50 relative z-10">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-gray-700 text-center text-sm md:text-base">
          Copyright © {currentYear} |
          <a
            href="https://www.pfactorial.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="ms-1 hover:underline text-green-700"
          >
            Pfactorial Technologies Pvt Ltd
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
