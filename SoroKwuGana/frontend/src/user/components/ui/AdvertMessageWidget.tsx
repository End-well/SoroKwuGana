import { Link } from 'react-router-dom';

/** Floating "Advertise with us" button shown on all public pages */
export default function AdvertMessageWidget() {
  return (
    <Link
      to="/advertise"
      title="Advertise with SoroKwuGana"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-gradient-to-r from-[#6C63FF] to-[#FF4D6D] text-white font-bold text-sm px-4 py-3 rounded-full shadow-xl hover:opacity-90 hover:scale-105 transition-all duration-200"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
      </svg>
      <span className="hidden sm:inline">Advertise</span>
    </Link>
  );
}
