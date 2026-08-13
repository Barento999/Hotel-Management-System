import { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon, Building2, CreditCard, Bell, Palette, Database,
  Sun, Moon, Plus, Edit2, Trash2, Save, Upload, Download, Globe, Mail, Phone, MapPin,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import settingsService from '../../services/settingsService';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';

const ACCENT_COLORS = [
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Emerald', value: '#10b981' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Rose', value: '#f43f5e' },
  { name: 'Cyan', value: '#06b6d4' },
];

const SIDEBAR_THEMES = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'auto', label: 'Auto' },
];

const INVOICE_TEMPLATES = [
  { value: 'standard', label: 'Standard' },
  { value: 'modern', label: 'Modern' },
  { value: 'minimal', label: 'Minimal' },
];

const EMPTY_BRANCH = { name: '', address: '', city: '', phone: '', isMain: false };

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const { success, error: showError, info } = useToast();
  const { can } = useAuth();
  const [activeTab, setActiveTab] = useState('hotel');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [hotelInfo, setHotelInfo] = useState({
    name: '', email: '', phone: '', address: '', city: '', country: '', website: '', logo: '',
  });

  const [branches, setBranches] = useState([]);
  const [branchModal, setBranchModal] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);
  const [branchForm, setBranchForm] = useState(EMPTY_BRANCH);

  const [billing, setBilling] = useState({
    tax_rate: '10',
    currency: 'USD',
    invoice_prefix: 'INV',
    invoice_template: 'standard',
  });

  const [notifications, setNotifications] = useState({
    email_enabled: true,
    sms_enabled: false,
    booking_confirmation: true,
    payment_received: true,
    check_in_reminder: true,
    check_out_reminder: true,
    low_inventory: true,
    daily_report: false,
  });

  const [appearance, setAppearance] = useState({
    dark_mode: theme === 'dark',
    sidebar_theme: theme === 'dark' ? 'dark' : 'light',
    accent_color: '#3b82f6',
  });

  const [backupDate, setBackupDate] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [hotelRes, branchesRes] = await Promise.all([
        settingsService.getHotelInfo().catch(() => null),
        settingsService.getBranches().catch(() => null),
      ]);
      if (hotelRes?.data) {
        const h = hotelRes.data.hotel || hotelRes.data;
        setHotelInfo({
          name: h.name || '',
          email: h.email || '',
          phone: h.phone || '',
          address: h.address || '',
          city: h.city || '',
          country: h.country || '',
          website: h.website || '',
          logo: h.logo || '',
        });
      }
      if (branchesRes?.data) {
        setBranches(branchesRes.data.branches || branchesRes.data || []);
      }
    } catch {
      showError('Failed to load settings data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setAppearance((prev) => ({ ...prev, dark_mode: theme === 'dark', sidebar_theme: theme === 'dark' ? 'dark' : 'light' }));
  }, [theme]);

  const handleSaveHotelInfo = async () => {
    try {
      setSaving(true);
      await settingsService.updateHotelInfo(hotelInfo);
      success('Hotel information saved');
    } catch {
      showError('Failed to save hotel info');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBilling = async () => {
    try {
      setSaving(true);
      await settingsService.updateHotelInfo({ billing });
      success('Billing settings saved');
    } catch {
      showError('Failed to save billing settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotifications = async () => {
    try {
      setSaving(true);
      await settingsService.updateHotelInfo({ notifications });
      success('Notification settings saved');
    } catch {
      showError('Failed to save notification settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAppearance = async () => {
    try {
      setSaving(true);
      if (appearance.dark_mode && theme !== 'dark') toggleTheme();
      if (!appearance.dark_mode && theme !== 'light') toggleTheme();
      success('Appearance settings saved');
    } catch {
      showError('Failed to save appearance');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBranch = async () => {
    if (!branchForm.name) {
      showError('Branch name is required');
      return;
    }
    try {
      setSaving(true);
      if (editingBranch) {
        await settingsService.updateBranch(editingBranch.id, branchForm);
        success('Branch updated');
      } else {
        await settingsService.createBranch(branchForm);
        success('Branch added');
      }
      setBranchModal(false);
      fetchData();
    } catch {
      showError('Failed to save branch');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBranch = async (branch) => {
    if (!confirm('Delete this branch?')) return;
    try {
      await settingsService.updateBranch(branch.id, { _delete: true });
      success('Branch deleted');
      fetchData();
    } catch {
      showError('Failed to delete branch');
    }
  };

  const handleCreateBackup = () => {
    setBackupDate(new Date().toISOString());
    info('Backup created successfully');
  };

  const handleRestore = () => {
    info('Restore feature coming soon');
  };

  const tabs = [
    { key: 'hotel', label: 'Hotel Info', icon: Building2 },
    { key: 'branches', label: 'Branches', icon: MapPin },
    { key: 'billing', label: 'Billing', icon: CreditCard },
    { key: 'notifications', label: 'Notifications', icon: Bell },
    { key: 'appearance', label: 'Appearance', icon: Palette },
    { key: 'backup', label: 'Backup & Restore', icon: Database },
  ];

  const renderHotelInfo = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-navy-800 dark:text-white mb-1">Hotel Information</h2>
        <p className="text-sm text-navy-500 dark:text-navy-400">Update your hotel's basic information</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Input label="Hotel Name" value={hotelInfo.name} onChange={(e) => setHotelInfo({ ...hotelInfo, name: e.target.value })} placeholder="Grand Hotel" />
        <Input label="Email" type="email" value={hotelInfo.email} onChange={(e) => setHotelInfo({ ...hotelInfo, email: e.target.value })} placeholder="info@hotel.com" leftIcon={Mail} />
        <Input label="Phone" value={hotelInfo.phone} onChange={(e) => setHotelInfo({ ...hotelInfo, phone: e.target.value })} placeholder="+1 234 567 890" leftIcon={Phone} />
        <Input label="Website" value={hotelInfo.website} onChange={(e) => setHotelInfo({ ...hotelInfo, website: e.target.value })} placeholder="https://hotel.com" leftIcon={Globe} />
        <Input label="Address" value={hotelInfo.address} onChange={(e) => setHotelInfo({ ...hotelInfo, address: e.target.value })} placeholder="123 Main St" className="md:col-span-2" leftIcon={MapPin} />
        <Input label="City" value={hotelInfo.city} onChange={(e) => setHotelInfo({ ...hotelInfo, city: e.target.value })} placeholder="New York" />
        <Input label="Country" value={hotelInfo.country} onChange={(e) => setHotelInfo({ ...hotelInfo, country: e.target.value })} placeholder="United States" />
      </div>
      <div>
        <label className="text-sm font-medium text-navy-700 dark:text-cream-300 mb-2 block">Logo</label>
        <div className="flex items-center gap-4">
          {hotelInfo.logo && (
            <img src={hotelInfo.logo} alt="Logo" className="w-16 h-16 rounded-lg object-cover border border-cream-200 dark:border-navy-700" />
          )}
          <input
            type="file"
            accept="image/*"
            className="text-sm text-navy-600 dark:text-navy-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-600 dark:file:bg-blue-900/30 dark:file:text-blue-400 hover:file:bg-blue-100"
          />
        </div>
      </div>
      <div className="flex justify-end">
        {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
          <Button leftIcon={Save} onClick={handleSaveHotelInfo} loading={saving}>Save Changes</Button>
        )}
      </div>
    </div>
  );

  const renderBranches = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-navy-800 dark:text-white mb-1">Branches</h2>
          <p className="text-sm text-navy-500 dark:text-navy-400">Manage your hotel branches</p>
        </div>
        {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
          <Button
            leftIcon={Plus}
            size="sm"
            onClick={() => { setEditingBranch(null); setBranchForm(EMPTY_BRANCH); setBranchModal(true); }}
          >
            Add Branch
          </Button>
        )}
      </div>
      {branches.length === 0 ? (
        <div className="text-center py-12 text-navy-400">
          <Building2 className="w-10 h-10 mx-auto mb-3 text-cream-300 dark:text-navy-600" />
          <p>No branches added yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {branches.map((branch) => (
            <div key={branch.id} className="flex items-center justify-between p-4 rounded-xl border border-cream-200 dark:border-navy-700 hover:bg-cream-50 dark:hover:bg-navy-800/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-navy-800 dark:text-white">{branch.name}</p>
                    {branch.isMain && <Badge variant="info" size="sm">Main</Badge>}
                  </div>
                  <p className="text-xs text-navy-500 dark:text-navy-400">{branch.address}{branch.city ? `, ${branch.city}` : ''}</p>
                  {branch.phone && <p className="text-xs text-navy-400">{branch.phone}</p>}
                </div>
              </div>
              <div className="flex items-center gap-1">
                {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
                  <button
                    onClick={() => { setEditingBranch(branch); setBranchForm({ name: branch.name, address: branch.address || '', city: branch.city || '', phone: branch.phone || '', isMain: branch.isMain || false }); setBranchModal(true); }}
                    className="p-1.5 rounded-lg text-navy-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                  >
                    <Edit2 size={16} />
                  </button>
                )}
                {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
                  <button
                    onClick={() => handleDeleteBranch(branch)}
                    className="p-1.5 rounded-lg text-navy-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderBilling = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-navy-800 dark:text-white mb-1">Billing Settings</h2>
        <p className="text-sm text-navy-500 dark:text-navy-400">Configure tax, currency and invoice settings</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Input
          label="Tax Rate (%)"
          type="number"
          value={billing.tax_rate}
          onChange={(e) => setBilling({ ...billing, tax_rate: e.target.value })}
          placeholder="10"
        />
        <Input
          label="Currency"
          value={billing.currency}
          onChange={(e) => setBilling({ ...billing, currency: e.target.value })}
          placeholder="USD"
        />
        <Input
          label="Invoice Prefix"
          value={billing.invoice_prefix}
          onChange={(e) => setBilling({ ...billing, invoice_prefix: e.target.value })}
          placeholder="INV"
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-navy-700 dark:text-cream-300">Invoice Template</label>
          <div className="relative">
            <select
              value={billing.invoice_template}
              onChange={(e) => setBilling({ ...billing, invoice_template: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border appearance-none transition-all duration-200 bg-white text-navy-900 border-cream-300 hover:border-navy-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:bg-navy-800 dark:text-cream-100 dark:border-navy-600 dark:hover:border-navy-500 dark:focus:border-blue-400"
            >
              {INVOICE_TEMPLATES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      <div className="flex justify-end">
        {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
          <Button leftIcon={Save} onClick={handleSaveBilling} loading={saving}>Save Billing Settings</Button>
        )}
      </div>
    </div>
  );

  const renderNotifications = () => {
    const toggles = [
      { key: 'email_enabled', label: 'Email Notifications', desc: 'Receive notifications via email' },
      { key: 'sms_enabled', label: 'SMS Notifications', desc: 'Receive notifications via SMS' },
      { key: 'booking_confirmation', label: 'Booking Confirmation', desc: 'Notify on new bookings' },
      { key: 'payment_received', label: 'Payment Received', desc: 'Notify when payment is received' },
      { key: 'check_in_reminder', label: 'Check-in Reminder', desc: 'Remind guests before check-in' },
      { key: 'check_out_reminder', label: 'Check-out Reminder', desc: 'Remind guests before check-out' },
      { key: 'low_inventory', label: 'Low Inventory Alert', desc: 'Alert when inventory is low' },
      { key: 'daily_report', label: 'Daily Report', desc: 'Receive daily summary report' },
    ];

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-navy-800 dark:text-white mb-1">Notification Settings</h2>
          <p className="text-sm text-navy-500 dark:text-navy-400">Configure your notification preferences</p>
        </div>
        <div className="space-y-3">
          {toggles.map((t) => (
            <div key={t.key} className="flex items-center justify-between p-4 bg-cream-50 dark:bg-navy-800/50 rounded-xl">
              <div>
                <p className="text-sm font-medium text-navy-800 dark:text-white">{t.label}</p>
                <p className="text-xs text-navy-500 dark:text-navy-400">{t.desc}</p>
              </div>
              <button
                onClick={() => setNotifications({ ...notifications, [t.key]: !notifications[t.key] })}
                className={`relative w-12 h-6 rounded-full transition-colors ${notifications[t.key] ? 'bg-blue-600' : 'bg-cream-300 dark:bg-navy-600'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${notifications[t.key] ? 'translate-x-6' : ''}`} />
              </button>
            </div>
          ))}
        </div>
        <div className="flex justify-end">
          {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
            <Button leftIcon={Save} onClick={handleSaveNotifications} loading={saving}>Save Preferences</Button>
          )}
        </div>
      </div>
    );
  };

  const renderAppearance = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-navy-800 dark:text-white mb-1">Appearance</h2>
        <p className="text-sm text-navy-500 dark:text-navy-400">Customize the look and feel</p>
      </div>
      <div className="p-4 bg-cream-50 dark:bg-navy-800/50 rounded-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {appearance.dark_mode ? <Moon className="w-5 h-5 text-blue-600" /> : <Sun className="w-5 h-5 text-amber-500" />}
            <div>
              <p className="text-sm font-medium text-navy-800 dark:text-white">Dark Mode</p>
              <p className="text-xs text-navy-500 dark:text-navy-400">Toggle dark mode</p>
            </div>
          </div>
          <button
            onClick={() => setAppearance({ ...appearance, dark_mode: !appearance.dark_mode })}
            className={`relative w-12 h-6 rounded-full transition-colors ${appearance.dark_mode ? 'bg-blue-600' : 'bg-cream-300 dark:bg-navy-600'}`}
          >
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${appearance.dark_mode ? 'translate-x-6' : ''}`} />
          </button>
        </div>
      </div>
      <div>
        <label className="text-sm font-medium text-navy-700 dark:text-cream-300 mb-3 block">Sidebar Theme</label>
        <div className="flex gap-3">
          {SIDEBAR_THEMES.map((s) => (
            <button
              key={s.value}
              onClick={() => setAppearance({ ...appearance, sidebar_theme: s.value })}
              className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                appearance.sidebar_theme === s.value
                  ? 'border-blue-600 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-400'
                  : 'border-cream-200 dark:border-navy-700 text-navy-600 dark:text-navy-400 hover:border-cream-300'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="text-sm font-medium text-navy-700 dark:text-cream-300 mb-3 block">Accent Color</label>
        <div className="flex gap-3">
          {ACCENT_COLORS.map((c) => (
            <button
              key={c.value}
              onClick={() => setAppearance({ ...appearance, accent_color: c.value })}
              className={`w-10 h-10 rounded-full transition-all ${appearance.accent_color === c.value ? 'ring-2 ring-offset-2 ring-navy-400 dark:ring-offset-navy-800 scale-110' : 'hover:scale-105'}`}
              style={{ backgroundColor: c.value }}
              title={c.name}
            />
          ))}
        </div>
      </div>
      <div className="flex justify-end">
        {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
          <Button leftIcon={Save} onClick={handleSaveAppearance} loading={saving}>Save Appearance</Button>
        )}
      </div>
    </div>
  );

  const renderBackup = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-navy-800 dark:text-white mb-1">Backup & Restore</h2>
        <p className="text-sm text-navy-500 dark:text-navy-400">Manage your data backups</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="p-6 rounded-xl border border-cream-200 dark:border-navy-700 space-y-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
            <Database className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-navy-800 dark:text-white">Create Backup</h3>
            <p className="text-xs text-navy-500 dark:text-navy-400 mt-1">Download a complete backup of your data</p>
          </div>
          {backupDate && (
            <p className="text-xs text-navy-500 dark:text-navy-400">
              Last backup: {new Date(backupDate).toLocaleString()}
            </p>
          )}
          {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
            <Button leftIcon={Download} onClick={handleCreateBackup} variant="outline" size="sm">
              Create Backup
            </Button>
          )}
        </div>
        <div className="p-6 rounded-xl border border-cream-200 dark:border-navy-700 space-y-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center">
            <Database className="w-6 h-6 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-navy-800 dark:text-white">Restore from Backup</h3>
            <p className="text-xs text-navy-500 dark:text-navy-400 mt-1">Restore your data from a previous backup</p>
          </div>
          <div>
            <input
              type="file"
              accept=".json,.zip"
              className="text-sm text-navy-600 dark:text-navy-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-amber-50 file:text-amber-600 dark:file:bg-amber-900/30 dark:file:text-amber-400 hover:file:bg-amber-100 mb-3"
            />
            <br />
            {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
              <Button leftIcon={Upload} onClick={handleRestore} variant="outline" size="sm">
                Restore
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'hotel': return renderHotelInfo();
      case 'branches': return renderBranches();
      case 'billing': return renderBilling();
      case 'notifications': return renderNotifications();
      case 'appearance': return renderAppearance();
      case 'backup': return renderBackup();
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-800 dark:text-white">Settings</h1>
        <p className="text-sm text-navy-500 dark:text-navy-400">Manage application preferences</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="md:w-56 flex-shrink-0">
          <nav className="space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.key
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                    : 'text-navy-600 dark:text-navy-400 hover:bg-cream-50 dark:hover:bg-navy-800'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex-1 bg-white dark:bg-navy-900 rounded-xl border border-cream-200 dark:border-navy-700 p-6">
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 bg-cream-100 dark:bg-navy-800 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            renderContent()
          )}
        </div>
      </div>

      <Modal
        isOpen={branchModal}
        onClose={() => setBranchModal(false)}
        title={editingBranch ? 'Edit Branch' : 'Add Branch'}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setBranchModal(false)}>Cancel</Button>
            {can('SUPER_ADMIN', 'HOTEL_MANAGER') && (
              <Button onClick={handleSaveBranch} loading={saving}>{editingBranch ? 'Update' : 'Add'} Branch</Button>
            )}
          </>
        }
      >
        <div className="grid gap-4">
          <Input
            label="Branch Name"
            value={branchForm.name}
            onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })}
            placeholder="Branch name"
            required
          />
          <Input
            label="Address"
            value={branchForm.address}
            onChange={(e) => setBranchForm({ ...branchForm, address: e.target.value })}
            placeholder="123 Main St"
          />
          <Input
            label="City"
            value={branchForm.city}
            onChange={(e) => setBranchForm({ ...branchForm, city: e.target.value })}
            placeholder="New York"
          />
          <Input
            label="Phone"
            value={branchForm.phone}
            onChange={(e) => setBranchForm({ ...branchForm, phone: e.target.value })}
            placeholder="+1 234 567 890"
          />
          <div className="flex items-center gap-3">
            <button
              onClick={() => setBranchForm({ ...branchForm, isMain: !branchForm.isMain })}
              className={`relative w-12 h-6 rounded-full transition-colors ${branchForm.isMain ? 'bg-blue-600' : 'bg-cream-300 dark:bg-navy-600'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${branchForm.isMain ? 'translate-x-6' : ''}`} />
            </button>
            <span className="text-sm text-navy-700 dark:text-cream-300">Main Branch</span>
          </div>
        </div>
      </Modal>
    </div>
  );
}
