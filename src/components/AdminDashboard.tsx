import React, { useState } from 'react';
import { Product, Order, Coupon, CoverCategory, SmartphoneBrand, CoverMaterial } from '../types';
import { SUPPORTED_BRANDS } from '../utils/models';
import { 
  Package, 
  ShoppingBag, 
  DollarSign, 
  TrendingUp, 
  Users, 
  Tag, 
  Plus, 
  Trash2, 
  Edit, 
  Check, 
  ExternalLink, 
  Download, 
  Eye, 
  Search,
  Filter,
  Layers,
  ArrowUpRight
} from 'lucide-react';

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  onUpdateProduct: (product: Product) => void;
  onAddProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => void;
  onExitAdmin: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  orders,
  onUpdateProduct,
  onAddProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onExitAdmin,
}) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'orders' | 'products' | 'custom-print' | 'coupons'>('analytics');
  const [orderFilter, setOrderFilter] = useState<string>('all');
  const [productSearch, setProductSearch] = useState<string>('');

  // Editing or adding product modal
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // New product form state
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState(24.99);
  const [newProdCategory, setNewProdCategory] = useState<CoverCategory>('Luxury Aesthetic Covers');
  const [newProdImage, setNewProdImage] = useState(products[0]?.image || '');
  const [newProdStock, setNewProdStock] = useState(50);

  // Analytics Math
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const totalOrdersCount = orders.length;
  const avgOrderValue = totalOrdersCount > 0 ? totalRevenue / totalOrdersCount : 0;
  const customOrders = orders.filter((o) => o.items.some((i) => i.isCustom));

  const filteredOrders = orders.filter((o) => {
    if (orderFilter === 'all') return true;
    return o.status === orderFilter;
  });

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.category.toLowerCase().includes(productSearch.toLowerCase())
  );

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAddingNew) {
      const prod: Product = {
        id: `prod-${Date.now()}`,
        name: newProdName,
        slug: newProdName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        category: newProdCategory,
        price: Number(newProdPrice),
        originalPrice: Number(newProdPrice) + 10,
        rating: 5.0,
        reviewsCount: 1,
        image: newProdImage,
        galleryImages: [newProdImage],
        description: 'New premium smartphone case with zero-fade finish.',
        features: ['10ft Drop Tested', 'Anti-Yellowing Formula', 'Laser Cutouts'],
        materialsAvailable: ['Matte Hard Polycarbonate', 'Shockproof Armor', 'Glossy Glass Finish'],
        defaultMaterial: 'Matte Hard Polycarbonate',
        compatibleBrands: ['Apple iPhone', 'Samsung Galaxy', 'OnePlus', 'Google Pixel'],
        inStock: true,
        stockCount: newProdStock,
        tags: ['New', 'Trending'],
      };
      onAddProduct(prod);
      setIsAddingNew(false);
      setNewProdName('');
    } else if (editingProduct) {
      onUpdateProduct(editingProduct);
      setEditingProduct(null);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-neutral-800 gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-widest text-purple-400 font-bold bg-purple-950/80 px-2.5 py-0.5 rounded-full border border-purple-800/80">
              Admin Studio
            </span>
            <span className="text-xs text-neutral-500">· Full Store Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            Store Administration & Production
          </h1>
        </div>

        <button
          onClick={onExitAdmin}
          className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold rounded-xl transition-colors self-start sm:self-auto"
        >
          Exit to Storefront
        </button>
      </div>

      {/* Navigation Subtabs */}
      <div className="flex items-center gap-2 pb-6 overflow-x-auto border-b border-neutral-800/80 mb-8">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
            activeTab === 'analytics'
              ? 'bg-purple-600 text-white'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <TrendingUp className="w-4 h-4" /> Sales Analytics
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
            activeTab === 'orders'
              ? 'bg-purple-600 text-white'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <ShoppingBag className="w-4 h-4" /> Customer Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('custom-print')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
            activeTab === 'custom-print'
              ? 'bg-purple-600 text-white'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <Layers className="w-4 h-4" /> Custom Print Queue ({customOrders.length})
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
            activeTab === 'products'
              ? 'bg-purple-600 text-white'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <Package className="w-4 h-4" /> Products & Inventory ({products.length})
        </button>
      </div>

      {/* TAB 1: ANALYTICS OVERVIEW */}
      {activeTab === 'analytics' && (
        <div className="space-y-8">
          {/* Key Metric Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
              <div className="flex items-center justify-between text-neutral-400 text-xs mb-3">
                <span>Total Gross Sales</span>
                <DollarSign className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-white tabular-nums">${totalRevenue.toFixed(2)}</div>
              <div className="text-[11px] text-emerald-400 mt-2 flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5" /> +24% this week
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
              <div className="flex items-center justify-between text-neutral-400 text-xs mb-3">
                <span>Total Orders</span>
                <ShoppingBag className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-2xl font-bold text-white tabular-nums">{totalOrdersCount}</div>
              <div className="text-[11px] text-purple-400 mt-2 flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5" /> {customOrders.length} custom personalized
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
              <div className="flex items-center justify-between text-neutral-400 text-xs mb-3">
                <span>Average Order Value</span>
                <TrendingUp className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-2xl font-bold text-white tabular-nums">${avgOrderValue.toFixed(2)}</div>
              <div className="text-[11px] text-neutral-400 mt-2">
                Higher on Shockproof & MagSafe cases
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
              <div className="flex items-center justify-between text-neutral-400 text-xs mb-3">
                <span>Active SKU Catalog</span>
                <Package className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl font-bold text-white tabular-nums">{products.length}</div>
              <div className="text-[11px] text-neutral-400 mt-2">Across 16 smartphone brands</div>
            </div>
          </div>

          {/* Top Selling Products */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6">
            <h3 className="text-base font-bold text-white mb-4">Top Performing Cover Designs</h3>
            <div className="divide-y divide-neutral-800">
              {products.slice(0, 4).map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-10 h-10 object-cover rounded-lg bg-neutral-950"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h4 className="font-semibold text-white">{p.name}</h4>
                      <span className="text-neutral-400">{p.category}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-white tabular-nums">${p.price.toFixed(2)}</span>
                    <span className="text-[11px] text-neutral-400 block">{p.stockCount} in stock</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ORDER MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          {/* Order filters */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {['all', 'Confirmed', 'In Production', 'Dispatched', 'Delivered'].map((status) => (
              <button
                key={status}
                onClick={() => setOrderFilter(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all ${
                  orderFilter === status
                    ? 'bg-purple-600 text-white'
                    : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Orders table */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-950 text-neutral-400 font-semibold border-b border-neutral-800 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-4">Order ID & Date</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Items</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/80">
                  {filteredOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-neutral-800/40 transition-colors">
                      <td className="p-4">
                        <span className="font-bold text-white block">{ord.id}</span>
                        <span className="text-[10px] text-neutral-500 font-mono">
                          {ord.trackingNumber}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="font-medium text-white block">{ord.customerName}</span>
                        <span className="text-neutral-400 text-[11px]">{ord.shippingAddress.city}</span>
                      </td>
                      <td className="p-4">
                        <span className="text-neutral-300">
                          {ord.items.map((i) => `${i.title} (${i.model})`).join(', ')}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-white tabular-nums">${ord.total.toFixed(2)}</td>
                      <td className="p-4">
                        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-300">
                          {ord.paymentMethod}
                        </span>
                      </td>
                      <td className="p-4">
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                            ord.status === 'Delivered'
                              ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                              : ord.status === 'Dispatched'
                              ? 'bg-blue-950 text-blue-400 border-blue-800'
                              : 'bg-purple-950 text-purple-300 border-purple-800'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <select
                          value={ord.status}
                          onChange={(e) =>
                            onUpdateOrderStatus(ord.id, e.target.value as Order['status'])
                          }
                          className="bg-neutral-950 border border-neutral-700 rounded-lg px-2 py-1 text-[11px] text-white"
                        >
                          <option value="Confirmed">Confirmed</option>
                          <option value="In Production">In Production</option>
                          <option value="Dispatched">Dispatched</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOM PRINTING QUEUE */}
      {activeTab === 'custom-print' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
            <div>
              <h2 className="text-base font-bold text-white">Custom Photo & Artwork Queue</h2>
              <p className="text-xs text-neutral-400">
                Customer-uploaded images ready for high-resolution UV sublimation printing.
              </p>
            </div>
            <span className="text-xs text-purple-400 font-semibold">
              {customOrders.length} custom jobs
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customOrders.map((ord) => {
              const customItem = ord.items.find((i) => i.isCustom);
              if (!customItem) return null;

              return (
                <div
                  key={ord.id}
                  className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white text-xs">{ord.id}</span>
                      <span className="text-neutral-400 text-[11px] block">{ord.customerName}</span>
                    </div>
                    <span className="text-[10px] text-purple-300 font-semibold bg-purple-950 px-2 py-0.5 rounded-full border border-purple-800">
                      {ord.status}
                    </span>
                  </div>

                  <div className="flex gap-4">
                    <img
                      src={customItem.image}
                      alt="Uploaded print asset"
                      className="w-24 h-28 object-cover rounded-xl bg-neutral-950 border border-neutral-700 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="text-xs space-y-1">
                      <h4 className="font-semibold text-white">{customItem.title}</h4>
                      <p className="text-neutral-400">
                        Target Phone: <strong className="text-white">{customItem.brand} {customItem.model}</strong>
                      </p>
                      <p className="text-neutral-400">
                        Finish: <span className="text-neutral-200">{customItem.material}</span>
                      </p>
                      {customItem.customDesign?.customText && (
                        <p className="text-neutral-400">
                          Custom Inscription: <strong className="text-purple-300">"{customItem.customDesign.customText}"</strong>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-neutral-800">
                    <span className="text-[11px] text-neutral-400 font-mono">
                      Resolution: 300+ DPI Ready
                    </span>
                    <button
                      onClick={() => alert(`Simulating high-res raster print download for Order ${ord.id}`)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold rounded-lg transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" /> Download UV Print File
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: PRODUCT & INVENTORY MANAGEMENT */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search products by name or category..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-700 rounded-xl pl-9 pr-4 py-2 text-xs text-white"
              />
            </div>

            <button
              onClick={() => {
                setIsAddingNew(true);
                setEditingProduct(null);
                setNewProdName('');
              }}
              className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold shadow-lg transition-colors self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" /> Add New Cover Design
            </button>
          </div>

          {/* Add / Edit Product Modal */}
          {(isAddingNew || editingProduct) && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-neutral-900 border border-neutral-700 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                  <h3 className="text-base font-bold text-white">
                    {isAddingNew ? 'Add New Phone Case' : `Edit: ${editingProduct?.name}`}
                  </h3>
                  <button
                    onClick={() => {
                      setIsAddingNew(false);
                      setEditingProduct(null);
                    }}
                    className="text-neutral-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
                  <div>
                    <label className="text-neutral-300 block mb-1 font-semibold">Product Name</label>
                    <input
                      type="text"
                      required
                      value={isAddingNew ? newProdName : editingProduct?.name || ''}
                      onChange={(e) =>
                        isAddingNew
                          ? setNewProdName(e.target.value)
                          : editingProduct && setEditingProduct({ ...editingProduct, name: e.target.value })
                      }
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-neutral-300 block mb-1 font-semibold">Price ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={isAddingNew ? newProdPrice : editingProduct?.price || 0}
                        onChange={(e) =>
                          isAddingNew
                            ? setNewProdPrice(parseFloat(e.target.value))
                            : editingProduct &&
                              setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) })
                        }
                        className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-neutral-300 block mb-1 font-semibold">Stock Inventory</label>
                      <input
                        type="number"
                        required
                        value={isAddingNew ? newProdStock : editingProduct?.stockCount || 0}
                        onChange={(e) =>
                          isAddingNew
                            ? setNewProdStock(parseInt(e.target.value))
                            : editingProduct &&
                              setEditingProduct({ ...editingProduct, stockCount: parseInt(e.target.value) })
                        }
                        className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-neutral-300 block mb-1 font-semibold">Category</label>
                    <select
                      value={isAddingNew ? newProdCategory : editingProduct?.category}
                      onChange={(e) =>
                        isAddingNew
                          ? setNewProdCategory(e.target.value as CoverCategory)
                          : editingProduct &&
                            setEditingProduct({ ...editingProduct, category: e.target.value as CoverCategory })
                      }
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-white"
                    >
                      <option value="Luxury Aesthetic Covers">Luxury Aesthetic Covers</option>
                      <option value="Anime Mobile Covers">Anime Mobile Covers</option>
                      <option value="Gaming Mobile Covers">Gaming Mobile Covers</option>
                      <option value="Shockproof & Protective Cases">Shockproof & Protective Cases</option>
                      <option value="Minimalist Covers">Minimalist Covers</option>
                      <option value="Transparent Mobile Covers">Transparent Mobile Covers</option>
                      <option value="Custom Photo Mobile Covers">Custom Photo Mobile Covers</option>
                    </select>
                  </div>

                  <div className="flex gap-3 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingNew(false);
                        setEditingProduct(null);
                      }}
                      className="flex-1 py-2.5 rounded-xl border border-neutral-700 text-neutral-300 hover:bg-neutral-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 font-semibold text-white"
                    >
                      Save Product
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Product cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map((p) => (
              <div
                key={p.id}
                className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex gap-4 items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-16 h-16 object-cover rounded-xl bg-neutral-950 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <span className="text-[10px] text-purple-400 font-semibold uppercase">
                      {p.category}
                    </span>
                    <h4 className="text-xs font-semibold text-white line-clamp-1">{p.name}</h4>
                    <span className="text-xs font-bold text-white tabular-nums block mt-1">
                      ${p.price.toFixed(2)} · Stock: {p.stockCount}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditingProduct(p);
                      setIsAddingNew(false);
                    }}
                    className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteProduct(p.id)}
                    className="p-2 text-neutral-400 hover:text-rose-400 hover:bg-neutral-800 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
