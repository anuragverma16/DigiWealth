import { useState, useEffect, useCallback, useMemo } from 'react';
import { Search, Filter, Trash2, Download, X, Eye } from 'lucide-react';
import { resolveApiUrl } from '../../utils/apiBase';

const SOURCE_OPTIONS = [
  { value: 'all', label: 'All sources' },
  { value: 'chatbot', label: 'Chatbot' },
  { value: 'popup', label: 'Popup' },
  { value: 'blog', label: 'Blog' },
  { value: 'contact', label: 'Contact' },
  { value: 'website', label: 'Website' },
];

function LeadsManagement() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sourceFilter, setSourceFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [searchQ, setSearchQ] = useState('');
  const [detailLead, setDetailLead] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setSearchQ(searchInput.trim()), 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      params.set('limit', '500');
      if (sourceFilter && sourceFilter !== 'all') {
        params.set('source', sourceFilter);
      }
      if (searchQ) params.set('q', searchQ);

      const response = await fetch(
        `${resolveApiUrl('/api/admin/leads')}?${params.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await response.json();
      if (data.success) {
        setLeads(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
    }
  }, [sourceFilter, searchQ]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const deleteLead = async (id) => {
    if (!window.confirm('Delete this lead permanently?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(resolveApiUrl(`/api/admin/leads/${id}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setLeads((prev) => prev.filter((l) => l._id !== id));
        setDetailLead((d) => (d && d._id === id ? null : d));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const exportCsv = useCallback(() => {
    const headers = [
      'Date',
      'Name',
      'Phone',
      'Email',
      'Source',
      'Interest',
      'City',
      'Message',
    ];
    const rows = leads.map((l) => [
      new Date(l.createdAt).toISOString(),
      l.name || '',
      l.phone || '',
      l.email || '',
      l.source || '',
      l.interest || '',
      l.city || '',
      (l.message || '').replace(/"/g, '""'),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${c}"`).join(','))].join(
      '\n'
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `digiwealth-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [leads]);

  const badgeClass = useMemo(
    () => ({
      chatbot: 'bg-violet-500/20 text-violet-200 border-violet-500/40',
      popup: 'bg-amber-500/20 text-amber-200 border-amber-500/40',
      blog: 'bg-sky-500/20 text-sky-200 border-sky-500/40',
      contact: 'bg-emerald-500/20 text-emerald-200 border-emerald-500/40',
      website: 'bg-slate-500/20 text-slate-200 border-slate-500/40',
    }),
    []
  );

  if (loading && leads.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-emerald-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-3xl font-bold text-white">Leads</h2>
        <button
          type="button"
          onClick={exportCsv}
          disabled={!leads.length}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-600/50 bg-emerald-900/30 px-4 py-2 text-sm font-medium text-emerald-200 transition-colors hover:bg-emerald-800/40 disabled:opacity-40"
        >
          <Download size={18} />
          Export CSV
        </button>
      </div>

      <div className="flex flex-col gap-4 rounded-lg border border-gray-700 bg-gray-800/80 p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
            size={18}
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name, phone, email…"
            className="w-full rounded-lg border border-gray-600 bg-gray-900 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={18} className="shrink-0 text-gray-400" />
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="w-full min-w-[180px] rounded-lg border border-gray-600 bg-gray-900 px-3 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none md:w-auto"
          >
            {SOURCE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-700 bg-gray-800">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="bg-gray-700/90">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                  Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                  Phone
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                  Email
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                  Source
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                  Interest
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                  City
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {leads.map((lead) => (
                <tr key={lead._id} className="hover:bg-gray-700/40">
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-300">
                    {lead.createdAt
                      ? new Date(lead.createdAt).toLocaleString()
                      : '—'}
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-white">
                    {lead.name || '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-300">
                    {lead.phone || '—'}
                  </td>
                  <td className="max-w-[140px] truncate px-4 py-3 text-sm text-gray-300">
                    {lead.email || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${
                        badgeClass[lead.source] || badgeClass.website
                      }`}
                    >
                      {lead.source || '—'}
                    </span>
                  </td>
                  <td className="max-w-[120px] truncate px-4 py-3 text-sm text-gray-300">
                    {lead.interest || '—'}
                  </td>
                  <td className="max-w-[100px] truncate px-4 py-3 text-sm text-gray-300">
                    {lead.city || '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm">
                    <button
                      type="button"
                      onClick={() => setDetailLead(lead)}
                      className="mr-2 inline-flex rounded-lg p-2 text-blue-400 hover:bg-gray-600/50"
                      title="View"
                    >
                      <Eye size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteLead(lead._id)}
                      className="inline-flex rounded-lg p-2 text-red-400 hover:bg-gray-600/50"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-12 text-center text-gray-400"
                  >
                    No leads match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {detailLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-gray-600 bg-gray-800 p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Lead details</h3>
              <button
                type="button"
                onClick={() => setDetailLead(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-700 hover:text-white"
              >
                <X size={22} />
              </button>
            </div>
            <dl className="space-y-3 text-sm">
              {[
                ['Name', detailLead.name],
                ['Phone', detailLead.phone],
                ['Email', detailLead.email || '—'],
                ['Source', detailLead.source],
                ['Interest', detailLead.interest || '—'],
                ['City', detailLead.city || '—'],
                ['Status', detailLead.status],
                [
                  'Created',
                  detailLead.createdAt
                    ? new Date(detailLead.createdAt).toLocaleString()
                    : '—',
                ],
                ['Message', detailLead.message || '—'],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="font-semibold text-emerald-400">{k}</dt>
                  <dd className="mt-0.5 whitespace-pre-wrap text-gray-200">{v}</dd>
                </div>
              ))}
            </dl>
            <button
              type="button"
              onClick={() => deleteLead(detailLead._id)}
              className="mt-6 w-full rounded-lg border border-red-600/50 py-2 text-red-300 hover:bg-red-900/20"
            >
              Delete lead
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default LeadsManagement;
