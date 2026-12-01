/**
 * SplashScreen — shown on initial app load and slow network conditions.
 * Renders a full-screen animated loader with the SoroKwuGana logo.
 */
export default function SplashScreen({ message }: { message?: string }) {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#FFF8F5]">

      {/* Animated logo */}
      <div className="relative flex items-center justify-center mb-6">

        {/* Spinning outer ring */}
        <div className="absolute w-28 h-28 rounded-full border-4 border-transparent"
          style={{
            borderTopColor: '#F9C87A',
            borderRightColor: '#F4886A',
            animation: 'spin 1.4s linear infinite',
          }} />

        {/* Pulsing mid ring */}
        <div className="absolute w-20 h-20 rounded-full border-2 border-[#F4886A]/30"
          style={{ animation: 'pulse 2s ease-in-out infinite' }} />

        {/* Logo icon */}
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl"
          style={{ background: 'linear-gradient(135deg, #F9C87A, #F4886A, #E8566A)' }}>
          <span style={{
            fontFamily: 'Georgia, serif',
            fontStyle: 'italic',
            fontSize: '32px',
            color: 'white',
            fontWeight: '400',
            lineHeight: 1,
          }}>S</span>
        </div>
      </div>

      {/* Brand name */}
      <div className="text-center">
        <p style={{
          fontFamily: "'Arial Black', Arial, sans-serif",
          fontWeight: 900,
          fontSize: '20px',
          letterSpacing: '4px',
          background: 'linear-gradient(135deg, #E8566A, #F4886A)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          margin: 0,
        }}>SOROKWUGANA</p>
        <p style={{
          fontFamily: 'Arial, sans-serif',
          fontSize: '11px',
          letterSpacing: '5px',
          color: '#F4886A',
          opacity: 0.7,
          marginTop: '3px',
        }}>BLOG</p>
      </div>

      {/* Loading bar */}
      <div className="mt-8 w-48 h-1 bg-[#F4886A]/20 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-[#F9C87A] to-[#E8566A] rounded-full"
          style={{ animation: 'loadBar 1.6s ease-in-out infinite' }} />
      </div>

      {/* Optional message */}
      {message && (
        <p className="mt-4 text-xs text-[#F4886A]/60 font-medium">{message}</p>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.4; }
          50%       { transform: scale(1.08); opacity: 0.8; }
        }
        @keyframes loadBar {
          0%   { width: 0%;   margin-left: 0%; }
          50%  { width: 60%;  margin-left: 20%; }
          100% { width: 0%;   margin-left: 100%; }
        }
      `}</style>
    </div>
  );
}
