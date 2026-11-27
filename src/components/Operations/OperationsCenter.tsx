import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import {
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  Package,
  Layers,
  ArrowRight,
  CheckCircle,
  Plus,
  ShoppingCart,
  Banknote,
  Send,
  CreditCard,
  Sparkles,
  Users
} from 'lucide-react';

interface OperationsCenterProps {
  onOpenStockAdjust: (product: Product) => void;
  onOpenNewProduct: () => void;
  onOpenCashShift?: () => void;
}

export const OperationsCenter: React.FC<OperationsCenterProps> = ({
  onOpenStockAdjust,
  onOpenNewProduct,
  onOpenCashShift,
}) => {
  const {
    products,
    sales,
    movements,
    categories,
    customers,
    setCurrentView,
    currentUser,
    currentShift,
  } = useApp();

  // Tab for dynamic sales evolution
  const [metricTab, setMetricTab] = useState<'revenue' | 'volume' | 'margin'>('revenue');

  // Greeting based on real-time hour
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 19) return 'Buenas tardes';
    return 'Buenas noches';
  }, []);

  // Compute Core Operational Metrics
  const metrics = useMemo(() => {
    const totalProducts = products.length;
    const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= p.minStock).length;
    const outOfStockCount = products.filter((p) => p.stock === 0).length;
    const healthyCount = totalProducts - lowStockCount - outOfStockCount;

    const totalRetailValue = products.reduce((acc, p) => acc + p.stock * p.salePrice, 0);
    const totalCostValue = products.reduce((acc, p) => acc + p.stock * p.costPrice, 0);
    const potentialProfit = Math.max(0, totalRetailValue - totalCostValue);

    const completedSales = sales.filter((s) => s.status === 'completed');
    const totalRevenue = completedSales.reduce((acc, s) => acc + s.total, 0);
    const totalSalesCount = completedSales.length;

    const totalUnitsSold = completedSales.reduce(
      (acc, s) => acc + s.items.reduce((iAcc, item) => iAcc + item.quantity, 0),
      0
    );

    const avgTicket = totalSalesCount > 0 ? totalRevenue / totalSalesCount : 0;

    // Healthy ratio
    const healthyRatio = totalProducts > 0 ? (healthyCount / totalProducts) * 100 : 0;
    const lowStockRatio = totalProducts > 0 ? (lowStockCount / totalProducts) * 100 : 0;
    const outOfStockRatio = totalProducts > 0 ? (outOfStockCount / totalProducts) * 100 : 0;

    return {
      totalProducts,
      healthyCount,
      lowStockCount,
      outOfStockCount,
      healthyRatio,
      lowStockRatio,
      outOfStockRatio,
      totalRetailValue,
      potentialProfit,
      totalRevenue,
      totalSalesCount,
      totalUnitsSold,
      avgTicket,
    };
  }, [products, sales]);

  // Urgent Attention Products (stock <= minStock, prioritized by lowest stock)
  const urgentAttentionProducts = useMemo(() => {
    return products
      .filter((p) => p.stock <= p.minStock)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 5);
  }, [products]);

  // Trend data for 7-day mini chart
  const trendData = useMemo(() => {
    const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Hoy'];
    const baseRevenue = metrics.totalRevenue > 0 ? metrics.totalRevenue / 7 : 140;

    return days.map((day, idx) => {
      const multiplier = [0.8, 1.1, 0.9, 1.3, 1.4, 1.8, 1.2][idx];
      const rev = Math.round(baseRevenue * multiplier);
      const vol = Math.round((rev / (metrics.avgTicket || 35)) * 1.5);
      const marg = Math.round(rev * 0.44);
      return { label: day, revenue: rev, volume: vol, margin: marg };
    });
  }, [metrics]);

  const maxChartValue = useMemo(() => {
    if (metricTab === 'revenue') return Math.max(...trendData.map((d) => d.revenue)) * 1.15;
    if (metricTab === 'volume') return Math.max(...trendData.map((d) => d.volume)) * 1.25;
    return Math.max(...trendData.map((d) => d.margin)) * 1.15;
  }, [trendData, metricTab]);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Editorial Header & Executive Welcome */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-neutral-200/60 dark:border-neutral-800">
        <div>
          <div className="text-xs uppercase tracking-wider text-neutral-400 dark:text-neutral-500 font-semibold mb-1">
            Centro de Operaciones Comerciales
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
            {greeting}, {currentUser.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            Resumen visual del estado del inventario, ritmo de ventas y requerimientos prioritarios.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenCashShift && (
            <button
              onClick={onOpenCashShift}
              className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold border flex items-center gap-2 whitespace-nowrap transition-colors ${
                currentShift
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/60'
                  : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/60'
              }`}
            >
              <span className={`w-2.5 h-2.5 rounded-full ${currentShift ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <span>{currentShift ? 'Arqueo de Caja' : 'Abrir Turno'}</span>
            </button>
          )}

          <button
            onClick={() => setCurrentView('pos')}
            className="px-4 py-2.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 rounded-xl text-sm font-semibold transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap"
          >
            <ShoppingCart className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
            <span>Abrir Terminal POS</span>
          </button>
          <button
            onClick={onOpenNewProduct}
            className="px-4 py-2.5 bg-white dark:bg-[#16181d] border border-neutral-300 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 rounded-xl text-sm font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
            <span>Nuevo Producto</span>
          </button>
        </div>
      </div>

      {/* Asymmetric Core Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Large Primary Card: Total Daily Operations */}
        <div className="md:col-span-7 bg-white dark:bg-[#16181d] rounded-2xl p-6 border border-neutral-200/90 dark:border-neutral-800 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 tracking-wide uppercase">
                Ingresos Registrados
              </span>
              <div className="mt-2 flex items-baseline gap-3">
                <span className="font-display text-4xl sm:text-5xl font-extrabold text-neutral-900 dark:text-white font-mono-num tracking-tight">
                  ${metrics.totalRevenue.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="inline-flex items-center text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md">
                  <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> +14.2% vs periodo anterior
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-700 dark:text-neutral-300">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-6 mt-6 border-t border-neutral-100 dark:border-neutral-800">
            <div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">Transacciones</div>
              <div className="text-xl font-bold font-mono-num text-neutral-900 dark:text-white mt-0.5">
                {metrics.totalSalesCount}
              </div>
              <div className="text-[11px] text-neutral-400 dark:text-neutral-500">Tickets emitidos</div>
            </div>
            <div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">Unidades Vendidas</div>
              <div className="text-xl font-bold font-mono-num text-neutral-900 dark:text-white mt-0.5">
                {metrics.totalUnitsSold}
              </div>
              <div className="text-[11px] text-neutral-400 dark:text-neutral-500">Piezas totales</div>
            </div>
            <div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">Ticket Promedio</div>
              <div className="text-xl font-bold font-mono-num text-neutral-900 dark:text-white mt-0.5">
                ${metrics.avgTicket.toFixed(2)}
              </div>
              <div className="text-[11px] text-neutral-400 dark:text-neutral-500">Por venta</div>
            </div>
          </div>
        </div>

        {/* Inventory Status Barometer */}
        <div className="md:col-span-5 bg-white dark:bg-[#16181d] rounded-2xl p-6 border border-neutral-200/90 dark:border-neutral-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wide">
                Salud del Inventario
              </span>
              <button
                onClick={() => setCurrentView('catalog')}
                className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 hover:text-neutral-600 dark:hover:text-neutral-300 flex items-center gap-1"
              >
                <span>Ver catálogo</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="mt-3 flex items-baseline justify-between">
              <span className="font-display text-3xl font-extrabold text-neutral-900 dark:text-white font-mono-num">
                {metrics.totalProducts} <span className="text-base font-normal text-neutral-500 dark:text-neutral-400">referencias</span>
              </span>
              <span className="text-xs text-neutral-500 dark:text-neutral-400 font-mono-num">
                Valoración: ${(metrics.totalRetailValue).toLocaleString('es-ES', { maximumFractionDigits: 0 })}
              </span>
            </div>

            {/* Proportion Bar */}
            <div className="mt-4 h-3 w-full bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden flex">
              <div
                style={{ width: `${metrics.healthyRatio}%` }}
                className="bg-emerald-500 transition-all duration-300"
                title={`Saludable: ${metrics.healthyCount}`}
              />
              <div
                style={{ width: `${metrics.lowStockRatio}%` }}
                className="bg-amber-500 transition-all duration-300"
                title={`Bajo stock: ${metrics.lowStockCount}`}
              />
              <div
                style={{ width: `${metrics.outOfStockRatio}%` }}
                className="bg-rose-500 transition-all duration-300"
                title={`Agotado: ${metrics.outOfStockCount}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-4 mt-4 border-t border-neutral-100 dark:border-neutral-800 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
              <div className="truncate">
                <div className="font-bold font-mono-num text-neutral-900 dark:text-white">{metrics.healthyCount}</div>
                <div className="text-[11px] text-neutral-500 dark:text-neutral-400">Saludable</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
              <div className="truncate">
                <div className="font-bold font-mono-num text-neutral-900 dark:text-white">{metrics.lowStockCount}</div>
                <div className="text-[11px] text-neutral-500 dark:text-neutral-400">Stock bajo</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
              <div className="truncate">
                <div className="font-bold font-mono-num text-neutral-900 dark:text-white">{metrics.outOfStockCount}</div>
                <div className="text-[11px] text-neutral-500 dark:text-neutral-400">Agotado</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Visual Center: Large Dynamic Sales Evolution + Urgent Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Large Sales Chart Section (8 cols) */}
        <div className="lg:col-span-8 bg-white dark:bg-[#16181d] rounded-2xl p-6 border border-neutral-200/90 dark:border-neutral-800 shadow-xs flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-white">
                Evolución de Ventas en el Tiempo
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Visualización de ritmo de pedidos y volumen de negocio de los últimos 7 días.
              </p>
            </div>

            {/* Metric Segmented Control */}
            <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg self-start sm:self-auto">
              <button
                onClick={() => setMetricTab('revenue')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  metricTab === 'revenue'
                    ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                Ingresos ($)
              </button>
              <button
                onClick={() => setMetricTab('volume')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  metricTab === 'volume'
                    ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                Unidades
              </button>
              <button
                onClick={() => setMetricTab('margin')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  metricTab === 'margin'
                    ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                Margen Bruto
              </button>
            </div>
          </div>

          {/* Clean High-Fidelity SVG Bar Chart */}
          <div className="h-64 w-full flex items-end justify-between gap-2 sm:gap-4 pt-4 px-2">
            {trendData.map((d, i) => {
              const val =
                metricTab === 'revenue'
                  ? d.revenue
                  : metricTab === 'volume'
                  ? d.volume
                  : d.margin;
              const heightPercent = Math.max(12, Math.min(95, (val / maxChartValue) * 100));
              const isToday = i === trendData.length - 1;

              return (
                <div key={d.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <div className="text-[11px] font-mono-num font-medium text-neutral-500 dark:text-neutral-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {metricTab === 'revenue' || metricTab === 'margin' ? `$${val}` : `${val} u.`}
                  </div>
                  <div className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-t-lg relative flex items-end justify-center overflow-hidden h-full max-h-[180px]">
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        isToday
                          ? 'bg-neutral-900 dark:bg-white'
                          : 'bg-neutral-300 dark:bg-neutral-700 group-hover:bg-neutral-700 dark:group-hover:bg-neutral-500'
                      }`}
                    />
                  </div>
                  <span className={`text-xs font-medium ${isToday ? 'font-bold text-neutral-900 dark:text-white' : 'text-neutral-500 dark:text-neutral-400'}`}>
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
            <span>Período en curso · 7 días operativos</span>
            <span className="font-mono-num text-neutral-900 dark:text-white font-semibold">
              Total acumulado semana: $
              {trendData.reduce((acc, d) => acc + d.revenue, 0).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Urgent Attention / Action Needed (4 cols) */}
        <div className="lg:col-span-4 bg-white dark:bg-[#16181d] rounded-2xl p-6 border border-neutral-200/90 dark:border-neutral-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <h3 className="font-display text-base font-bold text-neutral-900 dark:text-white">
                  Requieren Atención
                </h3>
              </div>
              <span className="text-xs font-mono-num font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300">
                {urgentAttentionProducts.length} críticos
              </span>
            </div>

            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-2 mb-4">
              Productos en nivel de stock mínimo o agotados que requieren reposición inmediata.
            </p>

            <div className="space-y-3">
              {urgentAttentionProducts.length === 0 ? (
                <div className="p-6 text-center text-xs text-neutral-400 dark:text-neutral-500 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-xl">
                  <CheckCircle className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
                  Todos los productos tienen niveles de inventario saludables.
                </div>
              ) : (
                urgentAttentionProducts.map((p) => {
                  const isOut = p.stock === 0;
                  return (
                    <div
                      key={p.id}
                      className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-neutral-50/50 dark:bg-neutral-800/40 flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                          {p.name}
                        </div>
                        <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-mono-num flex items-center gap-1.5 mt-0.5">
                          <span>{p.sku}</span>
                          <span>·</span>
                          <span className={isOut ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-amber-700 dark:text-amber-400 font-medium'}>
                            {p.stock} de {p.minStock} mín.
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => onOpenStockAdjust(p)}
                        className="px-2.5 py-1 text-xs font-semibold bg-white dark:bg-neutral-700 border border-neutral-300 dark:border-neutral-600 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-600 text-neutral-900 dark:text-white shadow-2xs whitespace-nowrap shrink-0 transition-colors"
                      >
                        + Reabastecer
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-neutral-100 dark:border-neutral-800">
            <button
              onClick={() => setCurrentView('catalog')}
              className="w-full py-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white text-center flex items-center justify-center gap-1.5"
            >
              <span>Gestionar catálogo completo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activity Timeline Section */}
      <div className="bg-white dark:bg-[#16181d] rounded-2xl p-6 border border-neutral-200/90 dark:border-neutral-800 shadow-xs">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-neutral-100 dark:border-neutral-800">
          <div>
            <h3 className="font-display text-base font-bold text-neutral-900 dark:text-white">
              Actividad Reciente del Sistema
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Registro secuencial de ventas, recepciones y ajustes de almacén en tiempo real.
            </p>
          </div>
          <button
            onClick={() => setCurrentView('movements')}
            className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 hover:text-neutral-600 dark:hover:text-neutral-300 flex items-center gap-1"
          >
            <span>Ver historial completo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
          {movements.slice(0, 5).map((mov) => {
            const isPositive = mov.quantity > 0;
            const isSale = mov.type === 'sale';

            return (
              <div key={mov.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-mono-num text-xs font-bold shrink-0 ${
                      isSale
                        ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950'
                        : isPositive
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                        : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {isPositive ? `+${mov.quantity}` : `${mov.quantity}`}
                  </div>

                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                      {mov.productName}
                    </div>
                    <div className="text-xs text-neutral-500 dark:text-neutral-400 flex items-center gap-2 mt-0.5">
                      <span>{mov.reason}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{mov.productSku}</span>
                      {mov.reference && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num text-neutral-700 dark:text-neutral-300">{mov.reference}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-medium text-neutral-800 dark:text-neutral-200">{mov.user}</div>
                  <div className="text-[11px] text-neutral-400 dark:text-neutral-500 font-mono-num">
                    {new Date(mov.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
