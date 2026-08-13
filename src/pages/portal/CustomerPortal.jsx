import { useState, useEffect, useCallback, useMemo } from 'react';
import { User, CalendarCheck, FileText, Settings, Star, Mail, Phone, MapPin, CreditCard } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Tabs from '../../components/ui/Tabs';
import DataTable from '../../components/ui/DataTable';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDateTime } from '../../utils/helpers';
import portalService from '../../services/portalService';

const BOOKING_STATUS_VARIANT = { PENDING: 'warning', CONFIRMED: 'info', CHECKED_IN: 'success', CHECKED_OUT: 'purple', CANCELLED: 'danger' };
const INVOICE_STATUS_VARIANT = { DRAFT: 'default', SENT: 'info', PAID: 'success', VOID: 'danger' };
const emptyProfileForm = { full_name: '', phone: '', email: '', address: '', country: '', emergency_contact: '', emergency_phone: '' };

export default function CustomerPortal() {
  const toast = useToast();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [profileForm, setProfileForm] = useState(emptyProfileForm);
  const [saving, setSaving] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [profileRes, bookingsRes, invoicesRes] = await Promise.allSettled([
        portalService.getProfile(),
        portalService.getBookings(),
        portalService.getInvoices(),
      ]);
      if (profileRes.status === 'fulfilled') {
        setProfile(profileRes.value.data);
        setProfileForm({
          full_name: profileRes.value.data?.user?.full_name || '',
          phone: profileRes.value.data?.phone || '',
          email: profileRes.value.data?.email || '',
          address: profileRes.value.data?.address || '',
          country: profileRes.value.data?.country || '',
          emergency_contact: profileRes.value.data?.emergency_contact || '',
          emergency_phone: profileRes.value.data?.emergency_phone || '',
        });
      }
      if (bookingsRes.status === 'fulfilled') setBookings(Array.isArray(bookingsRes.value.data) ? bookingsRes.value.data : []);
      if (invoicesRes.status === 'fulfilled') setInvoices(Array.isArray(invoicesRes.value.data) ? invoicesRes.value.data : []);
    } catch {
      toast.error('Failed to load account data');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        fullName: profileForm.full_name.trim(),
        phone: profileForm.phone.trim() || null,
        email: profileForm.email.trim() || null,
        address: profileForm.address.trim() || null,
        country: profileForm.country.trim() || null,
        emergencyContact: profileForm.emergency_contact.trim() || null,
        emergencyPhone: profileForm.emergency_phone.trim() || null,
      };
      const res = await portalService.updateProfile(payload);
      setProfile(res.data);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.error || err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const bookingColumns = [
    { key: 'booking_number', label: 'Booking #', render: (val) => <span className="font-semibold">{val || 'N/A'}</span> },
    { key: 'room', label: 'Room', render: (val) => <span>{val?.room_number || '-'} {val?.room_type?.name ? `(${val.room_type.name})` : ''}</span> },
    { key: 'check_in_date', label: 'Check-in', render: (val) => <span className="text-sm">{formatDateTime(val)}</span> },
    { key: 'check_out_date', label: 'Check-out', render: (val) => <span className="text-sm">{formatDateTime(val)}</span> },
    { key: 'status', label: 'Status', render: (val) => <Badge variant={BOOKING_STATUS_VARIANT[val] || 'default'} dot>{val}</Badge> },
    { key: 'total_amount', label: 'Total', render: (val) => <span className="font-medium">{formatCurrency(val)}</span> },
  ];

  const invoiceColumns = [
    { key: 'invoice_number', label: 'Invoice #', render: (val) => <span className="font-semibold">{val || 'N/A'}</span> },
    { key: 'created_at', label: 'Date', render: (val) => <span className="text-sm">{formatDateTime(val)}</span> },
    { key: 'due_date', label: 'Due Date', render: (val) => <span className="text-sm">{val ? formatDateTime(val) : '-'}</span> },
    { key: 'status', label: 'Status', render: (val) => <Badge variant={INVOICE_STATUS_VARIANT[val] || 'default'} dot>{val}</Badge> },
    { key: 'total', label: 'Total', render: (val) => <span className="font-medium">{formatCurrency(val)}</span> },
  ];

  const tabList = [
    { key: 'overview', label: 'Overview', icon: User },
    { key: 'bookings', label: 'My Bookings', icon: CalendarCheck, count: bookings.length },
    { key: 'invoices', label: 'My Invoices', icon: FileText, count: invoices.length },
    { key: 'profile', label: 'Edit Profile', icon: Settings },
  ];

  const detailRows = useMemo(() => {
    if (!profile) return [];
    return [
      { icon: Mail, label: 'Email', value: profile.user?.email || profile.email || '-' },
      { icon: Phone, label: 'Phone', value: profile.phone || '-' },
      { icon: MapPin, label: 'Country', value: profile.country || '-' },
      { icon: MapPin, label: 'Address', value: profile.address || '-' },
      { icon: Phone, label: 'Emergency Contact', value: profile.emergency_contact || '-' },
      { icon: Phone, label: 'Emergency Phone', value: profile.emergency_phone || '-' },
    ];
  }, [profile]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-cream-100">My Account</h1>
        <p className="text-navy-500 dark:text-navy-400 text-sm mt-1">Welcome back, {profile?.user?.full_name || user?.full_name || 'Guest'}</p>
      </div>

      <div className="bg-white dark:bg-navy-800 rounded-xl border border-cream-200 dark:border-navy-700 shadow-sm">
        <div className="p-4"><Tabs tabs={tabList} activeTab={activeTab} onChange={setActiveTab} /></div>
      </div>

      {activeTab === 'overview' && (
        loading ? (
          <LoadingSkeleton rows={4} columns={4} />
        ) : !profile ? (
          <EmptyState icon={User} title="Profile not found" description="Your customer account could not be loaded." />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-1">
              <div className="flex flex-col items-center text-center mb-4">
                <div className="w-20 h-20 rounded-full bg-gold-100 dark:bg-gold-900/40 flex items-center justify-center mb-3">
                  <span className="text-3xl font-bold text-gold-700 dark:text-gold-400">{profile.user?.full_name?.charAt(0) || 'C'}</span>
                </div>
                <h2 className="text-lg font-bold text-navy-900 dark:text-cream-100">{profile.user?.full_name || 'Customer'}</h2>
                <p className="text-sm text-navy-500 dark:text-navy-400">{profile.user?.email || profile.email || '-'}</p>
                <div className="flex items-center gap-2 mt-3">
                  <Badge variant={profile.is_vip ? 'warning' : 'default'}>{profile.is_vip ? 'VIP' : 'Member'}</Badge>
                  {profile.is_blacklisted && <Badge variant="danger">Blacklisted</Badge>}
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border border-cream-200 dark:border-navy-700 bg-cream-50 dark:bg-navy-800/50">
                <span className="flex items-center gap-2 text-sm font-medium text-navy-700 dark:text-cream-300"><Star size={15} className="text-gold-500" /> Loyalty Points</span>
                <span className="font-bold text-gold-600 dark:text-gold-400">{profile.loyalty_points || 0}</span>
              </div>
            </Card>

            <Card className="lg:col-span-2">
              <h3 className="font-semibold text-navy-900 dark:text-cream-100 mb-4">Account Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {detailRows.map((row, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0"><row.icon size={15} className="text-blue-600 dark:text-blue-400" /></div>
                    <div className="min-w-0">
                      <p className="text-xs text-navy-500 dark:text-navy-400">{row.label}</p>
                      <p className="text-sm font-medium text-navy-900 dark:text-cream-100 truncate">{row.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )
      )}

      {activeTab === 'bookings' && (
        <Card>
          {loading ? <LoadingSkeleton rows={4} columns={5} /> : bookings.length === 0 ? (
            <EmptyState icon={CalendarCheck} title="No bookings yet" description="Your upcoming stays will appear here." />
          ) : (
            <DataTable columns={bookingColumns} data={bookings} />
          )}
        </Card>
      )}

      {activeTab === 'invoices' && (
        <Card>
          {loading ? <LoadingSkeleton rows={4} columns={5} /> : invoices.length === 0 ? (
            <EmptyState icon={FileText} title="No invoices yet" description="Your billing history will appear here." />
          ) : (
            <DataTable columns={invoiceColumns} data={invoices} />
          )}
        </Card>
      )}

      {activeTab === 'profile' && (
        <Card>
          <h3 className="font-semibold text-navy-900 dark:text-cream-100 mb-4">Edit Profile</h3>
          <form onSubmit={handleProfileSubmit} className="space-y-4 max-w-2xl">
            <Input label="Full Name" value={profileForm.full_name} onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })} required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Phone" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
              <Input label="Email" type="email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Country" value={profileForm.country} onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })} />
              <Input label="Address" value={profileForm.address} onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Emergency Contact" value={profileForm.emergency_contact} onChange={(e) => setProfileForm({ ...profileForm, emergency_contact: e.target.value })} />
              <Input label="Emergency Phone" value={profileForm.emergency_phone} onChange={(e) => setProfileForm({ ...profileForm, emergency_phone: e.target.value })} />
            </div>
            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" loading={saving} leftIcon={CreditCard}>Save Changes</Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
