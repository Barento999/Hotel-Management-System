import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Edit2, Trash2, Truck, Mail, Phone, MapPin, Eye } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';
import SearchInput from '../../components/ui/SearchInput';
import Pagination from '../../components/ui/Pagination';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { useToast } from '../../components/ui/Toast';
import { formatDate, formatCurrency } from '../../utils/helpers';
import supplierService from '../../services/supplierService';
import { useAuth } from '../../context/AuthContext';

const emptyForm = { name: '', contact_person: '', email: '', phone: '', address: '', city: '', country: '' };

export default function Suppliers() {
  const toast = useToast();
  const { can } = useAuth();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailData, setDetailData] = useState(null);

  const fetchSuppliers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await supplierService.getAll();
      setSuppliers(Array.isArray(res.data) ? res.data : res.data?.suppliers || []);
    } catch {
      toast.error('Failed to load suppliers');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { fetchSuppliers(); }, [fetchSuppliers]);

  const handleSearchChange = useCallback((val) => { setSearch(val); setCurrentPage(1); }, []);

  const filteredSuppliers = useMemo(() => {
    if (!search) return suppliers;
    const q = search.toLowerCase();
    return suppliers.filter((s) => s.name?.toLowerCase().includes(q) || s.contact_person?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q) || s.city?.toLowerCase().includes(q) || s.country?.toLowerCase().includes(q));
  }, [suppliers, search]);

  const totalPages = Math.max(1, Math.ceil(filteredSuppliers.length / perPage));
  const paginatedSuppliers = filteredSuppliers.slice((currentPage - 1) * perPage, currentPage * perPage);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setFormErrors({}); setShowModal(true); };
  const openEdit = (supplier) => {
    setEditing(supplier.id);
    setForm({ name: supplier.name || '', contact_person: supplier.contact_person || '', email: supplier.email || '', phone: supplier.phone || '', address: supplier.address || '', city: supplier.city || '', country: supplier.country || '' });
    setFormErrors({}); setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setFormErrors({ name: 'Name is required' }); return; }
    if (!form.email.trim()) { setFormErrors({ email: 'Email is required' }); return; }
    setSubmitting(true);
    try {
      const payload = { name: form.name.trim(), contact_person: form.contact_person.trim(), email: form.email.trim(), phone: form.phone.trim(), address: form.address.trim(), city: form.city.trim(), country: form.country.trim() };
      if (editing) { await supplierService.update(editing, payload); toast.success('Supplier updated'); }
      else { await supplierService.create(payload); toast.success('Supplier created'); }
      setShowModal(false); fetchSuppliers();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this supplier?')) return;
    try { await supplierService.delete(id); toast.success('Supplier deleted'); fetchSuppliers(); }
    catch { toast.error('Failed to delete supplier'); }
  };

  const openDetail = async (supplier) => {
    setShowDetail(supplier);
    setDetailLoading(true);
    try { const res = await supplierService.getById(supplier.id); setDetailData(res.data); }
    catch { setDetailData(supplier); }
    finally { setDetailLoading(false); }
  };

  const columns = [
    { key: 'name', label: 'Supplier', sortable: true, render: (val, row) => <div className="flex items-center gap-3"><div className="w-9 h-9 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center"><Truck size={16} className="text-blue-600 dark:text-blue-400" /></div><div><p className="font-medium text-navy-900 dark:text-cream-100">{val}</p><p className="text-xs text-navy-500 dark:text-navy-400">{row.contact_person || ''}</p></div></div> },
    { key: 'email', label: 'Email', sortable: true, render: (val) => <span className="flex items-center gap-1.5 text-sm text-navy-600 dark:text-navy-400"><Mail size={12} />{val || '-'}</span> },
    { key: 'phone', label: 'Phone', sortable: true, render: (val) => <span className="flex items-center gap-1.5 text-sm text-navy-600 dark:text-navy-400"><Phone size={12} />{val || '-'}</span> },
    { key: 'location', label: 'Location', sortable: true, render: (_, row) => <span className="flex items-center gap-1.5 text-sm text-navy-600 dark:text-navy-400"><MapPin size={12} />{[row.city, row.country].filter(Boolean).join(', ') || '-'}</span> },
    { key: 'actions', label: 'Actions', render: (_, row) => <div className="flex items-center gap-1"><Button variant="ghost" size="sm" onClick={() => openDetail(row)}><Eye size={14} /></Button>{can('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT') && <Button variant="ghost" size="sm" onClick={() => openEdit(row)}><Edit2 size={14} /></Button>}{can('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT') && <Button variant="ghost" size="sm" onClick={() => handleDelete(row.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"><Trash2 size={14} /></Button>}</div> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-cream-100">Suppliers</h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-1">Manage vendor contacts and supply chain</p>
        </div>
        {can('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT') && <Button leftIcon={Plus} onClick={openAdd}>Add Supplier</Button>}
      </div>

      <div className="max-w-md"><SearchInput value={search} onChange={handleSearchChange} placeholder="Search suppliers..." /></div>

      {loading ? <LoadingSkeleton rows={5} columns={5} /> : paginatedSuppliers.length === 0 ? (
        <EmptyState icon={Truck} title="No suppliers found" description={search ? 'Try adjusting your search' : 'Add your first supplier'} actionLabel={!search && can('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT') ? 'Add Supplier' : undefined} onAction={!search && can('SUPER_ADMIN', 'HOTEL_MANAGER', 'ACCOUNTANT') ? openAdd : undefined} />
      ) : (
        <>
          <DataTable columns={columns} data={paginatedSuppliers} />
          {totalPages > 1 && <div className="flex items-center justify-between pt-2"><span className="text-sm text-navy-500 dark:text-navy-400">Page {currentPage} of {totalPages}</span><Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} /></div>}
        </>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Supplier' : 'Add Supplier'} size="md" footer={<><Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button><Button onClick={handleSubmit} loading={submitting}>{editing ? 'Update Supplier' : 'Create Supplier'}</Button></>}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Supplier Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required error={formErrors.name} />
          <Input label="Contact Person" value={form.contact_person} onChange={(e) => setForm({ ...form, contact_person: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} leftIcon={Mail} required error={formErrors.email} />
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} leftIcon={Phone} />
          </div>
          <Input label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} leftIcon={MapPin} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <Input label="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!showDetail} onClose={() => { setShowDetail(null); setDetailData(null); }} title="Supplier Details" size="md">
        {showDetail && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center"><Truck size={24} className="text-blue-600 dark:text-blue-400" /></div>
              <div>
                <h3 className="text-lg font-bold text-navy-900 dark:text-cream-100">{showDetail.name}</h3>
                {showDetail.contact_person && <p className="text-sm text-navy-500 dark:text-navy-400">Contact: {showDetail.contact_person}</p>}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-navy-600 dark:text-navy-400"><Mail size={14} className="text-navy-400" /><span>{showDetail.email || 'N/A'}</span></div>
                <div className="flex items-center gap-2 text-navy-600 dark:text-navy-400"><Phone size={14} className="text-navy-400" /><span>{showDetail.phone || 'N/A'}</span></div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-navy-600 dark:text-navy-400"><MapPin size={14} className="text-navy-400" /><span>{showDetail.address || 'N/A'}</span></div>
                <div className="flex items-center gap-2 text-navy-600 dark:text-navy-400"><span className="ml-5">{[showDetail.city, showDetail.country].filter(Boolean).join(', ') || 'N/A'}</span></div>
              </div>
            </div>
            {detailLoading ? (
              <div className="py-4 text-center text-sm text-navy-500">Loading details...</div>
            ) : (detailData?.items || []).length > 0 ? (
              <div className="pt-3 border-t border-cream-200 dark:border-navy-700">
                <h4 className="text-sm font-semibold text-navy-900 dark:text-cream-100 mb-2">Supplied Items</h4>
                <div className="space-y-2">{(detailData.items || []).map((item, idx) => <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-cream-50 dark:bg-navy-800/50"><span className="text-sm font-medium text-navy-900 dark:text-cream-100">{item.name}</span><Badge variant="info" size="sm">{item.quantity || 0} units</Badge></div>)}</div>
              </div>
            ) : <div className="pt-3 border-t border-cream-200 dark:border-navy-700"><h4 className="text-sm font-semibold text-navy-900 dark:text-cream-100 mb-2">Supplied Items</h4><p className="text-sm text-navy-500 dark:text-navy-400">No items recorded</p></div>}
            {(detailData?.purchase_history || []).length > 0 && (
              <div className="pt-3 border-t border-cream-200 dark:border-navy-700">
                <h4 className="text-sm font-semibold text-navy-900 dark:text-cream-100 mb-2">Purchase History</h4>
                <div className="space-y-2">{(detailData.purchase_history || []).map((p, idx) => <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-cream-50 dark:bg-navy-800/50"><div><p className="text-sm font-medium text-navy-900 dark:text-cream-100">{p.reference || 'N/A'}</p><p className="text-xs text-navy-500 dark:text-navy-400">{formatDate(p.date)}</p></div><span className="text-sm font-medium text-navy-900 dark:text-cream-100">{formatCurrency(p.amount)}</span></div>)}</div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
