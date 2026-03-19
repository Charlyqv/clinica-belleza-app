export default function Modal({ isOpen, onClose, title, children }) {
  return (
    <div 
      className={`fixed inset-0 z-50 flex items-center justify-center transition-all duration-50 ${
        isOpen ? "opacity-100 visible" : "opacity-0 invisible"
      }`}
    >
      
      <div 
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      <div 
        className={`bg-white rounded-xl shadow-2xl w-full max-w-md p-6 relative transform transition-all duration-300 ease-out ${
          isOpen ? "scale-100 translate-y-0" : "scale-95 translate-y-8"
        }`}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors outline-none"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h2 className="text-xl font-bold text-slate-800 mb-5 border-b pb-2">
          {title}
        </h2>

        <div>
          {children}
        </div>

      </div>
    </div>
  );
}