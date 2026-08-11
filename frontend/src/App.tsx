import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import API from './api';
import { Users, Package, FileText, AlertTriangle, LayoutDashboard, LogOut, Search, Edit3, Plus, ShieldCheck } from 'lucide-react';

export default function App() {
  const downloadChallanPDF = (challan: any) => {
  const doc = new jsPDF();

  doc.setFontSize(20);
  doc.text('DELIVERY CHALLAN / INVOICE', 14, 22);

  doc.setFontSize(12);
  doc.text(`Challan Number: ${challan.challan_number}`, 14, 35);
  doc.text(`Customer: ${challan.customer_name}`, 14, 43);
  doc.text(`Total Quantity: ${challan.total_quantity}`, 14, 51);
  doc.text(`Status: ${challan.status}`, 14, 59);
 
doc.text(`Date: ${new Date(challan.created_date).toLocaleDateString()}`, 14, 67);

  doc.save(`${challan.challan_number}.pdf`);
};
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({ totalCustomers: 0, activeProducts: 0, pendingChallans: 0, lowStockItems: 0 });
  const [data, setData] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Dropdowns state
  const [customersList, setCustomersList] = useState<any[]>([]);
  const [productsList, setProductsList] = useState<any[]>([]);

  // Customer Form State
  const [editingCustId, setEditingCustId] = useState<number | null>(null);
  const [custName, setCustName] = useState('');
  const [custMobile, setCustMobile] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custBusiness, setCustBusiness] = useState('');
  const [custGst, setCustGst] = useState('');
  const [custType, setCustType] = useState('Wholesale');
  const [custAddress, setCustAddress] = useState('');
  const [custStatus, setCustStatus] = useState('Lead');
  const [custNotes, setCustNotes] = useState('');

  // Product Form State
  const [editingProdId, setEditingProdId] = useState<number | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodCategory, setProdCategory] = useState('General');
  const [prodPrice, setProdPrice] = useState(0);
  const [prodStock, setProdStock] = useState(0);
  const [prodMinAlert, setProdMinAlert] = useState(10);
  const [prodLocation, setProdLocation] = useState('Main Warehouse');

  // Challan Form State
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [challanQty, setChallanQty] = useState(1);
  const [challanStatus, setChallanStatus] = useState('Draft');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Login failed');
    }
  };

  const fetchStats = async () => {
    try {
      const res = await API.get('/dashboard/stats');
      setStats(res.data);
    } catch (err) { console.error(err); }
  };

  const loadDropdowns = async () => {
    try {
      const cRes = await API.get('/customers');
      const pRes = await API.get('/inventory');
      setCustomersList(cRes.data);
      setProductsList(pRes.data);
    } catch (err) { console.error(err); }
  };

  const fetchData = async (tab: string) => {
    try {
      setSearchTerm('');
      if (tab === 'customers') {
        const res = await API.get('/customers');
        setData(res.data);
      } else if (tab === 'products') {
        const res = await API.get('/inventory');
        setData(res.data);
      } else if (tab === 'challans') {
        const res = await API.get('/challans');
        setData(res.data);
        loadDropdowns();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error loading data');
    }
  };

  useEffect(() => {
    if (user) {
      fetchStats();
      if (activeTab !== 'dashboard') fetchData(activeTab);
    }
  }, [user, activeTab]);

  const handleCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { 
      name: custName, mobile: custMobile, email: custEmail, business_name: custBusiness,
      gst_number: custGst, customer_type: custType, address: custAddress, status: custStatus, notes: custNotes
    };
    if (editingCustId) {
      await API.put(`/customers/${editingCustId}`, payload);
      setEditingCustId(null);
    } else {
      await API.post('/customers', payload);
    }
    setCustName(''); setCustMobile(''); setCustEmail(''); setCustBusiness('');
    setCustGst(''); setCustAddress(''); setCustNotes('');
    fetchData('customers');
    fetchStats();
  };

  const startEditCustomer = (c: any) => {
    setEditingCustId(c.id);
    setCustName(c.name || '');
    setCustMobile(c.mobile || '');
    setCustEmail(c.email || '');
    setCustBusiness(c.business_name || '');
    setCustGst(c.gst_number || '');
    setCustType(c.customer_type || 'Wholesale');
    setCustAddress(c.address || '');
    setCustStatus(c.status || 'Lead');
    setCustNotes(c.notes || '');
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: prodName, sku: prodSku, category: prodCategory, unit_price: prodPrice,
      current_stock: prodStock, min_stock_alert: prodMinAlert, location: prodLocation
    };
    if (editingProdId) {
      await API.put(`/inventory/${editingProdId}`, payload);
      setEditingProdId(null);
    } else {
      await API.post('/inventory', payload);
    }
    setProdName(''); setProdSku(''); setProdPrice(0); setProdStock(0);
    fetchData('products');
    fetchStats();
  };

  const startEditProduct = (p: any) => {
    setEditingProdId(p.id);
    setProdName(p.name || '');
    setProdSku(p.sku || '');
    setProdCategory(p.category || 'General');
    setProdPrice(p.unit_price || 0);
    setProdStock(p.current_stock || 0);
    setProdMinAlert(p.min_stock_alert || 10);
    setProdLocation(p.location || 'Main Warehouse');
  };

  const handleCreateChallan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await API.post('/challans', { 
        customer_id: selectedCustomer, product_id: selectedProduct, quantity: challanQty, status: challanStatus 
      });
      setSelectedCustomer(''); setSelectedProduct(''); setChallanQty(1); setChallanStatus('Draft');
      fetchData('challans');
      fetchStats();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create challan');
    }
  };

  const filteredData = data.filter(item => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      (item.name && item.name.toLowerCase().includes(term)) ||
      (item.business_name && item.business_name.toLowerCase().includes(term)) ||
      (item.sku && item.sku.toLowerCase().includes(term)) ||
      (item.challan_number && item.challan_number.toLowerCase().includes(term)) ||
      (item.customer_name && item.customer_name.toLowerCase().includes(term))
    );
  });

  

  const inputStyle = {
    padding: '11px 14px',
    borderRadius: '8px',
    border: '1px solid #E2E8F0',
    outline: 'none',
    fontSize: '14px',
    background: '#F8FAFC',
    color: '#0F172A',
    width: '100%',
    boxSizing: 'border-box' as const,
  };

  const buttonStyle = {
    background: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '11px 18px',
    fontWeight: 600,
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(79, 70, 229, 0.25)',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
  };

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Plus Jakarta Sans', sans-serif", padding: '20px' }}>
        <div style={{ background: '#FFFFFF', width: '100%', maxWidth: '420px', borderRadius: '16px', padding: '36px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)' }}>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div style={{ background: '#EEF2FF', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px auto' }}>
              <ShieldCheck color="#4F46E5" size={28} />
            </div>
            <h2 style={{ margin: 0, color: '#0F172A', fontSize: '22px', fontWeight: 700 }}>ERP-CRM Portal</h2>
            <p style={{ margin: '6px 0 0 0', color: '#64748B', fontSize: '14px' }}>Sign in to manage operations</p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} required style={inputStyle} />
            <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required style={inputStyle} />
            <button type="submit" style={{ ...buttonStyle, justifyContent: 'center', marginTop: '6px' }}>Sign In</button>
          </form>

          <div style={{ marginTop: '28px', padding: '18px', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
            <p style={{ margin: '0 0 10px 0', fontSize: '13px', fontWeight: 600, color: '#334155' }}>🔑 Quick Login Options:</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <button onClick={() => { setEmail('admin@erp.com'); setPassword('password123'); }} style={{ padding: '8px', background: '#EEF2FF', color: '#3730A3', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>👑 Admin</button>
              <button onClick={() => { setEmail('sales@erp.com'); setPassword('password123'); }} style={{ padding: '8px', background: '#FEF3C7', color: '#92400E', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>💼 Sales</button>
              <button onClick={() => { setEmail('warehouse@erp.com'); setPassword('password123'); }} style={{ padding: '8px', background: '#D1FAE5', color: '#065F46', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>📦 Warehouse</button>
              <button onClick={() => { setEmail('accounts@erp.com'); setPassword('password123'); }} style={{ padding: '8px', background: '#FCE7F3', color: '#9D174D', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>📊 Accounts</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: "'Plus Jakarta Sans', sans-serif", background: '#F1F5F9', color: '#0F172A' }}>
      {/* Modern Sidebar */}
      <div style={{ width: '260px', background: '#0F172A', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderRight: '1px solid #1E293B' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '36px' }}>
            <div style={{ background: '#4F46E5', width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#FFF' }}>E</div>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#FFF', margin: 0, letterSpacing: '-0.5px' }}>ERP-CRM Hub</h2>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'customers', label: 'Customers', icon: Users },
              { id: 'products', label: 'Products & Stock', icon: Package },
              { id: 'challans', label: 'Sales Challans', icon: FileText },
            ].map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    background: active ? '#4F46E5' : 'transparent',
                    color: active ? '#FFFFFF' : '#94A3B8',
                    border: 'none',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontWeight: active ? 600 : 500,
                    fontSize: '14px',
                    textAlign: 'left',
                  }}
                >
                  <Icon size={18} /> {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <button onClick={() => { localStorage.removeItem('token'); setUser(null); }} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 600 }}>
          <LogOut size={18} /> Logout
        </button>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, padding: '36px 48px', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: 800, margin: 0, textTransform: 'capitalize' }}>{activeTab}</h1>
            <p style={{ margin: '4px 0 0 0', color: '#64748B', fontSize: '14px' }}>Overview and real-time operations</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: '#FFFFFF', padding: '8px 16px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #E2E8F0' }}>
            <div style={{ background: '#4F46E5', color: '#FFF', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '14px' }}>
              {user.name.charAt(0)}
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700 }}>{user.name}</div>
              <div style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', fontWeight: 600 }}>{user.role}</div>
            </div>
          </div>
        </div>

        {/* Dashboard Counter Cards */}
        {activeTab === 'dashboard' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
            {[
              { label: 'Total Customers', value: stats.totalCustomers, icon: Users, color: '#3B82F6', bg: '#EFF6FF' },
              { label: 'Active Products', value: stats.activeProducts, icon: Package, color: '#8B5CF6', bg: '#F5F3FF' },
              { label: 'Pending Challans', value: stats.pendingChallans, icon: FileText, color: '#F59E0B', bg: '#FEF3C7' },
              { label: 'Low Stock Alert', value: stats.lowStockItems, icon: AlertTriangle, color: '#EF4444', bg: '#FEE2E2' },
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <div key={i} style={{ background: '#FFFFFF', padding: '24px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '18px' }}>
                  <div style={{ background: card.bg, padding: '14px', borderRadius: '12px' }}>
                    <Icon color={card.color} size={26} />
                  </div>
                  <div>
                    <p style={{ margin: 0, color: '#64748B', fontSize: '13px', fontWeight: 600 }}>{card.label}</p>
                    <h2 style={{ margin: '4px 0 0 0', fontSize: '28px', fontWeight: 800 }}>{card.value}</h2>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Filter Input Bar */}
        {activeTab !== 'dashboard' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#FFFFFF', padding: '12px 18px', borderRadius: '12px', marginBottom: '24px', border: '1px solid #E2E8F0', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
            <Search size={18} color="#94A3B8" />
            <input type="text" placeholder={`Search in ${activeTab}...`} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ border: 'none', outline: 'none', width: '100%', fontSize: '14px', background: 'transparent' }} />
          </div>
        )}

        {/* Customers View */}
        {activeTab === 'customers' && (
          <div style={{ background: '#FFFFFF', padding: '28px', borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: 700 }}>{editingCustId ? '✏️ Edit Customer Details' : '➕ Register New Customer'}</h3>
            <form onSubmit={handleCustomerSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '28px' }}>
              <input placeholder="Customer Name *" value={custName} onChange={e=>setCustName(e.target.value)} required style={inputStyle} />
              <input placeholder="Mobile Number *" value={custMobile} onChange={e=>setCustMobile(e.target.value)} required style={inputStyle} />
              <input placeholder="Email Address" value={custEmail} onChange={e=>setCustEmail(e.target.value)} style={inputStyle} />
              <input placeholder="Business Name *" value={custBusiness} onChange={e=>setCustBusiness(e.target.value)} required style={inputStyle} />
              <input placeholder="GST Number" value={custGst} onChange={e=>setCustGst(e.target.value)} style={inputStyle} />
              <select value={custType} onChange={e=>setCustType(e.target.value)} style={inputStyle}>
                <option value="Retail">Retail</option>
                <option value="Wholesale">Wholesale</option>
                <option value="Distributor">Distributor</option>
              </select>
              <select value={custStatus} onChange={e=>setCustStatus(e.target.value)} style={inputStyle}>
                <option value="Lead">Lead</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
              <input placeholder="Notes / CRM Follow-up" value={custNotes} onChange={e=>setCustNotes(e.target.value)} style={inputStyle} />
              <input placeholder="Address" value={custAddress} onChange={e=>setCustAddress(e.target.value)} style={{ ...inputStyle, gridColumn: 'span 3' }} />
              <button type="submit" style={buttonStyle}>{editingCustId ? 'Update' : <><Plus size={16}/> Add Customer</>}</button>
            </form>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', textAlign: 'left', color: '#64748B', borderBottom: '2px solid #E2E8F0' }}>
                  <th style={{ padding: '12px' }}>ID</th><th style={{ padding: '12px' }}>Name</th><th style={{ padding: '12px' }}>Business</th><th style={{ padding: '12px' }}>Mobile</th><th style={{ padding: '12px' }}>Type</th><th style={{ padding: '12px' }}>Status</th><th style={{ padding: '12px' }}>GST</th><th style={{ padding: '12px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((c, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '14px 12px' }}>#{c.id}</td>
                    <td style={{ padding: '14px 12px', fontWeight: 600 }}>{c.name}</td>
                    <td style={{ padding: '14px 12px' }}>{c.business_name}</td>
                    <td style={{ padding: '14px 12px' }}>{c.mobile}</td>
                    <td style={{ padding: '14px 12px' }}>{c.customer_type || 'Wholesale'}</td>
                    <td style={{ padding: '14px 12px' }}>
                      <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 700, background: c.status === 'Active' ? '#D1FAE5' : '#FEF3C7', color: c.status === 'Active' ? '#065F46' : '#92400E' }}>
                        {c.status || 'Lead'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 12px' }}>{c.gst_number || '-'}</td>
                    <td style={{ padding: '14px 12px' }}>
                      <button onClick={() => startEditCustomer(c)} style={{ border: 'none', background: '#EEF2FF', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}><Edit3 size={15} color="#4F46E5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Products View */}
        {activeTab === 'products' && (
          <div style={{ background: '#FFFFFF', padding: '28px', borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: 700 }}>{editingProdId ? '✏️ Edit Product' : '📦 Add Inventory Item'}</h3>
            <form onSubmit={handleProductSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '28px' }}>
              <input placeholder="Product Name *" value={prodName} onChange={e=>setProdName(e.target.value)} required style={inputStyle} />
              <input placeholder="SKU Code *" value={prodSku} onChange={e=>setProdSku(e.target.value)} required style={inputStyle} />
              <input placeholder="Category" value={prodCategory} onChange={e=>setProdCategory(e.target.value)} style={inputStyle} />
              <input type="number" placeholder="Unit Price *" value={prodPrice} onChange={e=>setProdPrice(Number(e.target.value))} required style={inputStyle} />
              <input type="number" placeholder="Initial Stock *" value={prodStock} onChange={e=>setProdStock(Number(e.target.value))} required style={inputStyle} />
              <input type="number" placeholder="Min Alert Stock" value={prodMinAlert} onChange={e=>setProdMinAlert(Number(e.target.value))} style={inputStyle} />
              <input placeholder="Warehouse Location" value={prodLocation} onChange={e=>setProdLocation(e.target.value)} style={inputStyle} />
              <button type="submit" style={buttonStyle}>{editingProdId ? 'Update' : <><Plus size={16}/> Add Product</>}</button>
            </form>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', textAlign: 'left', color: '#64748B', borderBottom: '2px solid #E2E8F0' }}>
                  <th style={{ padding: '12px' }}>ID</th><th style={{ padding: '12px' }}>Name</th><th style={{ padding: '12px' }}>SKU</th><th style={{ padding: '12px' }}>Category</th><th style={{ padding: '12px' }}>Price</th><th style={{ padding: '12px' }}>Stock</th><th style={{ padding: '12px' }}>Location</th><th style={{ padding: '12px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((p, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '14px 12px' }}>#{p.id}</td>
                    <td style={{ padding: '14px 12px', fontWeight: 600 }}>{p.name}</td>
                    <td style={{ padding: '14px 12px' }}><code style={{ background: '#F1F5F9', padding: '2px 6px', borderRadius: '4px' }}>{p.sku}</code></td>
                    <td style={{ padding: '14px 12px' }}>{p.category || 'General'}</td>
                    <td style={{ padding: '14px 12px' }}>${p.unit_price}</td>
                    <td style={{ padding: '14px 12px', fontWeight: 700, color: p.current_stock <= (p.min_stock_alert || 10) ? '#EF4444' : '#0F172A' }}>
                      {p.current_stock}
                    </td>
                    <td style={{ padding: '14px 12px' }}>{p.location || 'Main Warehouse'}</td>
                    <td style={{ padding: '14px 12px' }}>
                      <button onClick={() => startEditProduct(p)} style={{ border: 'none', background: '#EEF2FF', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}><Edit3 size={15} color="#4F46E5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Challans View */}
        {activeTab === 'challans' && (
          <div style={{ background: '#FFFFFF', padding: '28px', borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: 700 }}>📄 Generate Delivery Challan</h3>
            <form onSubmit={handleCreateChallan} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '28px' }}>
              <select value={selectedCustomer} onChange={e=>setSelectedCustomer(e.target.value)} required style={inputStyle}>
                <option value="">Select Customer</option>
                {customersList.map(c => <option key={c.id} value={c.id}>{c.name} ({c.business_name})</option>)}
              </select>
              <select value={selectedProduct} onChange={e=>setSelectedProduct(e.target.value)} required style={inputStyle}>
                <option value="">Select Product</option>
                {productsList.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.current_stock})</option>)}
              </select>
              <input type="number" min="1" value={challanQty} onChange={e=>setChallanQty(Number(e.target.value))} required placeholder="Quantity" style={inputStyle} />
              <button type="submit" style={buttonStyle}>Generate Challan</button>
            </form>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ background: '#F8FAFC', textAlign: 'left', color: '#64748B', borderBottom: '2px solid #E2E8F0' }}>
                  <th style={{ padding: '12px' }}>Challan #</th><th style={{ padding: '12px' }}>Customer</th><th style={{ padding: '12px' }}>Quantity</th><th style={{ padding: '12px' }}>Status</th><th style={{ padding: '12px' }}>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((ch, i) => (
  <tr key={i} style={{ borderBottom: '1px solid #F1F5F9' }}>
    <td style={{ padding: '14px 12px', fontWeight: 700, color: '#4F46E5' }}>{ch.challan_number}</td>
    <td style={{ padding: '14px 12px' }}>{ch.customer_name}</td>
    <td style={{ padding: '14px 12px' }}>{ch.total_quantity}</td>
    <td style={{ padding: '14px 12px' }}>
      <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 700, background: ch.status === 'Confirmed' ? '#D1FAE5' : '#FEF3C7', color: ch.status === 'Confirmed' ? '#065F46' : '#92400E' }}>
        {ch.status}
      </span>
    </td>
    <td style={{ padding: '14px 12px' }}>{new Date(ch.created_date).toLocaleDateString()}</td>
    <td style={{ padding: '14px 12px' }}>
      <button 
        onClick={() => downloadChallanPDF(ch)}
        style={{ background: '#EEF2FF', color: '#4F46E5', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
      >
        📥 PDF
      </button>
    </td>
  </tr>
))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}