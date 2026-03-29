import React, { useState, useMemo } from 'react';
import { SalesData, FilterState } from './types';
import { FileUploader } from './components/FileUploader';
import { Dashboard } from './components/Dashboard';
import { FilterPanel } from './components/FilterPanel';
import { 
  LayoutDashboard, 
  FileSpreadsheet, 
  BarChart3, 
  Settings, 
  HelpCircle,
  Menu,
  X,
  TrendingUp,
  Database
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { isWithinInterval, startOfDay, endOfDay } from 'date-fns';

export default function App() {
  const [rawData, setRawData] = useState<SalesData[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    startDate: null,
    endDate: null,
    paises: [],
    canales: [],
    vendedores: [],
    productos: [],
    formasDePago: [],
  });

  const availableOptions = useMemo(() => {
    return {
      paises: Array.from(new Set(rawData.map(d => d.pais))).sort(),
      canales: Array.from(new Set(rawData.map(d => d.canal))).sort(),
      vendedores: Array.from(new Set(rawData.map(d => d.vendedor))).sort(),
      productos: Array.from(new Set(rawData.map(d => d.producto))).sort(),
      formasDePago: Array.from(new Set(rawData.map(d => d.formaDePago))).sort(),
    };
  }, [rawData]);

  const filteredData = useMemo(() => {
    return rawData.filter(d => {
      const matchPais = filters.paises.length === 0 || filters.paises.includes(d.pais);
      const matchCanal = filters.canales.length === 0 || filters.canales.includes(d.canal);
      const matchVendedor = filters.vendedores.length === 0 || filters.vendedores.includes(d.vendedor);
      const matchProducto = filters.productos.length === 0 || filters.productos.includes(d.producto);
      const matchPago = filters.formasDePago.length === 0 || filters.formasDePago.includes(d.formaDePago);
      
      let matchDate = true;
      if (filters.startDate && filters.endDate) {
        matchDate = isWithinInterval(d.fecha, { 
          start: startOfDay(filters.startDate), 
          end: endOfDay(filters.endDate) 
        });
      } else if (filters.startDate) {
        matchDate = d.fecha >= startOfDay(filters.startDate);
      } else if (filters.endDate) {
        matchDate = d.fecha <= endOfDay(filters.endDate);
      }

      return matchPais && matchCanal && matchVendedor && matchProducto && matchPago && matchDate;
    });
  }, [rawData, filters]);

  return (
    <div className="min-h-screen flex font-sans text-text-secondary overflow-hidden bg-dashboard-bg">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside 
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-64 bg-card-bg flex flex-col z-40 border-r border-white/5"
          >
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-10 px-4">
                <div className="w-10 h-10 bg-accent-pink rounded-xl flex items-center justify-center shadow-lg shadow-accent-pink/20">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-lg font-black tracking-tight text-white leading-none uppercase">Dashboard de Análisis</h1>
              </div>

              <nav className="space-y-1">
                <SidebarLink icon={<LayoutDashboard size={18} />} label="Panel" active />
                <SidebarLink icon={<FileSpreadsheet size={18} />} label="Horario" />
                <SidebarLink icon={<BarChart3 size={18} />} label="Cursos" />
                <SidebarLink icon={<Database size={18} />} label="Chat" badge="130" />
                <SidebarLink icon={<BarChart3 size={18} />} label="Analíticas" />
                <SidebarLink icon={<FileSpreadsheet size={18} />} label="Materiales" />
              </nav>
            </div>

            <div className="mt-auto p-6">
              <div className="space-y-1 mb-8">
                <SidebarLink icon={<Settings size={18} />} label="Configuración" />
                <SidebarLink icon={<HelpCircle size={18} />} label="Ayuda" />
                <SidebarLink icon={<X size={18} />} label="Cerrar Sesión" />
              </div>
              
              <div className="bg-accent-purple/20 rounded-2xl p-5 border border-accent-purple/30">
                <p className="text-[10px] font-bold text-white uppercase tracking-widest mb-2">Próxima lección</p>
                <div className="flex items-center space-x-2 font-mono text-white text-lg font-black">
                  <span>02</span>:<span>07</span>:<span>25</span>
                </div>
                <div className="flex justify-between text-[8px] text-white/50 uppercase tracking-widest mt-1">
                  <span>Días</span><span>Horas</span><span>Minutos</span>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 flex items-center justify-between px-10 z-30">
          <div className="flex items-center space-x-6">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-white/5 rounded-xl transition-all text-text-secondary hover:text-white"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="flex flex-col">
              <h2 className="text-2xl font-black text-white tracking-tight uppercase">EXCEL INTELIGENTE CON IA PARA ANÁLISIS DE DATOS</h2>
              <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">SUSSANA MILAGROS FLOREZ ARONI</p>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Buscar" 
                className="bg-card-bg border border-white/5 rounded-xl px-10 py-2 text-xs font-bold text-white placeholder:text-text-secondary focus:outline-none focus:ring-1 focus:ring-accent-pink/50 w-64 transition-all"
              />
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
                <Menu size={14} />
              </div>
            </div>
            <div className="w-10 h-10 bg-card-bg rounded-xl border border-white/5 flex items-center justify-center text-text-secondary hover:text-white transition-colors relative">
              <HelpCircle size={18} />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-accent-pink rounded-full text-[8px] font-black text-white flex items-center justify-center border-2 border-dashboard-bg">3</div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {rawData.length === 0 ? (
            <div className="h-full flex items-center justify-center p-12">
              <FileUploader onDataLoaded={setRawData} />
            </div>
          ) : (
            <div className="flex flex-col min-h-full">
              <FilterPanel 
                filters={filters} 
                onFilterChange={setFilters} 
                availableOptions={availableOptions} 
              />
              <div className="p-8 flex-1">
                <Dashboard data={filteredData} onReset={() => setRawData([])} />
              </div>
              
              {/* Footer */}
              <footer className="px-10 py-6 text-center">
                <p className="text-[10px] font-bold text-text-secondary tracking-[0.4em] uppercase">
                  Sussana Milagrpos Florez Aroni <span className="text-accent-pink mx-3">|</span> 2026
                </p>
              </footer>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

const SidebarLink = ({ icon, label, active = false, badge }: { icon: React.ReactNode; label: string; active?: boolean; badge?: string }) => (
  <button className={`w-full flex items-center space-x-4 px-6 py-3 transition-all duration-300 group relative ${
    active 
      ? 'text-accent-pink font-black' 
      : 'text-text-secondary hover:text-white'
  }`}>
    <span className={`transition-all duration-300 ${active ? 'scale-110' : 'group-hover:scale-110'}`}>{icon}</span>
    <span className="text-[11px] font-bold uppercase tracking-widest flex-1 text-left">{label}</span>
    {badge && (
      <span className="bg-accent-pink text-white text-[8px] px-1.5 py-0.5 rounded-full font-black">{badge}</span>
    )}
    {active && (
      <div className="absolute right-0 top-1/2 -translate-y-1/2 h-6 w-1 bg-accent-pink rounded-l-full" />
    )}
  </button>
);

const FeatureCard = ({ title, desc }: { title: string; desc: string }) => (
  <div className="p-8 bg-slate-900/40 backdrop-blur-xl rounded-3xl border border-white/5 shadow-2xl shadow-black/50 group hover:border-accent-cyan/30 transition-all duration-500">
    <h4 className="font-black text-white mb-3 uppercase tracking-widest text-xs group-hover:text-accent-cyan transition-colors">{title}</h4>
    <p className="text-[10px] text-slate-500 leading-relaxed font-bold uppercase tracking-tighter">{desc}</p>
  </div>
);
