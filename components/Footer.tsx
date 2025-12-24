import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full py-6 mt-auto text-center text-sm text-gray-400 border-t border-gray-100">
      <p>&copy; {new Date().getFullYear()} FilterFind. Gemini API tarafından desteklenmektedir.</p>
    </footer>
  );
};