export default function Footer() {
  return (
    <footer className="bg-gray-100 border-t mt-16">
      <div className="max-w-7xl mx-auto px-6 py-8 text-sm text-gray-600">
        <div className="flex flex-col md:flex-row justify-between gap-4">
          
          <div>
            © {new Date().getFullYear()} MyStore. All rights reserved.
          </div>

          <div className="flex gap-6">
            <a href="#" className="hover:text-black transition">
              Privacy
            </a>
            <a href="#" className="hover:text-black transition">
              Terms
            </a>
            <a href="#" className="hover:text-black transition">
              Contact
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
