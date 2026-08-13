import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Edit2, Package, AlertTriangle, RefreshCw, Tag, X } from 'lucide-react';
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
import { formatCurrency, formatDate } from '../../utils/helpers';
import inventoryService from '../../services/inventoryService';
import { useAuth } from '../../context/AuthContext';

const emptyItem = { name: '', description: '', category_id: '', unit: '', quantity: '', minimum_stock: '', cost_price: '', selling_price: '', barcode: '', supplier: '' };
const emptyCategory = { name: '', description: '' };
const emptyTransaction = { inventory_item_id: '', type: 'IN', quantity: '', reference: '', notes: '' };
const TX_TYPE_OPTIONS = [{ value: 'IN', label: 'Stock In' }, { value: 'OUT', label: 'Stock Out' }, { value: 'ADJUSTMENT', label: 'Adjustment' }];

export default function Inventory() {
  const toast = useToast();
  const { can } = useAuth();
  const [activeTab, setActiveTab] = useState('items');
  const [loading, setLoading] = useState(true);

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [itemSearch, setItemSearch] = useState('');
  const [itemCategoryFilter, setItemCategoryFilter] = useState('');
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm] = useState(emptyItem);
  const [itemFormErrors, setItemFormErrors] = useState({});
  const [itemSubmitting, setItemSubmitting] = useState(false);
  const [itemCurrentPage, setItemCurrentPage] = useState(1);

  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState(emptyCategory);
  const [catSubmitting, setCatSubmitting] = useState(false);

  const [transactions, setTransactions] = useState([]);
  const [txSearch, setTxSearch] = useState('');
  const [txTypeFilter, setTxTypeFilter] = useState('');
  const [showTxModal, setShowTxModal] = useState(false);
  const [txForm, setTxForm] = useState(emptyTransaction);
  const [txFormErrors, setTxFormErrors] = useState({});
  const [txSubmitting, setTxSubmitting] = useState(false);
  const [txCurrentPage, setTxCurrentPage] = useState(1);

  const [lowStockItems, setLowStockItems] = useState([]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [itemsRes, catsRes, lowStockRes, txRes] = await Promise.allSettled([
        inventoryService.getItems(),
        inventoryService.getCategories(),
        inventoryService.getLowStock(),
        inventoryService.getTransactions(),
      ]);
      if (itemsRes.status === 'fulfilled') {
        const data = Array.isArray(itemsRes.value.data) ? itemsRes.value.data : itemsRes.value.data?.items || [];
        setItems(data);
      }
      if (catsRes.status === 'fulfilled') setCategories(Array.isArray(catsRes.value.data) ? catsRes.value.data : catsRes.value.data?.categories || []);
      if (lowStockRes.status === 'fulfilled') setLowStockItems(Array.isArray(lowStockRes.value.data) ? lowStockRes.value.data : lowStockRes.value.data?.items || []);
      if (txRes.status === 'fulfilled') {
        const txData = Array.isArray(txRes.value.data) ? txRes.value.data : txRes.value.data?.transactions || [];
        setTransactions(txData);
      }
    } catch {
      toast.error('Failed to load inventory data');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleItemSearch = useCallback((val) => { setItemSearch(val); setItemCurrentPage(1); }, []);
  const handleItemCatFilter = useCallback((val) => { setItemCategoryFilter(val); setItemCurrentPage(1); }, []);
  const handleTxSearch = useCallback((val) => { setTxSearch(val); setTxCurrentPage(1); }, []);
  const handleTxTypeFilter = useCallback((val) => { setTxTypeFilter(val); setTxCurrentPage(1); }, []);

  const catOptions = useMemo(() => categories.map((c) => ({ value: c.id, label: c.name })), [categories]);
  const itemNameOptions = useMemo(() => items.map((i) => ({ value: i.id, label: i.name })), [items]);

  const filteredItems = useMemo(() => {
    let result = [...items];
    if (itemSearch) { const q = itemSearch.toLowerCase(); result = result.filter((i) => i.name?.toLowerCase().includes(q) || i.barcode?.toLowerCase().includes(q) || i.supplier?.toLowerCase().includes(q)); }
    if (itemCategoryFilter) result = result.filter((i) => String(i.category_id) === String(itemCategoryFilter));
    return result;
  }, [items, itemSearch, itemCategoryFilter]);

  const itemTotalPages = Math.max(1, Math.ceil(filteredItems.length / 10));
  const paginatedItems = filteredItems.slice((itemCurrentPage - 1) * 10, itemCurrentPage * 10);

  const openAddItem = () => { setEditingItem(null); setItemForm(emptyItem); setItemFormErrors({}); setShowItemModal(true); };
  const openEditItem = (item) => {
    setEditingItem(item.id);
    setItemForm({ name: item.name || '', description: item.description || '', category_id: item.category_id || '', unit: item.unit || '', quantity: item.quantity ?? '', minimum_stock: item.minimum_stock ?? '', cost_price: item.cost_price || '', selling_price: item.selling_price || '', barcode: item.barcode || '', supplier: item.supplier || '' });
    setItemFormErrors({}); setShowItemModal(true);
  };

  const handleItemSubmit = async (e) => {
    e.preventDefault();
    if (!itemForm.name.trim()) { setItemFormErrors({ name: 'Name is required' }); return; }
    if (itemForm.quantity === '' || itemForm.quantity === null) { setItemFormErrors({ quantity: 'Quantity is required' }); return; }
    if (!itemForm.cost_price || parseFloat(itemForm.cost_price) < 0) { setItemFormErrors({ cost_price: 'Valid cost price is required' }); return; }
    setItemSubmitting(true);
    try {
      const payload = { name: itemForm.name.trim(), description: itemForm.description.trim(), category_id: itemForm.category_id || null, unit: itemForm.unit.trim(), quantity: parseInt(itemForm.quantity) || 0, minimum_stock: parseInt(itemForm.minimum_stock) || 0, cost_price: parseFloat(itemForm.cost_price) || 0, selling_price: parseFloat(itemForm.selling_price) || 0, barcode: itemForm.barcode.trim(), supplier: itemForm.supplier.trim() };
      if (editingItem) { await inventoryService.updateItem(editingItem, payload); toast.success('Item updated'); }
      else { await inventoryService.createItem(payload); toast.success('Item created'); }
      setShowItemModal(false); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); } finally { setItemSubmitting(false); }
  };

  const openAddCat = () => { setEditingCat(null); setCatForm(emptyCategory); setShowCatModal(true); };
  const openEditCat = (cat) => { setEditingCat(cat.id); setCatForm({ name: cat.name || '', description: cat.description || '' }); setShowCatModal(true); };

  const handleCatSubmit = async (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    setCatSubmitting(true);
    try {
      const payload = { name: catForm.name.trim(), description: catForm.description.trim() };
      if (editingCat) { await inventoryService.updateCategory(editingCat, payload); toast.success('Category updated'); }
      else { await inventoryService.createCategory(payload); toast.success('Category created'); }
      setShowCatModal(false); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); } finally { setCatSubmitting(false); }
  };

  const filteredTransactions = useMemo(() => {
    let result = [...transactions];
    if (txSearch) { const q = txSearch.toLowerCase(); result = result.filter((t) => t.reference?.toLowerCase().includes(q) || t.item_name?.toLowerCase().includes(q)); }
    if (txTypeFilter) result = result.filter((t) => t.type === txTypeFilter);
    return result;
  }, [transactions, txSearch, txTypeFilter]);

  const txTotalPages = Math.max(1, Math.ceil(filteredTransactions.length / 10));
  const paginatedTx = filteredTransactions.slice((txCurrentPage - 1) * 10, txCurrentPage * 10);

  const handleTxSubmit = async (e) => {
    e.preventDefault();
    if (!txForm.inventory_item_id) { setTxFormErrors({ inventory_item_id: 'Select an item' }); return; }
    if (!txForm.quantity || parseInt(txForm.quantity) < 1) { setTxFormErrors({ quantity: 'Valid quantity required' }); return; }
    setTxSubmitting(true);
    try {
      await inventoryService.createTransaction({ inventory_item_id: txForm.inventory_item_id, type: txForm.type, quantity: parseInt(txForm.quantity), reference: txForm.reference.trim(), notes: txForm.notes.trim() });
      toast.success('Transaction recorded'); setShowTxModal(false); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to record transaction'); } finally { setTxSubmitting(false); }
  };

  const itemColumns = [
    { key: 'name', label: 'Item', sortable: true, render: (val, row) => <div><span className="font-medium">{val}</span>{row.quantity < (row.minimum_stock || 0) && row.minimum_stock > 0 && <AlertTriangle size={12} className="inline ml-1.5 text-amber-500" />}</div> },
    { key: 'category_name', label: 'Category', sortable: true, render: (val) => <Badge variant="info" size="sm">{val || 'N/A'}</Badge> },
    { key: 'quantity', label: 'Qty', sortable: true, render: (val, row) => { const isLow = row.minimum_stock > 0 && val < row.minimum_stock; return <span className={`font-medium ${isLow ? 'text-red-600 dark:text-red-400' : ''}`}>{val} {row.unit || ''}{isLow && <span className="ml-1 text-xs text-amber-500">Low</span>}</span>; } },
    { key: 'minimum_stock', label: 'Min Stock', sortable: true, render: (val) => <span>{val || 0}</span> },
    { key: 'cost_price', label: 'Unit Price', sortable: true, render: (val) => <span>{formatCurrency(val)}</span> },
    { key: 'total_value', label: 'Total Value', sortable: true, render: (_, row) => <span className="font-medium">{formatCurrency((row.cost_price || 0) * (row.quantity || 0))}</span> },
    { key: 'status', label: 'Status', sortable: true, render: (_, row) => { const isLow = row.minimum_stock > 0 && row.quantity < row.minimum_stock; const isOut = row.quantity === 0; if (isOut) return <Badge variant="danger" dot>Out of Stock</Badge>; if (isLow) return <Badge variant="warning" dot>Low Stock</Badge>; return <Badge variant="success" dot>In Stock</Badge>; } },
    { key: 'actions', label: 'Actions', render: (_, row) => can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER') && <Button variant="ghost" size="sm" onClick={() => openEditItem(row)}><Edit2 size={14} /></Button> },
  ];

  const txColumns = [
    { key: 'created_at', label: 'Date', sortable: true, render: (val) => <span className="text-sm">{formatDate(val)}</span> },
    { key: 'item_name', label: 'Item', sortable: true, render: (val) => <span className="font-medium">{val}</span> },
    { key: 'type', label: 'Type', sortable: true, render: (val) => { const c = { IN: 'success', OUT: 'danger', ADJUSTMENT: 'warning' }; return <Badge variant={c[val] || 'default'} size="sm">{val}</Badge>; } },
    { key: 'quantity', label: 'Quantity', sortable: true },
    { key: 'reference', label: 'Reference', sortable: true, render: (val) => <span className="text-sm text-navy-500 dark:text-navy-400">{val || '-'}</span> },
    { key: 'performed_by_name', label: 'By', sortable: true, render: (val) => <span className="text-sm">{val || '-'}</span> },
    { key: 'notes', label: 'Notes', render: (val) => <span className="text-sm text-navy-500 dark:text-navy-400 line-clamp-1">{val || '-'}</span> },
  ];

  const tabList = [{ key: 'items', label: 'Items', icon: Package, count: items.length }, { key: 'categories', label: 'Categories', icon: Tag, count: categories.length }, { key: 'transactions', label: 'Transactions', icon: RefreshCw, count: transactions.length }];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold text-navy-900 dark:text-cream-100">Inventory</h1>
            <p className="text-navy-500 dark:text-navy-400 text-sm mt-1">Manage stock, categories, and transactions</p>
          </div>
          {lowStockItems.length > 0 && <Badge variant="danger" size="sm" dot><AlertTriangle size={12} />{lowStockItems.length} Low Stock</Badge>}
        </div>
        {activeTab === 'items' && can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER') && <Button leftIcon={Plus} onClick={openAddItem}>Add Item</Button>}
        {activeTab === 'categories' && can('SUPER_ADMIN', 'HOTEL_MANAGER') && <Button leftIcon={Plus} onClick={openAddCat}>Add Category</Button>}
        {activeTab === 'transactions' && can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER') && <Button leftIcon={Plus} onClick={() => { setTxForm(emptyTransaction); setTxFormErrors({}); setShowTxModal(true); }}>Record Transaction</Button>}
      </div>

      {lowStockItems.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2"><AlertTriangle size={16} className="text-amber-600 dark:text-amber-400" /><h3 className="font-semibold text-amber-800 dark:text-amber-300 text-sm">Low Stock Alerts</h3></div>
          <div className="flex flex-wrap gap-2">
            {lowStockItems.map((item) => <Badge key={item.id} variant="warning" size="sm">{item.name}: {item.quantity} {item.unit || ''} (min: {item.minimum_stock})</Badge>)}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 shadow-sm">
        <div className="p-4"><Tabs tabs={tabList} activeTab={activeTab} onChange={setActiveTab} /></div>
        {activeTab === 'items' && <div className="px-4 pb-4"><div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center"><SearchInput value={itemSearch} onChange={handleItemSearch} placeholder="Search items..." className="flex-1 min-w-0" /><FilterDropdown label="Category" options={catOptions} value={itemCategoryFilter} onChange={handleItemCatFilter} placeholder="All" />{(itemSearch || itemCategoryFilter) && <Button variant="ghost" size="sm" leftIcon={X} onClick={() => { setItemSearch(''); setItemCategoryFilter(''); }}>Clear</Button>}</div></div>}
        {activeTab === 'transactions' && <div className="px-4 pb-4"><div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center"><SearchInput value={txSearch} onChange={handleTxSearch} placeholder="Search transactions..." className="flex-1 min-w-0" /><FilterDropdown label="Type" options={TX_TYPE_OPTIONS} value={txTypeFilter} onChange={handleTxTypeFilter} placeholder="All Types" /></div></div>}
      </div>

      {activeTab === 'items' && (loading ? <LoadingSkeleton rows={5} columns={8} /> : paginatedItems.length === 0 ? <EmptyState icon={Package} title="No items found" description="Add your first inventory item" actionLabel={can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER') ? 'Add Item' : undefined} onAction={can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER') ? openAddItem : undefined} /> : <>
        <DataTable columns={itemColumns} data={paginatedItems} />
        {itemTotalPages > 1 && <div className="flex items-center justify-between pt-2"><span className="text-sm text-navy-500 dark:text-navy-400">Page {itemCurrentPage} of {itemTotalPages}</span><Pagination currentPage={itemCurrentPage} totalPages={itemTotalPages} onPageChange={setItemCurrentPage} /></div>}
      </>)}

      {activeTab === 'categories' && (loading ? <LoadingSkeleton rows={3} columns={3} /> : categories.length === 0 ? <EmptyState icon={Tag} title="No categories" description="Add your first category" actionLabel={can('SUPER_ADMIN', 'HOTEL_MANAGER') ? 'Add Category' : undefined} onAction={can('SUPER_ADMIN', 'HOTEL_MANAGER') ? openAddCat : undefined} /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <Card key={cat.id} hoverable>
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center mb-3"><Tag size={20} className="text-blue-600 dark:text-blue-400" /></div>
                {can('SUPER_ADMIN', 'HOTEL_MANAGER') && <Button variant="ghost" size="sm" onClick={() => openEditCat(cat)}><Edit2 size={14} /></Button>}
              </div>
              <h3 className="font-bold text-navy-900 dark:text-cream-100 mb-1">{cat.name}</h3>
              <p className="text-sm text-navy-500 dark:text-navy-400 mb-3">{cat.description || 'No description'}</p>
              <Badge variant="default" size="sm">{items.filter((i) => i.category_id === cat.id).length} items</Badge>
            </Card>
          ))}
        </div>
      ))}

      {activeTab === 'transactions' && (loading ? <LoadingSkeleton rows={5} columns={7} /> : paginatedTx.length === 0 ? <EmptyState icon={RefreshCw} title="No transactions" description="Record your first transaction" actionLabel={can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER') ? 'Record Transaction' : undefined} onAction={can('SUPER_ADMIN', 'HOTEL_MANAGER', 'RESTAURANT_MANAGER') ? () => { setTxForm(emptyTransaction); setTxFormErrors({}); setShowTxModal(true); } : undefined} /> : <>
        <DataTable columns={txColumns} data={paginatedTx} />
        {txTotalPages > 1 && <div className="flex items-center justify-between pt-2"><span className="text-sm text-navy-500 dark:text-navy-400">Page {txCurrentPage} of {txTotalPages}</span><Pagination currentPage={txCurrentPage} totalPages={txTotalPages} onPageChange={setTxCurrentPage} /></div>}
      </>)}

      <Modal isOpen={showItemModal} onClose={() => setShowItemModal(false)} title={editingItem ? 'Edit Item' : 'Add Item'} size="lg" footer={<><Button variant="ghost" onClick={() => setShowItemModal(false)}>Cancel</Button><Button onClick={handleItemSubmit} loading={itemSubmitting}>{editingItem ? 'Update Item' : 'Create Item'}</Button></>}>
        <form onSubmit={handleItemSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Name" value={itemForm.name} onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })} required error={itemFormErrors.name} />
            <Select label="Category" options={catOptions} value={itemForm.category_id} onChange={(e) => setItemForm({ ...itemForm, category_id: e.target.value })} placeholder="Select category" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Description</label>
            <textarea value={itemForm.description} onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })} rows={2} className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-navy-900 placeholder-navy-400 border-cream-300 hover:border-navy-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:placeholder-navy-500 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Input label="Unit" value={itemForm.unit} onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })} placeholder="e.g. kg, pcs" />
            <Input label="Quantity" type="number" min="0" value={itemForm.quantity} onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })} required error={itemFormErrors.quantity} />
            <Input label="Min Stock" type="number" min="0" value={itemForm.minimum_stock} onChange={(e) => setItemForm({ ...itemForm, minimum_stock: e.target.value })} />
            <Input label="Barcode" value={itemForm.barcode} onChange={(e) => setItemForm({ ...itemForm, barcode: e.target.value })} placeholder="Scan or type" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Cost Price" type="number" step="0.01" min="0" value={itemForm.cost_price} onChange={(e) => setItemForm({ ...itemForm, cost_price: e.target.value })} required error={itemFormErrors.cost_price} />
            <Input label="Selling Price" type="number" step="0.01" min="0" value={itemForm.selling_price} onChange={(e) => setItemForm({ ...itemForm, selling_price: e.target.value })} />
          </div>
          <Input label="Supplier" value={itemForm.supplier} onChange={(e) => setItemForm({ ...itemForm, supplier: e.target.value })} placeholder="Supplier name" />
        </form>
      </Modal>

      <Modal isOpen={showCatModal} onClose={() => setShowCatModal(false)} title={editingCat ? 'Edit Category' : 'Add Category'} size="sm" footer={<><Button variant="ghost" onClick={() => setShowCatModal(false)}>Cancel</Button><Button onClick={handleCatSubmit} loading={catSubmitting}>{editingCat ? 'Update' : 'Create'}</Button></>}>
        <form onSubmit={handleCatSubmit} className="space-y-4">
          <Input label="Name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} required />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Description</label>
            <textarea value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} rows={3} className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-navy-900 placeholder-navy-400 border-cream-300 hover:border-navy-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:placeholder-navy-500 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20" />
          </div>
        </form>
      </Modal>

      <Modal isOpen={showTxModal} onClose={() => setShowTxModal(false)} title="Record Transaction" size="md" footer={<><Button variant="ghost" onClick={() => setShowTxModal(false)}>Cancel</Button><Button onClick={handleTxSubmit} loading={txSubmitting}>Record</Button></>}>
        <form onSubmit={handleTxSubmit} className="space-y-4">
          <Select label="Item" options={itemNameOptions} value={txForm.inventory_item_id} onChange={(e) => setTxForm({ ...txForm, inventory_item_id: e.target.value })} placeholder="Select item" error={txFormErrors.inventory_item_id} />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Type" options={TX_TYPE_OPTIONS} value={txForm.type} onChange={(e) => setTxForm({ ...txForm, type: e.target.value })} />
            <Input label="Quantity" type="number" min="1" value={txForm.quantity} onChange={(e) => setTxForm({ ...txForm, quantity: e.target.value })} required error={txFormErrors.quantity} />
          </div>
          <Input label="Reference" value={txForm.reference} onChange={(e) => setTxForm({ ...txForm, reference: e.target.value })} placeholder="PO number, invoice, etc." />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Notes</label>
            <textarea value={txForm.notes} onChange={(e) => setTxForm({ ...txForm, notes: e.target.value })} rows={2} placeholder="Optional notes..." className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-navy-900 placeholder-navy-400 border-cream-300 hover:border-navy-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:placeholder-navy-500 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20" />
          </div>
        </form>
      </Modal>
    </div>
  );
}
