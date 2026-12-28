import { useCallback, useEffect, useState } from 'react';
import { Phone, Trash2 } from 'lucide-react';
import { ConfirmDialog, ToastStack, type ToastItem } from '../../components/admin/AdminFeedback';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { WhatsAppIcon } from '../../components/ui/WhatsAppIcon';
import { useSite } from '../../context/SiteContext';
import { dataService } from '../../lib/dataService';
import type { Inquiry, InquiryStatus } from '../../types';

export function AdminInquiriesPage() {
  const { dataVersion, notifyDataChanged } = useSite();
  const [items, setItems] = useState<Inquiry[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<Inquiry | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const load = useCallback(async () => {
    setItems(await dataService.listInquiries());
  }, []);

  useEffect(() => {
    load();
  }, [load, dataVersion]);

  const handleStatus = async (id: string, status: InquiryStatus) => {
    await dataService.updateInquiryStatus(id, status);
    notifyDataChanged();
    await load();
    pushToast(`Inquiry marked as "${status}".`, 'info');
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await dataService.deleteInquiry(deleteTarget.id);
      setDeleteTarget(null);
      notifyDataChanged();
      await load();
      pushToast('Inquiry deleted.', 'success');
    } finally {
      setDeleting(false);
    }
  };

  const unreadCount = items.filter((i) => i.status === 'new').length;

  return (
    <AdminLayout unreadInquiries={unreadCount}>
      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete inquiry?"
        message={`Remove the quote request from "${deleteTarget?.name || ''}"? This cannot be undone.`}
        confirmLabel="Yes, Delete"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold text-asphalt-900">Quote & Contact Inquiries</h1>
          <p className="text-sm text-slate-500">
            Leads submitted from your Contact / Estimate form appear here immediately.
          </p>
        </div>

        <div className="space-y-3">
          {items.map((inq) => (
            <div
              key={inq.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-asphalt-900">{inq.name}</h2>
                    {inq.status === 'new' && (
                      <span className="rounded-full bg-rose-100 text-rose-700 px-2 py-0.5 text-[10px] font-bold uppercase">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {inq.serviceType} · {new Date(inq.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={inq.status}
                    onChange={(e) => handleStatus(inq.id, e.target.value as InquiryStatus)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold outline-none"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="quoted">Quoted</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(inq)}
                    aria-label="Delete inquiry"
                    className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                {inq.message}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={`tel:${inq.phone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-3 py-1.5 text-xs font-semibold"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call {inq.phone}
                </a>
                <a
                  href={`https://wa.me/88${inq.phone.replace(/\D/g, '').replace(/^88/, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] hover:bg-[#1fbd5a] text-white px-3 py-1.5 text-xs font-semibold"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5" />
                  WhatsApp Reply
                </a>
                {inq.email && <span className="text-xs text-slate-500 ml-2">{inq.email}</span>}
              </div>
            </div>
          ))}

          {items.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
              No inquiries yet. Submit the Contact form on the website to test!
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
