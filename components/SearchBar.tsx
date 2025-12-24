import React, { useState, KeyboardEvent } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch, isLoading }) => {
  const [value, setValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && value.trim()) {
      onSearch(value.trim());
    }
  };

  const handleClear = () => {
    setValue('');
  };

  return (
    <div className="w-full relative group z-20">
      <div 
        className={`
          flex items-center w-full p-2 pl-6 rounded-2xl border transition-all duration-300 ease-out
          ${isFocused 
            ? 'bg-white border-blue-500 ring-4 ring-blue-500/10 shadow-xl shadow-blue-500/10' 
            : 'bg-white border-slate-200 shadow-lg shadow-slate-200/50 hover:border-slate-300'}
          ${isLoading ? 'opacity-90 pointer-events-none' : ''}
        `}
      >
        <div className={`mr-4 transition-colors ${isFocused ? 'text-blue-600' : 'text-slate-400'}`}>
          <Search size={22} />
        </div>
        
        <input
          type="text"
          className="flex-grow text-lg sm:text-xl text-slate-800 outline-none bg-transparent placeholder-slate-400 font-medium"
          placeholder="Parça kodu (Örn: W 712/7, 0451103313)..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={isLoading}
          autoFocus
        />

        {value && !isLoading && (
          <button 
            onClick={handleClear}
            className="text-slate-400 hover:text-slate-600 p-2 mr-1 rounded-full hover:bg-slate-100 transition-colors"
            aria-label="Temizle"
          >
            <X size={20} />
          </button>
        )}

        <button
          onClick={() => value.trim() && onSearch(value.trim())}
          disabled={isLoading || !value.trim()}
          className={`
             ml-2 px-6 py-3 rounded-xl font-medium text-white transition-all duration-300
             flex items-center gap-2
             ${!value.trim() 
               ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
               : 'bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/20 active:scale-95'}
          `}
        >
          {isLoading ? '...' : (
            <>
              <span className="hidden sm:inline">Ara</span>
              <ArrowRight size={18} className="sm:hidden" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};