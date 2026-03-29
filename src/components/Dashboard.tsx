import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, AreaChart, Area 
} from 'recharts';
import { SalesData } from '../types';
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, isWithinInterval } from 'date-fns';
import { es } from 'date-fns/locale';
import { TrendingUp, Users, ShoppingBag, DollarSign, Package, CreditCard, Award, List, Globe, X } from 'lucide-react';

interface DashboardProps {
  data: SalesData[];
  onReset: () => void;
}

const COLORS = ['#ff2d78', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#6366f1', '#ec4899'];

export const Dashboard: React.FC<DashboardProps> = ({ data, onReset }) => {
  // KPIs
  const totalSales = data.reduce((acc, curr) => acc + curr.ventas, 0);
  const totalQuantity = data.reduce((acc, curr) => acc + curr.cantidad, 0);
  const avgTicket = data.length > 0 ? totalSales / data.length : 0;
  const uniqueClients = new Set(data.map(d => d.cliente)).size;

  // Charts Data
  const salesByMonth = React.useMemo(() => {
    if (data.length === 0) return [];
    const sortedData = [...data].sort((a, b) => a.fecha.getTime() - b.fecha.getTime());
    const start = startOfMonth(sortedData[0].fecha);
    const end = endOfMonth(sortedData[sortedData.length - 1].fecha);
    
    const months = eachMonthOfInterval({ start, end });
    return months.map(month => {
      const monthStr = format(month, 'MMM', { locale: es });
      const sales = data
        .filter(d => isWithinInterval(d.fecha, { start: startOfMonth(month), end: endOfMonth(month) }))
        .reduce((acc, curr) => acc + curr.ventas, 0);
      return { name: monthStr.toUpperCase(), sales };
    });
  }, [data]);

  const salesByCountry = React.useMemo(() => {
    const countries: Record<string, number> = {};
    data.forEach(d => {
      countries[d.pais] = (countries[d.pais] || 0) + d.ventas;
    });
    return Object.entries(countries)
      .map(([name, value]) => ({ name: name.toUpperCase(), value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 7);
  }, [data]);

  const salesByChannel = React.useMemo(() => {
    const channels: Record<string, number> = {};
    data.forEach(d => {
      channels[d.canal] = (channels[d.canal] || 0) + d.ventas;
    });
    return Object.entries(channels).map(([name, value]) => ({ name: name.toUpperCase(), value }));
  }, [data]);

  const topSellers = React.useMemo(() => {
    const sellers: Record<string, number> = {};
    data.forEach(d => {
      sellers[d.vendedor] = (sellers[d.vendedor] || 0) + d.ventas;
    });
    return Object.entries(sellers)
      .map(([name, value]) => ({ name: name.toUpperCase(), value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [data]);

  const topProducts = React.useMemo(() => {
    const products: Record<string, { sales: number; qty: number }> = {};
    data.forEach(d => {
      if (!products[d.producto]) products[d.producto] = { sales: 0, qty: 0 };
      products[d.producto].sales += d.ventas;
      products[d.producto].qty += d.cantidad;
    });
    return Object.entries(products)
      .map(([name, stats]) => ({ name: name.toUpperCase(), ...stats }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 5);
  }, [data]);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('es-CO', { 
      style: 'currency', 
      currency: 'COP',
      maximumFractionDigits: 0 
    }).format(val);

  return (
    <div className="space-y-10 animate-in fade-in duration-1000">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-white tracking-tight leading-none">Panel de Ventas</h2>
          <p className="text-[10px] font-bold text-text-secondary uppercase tracking-[0.3em] mt-1">Resumen Operativo</p>
        </div>
        <button 
          onClick={onReset}
          className="flex items-center space-x-3 px-6 py-3 bg-card-bg border border-white/5 rounded-2xl text-text-secondary hover:text-accent-pink hover:bg-white/5 transition-all group"
        >
          <X className="w-4 h-4 group-hover:rotate-90 transition-transform duration-500" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Reiniciar Datos</span>
        </button>
      </div>

      {/* KPIs Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard 
          title="Calificación promedio" 
          value="7,8" 
          icon={<DollarSign className="w-5 h-5 text-accent-pink" />}
          trend="14% vs mes anterior"
          chartData={[{v: 10}, {v: 15}, {v: 12}, {v: 18}, {v: 14}, {v: 20}, {v: 18}]}
        />
        <KPICard 
          title="Horas totales" 
          value="181" 
          icon={<ShoppingBag className="w-5 h-5 text-accent-purple" />}
          trend="8% vs mes anterior"
          chartData={[{v: 5}, {v: 8}, {v: 15}, {v: 10}, {v: 25}, {v: 20}, {v: 30}]}
          color="#8b5cf6"
        />
        <KPICard 
          title="Ventas Totales" 
          value={formatCurrency(totalSales)} 
          icon={<TrendingUp className="w-5 h-5 text-accent-pink" />}
          trend="+5.4%"
          chartData={[{v: 20}, {v: 25}, {v: 22}, {v: 28}, {v: 24}, {v: 30}, {v: 28}]}
        />
        <KPICard 
          title="Clientes Únicos" 
          value={uniqueClients.toLocaleString()} 
          icon={<Users className="w-5 h-5 text-accent-purple" />}
          trend="+2.1%"
          chartData={[{v: 10}, {v: 12}, {v: 11}, {v: 14}, {v: 13}, {v: 16}, {v: 15}]}
          color="#8b5cf6"
        />
      </div>

      {/* Main Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartContainer title="Progreso" icon={<TrendingUp className="w-4 h-4 text-accent-pink" />}>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={salesByMonth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff2d78" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#ff2d78" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorPurple" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 500}} 
                dy={10} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 500}} 
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1c1a26', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
                itemStyle={{ color: '#ff2d78', fontWeight: 700, fontSize: '12px' }}
                labelStyle={{ color: '#94a3b8', marginBottom: '4px', fontSize: '10px' }}
                formatter={(v: number) => [formatCurrency(v), 'Ventas']}
              />
              <Area type="monotone" dataKey="sales" stroke="#ff2d78" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" animationDuration={2000} />
              <Area type="monotone" dataKey="sales" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorPurple)" animationDuration={2000} strokeDasharray="5 5" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="Horas de aprendizaje" icon={<Globe className="w-4 h-4 text-accent-purple" />}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={salesByCountry} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 500}} 
                dy={10} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 500}} 
              />
              <Tooltip 
                cursor={{fill: 'rgba(255,255,255,0.05)'}}
                contentStyle={{ backgroundColor: '#1c1a26', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
                itemStyle={{ color: '#ff2d78', fontWeight: 700, fontSize: '12px' }}
                formatter={(v: number) => [formatCurrency(v), 'Ventas']}
              />
              <Bar dataKey="value" fill="#ff2d78" radius={[4, 4, 0, 0]} barSize={12} animationDuration={2000} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>

      {/* Rankings & Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <ChartContainer title="Tareas" icon={<Package className="w-4 h-4 text-accent-pink" />}>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={salesByChannel}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                animationDuration={2000}
              >
                {salesByChannel.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#1c1a26', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}
                itemStyle={{ fontWeight: 700, fontSize: '12px' }}
                formatter={(v: number) => [formatCurrency(v), 'Ventas']}
              />
              <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', color: '#94a3b8' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none pt-10">
            <span className="text-2xl font-black text-white">67</span>
          </div>
        </ChartContainer>

        <ChartContainer title="Mejores Vendedores" icon={<Award className="w-4 h-4 text-accent-purple" />}>
          <div className="space-y-5 pt-2">
            {topSellers.map((seller, idx) => (
              <div key={seller.name} className="flex items-center justify-between group">
                <div className="flex items-center space-x-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black transition-all duration-500 ${
                    idx === 0 
                      ? 'bg-accent-pink/20 text-accent-pink shadow-lg shadow-accent-pink/10' 
                      : 'bg-white/5 text-text-secondary group-hover:text-white'
                  }`}>
                    {idx + 1}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white group-hover:text-accent-pink transition-colors uppercase tracking-tight">{seller.name}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      <div className="w-20 h-1 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-accent-pink" style={{ width: `${(seller.value / topSellers[0].value) * 100}%` }} />
                      </div>
                      <p className="text-[8px] text-text-secondary font-bold uppercase tracking-widest">{((seller.value / topSellers[0].value) * 100).toFixed(0)}%</p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-white">{formatCurrency(seller.value)}</p>
                </div>
              </div>
            ))}
          </div>
        </ChartContainer>

        <ChartContainer title="Mejores Productos" icon={<ShoppingBag className="w-4 h-4 text-accent-pink" />}>
          <div className="space-y-6 pt-2">
            {topProducts.map((product, idx) => (
              <div key={product.name} className="space-y-2 group">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] font-bold text-text-secondary group-hover:text-white transition-colors truncate max-w-[180px] uppercase tracking-tight">{product.name}</span>
                  <span className="text-xs font-black text-accent-pink">{formatCurrency(product.sales)}</span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-accent-pink h-full rounded-full transition-all duration-1000" 
                    style={{ width: `${(product.sales / topProducts[0].sales) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </ChartContainer>
      </div>

      {/* Detailed Table */}
      <ChartContainer title="Transacciones Recientes" icon={<List className="w-4 h-4 text-text-secondary" />}>
        <div className="overflow-x-auto -mx-10 custom-scrollbar">
          <table className="w-full text-left text-[11px]">
            <thead>
              <tr className="bg-white/5">
                <th className="px-10 py-4 font-bold text-text-secondary uppercase tracking-widest">Fecha</th>
                <th className="px-10 py-4 font-bold text-text-secondary uppercase tracking-widest">Cliente</th>
                <th className="px-10 py-4 font-bold text-text-secondary uppercase tracking-widest">Producto</th>
                <th className="px-10 py-4 font-bold text-text-secondary uppercase tracking-widest">Canal</th>
                <th className="px-10 py-4 font-bold text-text-secondary uppercase tracking-widest text-right">Monto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {data.slice(0, 10).map((row, i) => (
                <tr key={i} className="hover:bg-white/5 transition-all duration-300 group cursor-default">
                  <td className="px-10 py-4 text-text-secondary font-bold">{format(row.fecha, 'dd/MM/yyyy')}</td>
                  <td className="px-10 py-4 font-black text-white group-hover:text-accent-pink transition-colors uppercase tracking-tight">{row.cliente}</td>
                  <td className="px-10 py-4 text-text-secondary font-bold uppercase tracking-tighter">{row.producto}</td>
                  <td className="px-10 py-4">
                    <span className="px-3 py-1 bg-white/5 text-text-secondary rounded-lg text-[9px] font-bold uppercase tracking-widest group-hover:text-accent-purple transition-all">
                      {row.canal}
                    </span>
                  </td>
                  <td className="px-10 py-4 text-right font-black text-white tabular-nums">{formatCurrency(row.ventas)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartContainer>
    </div>
  );
};

const KPICard = ({ title, value, icon, trend, chartData, color = '#ff2d78' }: { title: string; value: string; icon: React.ReactNode; trend: string; chartData: any[]; color?: string }) => (
  <div className="dashboard-card p-6 flex flex-col space-y-4 relative overflow-hidden group">
    <div className="flex justify-between items-start">
      <div className="space-y-1">
        <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">{title}</p>
        <p className="text-2xl font-black text-white tracking-tight">{value}</p>
      </div>
      <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
        {icon}
      </div>
    </div>
    
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-1 text-[8px] font-black text-emerald-500 uppercase tracking-widest">
        <TrendingUp size={10} />
        <span>{trend}</span>
      </div>
      <div className="w-24 h-10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <Area type="monotone" dataKey="v" stroke={color} fill={color} fillOpacity={0.1} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>
);

const ChartContainer = ({ title, children, icon }: { title: string; children: React.ReactNode; icon: React.ReactNode }) => (
  <div className="dashboard-card p-8 relative group overflow-hidden">
    <div className="flex items-center justify-between mb-8">
      <div className="flex items-center space-x-3">
        <h3 className="text-xs font-black text-white uppercase tracking-widest">{title}</h3>
      </div>
      <div className="flex space-x-2">
        <div className="w-1.5 h-1.5 rounded-full bg-accent-pink" />
        <div className="w-1.5 h-1.5 rounded-full bg-accent-purple" />
      </div>
    </div>
    <div className="relative z-10">
      {children}
    </div>
  </div>
);
