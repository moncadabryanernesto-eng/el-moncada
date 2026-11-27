import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Plus,
  ArrowUpDown,
  AlertCircle,
  Package,
  Edit2,
  Trash2,
  ArrowUpRight,
  RefreshCw,
  Box,
  TrendingUp,
  Tag
} from 'lucide-react';

interface CatalogViewProps {
  onOpenNewProduct: () => void;
  onEditProduct: (product: Product) => void;
  onOpenStockAdjust: (product: Product) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  onOpenNewProduct,
  onEditProduct,
  onOpenStockAdjust,
}) => {
  const { products, categories, deleteProduct } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'healthy' | 'low' | 'out'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'stock-asc' | 'stock-desc' | 'price-desc' | 'price-asc' | 'sales'>('stock-asc');
  const [viewMode, setViewMode] = useState<'cards' | 'rows'>('cards');

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Search query (name, sku, description)
        const q = searchQuery.toLowerCase();
        const matchesSearch =
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q);

        if (!matchesSearch) return false;

        // Category filter
        if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) {
          return false;
        }

        // Status filter
        if (selectedStatus === 'healthy' && p.stock <= p.minStock) return false;
        if (selectedStatus === 'low' && (p.stock <= 0 || p.stock > p.minStock)) return false;
        if (selectedStatus === 'out' && p.stock > 0) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'stock-asc') return a.stock - b.stock;
        if (sortBy === 'stock-desc') return b.stock - a.stock;
        if (sortBy === 'price-desc') return b.salePrice - a.salePrice;
        if (sortBy === 'price-asc') return a.salePrice - b.salePrice;
        if (sortBy === 'sales') return (b.salesCount || 0) - (a.salesCount || 0);
        return 0;
      });
  }, [products, searchQuery, selectedCategory, selectedStatus, sortBy]);

  // Counts for status pills
  const counts = useMemo(() => {
    const all = products.length;
    const low = products.filter((p) => p.stock > 0 && p.stock <= p.minStock).length;
    const out = products.filter((p) => p.stock === 0).length;
    const healthy = all - low - out;
    return { all, healthy, low, out };
  }, [products]);

  // Status visual badge
  const getStatusBadge = (p: Product) => {
    if (p.stock === 0) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
          Agotado
        </span>
      );
    }
    if (p.stock <= p.minStock) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          Stock Bajo ({p.stock})
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        Saludable ({p.stock})
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-neutral-200/60 dark:border-neutral-800">
        <div>
          <div className="text-xs uppercase tracking-wider text-neutral-400 dark:text-neutral-500 font-semibold mb-1">
            Catálogo & Existencias
          </div>
          <h1 className="font-display text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
            Inventario Inteligente
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            {products.length} productos registrados · {counts.low + counts.out} alertas de reposición
          </p>
        </div>

        {/* View mode switcher & New product button */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          {/* Grid vs Row Toggle */}
          <div className="flex items-center p-1 bg-white dark:bg-[#16181d] border border-neutral-200 dark:border-neutral-800 rounded-lg shadow-2xs">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'cards'
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
              title="Vista de Tarjetas Visuales"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('rows')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'rows'
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
              title="Vista de Filas Detalladas"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={onOpenNewProduct}
            className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 text-xs sm:text-sm font-semibold rounded-lg transition-colors shadow-sm flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Crear Producto</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-white dark:bg-[#16181d] p-4 rounded-2xl border border-neutral-200/90 dark:border-neutral-800 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre, SKU (ej. CAF-MOL-02) o categoría..."
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white focus:bg-white dark:focus:bg-[#16181d] transition-colors"
            />
          </div>

          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-700 dark:text-neutral-300 focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
          >
            <option value="all">Todas las Categorías ({categories.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-[#1c1f26] border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-700 dark:text-neutral-300 focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-white"
          >
            <option value="stock-asc">Prioridad Stock: Menor a Mayor</option>
            <option value="stock-desc">Stock: Mayor a Menor</option>
            <option value="price-desc">Precio: Mayor a Menor</option>
            <option value="price-asc">Precio: Menor a Mayor</option>
            <option value="name">Nombre: A - Z</option>
            <option value="sales">Más Vendidos (Rotación)</option>
          </select>
        </div>

        {/* Status Filter Segmented Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-neutral-100 dark:border-neutral-800 text-xs">
          <span className="text-neutral-400 dark:text-neutral-500 font-medium mr-1 text-[11px] uppercase tracking-wider">
            Estado:
          </span>
          <button
            onClick={() => setSelectedStatus('all')}
            className={`px-3 py-1 rounded-md font-medium transition-colors ${
              selectedStatus === 'all'
                ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            Todos ({counts.all})
          </button>
          <button
            onClick={() => setSelectedStatus('healthy')}
            className={`px-3 py-1 rounded-md font-medium transition-colors flex items-center gap-1.5 ${
              selectedStatus === 'healthy'
                ? 'bg-emerald-800 dark:bg-emerald-900 text-white font-semibold'
                : 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Saludable ({counts.healthy})
          </button>
          <button
            onClick={() => setSelectedStatus('low')}
            className={`px-3 py-1 rounded-md font-medium transition-colors flex items-center gap-1.5 ${
              selectedStatus === 'low'
                ? 'bg-amber-800 dark:bg-amber-900 text-white font-semibold'
                : 'text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Stock Bajo ({counts.low})
          </button>
          <button
            onClick={() => setSelectedStatus('out')}
            className={`px-3 py-1 rounded-md font-medium transition-colors flex items-center gap-1.5 ${
              selectedStatus === 'out'
                ? 'bg-rose-800 dark:bg-rose-900 text-white font-semibold'
                : 'text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            Agotado ({counts.out})
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white dark:bg-[#16181d] rounded-2xl border border-neutral-200/90 dark:border-neutral-800 p-12 text-center max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-400 mx-auto mb-3">
            <Package className="w-6 h-6" />
          </div>
          <h3 className="font-display text-base font-bold text-neutral-900 dark:text-white">
            No se encontraron productos
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 mb-4">
            No hay artículos que coincidan con los filtros aplicados. Intenta ajustar la búsqueda o agrega un nuevo producto al catálogo.
          </p>
          <button
            onClick={onOpenNewProduct}
            className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 text-xs font-semibold rounded-lg"
          >
            + Crear nuevo producto
          </button>
        </div>
      ) : viewMode === 'cards' ? (
        /* Modern Asymmetric Visual Cards Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map((p) => {
            const marginAmount = p.salePrice - p.costPrice;
            const marginPercent = p.salePrice > 0 ? (marginAmount / p.salePrice) * 100 : 0;

            return (
              <div
                key={p.id}
                className="bg-white dark:bg-[#16181d] rounded-2xl border border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 shadow-2xs hover:shadow-xs transition-all duration-200 flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  {/* Image area with fallback */}
                  <div className="relative aspect-4/3 bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                    {p.imageUrl ? (
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-neutral-100 dark:bg-neutral-800 text-neutral-400 p-4 text-center">
                        <Box className="w-8 h-8 stroke-1 text-neutral-400 mb-1" />
                        <span className="text-[11px] font-mono-num text-neutral-400">{p.sku}</span>
                      </div>
                    )}

                    {/* Category kicker */}
                    <div className="absolute top-2.5 left-2.5 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md px-2 py-0.5 rounded text-[11px] font-medium text-neutral-800 dark:text-neutral-200 shadow-2xs">
                      {p.categoryName}
                    </div>

                    <div className="absolute top-2.5 right-2.5">
                      {getStatusBadge(p)}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-3">
                    <div>
                      <div className="text-[11px] font-mono-num text-neutral-400 dark:text-neutral-500">
                        {p.sku}
                      </div>
                      <h3 className="font-display text-sm font-bold text-neutral-900 dark:text-white leading-snug mt-0.5 line-clamp-1">
                        {p.name}
                      </h3>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 mt-1 leading-relaxed">
                        {p.description}
                      </p>
                    </div>

                    {/* Stock indicator gauge */}
                    <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-neutral-500 dark:text-neutral-400">Existencias</span>
                        <span className="font-mono-num font-bold text-neutral-900 dark:text-white">
                          {p.stock} <span className="font-normal text-neutral-400">{p.unit}</span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                        <div
                          style={{
                            width: `${Math.min(100, Math.max(8, (p.stock / (p.minStock * 3 || 10)) * 100))}%`,
                          }}
                          className={`h-full rounded-full transition-all ${
                            p.stock === 0
                              ? 'bg-rose-500'
                              : p.stock <= p.minStock
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Price and Margin */}
                    <div className="flex items-end justify-between pt-1">
                      <div>
                        <div className="text-[10px] text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                          Precio Venta
                        </div>
                        <div className="font-mono-num text-lg font-bold text-neutral-900 dark:text-white">
                          ${p.salePrice.toFixed(2)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-neutral-400 dark:text-neutral-500">Margen Bruto</div>
                        <div className="font-mono-num text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          {marginPercent.toFixed(0)}% (+${marginAmount.toFixed(1)})
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="p-3 bg-neutral-50/70 dark:bg-[#1c1f26]/70 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between gap-1.5">
                  <button
                    onClick={() => onOpenStockAdjust(p)}
                    className="flex-1 py-1.5 px-2 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600 rounded-lg text-xs font-semibold text-neutral-900 dark:text-white shadow-2xs hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors flex items-center justify-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3 text-neutral-500 dark:text-neutral-400" />
                    <span>Ajustar Stock</span>
                  </button>

                  <button
                    onClick={() => onEditProduct(p)}
                    className="p-1.5 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600 rounded-lg text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition-colors"
                    title="Editar producto"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      if (confirm(`¿Eliminar "${p.name}" del catálogo?`)) {
                        deleteProduct(p.id);
                      }
                    }}
                    className="p-1.5 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:border-rose-300 rounded-lg text-neutral-400 hover:text-rose-600 transition-colors"
                    title="Eliminar producto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* High-Density Modern Rows View */
        <div className="bg-white dark:bg-[#16181d] rounded-2xl border border-neutral-200/90 dark:border-neutral-800 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs text-neutral-400 dark:text-neutral-500 font-semibold uppercase tracking-wider bg-neutral-50/70 dark:bg-[#1c1f26]/70">
                  <th className="py-3 px-4">Producto</th>
                  <th className="py-3 px-4">SKU / Categoría</th>
                  <th className="py-3 px-4 text-right">Precio Venta</th>
                  <th className="py-3 px-4 text-right">Costo / Margen</th>
                  <th className="py-3 px-4 text-center">Stock</th>
                  <th className="py-3 px-4 text-center">Estado</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800 text-sm">
                {filteredProducts.map((p) => {
                  const marginAmount = p.salePrice - p.costPrice;
                  const marginPercent = p.salePrice > 0 ? (marginAmount / p.salePrice) * 100 : 0;

                  return (
                    <tr key={p.id} className="hover:bg-neutral-50/70 dark:hover:bg-neutral-800/40 transition-colors">
                      {/* Product Name & thumbnail */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-neutral-100 dark:bg-neutral-800 shrink-0 overflow-hidden">
                            {p.imageUrl ? (
                              <img
                                src={p.imageUrl}
                                alt={p.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-neutral-400">
                                <Box className="w-4 h-4" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-neutral-900 dark:text-white leading-snug">
                              {p.name}
                            </div>
                            <div className="text-xs text-neutral-400 dark:text-neutral-500 truncate max-w-xs">
                              {p.supplierName}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* SKU / Category */}
                      <td className="py-3 px-4">
                        <div className="font-mono-num text-xs text-neutral-600 dark:text-neutral-300 font-medium">
                          {p.sku}
                        </div>
                        <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                          {p.categoryName}
                        </div>
                      </td>

                      {/* Price */}
                      <td className="py-3 px-4 text-right font-mono-num font-bold text-neutral-900 dark:text-white">
                        ${p.salePrice.toFixed(2)}
                      </td>

                      {/* Cost / Margin */}
                      <td className="py-3 px-4 text-right">
                        <div className="font-mono-num text-xs text-neutral-500 dark:text-neutral-400">
                          ${p.costPrice.toFixed(2)}
                        </div>
                        <div className="font-mono-num text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                          +{marginPercent.toFixed(0)}%
                        </div>
                      </td>

                      {/* Stock */}
                      <td className="py-3 px-4 text-center">
                        <span className="font-mono-num font-bold text-neutral-900 dark:text-white">
                          {p.stock}
                        </span>{' '}
                        <span className="text-xs text-neutral-400 dark:text-neutral-500">/ {p.minStock} mín</span>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 text-center">
                        {getStatusBadge(p)}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onOpenStockAdjust(p)}
                            className="px-2.5 py-1 text-xs font-semibold bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs"
                            title="Ajustar stock"
                          >
                            Stock
                          </button>
                          <button
                            onClick={() => onEditProduct(p)}
                            className="p-1 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded"
                            title="Editar"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`¿Eliminar "${p.name}"?`)) deleteProduct(p.id);
                            }}
                            className="p-1 text-neutral-400 hover:text-rose-600 rounded"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
