import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Edit2, UtensilsCrossed, ShoppingBag, Tag, LayoutGrid, Clock, ToggleLeft, ToggleRight, Minus, Plus as PlusIcon, X } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';
import SearchInput from '../../components/ui/SearchInput';
import FilterDropdown from '../../components/ui/FilterDropdown';
import Pagination from '../../components/ui/Pagination';
import Tabs from '../../components/ui/Tabs';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import Card from '../../components/ui/Card';
import { useToast } from '../../components/ui/Toast';
import { formatCurrency, formatDateTime } from '../../utils/helpers';
import restaurantService from '../../services/restaurantService';
import { useAuth } from '../../context/AuthContext';

const ORDER_STATUS_VARIANT = { PENDING: 'warning', PREPARING: 'info', SERVED: 'purple', COMPLETED: 'success', CANCELLED: 'danger' };
const TABLE_STATUS_VARIANT = { AVAILABLE: 'success', OCCUPIED: 'danger', RESERVED: 'warning' };
const emptyMenuItem = { name: '', description: '', price: '', category_id: '', preparation_time: '', available: true };
const emptyCategory = { name: '', description: '' };
const emptyOrder = { table_number: '', items: [] };

export default function Restaurant() {
  const toast = useToast();
  const { can } = useAuth();
  const [activeTab, setActiveTab] = useState('menu');
  const [loading, setLoading] = useState(true);

  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [menuSearch, setMenuSearch] = useState('');
  const [menuCategoryFilter, setMenuCategoryFilter] = useState('');
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [editingMenu, setEditingMenu] = useState(null);
  const [menuForm, setMenuForm] = useState(emptyMenuItem);
  const [menuFormErrors, setMenuFormErrors] = useState({});
  const [menuSubmitting, setMenuSubmitting] = useState(false);
  const [menuCurrentPage, setMenuCurrentPage] = useState(1);

  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState(emptyCategory);
  const [catFormErrors, setCatFormErrors] = useState({});
  const [catSubmitting, setCatSubmitting] = useState(false);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [orderForm, setOrderForm] = useState(emptyOrder);
  const [orderFormErrors, setOrderFormErrors] = useState({});
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderCurrentPage, setOrderCurrentPage] = useState(1);

  const diningTables = useMemo(() => {
    const tables = [];
    for (let i = 1; i <= 20; i++) {
      const existing = orders.find((o) => o.table_number === String(i) && o.status !== 'COMPLETED' && o.status !== 'CANCELLED');
      tables.push({ id: i, number: String(i), capacity: i <= 6 ? 2 : i <= 12 ? 4 : i <= 16 ? 6 : 8, status: existing ? 'OCCUPIED' : 'AVAILABLE' });
    }
    return tables;
  }, [orders]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [itemsRes, catsRes, ordersRes] = await Promise.allSettled([
        restaurantService.getItems(),
        restaurantService.getCategories(),
        restaurantService.getOrders(),
      ]);
      if (itemsRes.status === 'fulfilled') setMenuItems(Array.isArray(itemsRes.value.data) ? itemsRes.value.data : itemsRes.value.data?.items || []);
      if (catsRes.status === 'fulfilled') setCategories(Array.isArray(catsRes.value.data) ? catsRes.value.data : catsRes.value.data?.categories || []);
      if (ordersRes.status === 'fulfilled') setOrders(Array.isArray(ordersRes.value.data) ? ordersRes.value.data : ordersRes.value.data?.orders || []);
    } catch {
      toast.error('Failed to load restaurant data');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const fetchOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const res = await restaurantService.getOrders();
      setOrders(Array.isArray(res.data) ? res.data : res.data?.orders || []);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setOrdersLoading(false);
    }
  }, [toast]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const categoryOptions = useMemo(() => categories.map((c) => ({ value: c.id, label: c.name })), [categories]);

  const handleMenuSearch = useCallback((val) => { setMenuSearch(val); setMenuCurrentPage(1); }, []);
  const handleMenuCatFilter = useCallback((val) => { setMenuCategoryFilter(val); setMenuCurrentPage(1); }, []);
  const handleOrderSearch = useCallback((val) => { setOrderSearch(val); setOrderCurrentPage(1); }, []);
  const handleOrderStatusFilter = useCallback((val) => { setOrderStatusFilter(val); setOrderCurrentPage(1); }, []);

  const filteredMenu = useMemo(() => {
    let result = [...menuItems];
    if (menuSearch) { const q = menuSearch.toLowerCase(); result = result.filter((i) => i.name?.toLowerCase().includes(q) || i.description?.toLowerCase().includes(q)); }
    if (menuCategoryFilter) result = result.filter((i) => i.category_id === menuCategoryFilter);
    return result;
  }, [menuItems, menuSearch, menuCategoryFilter]);

  const menuTotalPages = Math.max(1, Math.ceil(filteredMenu.length / 12));
  const paginatedMenu = filteredMenu.slice((menuCurrentPage - 1) * 12, menuCurrentPage * 12);

  const openAddMenu = () => { setEditingMenu(null); setMenuForm(emptyMenuItem); setMenuFormErrors({}); setShowMenuModal(true); };
  const openEditMenu = (item) => {
    setEditingMenu(item.id);
    setMenuForm({ name: item.name || '', description: item.description || '', price: item.price || '', category_id: item.category_id || '', preparation_time: item.preparation_time || '', available: item.is_available !== false });
    setMenuFormErrors({}); setShowMenuModal(true);
  };

  const handleMenuSubmit = async (e) => {
    e.preventDefault();
    if (!menuForm.name.trim()) { setMenuFormErrors({ name: 'Name is required' }); return; }
    if (!menuForm.price || parseFloat(menuForm.price) < 0) { setMenuFormErrors({ price: 'Valid price is required' }); return; }
    setMenuSubmitting(true);
    try {
      const payload = { name: menuForm.name.trim(), description: menuForm.description.trim(), price: parseFloat(menuForm.price), categoryId: menuForm.category_id || null, preparationTime: menuForm.preparation_time ? parseInt(menuForm.preparation_time) : null, isAvailable: menuForm.available };
      if (editingMenu) { await restaurantService.updateItem(editingMenu, payload); toast.success('Menu item updated'); }
      else { await restaurantService.createItem(payload); toast.success('Menu item created'); }
      setShowMenuModal(false); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); } finally { setMenuSubmitting(false); }
  };

  const toggleAvailability = async (item) => {
    try {
      await restaurantService.updateItem(item.id, { isAvailable: item.is_available !== false ? false : true });
      setMenuItems((prev) => prev.map((m) => m.id === item.id ? { ...m, is_available: m.is_available !== false ? false : true } : m));
      toast.success(`Item ${item.is_available !== false ? 'disabled' : 'enabled'}`);
    } catch { toast.error('Failed to update availability'); }
  };

  const openAddCat = () => { setEditingCat(null); setCatForm(emptyCategory); setCatFormErrors({}); setShowCatModal(true); };
  const openEditCat = (cat) => { setEditingCat(cat.id); setCatForm({ name: cat.name || '', description: cat.description || '' }); setCatFormErrors({}); setShowCatModal(true); };

  const handleCatSubmit = async (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) { setCatFormErrors({ name: 'Name is required' }); return; }
    setCatSubmitting(true);
    try {
      const payload = { name: catForm.name.trim(), description: catForm.description.trim() };
      if (editingCat) { await restaurantService.updateCategory(editingCat, payload); toast.success('Category updated'); }
      else { await restaurantService.createCategory(payload); toast.success('Category created'); }
      setShowCatModal(false); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); } finally { setCatSubmitting(false); }
  };

  const filteredOrders = useMemo(() => {
    let result = [...orders];
    if (orderSearch) { const q = orderSearch.toLowerCase(); result = result.filter((o) => o.order_number?.toLowerCase().includes(q) || o.table_number?.toLowerCase().includes(q)); }
    if (orderStatusFilter) result = result.filter((o) => o.status === orderStatusFilter);
    return result;
  }, [orders, orderSearch, orderStatusFilter]);

  const orderTotalPages = Math.max(1, Math.ceil(filteredOrders.length / 10));
  const paginatedOrders = filteredOrders.slice((orderCurrentPage - 1) * 10, orderCurrentPage * 10);

  const openCreateOrder = () => { setOrderForm({ ...emptyOrder, items: [{ menu_item_id: '', quantity: 1, price: 0 }] }); setOrderFormErrors({}); setShowOrderModal(true); };
  const addOrderItem = () => setOrderForm((prev) => ({ ...prev, items: [...prev.items, { menu_item_id: '', quantity: 1, price: 0 }] }));
  const removeOrderItem = (index) => setOrderForm((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }));

  const updateOrderItem = (index, field, value) => {
    setOrderForm((prev) => {
      const items = [...prev.items];
      items[index] = { ...items[index], [field]: value };
      if (field === 'menu_item_id') { const mi = menuItems.find((m) => m.id === value); items[index].price = mi?.price || 0; }
      return { ...prev, items };
    });
  };

  const orderTotal = useMemo(() => orderForm.items.reduce((sum, item) => sum + (item.price * item.quantity), 0), [orderForm.items]);

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    if (!orderForm.table_number) { setOrderFormErrors({ table_number: 'Table is required' }); return; }
    if (!orderForm.items.length || orderForm.items.every((i) => !i.menu_item_id)) { setOrderFormErrors({ items: 'Add at least one item' }); return; }
    setOrderSubmitting(true);
    try {
      await restaurantService.createOrder({ tableNumber: orderForm.table_number, items: orderForm.items.filter((i) => i.menu_item_id).map((i) => ({ itemId: i.menu_item_id, quantity: parseInt(i.quantity) })) });
      toast.success('Order created'); setShowOrderModal(false); fetchOrders();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create order'); } finally { setOrderSubmitting(false); }
  };

  const handleStatusUpdate = async (orderId, status) => {
    try { await restaurantService.updateOrderStatus(orderId, { status }); toast.success(`Order marked as ${status.toLowerCase()}`); fetchOrders(); }
    catch { toast.error('Failed to update order status'); }
  };

  const orderColumns = [
    { key: 'order_number', label: 'Order #', sortable: true, render: (val) => <span className="font-semibold">{val || 'N/A'}</span> },
    { key: 'table_number', label: 'Table', sortable: true, render: (val) => <span>Table {val}</span> },
    { key: 'items', label: 'Items', sortable: true, render: (val) => <Badge variant="info" size="sm">{Array.isArray(val) ? val.length : val || 0} items</Badge> },
    { key: 'total_amount', label: 'Total', sortable: true, render: (val) => <span className="font-medium">{formatCurrency(val)}</span> },
    { key: 'status', label: 'Status', sortable: true, render: (val) => <Badge variant={ORDER_STATUS_VARIANT[val] || 'default'} dot>{val}</Badge> },
    { key: 'created_at', label: 'Created', sortable: true, render: (val) => <span className="text-sm text-navy-500 dark:text-navy-400">{formatDateTime(val)}</span> },
    {
      key: 'actions', label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-1">
          {can('SUPER_ADMIN', 'CHEF', 'WAITER', 'RESTAURANT_MANAGER') && row.status === 'PENDING' && <Button variant="ghost" size="sm" onClick={() => handleStatusUpdate(row.id, 'PREPARING')}>Prepare</Button>}
          {can('SUPER_ADMIN', 'CHEF', 'WAITER', 'RESTAURANT_MANAGER') && row.status === 'PREPARING' && <Button variant="ghost" size="sm" onClick={() => handleStatusUpdate(row.id, 'SERVED')}>Serve</Button>}
          {can('SUPER_ADMIN', 'CHEF', 'WAITER', 'RESTAURANT_MANAGER') && row.status === 'SERVED' && <Button variant="ghost" size="sm" onClick={() => handleStatusUpdate(row.id, 'COMPLETED')}>Complete</Button>}
        </div>
      ),
    },
  ];

  const tabList = [
    { key: 'menu', label: 'Menu', icon: UtensilsCrossed, count: menuItems.length },
    { key: 'categories', label: 'Categories', icon: Tag, count: categories.length },
    { key: 'orders', label: 'Orders', icon: ShoppingBag, count: orders.length },
    { key: 'tables', label: 'Tables', icon: LayoutGrid },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-cream-100">Restaurant</h1>
        <p className="text-navy-500 dark:text-navy-400 text-sm mt-1">Manage menu, orders, categories, and tables</p>
      </div>

      <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 shadow-sm">
        <div className="p-4"><Tabs tabs={tabList} activeTab={activeTab} onChange={setActiveTab} /></div>
      </div>

      {activeTab === 'menu' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex flex-1 gap-3 w-full sm:w-auto">
              <SearchInput value={menuSearch} onChange={handleMenuSearch} placeholder="Search menu items..." className="flex-1 min-w-0" />
              <FilterDropdown label="Category" options={categoryOptions} value={menuCategoryFilter} onChange={handleMenuCatFilter} placeholder="All" />
            </div>
            {can('SUPER_ADMIN', 'RESTAURANT_MANAGER', 'CHEF') && <Button leftIcon={Plus} onClick={openAddMenu}>Add Item</Button>}
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 p-5 animate-pulse space-y-4">
                  <div className="h-32 bg-cream-200 dark:bg-navy-700 rounded-lg" />
                  <div className="h-4 bg-cream-200 dark:bg-navy-700 rounded w-2/3" />
                  <div className="h-3 bg-cream-200 dark:bg-navy-700 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : paginatedMenu.length === 0 ? (
            <EmptyState icon={UtensilsCrossed} title="No menu items found" description="Add your first menu item" actionLabel={can('SUPER_ADMIN', 'RESTAURANT_MANAGER', 'CHEF') ? 'Add Item' : undefined} onAction={can('SUPER_ADMIN', 'RESTAURANT_MANAGER', 'CHEF') ? openAddMenu : undefined} />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {paginatedMenu.map((item) => (
                  <div key={item.id} className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col">
                    <div className="h-32 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 flex items-center justify-center">
                      <UtensilsCrossed size={40} className="text-blue-300 dark:text-blue-600" />
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-navy-900 dark:text-cream-100">{item.name}</h3>
                        {item.category?.name && <Badge variant="info" size="sm">{item.category?.name}</Badge>}
                      </div>
                      <p className="text-xs text-navy-500 dark:text-navy-400 mb-3 line-clamp-2 flex-1">{item.description || 'No description'}</p>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{formatCurrency(item.price)}</span>
                        {item.preparation_time && <span className="text-xs text-navy-400 flex items-center gap-1"><Clock size={12} />{item.preparation_time}min</span>}
                      </div>
                      <div className="flex items-center gap-2 pt-3 border-t border-cream-100 dark:border-navy-700">
                        {can('SUPER_ADMIN', 'RESTAURANT_MANAGER') && <Button variant="ghost" size="sm" onClick={() => toggleAvailability(item)} className="flex-1">
                          {item.is_available !== false ? <ToggleRight size={14} className="text-emerald-500" /> : <ToggleLeft size={14} className="text-navy-400" />}
                          {item.is_available !== false ? 'Available' : 'Unavailable'}
                        </Button>}
                        {can('SUPER_ADMIN', 'RESTAURANT_MANAGER') && <Button variant="ghost" size="sm" onClick={() => openEditMenu(item)}><Edit2 size={14} /></Button>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {menuTotalPages > 1 && (
                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm text-navy-500 dark:text-navy-400">Page {menuCurrentPage} of {menuTotalPages}</span>
                  <Pagination currentPage={menuCurrentPage} totalPages={menuTotalPages} onPageChange={setMenuCurrentPage} />
                </div>
              )}
            </>
          )}
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-navy-500 dark:text-navy-400">{categories.length} categor{categories.length !== 1 ? 'ies' : 'y'}</p>
            {can('SUPER_ADMIN', 'RESTAURANT_MANAGER') && <Button leftIcon={Plus} onClick={openAddCat}>Add Category</Button>}
          </div>
          {loading ? <LoadingSkeleton rows={3} columns={3} /> : categories.length === 0 ? (
            <EmptyState icon={Tag} title="No categories" description="Add your first category" actionLabel={can('SUPER_ADMIN', 'RESTAURANT_MANAGER') ? 'Add Category' : undefined} onAction={can('SUPER_ADMIN', 'RESTAURANT_MANAGER') ? openAddCat : undefined} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <Card key={cat.id} hoverable>
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center mb-3"><Tag size={20} className="text-purple-600 dark:text-purple-400" /></div>
                    {can('SUPER_ADMIN', 'RESTAURANT_MANAGER') && <Button variant="ghost" size="sm" onClick={() => openEditCat(cat)}><Edit2 size={14} /></Button>}
                  </div>
                  <h3 className="font-bold text-navy-900 dark:text-cream-100 mb-1">{cat.name}</h3>
                  <p className="text-sm text-navy-500 dark:text-navy-400 mb-3">{cat.description || 'No description'}</p>
                  <Badge variant="default" size="sm">{menuItems.filter((m) => m.category_id === cat.id).length} items</Badge>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex flex-1 gap-3 w-full sm:w-auto">
              <SearchInput value={orderSearch} onChange={handleOrderSearch} placeholder="Search orders..." className="flex-1 min-w-0" />
              <FilterDropdown label="Status" options={[{ value: 'PENDING', label: 'Pending' }, { value: 'PREPARING', label: 'Preparing' }, { value: 'SERVED', label: 'Served' }, { value: 'COMPLETED', label: 'Completed' }, { value: 'CANCELLED', label: 'Cancelled' }]} value={orderStatusFilter} onChange={handleOrderStatusFilter} placeholder="All Status" />
            </div>
            {can('SUPER_ADMIN', 'WAITER', 'RECEPTIONIST') && <Button leftIcon={Plus} onClick={openCreateOrder}>Create Order</Button>}
          </div>
          {ordersLoading ? <LoadingSkeleton rows={5} columns={7} /> : paginatedOrders.length === 0 ? (
            <EmptyState icon={ShoppingBag} title="No orders found" description="Create your first order" actionLabel={can('SUPER_ADMIN', 'WAITER', 'RECEPTIONIST') ? 'Create Order' : undefined} onAction={can('SUPER_ADMIN', 'WAITER', 'RECEPTIONIST') ? openCreateOrder : undefined} />
          ) : (
            <>
              <DataTable columns={orderColumns} data={paginatedOrders} />
              {orderTotalPages > 1 && (
                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm text-navy-500 dark:text-navy-400">Page {orderCurrentPage} of {orderTotalPages}</span>
                  <Pagination currentPage={orderCurrentPage} totalPages={orderTotalPages} onPageChange={setOrderCurrentPage} />
                </div>
              )}
            </>
          )}
        </div>
      )}

      {activeTab === 'tables' && (
        <div className="space-y-4">
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500" />Available</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-500" />Occupied</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-amber-500" />Reserved</div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
            {diningTables.map((table) => (
              <div key={table.id} className={`p-5 rounded-xl border-2 text-center transition-all duration-200 hover:shadow-md ${table.status === 'AVAILABLE' ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-900/20' : ''} ${table.status === 'OCCUPIED' ? 'border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-900/20' : ''} ${table.status === 'RESERVED' ? 'border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-900/20' : ''}`}>
                <p className="text-2xl font-bold text-navy-900 dark:text-cream-100 mb-1">{table.number}</p>
                <p className="text-xs text-navy-500 dark:text-navy-400 mb-2">Table {table.number}</p>
                <p className="text-xs text-navy-600 dark:text-cream-300 mb-2">{table.capacity} seats</p>
                <Badge variant={TABLE_STATUS_VARIANT[table.status] || 'default'} size="sm" dot>{table.status}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal isOpen={showMenuModal} onClose={() => setShowMenuModal(false)} title={editingMenu ? 'Edit Menu Item' : 'Add Menu Item'} size="md" footer={<><Button variant="ghost" onClick={() => setShowMenuModal(false)}>Cancel</Button><Button onClick={handleMenuSubmit} loading={menuSubmitting}>{editingMenu ? 'Update Item' : 'Create Item'}</Button></>}>
        <form onSubmit={handleMenuSubmit} className="space-y-4">
          <Input label="Name" value={menuForm.name} onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })} required error={menuFormErrors.name} />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Description</label>
            <textarea value={menuForm.description} onChange={(e) => setMenuForm({ ...menuForm, description: e.target.value })} rows={3} className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-navy-900 placeholder-navy-400 border-cream-300 hover:border-navy-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:placeholder-navy-500 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Price" type="number" step="0.01" min="0" value={menuForm.price} onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })} required error={menuFormErrors.price} />
            <Select label="Category" options={categoryOptions} value={menuForm.category_id} onChange={(e) => setMenuForm({ ...menuForm, category_id: e.target.value })} placeholder="Select category" />
          </div>
          <Input label="Preparation Time (minutes)" type="number" min="1" value={menuForm.preparation_time} onChange={(e) => setMenuForm({ ...menuForm, preparation_time: e.target.value })} placeholder="e.g. 15" />
          <div className="flex items-center justify-between p-3 rounded-lg border border-cream-200 dark:border-navy-700 bg-cream-50 dark:bg-navy-800/50">
            <div><p className="text-sm font-medium text-navy-700 dark:text-cream-300">Available</p><p className="text-xs text-navy-500 dark:text-navy-400">Show on menu</p></div>
            <button type="button" onClick={() => setMenuForm({ ...menuForm, available: !menuForm.available })} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${menuForm.available ? 'bg-blue-600' : 'bg-cream-300 dark:bg-navy-600'}`}>
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${menuForm.available ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showCatModal} onClose={() => setShowCatModal(false)} title={editingCat ? 'Edit Category' : 'Add Category'} size="sm" footer={<><Button variant="ghost" onClick={() => setShowCatModal(false)}>Cancel</Button><Button onClick={handleCatSubmit} loading={catSubmitting}>{editingCat ? 'Update' : 'Create'}</Button></>}>
        <form onSubmit={handleCatSubmit} className="space-y-4">
          <Input label="Name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} required error={catFormErrors.name} />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Description</label>
            <textarea value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} rows={3} className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-navy-900 placeholder-navy-400 border-cream-300 hover:border-navy-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:placeholder-navy-500 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20" />
          </div>
        </form>
      </Modal>

      <Modal isOpen={showOrderModal} onClose={() => setShowOrderModal(false)} title="Create Order" size="lg" footer={<><Button variant="ghost" onClick={() => setShowOrderModal(false)}>Cancel</Button><Button onClick={handleOrderSubmit} loading={orderSubmitting}>Create Order</Button></>}>
        <form onSubmit={handleOrderSubmit} className="space-y-4">
          <Select label="Table" options={diningTables.filter((t) => t.status === 'AVAILABLE').map((t) => ({ value: t.number, label: `Table ${t.number} (${t.capacity} seats)` }))} value={orderForm.table_number} onChange={(e) => setOrderForm({ ...orderForm, table_number: e.target.value })} placeholder="Select table" error={orderFormErrors.table_number} />
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Order Items</label>
              <Button type="button" variant="ghost" size="sm" leftIcon={Plus} onClick={addOrderItem}>Add Item</Button>
            </div>
            {orderFormErrors.items && <p className="text-xs text-red-500 mb-2">{orderFormErrors.items}</p>}
            <div className="space-y-2">
              {orderForm.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Select options={menuItems.filter((m) => m.is_available !== false).map((m) => ({ value: m.id, label: `${m.name} - ${formatCurrency(m.price)}` }))} value={item.menu_item_id} onChange={(e) => updateOrderItem(idx, 'menu_item_id', e.target.value)} placeholder="Select item" className="flex-1" />
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => updateOrderItem(idx, 'quantity', Math.max(1, item.quantity - 1))} className="p-1 rounded bg-cream-100 dark:bg-navy-700"><Minus size={14} /></button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <button type="button" onClick={() => updateOrderItem(idx, 'quantity', item.quantity + 1)} className="p-1 rounded bg-cream-100 dark:bg-navy-700"><PlusIcon size={14} /></button>
                  </div>
                  {orderForm.items.length > 1 && <button type="button" onClick={() => removeOrderItem(idx)} className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"><X size={14} /></button>}
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg border border-cream-200 dark:border-navy-700 bg-cream-50 dark:bg-navy-800/50">
            <span className="font-medium text-navy-900 dark:text-cream-100">Total</span>
            <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{formatCurrency(orderTotal)}</span>
          </div>
        </form>
      </Modal>
    </div>
  );
}
