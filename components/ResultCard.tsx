
import React from 'react';
import { ExternalLink, Car, Box, ArrowRight, Search, Layers } from 'lucide-react';
import { GroundingChunk, StructuredResult } from '../types';

interface ResultCardProps {
  query: string;
  data: StructuredResult;
  sources: GroundingChunk[];
}

export const ResultCard: React.FC<ResultCardProps> = ({ query, data, sources }) => {
  
  // Custom brand priority order
  const brandPriority: Record<string, number> = {
    'ferra filter': 1,
    'ferra': 1,
    'fil filter': 2,
    'fil': 2,
    'mann-filter': 3,
    'mann': 3,
    'bosch': 4,
    'donaldson': 5,
    'mahle': 6,
    'ufi': 7,
    'purflux': 8
  };

  const getCatalogLink = (brand: string, partNumber: string) => {
    const b = brand.toLowerCase();
    const p = encodeURIComponent(partNumber);
    
    if (b.includes('mann')) return `https://www.mann-filter.com/tr-tr/katalog.html`;
    if (b.includes('ferra')) return `https://www.ferrafilter.com/search_for_original_no.php?txt_original_no=${p}`;
    if (b.includes('donaldson')) return `https://shop.donaldson.com/store/tr-tr/search?Ntt=${p}`;
    if (b.includes('purflux')) return `https://www.purfluxgroupcatalog.com/catalogues/FO/scripts/accueil.php?zone=FR&catalogue=PFX&lang=GB`;
    if (b.includes('ufi')) return `https://ufi-aftermarket.com/EU/en/filters/?q=${p}`;
    if (b.includes('bosch')) return `https://www.boschaftermarket.com/gb/en/parts/product-search.html?query=${p}`;
    if (b.includes('mahle') || b.includes('tecalliance')) return `https://web.tecalliance.net/mahle-catalog/tr/parts/text_search?query=${p}`;
    if (b.includes('fil')) return `https://catalog.filfilter.com.tr/tr/arama?q=${p}`;
    
    return `https://www.google.com/search?q=${brand}+filter+catalog+${p}`;
  };

  // Filter out invalid/empty part numbers and sort based on priority
  const filteredAndSortedReferences = data.crossReferences
    .filter(item => {
      const pn = item.partNumber?.toLowerCase() || '';
      return pn && 
             !pn.includes('yok') && 
             !pn.includes('bulunamadı') && 
             !pn.includes('n/a') && 
             !pn.includes('none');
    })
    .sort((a, b) => {
      const priorityA = brandPriority[a.brand.toLowerCase()] || 999;
      const priorityB = brandPriority[b.brand.toLowerCase()] || 999;
      
      if (priorityA !== priorityB) {
        return priorityA - priorityB;
      }
      return a.brand.localeCompare(b.brand);
    });

  return (
    <div className="w-full max-w-4xl mx-auto mt-6 animate-fade-in-up pb-20 px-2">
      
      {/* 1. Overview Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-6">
        <div className="bg-gradient-to-r from-slate-50 to-white px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <Box size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Aranan Parça</p>
              <h2 className="text-xl font-bold text-slate-800">{query.toUpperCase()}</h2>
            </div>
          </div>
        </div>
        
        <div className="p-6 grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-2 uppercase">Parça Tanımı</h3>
            <p className="text-lg text-slate-700 font-medium">{data.partDescription || "Tanım bulunamadı."}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-2 uppercase flex items-center gap-2">
              <Car size={16} /> Uyumlu Araçlar
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">{data.compatibleVehicles || "Genel uyumluluk bilgisi bulunamadı."}</p>
          </div>
        </div>
      </div>

      {/* 2. Cross Reference List */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4 px-1">
           <Layers className="text-blue-600" size={20} />
           <h3 className="text-lg font-bold text-slate-800">Bulunan Marka Karşılıkları</h3>
        </div>

        {filteredAndSortedReferences.length > 0 ? (
          <div className="grid gap-3">
            {filteredAndSortedReferences.map((item, idx) => (
              <a 
                key={idx}
                href={getCatalogLink(item.brand, item.partNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="group block bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-300 overflow-hidden relative"
              >
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-slate-200 group-hover:bg-blue-500 transition-colors"></div>
                <div className="flex items-center justify-between p-4 sm:p-5 pl-6">
                  
                  <div className="flex flex-col sm:flex-row sm:items-center sm:w-1/3">
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-wide group-hover:text-blue-600 transition-colors">
                      {item.brand}
                    </span>
                  </div>

                  <div className="flex-1 text-left sm:text-center">
                    <span className="text-xl sm:text-2xl font-mono font-bold text-slate-800 group-hover:text-blue-700 transition-colors">
                      {item.partNumber}
                    </span>
                  </div>

                  <div className="hidden sm:flex items-center text-sm font-medium text-slate-400 group-hover:text-blue-600 transition-colors">
                    Kataloga Git <ArrowRight size={18} className="ml-2" />
                  </div>
                  <div className="sm:hidden text-slate-300 group-hover:text-blue-600">
                    <ExternalLink size={20} />
                  </div>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="bg-slate-50 rounded-xl p-8 text-center text-slate-500 border border-dashed border-slate-300">
            <Search size={32} className="mx-auto mb-2 opacity-50" />
            <p>Seçili kataloglarda bu numara için doğrudan eşleşme bulunamadı.</p>
          </div>
        )}
      </div>

      {/* 3. Source Links */}
      {sources.length > 0 && (
        <div className="mt-8 pt-6 border-t border-slate-200 px-2">
          <p className="text-xs font-semibold text-slate-400 uppercase mb-3">İncelenen Kaynaklar</p>
          <div className="flex flex-wrap gap-2">
            {sources.map((source, i) => (
               source.web && (
                <a 
                  key={i} 
                  href={source.web.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-3 py-1.5 rounded-full bg-slate-100 text-slate-600 text-xs hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 transition-all"
                >
                  <ExternalLink size={10} className="mr-1.5 opacity-60" />
                  <span className="truncate max-w-[200px]">{source.web.title}</span>
                </a>
               )
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
