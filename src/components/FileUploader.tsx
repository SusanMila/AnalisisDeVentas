import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { Upload, FileSpreadsheet, FileText, AlertCircle, CheckCircle2, X, Eye } from 'lucide-react';
import { SalesData, FilePreviewData } from '../types';
import { parse, isValid } from 'date-fns';

interface FileUploaderProps {
  onDataLoaded: (data: SalesData[]) => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onDataLoaded }) => {
  const [preview, setPreview] = useState<FilePreviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const normalize = (str: string) => 
    str.toLowerCase()
       .trim()
       .normalize("NFD")
       .replace(/[\u0300-\u036f]/g, "")
       .replace(/[^a-z0-9]/g, "");

  const findValue = (row: any, keys: string[]) => {
    const normalizedSearchKeys = keys.map(normalize);
    const foundKey = Object.keys(row).find(k => 
      normalizedSearchKeys.includes(normalize(k))
    );
    return foundKey ? row[foundKey] : null;
  };

  const parseNumber = (val: any) => {
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
      const cleaned = val.replace(/[^\d,.-]/g, '').replace(',', '.');
      const parsed = parseFloat(cleaned);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  };

  const processFile = (results: any[], fileName: string) => {
    if (results.length === 0) {
      setError('El archivo está vacío.');
      return;
    }

    const headers = Object.keys(results[0]);
    setPreview({
      headers,
      rows: results.slice(0, 5),
      fileName
    });
    setError(null);
  };

  const confirmData = () => {
    if (!preview) return;
    setIsProcessing(true);

    try {
      const allRows = (window as any)._lastParsedData || [];
      const formattedData: SalesData[] = allRows
        .map((row: any, index: number) => {
          const fechaRaw = findValue(row, ['fecha', 'date', 'fec']);
          let fecha: Date;

          if (typeof fechaRaw === 'number') {
            fecha = new Date((fechaRaw - 25569) * 86400 * 1000);
          } else if (fechaRaw instanceof Date) {
            fecha = fechaRaw;
          } else {
            fecha = new Date(fechaRaw);
            if (!isValid(fecha)) {
              const formats = ['dd/MM/yyyy', 'MM/dd/yyyy', 'yyyy-MM-dd', 'dd-MM-yyyy'];
              for (const f of formats) {
                const parsed = parse(String(fechaRaw), f, new Date());
                if (isValid(parsed)) {
                  fecha = parsed;
                  break;
                }
              }
            }
          }

          return {
            id: `row-${index}`,
            cliente: String(findValue(row, ['cliente', 'client', 'nombre', 'razon social']) || 'Sin Cliente'),
            pais: String(findValue(row, ['pais', 'country', 'nacion', 'ubicacion']) || 'Sin País'),
            canal: String(findValue(row, ['canal', 'channel', 'medio']) || 'Sin Canal'),
            formaDePago: String(findValue(row, ['forma de pago', 'payment method', 'pago', 'metodo']) || 'Sin Pago'),
            producto: String(findValue(row, ['producto', 'product', 'item', 'articulo']) || 'Sin Producto'),
            vendedor: String(findValue(row, ['vendedor', 'seller', 'venderdor', 'comercial']) || 'Sin Vendedor'),
            fecha: isValid(fecha) ? fecha : new Date(),
            ventas: parseNumber(findValue(row, ['ventas', 'sales', 'monto', 'total', 'valor'])),
            cantidad: parseNumber(findValue(row, ['cantidad', 'quantity', 'unidades', 'cant'])),
          };
        })
        .filter(row => row.ventas > 0 || row.cantidad > 0);

      if (formattedData.length === 0) {
        throw new Error('No se encontraron datos válidos de ventas o cantidades.');
      }

      onDataLoaded(formattedData);
    } catch (err: any) {
      setError(err.message || 'Error al procesar los datos.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    const reader = new FileReader();

    if (file.name.endsWith('.csv')) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          (window as any)._lastParsedData = results.data;
          processFile(results.data, file.name);
        },
        error: (err) => setError(`Error al leer CSV: ${err.message}`)
      });
    } else {
      reader.onload = (evt) => {
        try {
          const bstr = evt.target?.result;
          const wb = XLSX.read(bstr, { type: 'binary', cellDates: true });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const data = XLSX.utils.sheet_to_json(ws);
          (window as any)._lastParsedData = data;
          processFile(data, file.name);
        } catch (err: any) {
          setError(`Error al leer Excel: ${err.message}`);
        }
      };
      reader.readAsBinaryString(file);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
      {!preview ? (
        <div className="relative group">
          <div className="absolute -inset-2 bg-accent-pink/20 rounded-[3rem] blur-2xl opacity-0 group-hover:opacity-100 transition duration-1000"></div>
          <div className="relative flex flex-col items-center justify-center p-20 border-2 border-dashed border-white/5 rounded-[3rem] bg-card-bg/50 backdrop-blur-2xl hover:bg-card-bg transition-all cursor-pointer">
            <input
              type="file"
              accept=".xlsx, .xls, .csv"
              onChange={handleFileUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <div className="flex flex-col items-center space-y-8">
              <div className="p-8 bg-accent-pink/10 rounded-3xl group-hover:scale-110 transition-transform duration-500">
                <Upload className="w-12 h-12 text-accent-pink" />
              </div>
              <div className="text-center space-y-3">
                <h3 className="text-3xl font-black text-white tracking-tight uppercase leading-none">Análisis de Ventas</h3>
                <p className="text-text-secondary max-w-xs mx-auto text-[10px] font-bold uppercase tracking-[0.3em] leading-relaxed">Sube tu reporte de Excel o CSV para iniciar el análisis premium.</p>
              </div>
              <div className="flex items-center space-x-8 pt-6">
                <div className="flex items-center space-x-3 px-5 py-2.5 bg-white/5 rounded-2xl border border-white/5">
                  <FileSpreadsheet className="w-5 h-5 text-accent-purple" />
                  <span className="text-[10px] font-black text-text-secondary uppercase tracking-widest">Excel</span>
                </div>
                <div className="flex items-center space-x-3 px-5 py-2.5 bg-white/5 rounded-2xl border border-white/5">
                  <FileText className="w-5 h-5 text-blue-400" />
                  <span className="text-[10px] font-black text-text-secondary uppercase tracking-widest">CSV</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-card-bg backdrop-blur-2xl rounded-[3rem] shadow-2xl border border-white/5 overflow-hidden animate-in zoom-in-95 duration-500">
          <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/5">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-accent-pink/10 rounded-2xl">
                <Eye className="w-6 h-6 text-accent-pink" />
              </div>
              <div>
                <h4 className="font-black text-white text-base uppercase tracking-widest">Vista Previa</h4>
                <p className="text-[10px] text-text-secondary font-bold uppercase tracking-tighter">{preview.fileName}</p>
              </div>
            </div>
            <button 
              onClick={() => setPreview(null)}
              className="p-3 hover:bg-white/5 rounded-2xl transition-all text-text-secondary hover:text-accent-pink"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left text-[11px]">
              <thead>
                <tr className="bg-white/5">
                  {preview.headers.map(h => (
                    <th key={h} className="px-6 py-4 font-bold text-text-secondary border-b border-white/5 whitespace-nowrap uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {preview.rows.map((row, i) => (
                  <tr key={i} className="hover:bg-white/5 transition-colors">
                    {preview.headers.map(h => (
                      <td key={h} className="px-6 py-4 text-white/60 border-b border-white/5 whitespace-nowrap font-bold">{String(row[h] || '-')}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-8 flex items-center justify-between bg-white/5">
            <p className="text-[10px] text-text-secondary font-bold uppercase tracking-widest italic">Validación de estructura inicial.</p>
            <button 
              onClick={confirmData}
              disabled={isProcessing}
              className="px-10 py-4 bg-accent-pink hover:bg-accent-pink/90 text-white rounded-[1.5rem] font-black uppercase tracking-widest shadow-xl shadow-accent-pink/20 transition-all flex items-center space-x-3 disabled:opacity-50 hover:scale-105"
            >
              {isProcessing ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
              <span>Procesar Datos</span>
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center space-x-4 p-6 bg-red-500/10 border border-red-500/20 rounded-[2rem] text-red-400 animate-in slide-in-from-top-4 backdrop-blur-xl">
          <AlertCircle className="w-6 h-6 flex-shrink-0" />
          <p className="text-[11px] font-bold uppercase tracking-widest">{error}</p>
        </div>
      )}
    </div>
  );
};
