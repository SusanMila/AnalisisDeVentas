import React from 'react';
import { FilterState } from '../types';
import { Filter, X, Calendar as CalendarIcon, ChevronDown, Search } from 'lucide-react';

interface FilterPanelProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  availableOptions: {
    paises: string[];
    canales: string[];
    vendedores: string[];
    productos: string[];
    formasDePago: string[];
  };
}

export const FilterPanel: React.FC<FilterPanelProps> = ({ filters, onFilterChange, availableOptions }) => {
  const toggleOption = (key: keyof FilterState, value: string) => {
    const current = filters[key] as string[];
    const next = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    onFilterChange({ ...filters, [key]: next });
  };

  const clearFilters = () => {
    onFilterChange({
      startDate: null,
      endDate: null,
      paises: [],
      canales: [],
      vendedores: [],
      productos: [],
      formasDePago: [],
    });
  };

  const activeFilterCount = Object.entries(filters).reduce((acc, [key, val]) => {
    if (Array.isArray(val)) return acc + val.length;
    if (val !== null) return acc + 1;
    return acc;
  }, 0);

  return (
    <div className="bg-dashboard-bg/80 backdrop-blur-xl border-b border-white/5 sticky top-0 z-30 shadow-sm">
      <div className="max-w-[1600px] mx-auto px-8 py-4">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center space-x-3 text-white mr-4">
            <div className="p-2 bg-accent-pink/20 rounded-xl">
              <Filter className="w-4 h-4 text-accent-pink" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-[11px] tracking-widest uppercase leading-none">Filtros Globales</span>
              <span className="text-[8px] font-bold text-text-secondary uppercase tracking-widest mt-1">Segmentación de Datos</span>
            </div>
            {activeFilterCount > 0 && (
              <span className="bg-accent-pink text-white text-[9px] px-2 py-0.5 rounded-full font-black ml-2">
                {activeFilterCount}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <FilterDropdown 
              label="País" 
              options={availableOptions.paises} 
              selected={filters.paises} 
              onToggle={(v) => toggleOption('paises', v)} 
            />
            <FilterDropdown 
              label="Canal" 
              options={availableOptions.canales} 
              selected={filters.canales} 
              onToggle={(v) => toggleOption('canales', v)} 
            />
            <FilterDropdown 
              label="Vendedor" 
              options={availableOptions.vendedores} 
              selected={filters.vendedores} 
              onToggle={(v) => toggleOption('vendedores', v)} 
            />
            <FilterDropdown 
              label="Producto" 
              options={availableOptions.productos} 
              selected={filters.productos} 
              onToggle={(v) => toggleOption('productos', v)} 
            />
            <FilterDropdown 
              label="Pago" 
              options={availableOptions.formasDePago} 
              selected={filters.formasDePago} 
              onToggle={(v) => toggleOption('formasDePago', v)} 
            />

            <div className="h-6 w-[1px] bg-white/10 mx-2 hidden lg:block" />

            <div className="flex items-center space-x-3 bg-card-bg border border-white/5 rounded-xl px-4 py-2 group focus-within:ring-1 focus-within:ring-accent-pink/50 transition-all">
              <CalendarIcon className="w-3.5 h-3.5 text-text-secondary group-focus-within:text-accent-pink" />
              <input 
                type="date" 
                className="bg-transparent text-[10px] font-bold text-white focus:outline-none cursor-pointer uppercase tracking-tighter [color-scheme:dark]"
                onChange={(e) => onFilterChange({ ...filters, startDate: e.target.value ? new Date(e.target.value) : null })}
              />
              <span className="text-white/20 font-bold">→</span>
              <input 
                type="date" 
                className="bg-transparent text-[10px] font-bold text-white focus:outline-none cursor-pointer uppercase tracking-tighter [color-scheme:dark]"
                onChange={(e) => onFilterChange({ ...filters, endDate: e.target.value ? new Date(e.target.value) : null })}
              />
            </div>
          </div>

          {activeFilterCount > 0 && (
            <button 
              onClick={clearFilters}
              className="ml-auto text-[10px] font-bold text-text-secondary hover:text-accent-pink flex items-center space-x-2 transition-all uppercase tracking-widest"
            >
              <X className="w-4 h-4" />
              <span>Limpiar Todo</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const FilterDropdown = ({ label, options, selected, onToggle }: { label: string; options: string[]; selected: string[]; onToggle: (v: string) => void }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [search, setSearch] = React.useState('');
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = options.filter(opt => 
    opt.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center space-x-3 px-4 py-2 rounded-xl border text-[10px] transition-all duration-300 uppercase font-bold tracking-widest ${
          selected.length > 0 
            ? 'bg-accent-pink border-accent-pink text-white shadow-lg shadow-accent-pink/20' 
            : 'bg-card-bg border-white/5 text-text-secondary hover:text-white'
        }`}
      >
        <span>{label}</span>
        {selected.length > 0 && (
          <span className="bg-white/20 px-1.5 py-0.5 rounded-md text-[9px] font-black">
            {selected.length}
          </span>
        )}
        <ChevronDown className={`w-3 h-3 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-64 bg-card-bg rounded-2xl shadow-2xl border border-white/5 py-4 z-50 animate-in zoom-in-95 duration-200 overflow-hidden">
          <div className="px-4 mb-3">
            <div className="flex items-center space-x-3 bg-white/5 rounded-xl px-4 py-2 border border-white/5">
              <Search className="w-3 h-3 text-text-secondary" />
              <input 
                type="text" 
                placeholder="BUSCAR..." 
                className="bg-transparent text-[10px] w-full focus:outline-none text-white font-bold tracking-widest"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="max-h-60 overflow-y-auto px-2 custom-scrollbar">
            {filteredOptions.length === 0 ? (
              <p className="text-[9px] text-text-secondary text-center py-4 font-bold uppercase tracking-widest">Sin resultados</p>
            ) : (
              filteredOptions.map(opt => (
                <label key={opt} className="flex items-center px-4 py-2.5 hover:bg-white/5 rounded-xl cursor-pointer group transition-colors">
                  <div className="relative flex items-center">
                    <input 
                      type="checkbox" 
                      checked={selected.includes(opt)}
                      onChange={() => onToggle(opt)}
                      className="w-4 h-4 rounded-lg border-white/10 bg-white/5 text-accent-pink focus:ring-accent-pink/50 transition-all cursor-pointer"
                    />
                  </div>
                  <span className="ml-4 text-[11px] font-bold text-text-secondary group-hover:text-white truncate uppercase tracking-tight">{opt}</span>
                </label>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
