import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api/client';
import { Laptop, Plus, RotateCcw, RefreshCw, Cpu } from 'lucide-react';
import { StickyScrollHeader, ScrollReveal } from '../../shared/animation';

export const AssetManagerDashboard: React.FC = () => {
  const [inventory, setInventory] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [assetTag, setAssetTag] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [category, setCategory] = useState('LAPTOP');
  const [loading, setLoading] = useState(false);

  async function loadData() {
    setLoading(true);
    const res = await apiRequest<any>('/api/v1/asset-manager/inventory');
    if (res.success) setInventory(res.data);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAddAsset(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/asset-manager/inventory', {
      method: 'POST',
      body: {
        name,
        assetTag,
        serialNumber,
        category,
        purchaseCostCents: 200000,
        currency: 'USD',
      },
    });
    if (res.success) {
      setShowAddModal(false);
      setName('');
      setAssetTag('');
      setSerialNumber('');
      loadData();
    }
  }

  async function handleReturnAsset(assetId: string) {
    const res = await apiRequest(`/api/v1/asset-manager/inventory/${assetId}/return`, {
      method: 'POST',
      body: {
        conditionNotes: 'Checked in by asset manager in good condition.',
        needsMaintenance: false,
      },
    });
    if (res.success) {
      loadData();
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Sticky Scroll Header */}
      <StickyScrollHeader
        title="Enterprise Asset Management"
        description="Hardware procurement, serial registry, employee assignments, returns, and maintenance history."
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddModal(!showAddModal)}
              className="px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-amber-600/20 transition transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>{showAddModal ? 'Close Form' : 'Register Hardware'}</span>
            </button>
            <button
              onClick={loadData}
              disabled={loading}
              className="p-2 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-amber-500/40 text-slate-300 hover:text-white transition"
              title="Refresh Inventory"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
            </button>
          </div>
        }
      />

      {showAddModal && (
        <ScrollReveal variant="fade-down">
          <div className="p-6 rounded-xl bg-slate-900/95 backdrop-blur-md border border-amber-500/30 shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-white font-semibold text-sm">
              <Cpu className="w-4 h-4 text-amber-400" />
              <span>Register New Hardware Device to Organization</span>
            </div>
            <form onSubmit={handleAddAsset} className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <input
                type="text"
                placeholder="Asset Name (e.g. MacBook Pro M3)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-amber-500"
                required
              />
              <input
                type="text"
                placeholder="Tag (e.g. AST-MBP-099)"
                value={assetTag}
                onChange={(e) => setAssetTag(e.target.value)}
                className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-amber-500"
                required
              />
              <input
                type="text"
                placeholder="Serial Number"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-amber-500"
                required
              />
              <button
                type="submit"
                className="py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white rounded-lg font-semibold transition shadow-md shadow-amber-600/20"
              >
                Save to Inventory
              </button>
            </form>
          </div>
        </ScrollReveal>
      )}

      {/* Asset Inventory Table */}
      <ScrollReveal variant="fade-up">
        <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
                <Laptop className="w-4 h-4" />
              </div>
              <span>Hardware Device Registry</span>
            </div>
            <span className="text-xs font-mono text-slate-400">{inventory.length} ASSETS LOGGED</span>
          </div>

          <div className="border border-slate-800 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-mono text-[11px]">
                <tr>
                  <th className="p-3.5">Asset Tag</th>
                  <th className="p-3.5">Device Name</th>
                  <th className="p-3.5">Serial Number</th>
                  <th className="p-3.5">Assigned Employee</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-300">
                {inventory.map((ast) => (
                  <tr key={ast._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-mono font-semibold text-amber-400">{ast.assetTag}</td>
                    <td className="p-3.5 font-medium text-white">{ast.name}</td>
                    <td className="p-3.5 font-mono text-slate-400">{ast.serialNumber}</td>
                    <td className="p-3.5">{ast.assignedToUserId?.fullName || <span className="text-slate-500 font-mono">—</span>}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-semibold ${
                          ast.status === 'ASSIGNED'
                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}
                      >
                        {ast.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      {ast.status === 'ASSIGNED' && (
                        <button
                          onClick={() => handleReturnAsset(ast._id)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] inline-flex items-center gap-1 transition"
                        >
                          <RotateCcw className="w-3 h-3" /> Check-in Return
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};
