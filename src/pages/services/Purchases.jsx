import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, ShoppingCart, Truck, Clock, CircleDollarSign, Trash2, Eye, XCircle, CheckCircle2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';
import SearchInput from '../../components/ui/SearchInput';
import FilterDropdown from '../../components/ui/FilterDropdown';
import Pagination from '../../components/ui/Pagination';
import StatCard from '../../components/ui/StatCard';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { useToast } from '../../components/ui/Toast';
import { formatDate, formatCurrency } from '../../utils/helpers';
import purchaseService from '../../services/purchaseService';
import supplierService from '../../services/supplierService';
import inventoryService from '../../services/inventoryService';
import { useAuth } from '../../context/AuthContext';

const PURCHASE_STATUSES = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'RECEIVED', label: 'Received' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const statusVariant = {
  PENDING: 'warning',
  RECEIVED: 'success',
  CANCELLED: 'danger',
};

const emptyItemRow = { item_id: '', quantity: '1', unit_price: '' };

export default function Purchases() {
  const toast = useToast();
  const { can } = useAuth();
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterSupplier, setFilterSupplier] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ supplier_id: '', notes: '', item_rows: [emptyItemRow] });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showDetail, setShowDetail] = useState(null);

  const fetchPurchases = useCallback(async () => {
    setLoading(true);
    try {
      const res = await purchaseService.getAll();
      setPurchases(Array.isArray(res.data) ? res.data : res.data?.purchases || []);
    } catch {
      toast.error('Failed to load purchase orders');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const fetchSuppliers = useCallback(async () => {
    try {
      const res = await supplierService.getAll();
      setSuppliers(Array.isArray(res.data) ? res.data : res.data?.suppliers || []);
    } catch { /* silent */ }
  }, []);

  const fetchItems = useCallback(async () => {
    try {
      const res = await inventoryService.getItems({ limit: 200 });
      setItems(Array.isArray(res.data) ? res.data : res.data?.items || []);
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    fetchPurchases();
    fetchSuppliers();
    fetchItems();
  }, [fetchPurchases, fetchSuppliers, fetchItems]);

  const supplierOptions = useMemo(() =>
    suppliers.map((s) => ({ value: s.id, label: s.name })),
    [suppliers]
  );

  const itemOptions = useMemo(() =>
    items.map((i) => ({ value: i.id, label: `${i.name}${i.unit ? ` (${i.unit})` : ''}` })),
    [items]
  );

  const filteredPurchases = useMemo(() => {
    let result = [...purchases];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((p) =>
        p.purchase_number?.toLowerCase().includes(q) ||
        p.supplier?.name?.toLowerCase().includes(q)
      );
    }
    if (filterStatus) result = result.filter((p) => p.status === filterStatus);
    if (filterSupplier) result = result.filter((p) => p.supplier_id === filterSupplier);
    return result;
  }, [purchases, search, filterStatus, filterSupplier]);

  const totalPages = Math.max(1, Math.ceil(filteredPurchases.length / perPage));
  const paginatedPurchases = filteredPurchases.slice((currentPage - 1) * perPage, currentPage * perPage);

  const stats = useMemo(() => ({
    total: purchases.reduce((sum, p) => sum + (p.total_amount || 0), 0),
    pending: purchases.filter((p) => p.status === 'PENDING').length,
    received: purchases.filter((p) => p.status === 'RECEIVED').length,
  }), [purchases]);

  const hasFilters = search || filterStatus || filterSupplier;

  const openAdd = () => {
    setForm({ supplier_id: '', notes: '', item_rows: [emptyItemRow] });
    setFormErrors({});
    setShowModal(true);
  };

  const updateRow = (index, field, value) => {
    const rows = form.item_rows.map((row, i) => (i === index ? { ...row, [field]: value } : row));
    setForm({ ...form, item_rows: rows });
  };

  const addRow = () => {
    setForm({ ...form, item_rows: [...form.item_rows, { ...emptyItemRow }] });
  };

  const removeRow = (index) => {
    if (form.item_rows.length === 1) return;
    setForm({ ...form, item_rows: form.item_rows.filter((_, i) => i !== index) });
  };

  const formTotal = useMemo(() =>
    form.item_rows.reduce((sum, row) => sum + (parseFloat(row.quantity || 0) * parseFloat(row.unit_price || 0)), 0),
    [form.item_rows]
  );

  const validateForm = () => {
    const errors = {};
    if (!form.supplier_id) errors.supplier_id = 'Select a supplier';
    if (!form.item_rows.length) errors.item_rows = 'Add at least one item';
    for (let i = 0; i < form.item_rows.length; i++) {
      const row = form.item_rows[i];
      if (!row.item_id) errors[`row_${i}`] = 'Select an item';
      if (!row.quantity || parseFloat(row.quantity) <= 0) errors[`row_${i}`] = 'Valid quantity required';
      if (row.unit_price === '' || parseFloat(row.unit_price) < 0) errors[`row_${i}`] = 'Valid unit price required';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSubmitting(true);
    try {
      await purchaseService.create({
        supplierId: form.supplier_id,
        notes: form.notes.trim(),
        items: form.item_rows.map((row) => ({
          itemId: row.item_id,
          quantity: parseFloat(row.quantity),
          unitPrice: parseFloat(row.unit_price),
        })),
      });
      toast.success('Purchase order created');
      setShowModal(false);
      fetchPurchases();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create purchase order');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReceive = async (id) => {
    try {
      await purchaseService.updateStatus(id, 'RECEIVED');
      toast.success('Purchase order received, stock updated');
      fetchPurchases();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to receive purchase order');
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Are you sure you want to cancel this purchase order?')) return;
    try {
      await purchaseService.updateStatus(id, 'CANCELLED');
      toast.success('Purchase order cancelled');
      fetchPurchases();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel purchase order');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this purchase order?')) return;
    try {
      await purchaseService.delete(id);
      toast.success('Purchase order deleted');
      fetchPurchases();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete purchase order');
    }
  };

  const columns = [
    { key: 'purchase_number', label: 'Order No.', sortable: true, render: (val) => <span className="font-medium">{val}</span> },
    { key: 'supplier', label: 'Supplier', sortable: true, render: (val) => val?.name || 'N/A' },
    {
      key: 'items',
      label: 'Items',
      render: (val) => <span>{Array.isArray(val) ? val.reduce((sum, it) => sum + it.quantity, 0) : 0} units</span>,
    },
    { key: 'total_amount', label: 'Total', sortable: true, render: (val) => <span className="font-semibold">{formatCurrency(val)}</span> },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (val) => <Badge variant={statusVariant[val] || 'default'} dot size="sm">{val}</Badge>,
    },
    { key: 'created_at', label: 'Date', render: (val) => formatDate(val) },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" title="View" onClick={() => setShowDetail(row)}><Eye size={14} /></Button>
          {can('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT') && row.status === 'PENDING' && (
            <>
              <Button variant="ghost" size="sm" title="Mark received" onClick={() => handleReceive(row.id)}><Truck size={14} /></Button>
              <Button variant="ghost" size="sm" title="Cancel" onClick={() => handleCancel(row.id)}><XCircle size={14} /></Button>
            </>
          )}
          {can('SUPER_ADMIN', 'HOTEL_MANAGER') && row.status !== 'RECEIVED' && (
            <Button variant="ghost" size="sm" className="text-red-500" title="Delete" onClick={() => handleDelete(row.id)}><Trash2 size={14} /></Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-cream-100">Purchases</h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-1">Create purchase orders and receive stock</p>
        </div>
        {can('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT') && <Button leftIcon={Plus} onClick={openAdd}>New Purchase Order</Button>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard title="Total Spend" value={stats.total} icon={CircleDollarSign} color="gold" detail={`${purchases.length} orders`} />
        <StatCard title="Pending Orders" value={stats.pending} icon={Clock} color="amber" />
        <StatCard title="Received" value={stats.received} icon={CheckCircle2} color="emerald" />
      </div>

      <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setCurrentPage(1); }} placeholder="Search by order no. or supplier..." className="flex-1 min-w-0" />
          <FilterDropdown label="Status" options={PURCHASE_STATUSES} value={filterStatus} onChange={(v) => { setFilterStatus(v); setCurrentPage(1); }} placeholder="All Status" />
          <FilterDropdown label="Supplier" options={supplierOptions} value={filterSupplier} onChange={(v) => { setFilterSupplier(v); setCurrentPage(1); }} placeholder="All Suppliers" />
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setFilterStatus(''); setFilterSupplier(''); }}>
              Clear
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} columns={7} />
      ) : paginatedPurchases.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="No purchase orders"
          description={hasFilters ? 'Try adjusting your search or filters' : 'Create your first purchase order'}
          actionLabel={!hasFilters && can('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT') ? 'New Purchase Order' : undefined}
          onAction={!hasFilters && can('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT') ? openAdd : undefined}
        />
      ) : (
        <>
          <DataTable columns={columns} data={paginatedPurchases} />
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-sm text-navy-500 dark:text-navy-400">Page {currentPage} of {totalPages}</span>
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="New Purchase Order"
        size="lg"
        footer={
          <>
            <span className="mr-auto text-sm font-medium text-navy-600 dark:text-navy-300">Total: <span className="font-bold text-navy-900 dark:text-cream-100">{formatCurrency(formTotal)}</span></span>
            <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleSubmit} loading={submitting}>Create Order</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select label="Supplier" options={supplierOptions} value={form.supplier_id} onChange={(e) => setForm({ ...form, supplier_id: e.target.value })} placeholder="Select supplier" required error={formErrors.supplier_id} />

          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-semibold text-navy-900 dark:text-cream-100">Items</h4>
              <Button variant="ghost" size="sm" leftIcon={Plus} onClick={addRow}>Add Item</Button>
            </div>
            <div className="space-y-3">
              {form.item_rows.map((row, index) => (
                <div key={index} className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
                  <Select
                    label={index === 0 ? 'Item' : ''}
                    options={itemOptions}
                    value={row.item_id}
                    onChange={(e) => updateRow(index, 'item_id', e.target.value)}
                    placeholder="Select item"
                    className="flex-1 min-w-0"
                    error={formErrors[`row_${index}`]}
                  />
                  <Input label={index === 0 ? 'Quantity' : ''} type="number" min="1" step="0.01" value={row.quantity} onChange={(e) => updateRow(index, 'quantity', e.target.value)} className="w-full sm:w-24" />
                  <Input label={index === 0 ? 'Unit Price' : ''} type="number" min="0" step="0.01" value={row.unit_price} onChange={(e) => updateRow(index, 'unit_price', e.target.value)} className="w-full sm:w-28" />
                  <Button variant="ghost" size="sm" className="text-red-500" onClick={() => removeRow(index)} disabled={form.item_rows.length === 1}><Trash2 size={14} /></Button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Notes</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} placeholder="Additional notes..." className="w-full px-3 py-2 text-sm rounded-lg border transition-all duration-200 bg-white text-navy-900 placeholder-navy-400 border-cream-300 hover:border-navy-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:placeholder-navy-500 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400 dark:focus:ring-blue-400/20" />
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!showDetail} onClose={() => setShowDetail(null)} title="Purchase Order Details" size="lg">
        {showDetail && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-navy-900 dark:text-cream-100">{showDetail.purchase_number}</h3>
                <p className="text-sm text-navy-500 dark:text-navy-400">Created {formatDate(showDetail.created_at)}</p>
              </div>
              <Badge variant={statusVariant[showDetail.status] || 'default'} dot>{showDetail.status}</Badge>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="p-3 rounded-lg border border-cream-200 dark:border-navy-700 bg-cream-50 dark:bg-navy-800/50">
                <p className="text-xs text-navy-500 dark:text-navy-400 mb-1">Supplier</p>
                <p className="font-medium text-navy-900 dark:text-cream-100">{showDetail.supplier?.name}</p>
                {showDetail.supplier?.phone && <p className="text-xs text-navy-500 dark:text-navy-400 mt-1">{showDetail.supplier.phone}</p>}
                {showDetail.supplier?.email && <p className="text-xs text-navy-500 dark:text-navy-400">{showDetail.supplier.email}</p>}
              </div>
              <div className="p-3 rounded-lg border border-cream-200 dark:border-navy-700 bg-cream-50 dark:bg-navy-800/50">
                <p className="text-xs text-navy-500 dark:text-navy-400 mb-1">Recorded By</p>
                <p className="font-medium text-navy-900 dark:text-cream-100">{showDetail.recorder?.full_name || 'N/A'}</p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-cream-300 dark:border-navy-700">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-cream-100 dark:bg-navy-800/50 border-b border-cream-300 dark:border-navy-700">
                    <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wider text-cream-600 dark:text-navy-300">Item</th>
                    <th className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wider text-cream-600 dark:text-navy-300">Qty</th>
                    <th className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wider text-cream-600 dark:text-navy-300">Unit Price</th>
                    <th className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wider text-cream-600 dark:text-navy-300">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-300 dark:divide-navy-700">
                  {(showDetail.items || []).map((line) => (
                    <tr key={line.id}>
                      <td className="px-4 py-2 text-navy-800 dark:text-cream-100">{line.item?.name}</td>
                      <td className="px-4 py-2 text-right text-navy-800 dark:text-cream-100">{line.quantity}</td>
                      <td className="px-4 py-2 text-right text-navy-800 dark:text-cream-100">{formatCurrency(line.unit_price)}</td>
                      <td className="px-4 py-2 text-right font-medium text-navy-800 dark:text-cream-100">{formatCurrency(line.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <span className="text-sm text-navy-600 dark:text-navy-400">Total</span>
              <span className="text-lg font-bold text-navy-900 dark:text-cream-100">{formatCurrency(showDetail.total_amount)}</span>
            </div>

            {showDetail.notes && (
              <p className="text-sm text-navy-600 dark:text-navy-400">{showDetail.notes}</p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
