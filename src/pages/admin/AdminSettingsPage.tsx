import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { ToastStack, type ToastItem } from '../../components/admin/AdminFeedback';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { useSite } from '../../context/SiteContext';
import { dataService } from '../../lib/dataService';
import type { SiteSettings } from '../../types';

export function AdminSettingsPage() {
  const { settings, refreshSettings, notifyDataChanged } = useSite();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saved, setSaved] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const digits = form.phone.replace(/\D/g, '').replace(/^88/, '');
    const synced: SiteSettings = {
      ...form,
      phoneHref: digits ? `+88${digits}` : form.phoneHref,
    };
    await dataService.updateSettings(synced);
    await refreshSettings();
    notifyDataChanged();
    setSaved(true);
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message: 'Site settings saved successfully!', type: 'success' }]);
    setTimeout(() => setSaved(false), 2500);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  };

  const setField = <K extends keyof SiteSettings>(key: K, val: SiteSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <AdminLayout>
      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-asphalt-900">Site Settings</h1>
          <p className="text-sm text-slate-500">
            Update contact info, office addresses, stats counters, and homepage featured limit.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Company Name</label>
              <input
                type="text"
                value={form.companyName}
                onChange={(e) => setField('companyName', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Display</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setField('phone', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Additional Phone Numbers (comma separated)
              </label>
              <input
                type="text"
                value={(form.secondaryPhones || []).join(', ')}
                onChange={(e) =>
                  setField(
                    'secondaryPhones',
                    e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                  )
                }
                placeholder="01814-464683, 01611-248700"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">WhatsApp Number (8801...)</label>
              <input
                type="text"
                value={form.whatsappNumber}
                onChange={(e) => setField('whatsappNumber', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Office 1 Address (Pabna)</label>
              <input
                type="text"
                value={form.office1}
                onChange={(e) => setField('office1', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Office 2 Address (Naogaon)</label>
              <input
                type="text"
                value={form.office2}
                onChange={(e) => setField('office2', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Projects Stat</label>
              <input
                type="text"
                value={form.completedProjectsLabel}
                onChange={(e) => setField('completedProjectsLabel', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Experience</label>
              <input
                type="text"
                value={form.yearsExperienceLabel}
                onChange={(e) => setField('yearsExperienceLabel', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Districts</label>
              <input
                type="text"
                value={form.districtsCoveredLabel}
                onChange={(e) => setField('districtsCoveredLabel', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Satisfaction</label>
              <input
                type="text"
                value={form.clientSatisfactionLabel}
                onChange={(e) => setField('clientSatisfactionLabel', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Featured Max</label>
              <input
                type="number"
                min={1}
                max={20}
                value={form.featuredLimit}
                onChange={(e) => setField('featuredLimit', Math.max(1, Number(e.target.value) || 6))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 text-sm font-bold shadow-sm"
            >
              <Save className="w-4 h-4" />
              Save Settings
            </button>
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" /> Saved!
              </span>
            )}
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
