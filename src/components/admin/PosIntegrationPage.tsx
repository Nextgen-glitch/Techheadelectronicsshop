import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Server, Link as LinkIcon, RefreshCw, AlertCircle, CheckCircle, Database, Package, Users, ShoppingCart, Clock, Wrench, Bug } from 'lucide-react';

export function PosIntegrationPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [connectionName, setConnectionName] = useState('PHP POS Cloud');
  const [autoSync, setAutoSync] = useState('manual');
  
  const [status, setStatus] = useState<'disconnected' | 'testing' | 'connected' | 'error'>('disconnected');
  const [storeDetails, setStoreDetails] = useState<any>(null);
  
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  
  const [syncing, setSyncing] = useState<string | null>(null); // 'products', 'inventory', 'customers', 'orders'

  const [stats, setStats] = useState({
    productsInPos: 0,
    productsInWeb: 0,
    inventoryValue: 0,
    syncErrors: 0,
    customersSynced: 0,
    ordersSynced: 0,
    repairsSynced: 0
  });

  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    // Load config from Backend instead of Firestore directly
    const loadData = async () => {
      try {
        const configRes = await fetch('/api/pos/config');
        const configData = await configRes.json();
        
        if (configData.success) {
          const data = configData.config;
          setConnectionName(data.connectionName || 'PHP POS Cloud');
          setAutoSync(data.autoSync || 'manual');
        }
        
        // Load stats and logs from Backend
        const statsRes = await fetch('/api/pos/stats');
        const statsData = await statsRes.json();
        
        if (statsData.success) {
          setStats(statsData.stats);
          setLogs(statsData.logs);
          if (statsData.logs.length > 0) {
            setLastSync(new Date(statsData.logs[0].completedAt || statsData.logs[0].timestamp));
          }
        }
        
        handleTestConnection(); // Test connection automatically on load
        
      } catch (err) {
        console.error('Error loading POS data:', err);
        toast.error('Error loading POS integration data');
      }
    };
    
    loadData();
  }, []);

  const handleTestConnection = async () => {
    setStatus('testing');
    try {
      const res = await fetch('/api/pos/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      const data = await res.json();
      if (data.connected) {
        setStatus('connected');
        setStoreDetails(data);
        toast.success('Connected to PHP POS Cloud');
      } else {
        setStatus('error');
        setLastError(data.message);
        toast.error('Connection failed: ' + data.message);
      }
    } catch (err: any) {
      setStatus('error');
      setLastError(err.message);
      toast.error('Connection failed: ' + err.message);
    }
  };

  const handleSaveConnection = async () => {
    try {
      const res = await fetch('/api/pos/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectionName, autoSync })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Connection settings saved');
      } else {
        throw new Error(data.message);
      }
    } catch (err: any) {
      toast.error('Failed to save settings: ' + err.message);
    }
  };

  const triggerSync = async (type: string) => {
    setSyncing(type);
    toast.info(`Starting ${type} sync...`);
    try {
      const endpoint = type === 'products' ? '/api/sync-pos' : `/api/sync-${type}`;
      const res = await fetch(endpoint, { method: 'POST' });
      const data = await res.json();
      if (data.status === 'success' || data.success) {
        const count = data.itemsFetched || data.successCount || 0;
        toast.success(`Successfully synced ${count} ${type}`);
        setLastSync(new Date());
      } else {
        toast.error(`Sync failed: ${data.message || 'Unknown error'}`);
        setLastError(data.message || 'Unknown error');
      }
    } catch (err: any) {
      toast.error(`Sync error: ${err.message}`);
      setLastError(err.message);
    } finally {
      setSyncing(null);
      // Reload stats and logs
      const statsRes = await fetch('/api/pos/stats');
      const statsData = await statsRes.json();
      if (statsData.success || statsData.status === 'success') {
        setStats(statsData.stats || statsData);
        setLogs(statsData.logs || []);
      }
    }
  };

  const [diagnosticsData, setDiagnosticsData] = useState<any>(null);
  const [showDiagnostics, setShowDiagnostics] = useState(false);

  const runSystemDiagnostics = async () => {
    setShowDiagnostics(true);
    toast.loading('Running system diagnostics...');
    try {
      const res = await fetch('/api/admin/diagnostics');
      const data = await res.json();
      setDiagnosticsData(data);
      toast.success('Diagnostics complete');
    } catch (err: any) {
      toast.error('Diagnostics failed: ' + err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-medium text-admin-text hidden md:block">POS Integration Center</h1>
          <p className="text-sm text-admin-muted mt-1">Connect your store with PHP Point Of Sale Cloud</p>
        </div>
        <button 
          onClick={runSystemDiagnostics}
          className="px-4 py-2 bg-admin-bg border border-admin-border text-admin-muted hover:text-admin-text rounded-lg text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Bug className="w-4 h-4" /> Run System Diagnostics
        </button>
      </div>

      {showDiagnostics && diagnosticsData && (
        <div className="bg-admin-sidebar text-white p-6 rounded-xl border border-admin-primary/20 shadow-xl overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-4">
            <button onClick={() => setShowDiagnostics(false)} className="text-admin-muted hover:text-white transition-colors">✕</button>
          </div>
          <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
            <Bug className="w-5 h-5 text-admin-primary" /> System Diagnostics Report
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="space-y-3">
              <div className="p-3 bg-white/5 rounded-lg border border-white/10">
                <div className="font-semibold text-admin-primary mb-1">Firestore Service</div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${diagnosticsData.firestore.status === 'Connected' ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span>{diagnosticsData.firestore.status}</span>
                </div>
                <div className="text-xs text-white/60 mt-1">{diagnosticsData.firestore.details}</div>
                {diagnosticsData.firestore.permissionStatus && (
                  <div className="text-xs text-admin-success-text mt-1">Status: {diagnosticsData.firestore.permissionStatus}</div>
                )}
              </div>
              <div className="p-3 bg-white/5 rounded-lg border border-white/10">
                <div className="font-semibold text-admin-primary mb-1">PHP POS API</div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${diagnosticsData.pos.status === 'Connected' ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span>{diagnosticsData.pos.status}</span>
                </div>
                <div className="text-xs text-white/60 mt-1">{diagnosticsData.pos.details}</div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="p-3 bg-white/5 rounded-lg border border-white/10">
                <div className="font-semibold text-admin-primary mb-1">Environment Check</div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-white/60">Node Env:</span>
                    <span>{diagnosticsData.environment.nodeEnv}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Firebase Config:</span>
                    <span>{diagnosticsData.environment.hasConfig ? 'Found' : 'Missing'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/60">Config Loaded:</span>
                    <span className={diagnosticsData.firestore.configLoaded ? 'text-green-400' : 'text-red-400'}>
                      {diagnosticsData.firestore.configLoaded ? 'Yes' : 'No'}
                    </span>
                  </div>
                </div>
              </div>
              <button 
                onClick={runSystemDiagnostics}
                className="w-full py-2 bg-admin-primary/20 hover:bg-admin-primary/40 text-admin-primary rounded-lg border border-admin-primary/30 transition-all font-medium"
              >
                Refresh Diagnostics
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Connection Setup */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-admin-card rounded-xl border border-admin-border p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-admin-border">
              <div className="w-10 h-10 rounded-lg bg-[#1687C7]/10 flex items-center justify-center text-[#1687C7]">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-medium text-admin-text">Connection Details</h2>
                <p className="text-sm text-admin-muted">Configure your API credentials securely.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-admin-bg border border-admin-border rounded-lg text-sm text-admin-text">
                <p><strong>Credentials Secured</strong></p>
                <p className="text-admin-muted mt-1">API credentials (PHPPOS_STORE_URL, PHPPOS_API_KEY, PHPPOS_API_SECRET) are securely loaded from environment variables. They are not exposed to the frontend.</p>
                {storeDetails && (
                  <div className="mt-3 p-3 bg-white border border-admin-border rounded-md space-y-1">
                    <p><span className="text-admin-muted">Store Name:</span> <span className="font-medium">{storeDetails.storeName}</span></p>
                    <p><span className="text-admin-muted">URL:</span> <span className="font-medium">{storeDetails.storeUrl}</span></p>
                    <p><span className="text-admin-muted">Version:</span> <span className="font-medium">{storeDetails.version}</span></p>
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-admin-text mb-1">Connection Name</label>
                <input 
                  type="text" 
                  value={connectionName}
                  onChange={e => setConnectionName(e.target.value)}
                  className="w-full p-2.5 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary"
                  placeholder="e.g. Main Store POS"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-admin-text mb-1">Auto Sync Frequency</label>
                <select 
                  value={autoSync}
                  onChange={e => setAutoSync(e.target.value)}
                  className="w-full p-2.5 border border-admin-border bg-white text-admin-text rounded-lg focus:outline-none focus:border-admin-primary focus:ring-1 focus:ring-admin-primary"
                >
                  <option value="manual">Manual Sync Only</option>
                  <option value="15min">Every 15 Minutes</option>
                  <option value="30min">Every 30 Minutes</option>
                  <option value="1hour">Every 1 Hour</option>
                  <option value="6hours">Every 6 Hours</option>
                  <option value="daily">Daily</option>
                </select>
              </div>

              <div className="pt-4 flex flex-wrap gap-3">
                <button 
                  onClick={handleTestConnection}
                  disabled={status === 'testing'}
                  className="px-4 py-2 bg-admin-bg border border-admin-border text-admin-text font-medium rounded-lg hover:bg-admin-border transition-colors flex items-center gap-2 cursor-pointer"
                >
                  {status === 'testing' ? <RefreshCw className="w-4 h-4 animate-spin" /> : <LinkIcon className="w-4 h-4" />}
                  Test Connection
                </button>
                <button 
                  onClick={handleSaveConnection}
                  className="px-4 py-2 bg-admin-primary text-white font-medium rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" />
                  Save Settings
                </button>
              </div>
            </div>
          </div>

          {/* Sync Controls */}
          {status === 'connected' && (
            <div className="bg-admin-card rounded-xl border border-admin-border p-6 shadow-sm">
              <h2 className="text-lg font-medium text-admin-text mb-4">Manual Sync</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button 
                  onClick={() => triggerSync('products')}
                  disabled={syncing !== null}
                  className="p-4 border border-admin-border rounded-lg bg-admin-bg hover:bg-admin-border transition-colors flex items-center gap-3 text-left cursor-pointer disabled:opacity-50"
                >
                  <Package className={`w-5 h-5 ${syncing === 'products' ? 'animate-spin text-admin-primary' : 'text-admin-muted'}`} />
                  <div>
                    <div className="font-medium text-admin-text">Sync Products</div>
                    <div className="text-xs text-admin-muted mt-0.5">Import missing/updated products</div>
                  </div>
                </button>
                <button 
                  onClick={() => triggerSync('inventory')}
                  disabled={syncing !== null}
                  className="p-4 border border-admin-border rounded-lg bg-admin-bg hover:bg-admin-border transition-colors flex items-center gap-3 text-left cursor-pointer disabled:opacity-50"
                >
                  <Database className={`w-5 h-5 ${syncing === 'inventory' ? 'animate-spin text-admin-primary' : 'text-admin-muted'}`} />
                  <div>
                    <div className="font-medium text-admin-text">Sync Inventory</div>
                    <div className="text-xs text-admin-muted mt-0.5">Update stock levels instantly</div>
                  </div>
                </button>
                <button 
                  onClick={() => triggerSync('customers')}
                  disabled={syncing !== null}
                  className="p-4 border border-admin-border rounded-lg bg-admin-bg hover:bg-admin-border transition-colors flex items-center gap-3 text-left cursor-pointer disabled:opacity-50"
                >
                  <Users className={`w-5 h-5 ${syncing === 'customers' ? 'animate-spin text-admin-primary' : 'text-admin-muted'}`} />
                  <div>
                    <div className="font-medium text-admin-text">Sync Customers</div>
                    <div className="text-xs text-admin-muted mt-0.5">Import customer profiles & points</div>
                  </div>
                </button>
                <button 
                  onClick={() => triggerSync('orders')}
                  disabled={syncing !== null}
                  className="p-4 border border-admin-border rounded-lg bg-admin-bg hover:bg-admin-border transition-colors flex items-center gap-3 text-left cursor-pointer disabled:opacity-50"
                >
                  <ShoppingCart className={`w-5 h-5 ${syncing === 'orders' ? 'animate-spin text-admin-primary' : 'text-admin-muted'}`} />
                  <div>
                    <div className="font-medium text-admin-text">Sync Sales</div>
                    <div className="text-xs text-admin-muted mt-0.5">Import POS Sales & Push Web Orders</div>
                  </div>
                </button>
                <button 
                  onClick={() => triggerSync('repairs')}
                  disabled={syncing !== null}
                  className="p-4 border border-admin-border rounded-lg bg-admin-bg hover:bg-admin-border transition-colors flex items-center gap-3 text-left cursor-pointer disabled:opacity-50"
                >
                  <Wrench className={`w-5 h-5 ${syncing === 'repairs' ? 'animate-spin text-admin-primary' : 'text-admin-muted'}`} />
                  <div>
                    <div className="font-medium text-admin-text">Sync Repairs</div>
                    <div className="text-xs text-admin-muted mt-0.5">Import work orders & status</div>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Status & Analytics */}
        <div className="space-y-6">
          <div className="bg-admin-card rounded-xl border border-admin-border p-6 shadow-sm">
            <h2 className="text-lg font-medium text-admin-text mb-4 border-b border-admin-border pb-3">Status</h2>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-admin-muted">Connection</span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 ${
                  status === 'connected' ? 'bg-admin-success-bg text-admin-success-text' : 
                  status === 'error' ? 'bg-admin-danger-bg text-admin-danger' : 
                  'bg-admin-bg text-admin-muted'
                }`}>
                  {status === 'connected' ? <span className="w-1.5 h-1.5 rounded-full bg-admin-success-text" /> : null}
                  {status === 'error' ? <span className="w-1.5 h-1.5 rounded-full bg-admin-danger" /> : null}
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-admin-muted">Last Sync</span>
                <span className="text-sm font-medium text-admin-text">
                  {lastSync ? lastSync.toLocaleString() : 'Never'}
                </span>
              </div>

              {lastError && (
                <div className="p-3 rounded-lg bg-admin-danger-bg border border-red-100 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-admin-danger shrink-0 mt-0.5" />
                  <p className="text-xs text-admin-danger break-words">{lastError}</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-admin-card rounded-xl border border-admin-border p-6 shadow-sm">
            <h2 className="text-lg font-medium text-admin-text mb-4 border-b border-admin-border pb-3">Analytics</h2>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-admin-muted flex items-center gap-2">
                  <Package className="w-4 h-4" /> Products Synced
                </span>
                <span className="text-sm font-medium text-admin-text">{stats.productsInWeb}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-admin-muted flex items-center gap-2">
                  <Database className="w-4 h-4" /> Inventory Value
                </span>
                <span className="text-sm font-medium text-admin-text">${stats.inventoryValue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-admin-muted flex items-center gap-2">
                  <Users className="w-4 h-4" /> Customers Synced
                </span>
                <span className="text-sm font-medium text-admin-text">{stats.customersSynced}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-admin-muted flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4" /> Sales Synced
                </span>
                <span className="text-sm font-medium text-admin-text">{stats.ordersSynced}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-admin-muted flex items-center gap-2">
                  <Wrench className="w-4 h-4" /> Repairs Synced
                </span>
                <span className="text-sm font-medium text-admin-text">{stats.repairsSynced}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-admin-muted flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> Sync Errors
                </span>
                <span className={`text-sm font-medium ${stats.syncErrors > 0 ? 'text-admin-danger' : 'text-admin-text'}`}>
                  {stats.syncErrors}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-admin-card rounded-xl border border-admin-border p-6 shadow-sm">
            <h2 className="text-lg font-medium text-admin-text mb-4 border-b border-admin-border pb-3 flex items-center gap-2">
              <Clock className="w-4 h-4" /> Recent Logs
            </h2>
            
            {logs.length === 0 ? (
              <p className="text-sm text-admin-muted text-center py-4">No sync logs found.</p>
            ) : (
              <div className="space-y-3">
                {logs.map((log) => (
                  <div key={log.id} className="text-xs p-2.5 rounded bg-admin-bg border border-admin-border">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium capitalize text-admin-text">
                        {log.type === 'webhook' ? `Webhook: ${log.eventType}` : `${log.type} Sync`}
                      </span>
                      <span className="text-admin-muted">
                        {new Date(log.timestamp || log.startedAt).toLocaleTimeString()}
                      </span>
                    </div>
                    {log.type === 'webhook' ? (
                      <div className="flex gap-3 text-admin-muted">
                        <span className={log.status === 'success' ? 'text-admin-success-text' : 'text-admin-danger'}>
                          {log.status === 'success' ? 'Success' : `Error: ${log.error || 'Unknown'}`}
                        </span>
                      </div>
                    ) : (
                      <div className="flex gap-3 text-admin-muted">
                        <span className="text-admin-success-text">{log.successCount} ok</span>
                        {log.failureCount > 0 && <span className="text-admin-danger">{log.failureCount} err</span>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
