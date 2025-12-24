
import React, { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import { ResultCard } from './components/ResultCard';
import { Footer } from './components/Footer';
import { searchPartNumber } from './services/geminiService';
import { SearchState, StructuredResult } from './types';
import { Filter, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<SearchState>({
    query: '',
    loading: false,
    resultData: null,
    sources: [],
    error: null,
  });

  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (query: string) => {
    setState(prev => ({ ...prev, query, loading: true, error: null, resultData: null }));
    setHasSearched(true);

    try {
      const { data, sources } = await searchPartNumber(query);
      setState(prev => ({
        ...prev,
        loading: false,
        resultData: data,
        sources: sources,
      }));
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: err.message || "Bir hata oluştu. Lütfen tekrar deneyin.",
      }));
    }
  };

  const resetSearch = () => {
    setHasSearched(false);
    setState({
      query: '',
      loading: false,
      resultData: null,
      sources: [],
      error: null,
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50 relative overflow-x-hidden font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-50/80 to-transparent -z-10 pointer-events-none"></div>
      
      {/* Header / Top Bar for Results View */}
      {hasSearched && (
        <div className="w-full bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-sm transition-all duration-500">
           <div 
             className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer hover:opacity-80 transition-opacity"
             onClick={resetSearch}
           >
             <div className="bg-blue-600 text-white p-1.5 rounded-lg">
                <Filter size={20} />
             </div>
             <span className="tracking-tight text-lg">FilterFind</span>
           </div>
           {/* Mini Search could go here in future */}
        </div>
      )}

      {/* Main Content */}
      <main className={`
        flex-grow flex flex-col items-center px-4 transition-all duration-700 ease-in-out
        ${hasSearched ? 'justify-start pt-8' : 'justify-center -mt-16'}
      `}>
        
        {/* Logo / Hero Section */}
        <div className={`
          text-center transition-all duration-700
          ${hasSearched ? 'opacity-0 h-0 overflow-hidden mb-0' : 'opacity-100 mb-10'}
        `}>
             <div className="flex justify-center mb-6 relative">
                <div className="absolute inset-0 bg-blue-400 blur-3xl opacity-20 rounded-full scale-150"></div>
                <div className="h-24 w-24 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-blue-200 rotate-3 hover:rotate-6 transition-transform duration-500 cursor-default">
                    <Filter size={56} strokeWidth={1.5} />
                </div>
             </div>
            <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 mb-4 tracking-tight">
              FilterFind
            </h1>
            <p className="text-slate-500 text-lg md:text-xl max-w-2xl mx-auto font-light leading-relaxed">
              Tek tıkla tüm global kataloglarda parça eşleştirin.
            </p>
        </div>

        {/* Search Input Area */}
        <div className={`w-full transition-all duration-700 ${hasSearched ? 'max-w-4xl' : 'max-w-xl'}`}>
          <SearchBar onSearch={handleSearch} isLoading={state.loading} />
          
          {!hasSearched && (
            <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs text-slate-400">
              <span className="flex items-center"><Sparkles size={12} className="mr-1 text-yellow-500" /> AI Destekli</span>
              <span>•</span>
              <span>Anlık Çapraz Referans</span>
              <span>•</span>
              <span>Orijinal Katalog Linkleri</span>
            </div>
          )}
        </div>

        {/* Loading State */}
        {state.loading && (
          <div className="mt-16 flex flex-col items-center animate-fade-in">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                 <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              </div>
            </div>
            <p className="mt-6 text-slate-500 font-medium animate-pulse">Kataloglar taranıyor ve eşleştiriliyor...</p>
          </div>
        )}

        {/* Error State */}
        {state.error && (
          <div className="mt-8 p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 max-w-xl w-full text-center shadow-sm">
            <p className="font-medium">{state.error}</p>
          </div>
        )}

        {/* Results Area */}
        {!state.loading && state.resultData && (
          <ResultCard 
            query={state.query}
            data={state.resultData}
            sources={state.sources}
          />
        )}
      </main>

      {!hasSearched && <Footer />}
    </div>
  );
};

export default App;
