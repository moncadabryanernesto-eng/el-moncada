import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  TrendingUp,
  PieChart,
  BarChart2,
  DollarSign,
  Package,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Layers,
  Sparkles,
  Calendar,
  Clock
} from 'lucide-react';
import { Product } from '../../types';

interface ReportsViewProps {
  onOpenStockAdjust: (product: Product) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ onOpenStockAdjust }) => {
  const { products, sales } = useApp();
  const [period, setPeriod] = useState<'week' | 'month' | 'quarter'>('week');

  // Key Financial & Inventory Valuation Metrics
  const valuation = useMemo(() => {
    const totalCostValue = products.reduce((acc, p) => acc + p.stock * p.costPrice, 0);
    const totalRetailValue = products.reduce((acc, p) => acc + p.stock * p.salePrice, 0);
    const grossPotentialProfit = totalRetailValue - totalCostValue;
    const avgProfitMargin = totalRetailValue > 0 ? (grossPotentialProfit / totalRetailValue) * 100 : 0;
    const totalUnitsInStock = products.reduce((acc, p) => acc + p.stock, 0);

    return {
      totalCostValue,
      totalRetailValue,
      grossPotentialProfit,
      avgProfitMargin,
      totalUnitsInStock,
    };
  }, [products]);

  // Top Sellers (Rotación alta)
  const topSellers = useMemo(() => {
    return [...products]
      .sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0))
      .slice(0, 5);
  }, [products]);

  // Slow Moving Products (Rotación baja con inventario inmovilizado)
  const slowMovers = useMemo(() => {
    return [...products]
      .filter((p) => p.stock > 0)
      .sort((a, b) => (a.salesCount || 0) - (b.salesCount || 0))
      .slice(0, 4);
  }, [products]);

  // Low Stock Prioritization
  const lowStockPriority = useMemo(() => {
    return products
      .filter((p) => p.stock <= p.minStock)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 6);
  }, [products]);

  // Dynamic Chart Data based on selected period
  const chartData = useMemo(() => {
    if (period === 'week') {
      return [
        { label: 'Lun', sales: 420, orders: 8, margin: 210 },
        { label: 'Mar', sales: 680, orders: 12, margin: 340 },
        { label: 'Mié', sales: 550, orders: 10, margin: 280 },
        { label: 'Jue', sales: 890, orders: 15, margin: 460 },
        { label: 'Vie', sales: 1120, orders: 19, margin: 590 },
        { label: 'Sáb', sales: 1450, orders: 24, margin: 760 },
        { label: 'Dom', sales: 940, orders: 16, margin: 490 },
      ];
    }
    if (period === 'month') {
      return [
        { label: 'Sem 1', sales: 2150, orders: 32, margin: 1120 },
        { label: 'Sem 2', sales: 2980, orders: 44, margin: 1560 },
        { label: 'Sem 3', sales: 2640, orders: 38, margin: 1390 },
        { label: 'Sem 4', sales: 3420, orders: 51, margin: 1810 },
      ];
    }
    return [
      { label: 'Julio', sales: 9800, orders: 145, margin: 5100 },
      { label: 'Agosto', sales: 11400, orders: 172, margin: 6020 },
      { label: 'Septiembre', sales: 13200, orders: 198, margin: 7150 },
    ];
  }, [period]);

  const maxSales = Math.max(...chartData.map((d) => d.sales)) * 1.15;
  const maxTopSalesCount = topSellers[0]?.salesCount || 1;

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Title & Period Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-200/60 dark:border-neutral-800">
        <div>
          <div className="text-xs uppercase tracking-wider text-neutral-400 dark:text-neutral-500 font-semibold">
            Inteligencia de Negocio & Finanzas
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-white tracking-tight">
            Análisis Operativo & Reportes
          </h1>
        </div>

        {/* Period Selector */}
        <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#16181d] border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-2xs text-xs font-semibold">
          <button
            onClick={() => setPeriod('week')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              period === 'week'
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            Últimos 7 Días
          </button>
          <button
            onClick={() => setPeriod('month')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              period === 'month'
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            Este Mes
          </button>
          <button
            onClick={() => setPeriod('quarter')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              period === 'quarter'
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            Trimestre
          </button>
        </div>
      </div>

      {/* SECTION: INVENTORY VALUATION & CAPITAL METRICS (Asymmetric Bento) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Main Valuation Summary (7 cols) */}
        <div className="md:col-span-7 bg-white dark:bg-[#16181d] rounded-2xl p-6 border border-neutral-200/90 dark:border-neutral-800 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                Valoración Total del Inventario
              </span>
              <span className="text-xs font-mono-num text-neutral-500 dark:text-neutral-400">
                {valuation.totalUnitsInStock} unidades almacenadas
              </span>
            </div>

            <div className="grid grid-cols-2 gap-6 mt-4">
              <div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">Capital Invertido (Costo Almacén)</div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white font-mono-num mt-1">
                  ${valuation.totalCostValue.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                </div>
                <div className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-0.5">Base contable de costo</div>
              </div>

              <div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">Valor Proyectado de Venta</div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-emerald-700 dark:text-emerald-400 font-mono-num mt-1">
                  ${valuation.totalRetailValue.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                </div>
                <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">Ingreso bruto potencial</div>
              </div>
            </div>

            {/* Proportion Bar: Cost vs Profit */}
            <div className="mt-5">
              <div className="flex justify-between text-xs text-neutral-500 dark:text-neutral-400 mb-1.5">
                <span>Costo ({((valuation.totalCostValue / (valuation.totalRetailValue || 1)) * 100).toFixed(0)}%)</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  Margen Bruto Proyectado: +${valuation.grossPotentialProfit.toLocaleString('es-ES', { maximumFractionDigits: 0 })} ({valuation.avgProfitMargin.toFixed(1)}%)
                </span>
              </div>
              <div className="h-3 w-full bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden flex">
                <div
                  style={{
                    width: `${(valuation.totalCostValue / (valuation.totalRetailValue || 1)) * 100}%`,
                  }}
                  className="bg-neutral-800 dark:bg-neutral-600"
                  title="Costo"
                />
                <div
                  style={{
                    width: `${valuation.avgProfitMargin}%`,
                  }}
                  className="bg-emerald-500"
                  title="Margen de ganancia"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 mt-6 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
            <span>Margen promedio ponderado del catálogo:</span>
            <span className="font-mono-num font-bold text-neutral-900 dark:text-white text-sm">
              {valuation.avgProfitMargin.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Period Comparison Metric Cards (5 cols) */}
        <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-[#16181d] rounded-2xl p-5 border border-neutral-200/90 dark:border-neutral-800 shadow-2xs flex flex-col justify-between">
            <span className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
              Ritmo de Facturación
            </span>
            <div className="my-2">
              <div className="text-2xl font-bold font-mono-num text-neutral-900 dark:text-white">
                +18.4%
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                Crecimiento de ventas frente a la misma semana del ciclo anterior.
              </p>
            </div>
            <div className="inline-flex items-center text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <ArrowUpRight className="w-3.5 h-3.5 mr-1" />
              Tendencia expansiva
            </div>
          </div>

          <div className="bg-white dark:bg-[#16181d] rounded-2xl p-5 border border-neutral-200/90 dark:border-neutral-800 shadow-2xs flex flex-col justify-between">
            <span className="text-xs font-semibold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
              Eficiencia de Rotación
            </span>
            <div className="my-2">
              <div className="text-2xl font-bold font-mono-num text-neutral-900 dark:text-white">
                12.4 días
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                Tiempo promedio para agotar un lote en estantería.
              </p>
            </div>
            <div className="inline-flex items-center text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <ArrowUpRight className="w-3.5 h-3.5 mr-1" />
              Excelente liquidez
            </div>
          </div>

          <div className="col-span-1 sm:col-span-2 bg-neutral-900 dark:bg-neutral-800 text-white rounded-2xl p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-neutral-400">Estado de Liquidación</div>
              <div className="font-display text-lg font-bold mt-0.5">
                Salud Comercial Óptima
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                Sin sobre-acumulación crítica de existencias obsoletas.
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-emerald-400">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION: EVOLUTION OF SALES OVER TIME */}
      <div className="bg-white dark:bg-[#16181d] rounded-2xl p-6 border border-neutral-200/90 dark:border-neutral-800 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-white">
              Evolución Comparativa de Ventas
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Comportamiento de transacciones e ingresos generados según el período seleccionado.
            </p>
          </div>

          <div className="text-xs font-mono-num text-neutral-600 dark:text-neutral-300 bg-neutral-50 dark:bg-[#1c1f26] px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700">
            Total del Período: <strong className="text-neutral-900 dark:text-white">${chartData.reduce((acc, c) => acc + c.sales, 0).toLocaleString()}</strong>
          </div>
        </div>

        {/* Clean SVG Visual Bars */}
        <div className="h-64 w-full flex items-end justify-between gap-3 sm:gap-6 pt-6 px-2">
          {chartData.map((d) => {
            const heightPercent = Math.max(14, (d.sales / maxSales) * 100);

            return (
              <div key={d.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                <div className="text-[11px] font-mono-num font-semibold text-neutral-700 dark:text-neutral-300 opacity-0 group-hover:opacity-100 transition-opacity">
                  ${d.sales}
                </div>
                <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-t-xl relative flex items-end justify-center overflow-hidden h-full max-h-[190px]">
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className="w-full bg-neutral-900 dark:bg-neutral-600 group-hover:bg-neutral-800 dark:group-hover:bg-neutral-500 rounded-t-xl transition-all duration-300 relative"
                  >
                    <div
                      style={{ height: `${(d.margin / (d.sales || 1)) * 100}%` }}
                      className="w-full bg-emerald-600/60 rounded-t-xl"
                      title={`Margen: $${d.margin}`}
                    />
                  </div>
                </div>
                <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white">
                  {d.label}
                </span>
                <span className="text-[10px] text-neutral-400 dark:text-neutral-500 font-mono-num -mt-1">
                  {d.orders} vtas.
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION: BEST SELLERS vs SLOW ROTATION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Performing Best Sellers */}
        <div className="bg-white dark:bg-[#16181d] rounded-2xl p-6 border border-neutral-200/90 dark:border-neutral-800 shadow-2xs">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800 mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="font-display text-base font-bold text-neutral-900 dark:text-white">
                Productos con Mayor Rotación (Top Ventas)
              </h3>
            </div>
            <span className="text-xs text-neutral-400 dark:text-neutral-500 font-mono-num">Histórico</span>
          </div>

          <div className="space-y-4">
            {topSellers.map((p, idx) => {
              const share = ((p.salesCount || 0) / maxTopSalesCount) * 100;
              const revenueGenerated = (p.salesCount || 0) * p.salePrice;

              return (
                <div key={p.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-medium text-neutral-900 dark:text-white">
                      <span className="w-5 text-neutral-400 dark:text-neutral-500 font-mono-num font-bold">
                        #{idx + 1}
                      </span>
                      <span className="truncate max-w-[200px]">{p.name}</span>
                    </div>
                    <div className="font-mono-num text-neutral-800 dark:text-neutral-200">
                      <strong>{p.salesCount || 0}</strong> unidades · <span className="text-neutral-500 dark:text-neutral-400">${revenueGenerated.toFixed(0)}</span>
                    </div>
                  </div>

                  <div className="h-2 w-full bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${Math.max(8, share)}%` }}
                      className="h-full bg-neutral-900 dark:bg-white rounded-full transition-all"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Slow Moving Products & Capital at Risk */}
        <div className="bg-white dark:bg-[#16181d] rounded-2xl p-6 border border-neutral-200/90 dark:border-neutral-800 shadow-2xs">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800 mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <h3 className="font-display text-base font-bold text-neutral-900 dark:text-white">
                Menor Rotación & Capital Inmovilizado
              </h3>
            </div>
            <span className="text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded font-medium border border-amber-200 dark:border-amber-800">
              Alerta de Liquidez
            </span>
          </div>

          <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-4">
            Artículos con escasas ventas que mantienen capital estancado en bodega:
          </p>

          <div className="space-y-3">
            {slowMovers.map((p) => {
              const tiedCapital = p.stock * p.costPrice;

              return (
                <div
                  key={p.id}
                  className="p-3 rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/50 dark:bg-[#1c1f26]/60 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-neutral-900 dark:text-white">{p.name}</div>
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-mono-num mt-0.5">
                      {p.sku} · {p.stock} unidades en stock ({p.salesCount || 0} vendidas)
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-[10px] text-neutral-400 dark:text-neutral-500">Capital Invertido</div>
                    <div className="font-mono-num font-bold text-neutral-900 dark:text-white">
                      ${tiedCapital.toFixed(2)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* SECTION: LOW STOCK PRIORITIZATION TABLE / CARDS */}
      <div className="bg-white dark:bg-[#16181d] rounded-2xl p-6 border border-neutral-200/90 dark:border-neutral-800 shadow-2xs">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800 mb-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <h3 className="font-display text-base font-bold text-neutral-900 dark:text-white">
              Productos Próximos a Agotarse (Matriz de Reposición)
            </h3>
          </div>
          <span className="text-xs font-mono-num text-neutral-500 dark:text-neutral-400 font-medium">
            {lowStockPriority.length} artículos en umbral crítico
          </span>
        </div>

        {lowStockPriority.length === 0 ? (
          <p className="text-xs text-neutral-400 dark:text-neutral-500 text-center py-6">
            No hay productos en estado de stock bajo en este momento.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lowStockPriority.map((p) => {
              const isOut = p.stock === 0;
              const suggestedOrder = Math.max(10, p.minStock * 3 - p.stock);

              return (
                <div
                  key={p.id}
                  className={`p-4 rounded-xl border transition-colors flex flex-col justify-between ${
                    isOut
                      ? 'border-rose-200 dark:border-rose-800 bg-rose-50/40 dark:bg-rose-950/20'
                      : 'border-amber-200 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-950/20'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-mono-num text-neutral-400 dark:text-neutral-500">{p.sku}</span>
                      <span
                        className={`font-semibold px-2 py-0.5 rounded text-[10px] ${
                          isOut
                            ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                            : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {isOut ? 'Agotado' : `${p.stock} unidades`}
                      </span>
                    </div>

                    <h4 className="font-bold text-neutral-900 dark:text-white text-sm">{p.name}</h4>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                      Proveedor: <strong className="text-neutral-700 dark:text-neutral-300">{p.supplierName}</strong>
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-neutral-200/60 dark:border-neutral-800 flex items-center justify-between">
                    <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Sugerido pedir: <strong className="text-neutral-900 dark:text-white">+{suggestedOrder} u.</strong>
                    </span>

                    <button
                      onClick={() => onOpenStockAdjust(p)}
                      className="px-3 py-1 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 text-xs font-semibold rounded-lg shadow-2xs"
                    >
                      Reabastecer
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
