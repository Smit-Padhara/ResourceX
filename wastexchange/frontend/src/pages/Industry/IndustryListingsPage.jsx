import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { PlusCircle, Edit, Trash2, Eye, Recycle } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';

const IndustryListingsPage = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyListings = async () => {
    try {
      const res = await api.get('/listings/my');
      if (res.data.success) {
        setListings(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyListings();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this waste listing?')) return;
    try {
      const res = await api.delete(`/listings/${id}`);
      if (res.data.success) {
        setListings(listings.filter(l => l._id !== id));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-[calc(100vh-4rem)]">
      <Sidebar role="Industry" />

      <main className="flex-1 p-6 space-y-8 overflow-y-auto">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Facility Waste Inventory</h1>
            <p className="text-xs text-slate-400">Manage your published waste listings and verification status</p>
          </div>

          <Link 
            to="/industry/listings/create" 
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center space-x-1.5 self-start"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Waste Listing</span>
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-400 text-sm">Loading inventory listings...</div>
        ) : listings.length === 0 ? (
          <div className="bg-slate-900 rounded-3xl p-12 text-center border border-slate-800 space-y-3">
            <Recycle className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="font-bold text-white">No Inventory Batches Found</h3>
            <p className="text-xs text-slate-400">Create a listing to start receiving AI buyer recommendations!</p>
          </div>
        ) : (
          <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 space-y-4 shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 uppercase text-[10px] text-slate-400 font-bold border-b border-slate-800">
                  <tr>
                    <th className="p-3">Title</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Quantity</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Verification Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {listings.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-850">
                      <td className="p-3 font-bold text-white max-w-xs truncate">{item.title}</td>
                      <td className="p-3"><span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md">{item.wasteType}</span></td>
                      <td className="p-3 font-semibold">{item.quantity} {item.unit}</td>
                      <td className="p-3 font-bold text-white">₹{item.askingPrice} /{item.unit}</td>
                      <td className="p-3"><StatusBadge status={item.status} /></td>
                      <td className="p-3 text-right space-x-2">
                        <Link 
                          to={`/marketplace/${item._id}`} 
                          className="p-1.5 text-slate-400 hover:text-white inline-block" 
                          title="View Public Detail"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link 
                          to={`/industry/listings/${item._id}/edit`} 
                          className="p-1.5 text-emerald-400 hover:text-emerald-300 inline-block" 
                          title="Edit Listing"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button 
                          onClick={() => handleDelete(item._id)} 
                          className="p-1.5 text-rose-400 hover:text-rose-300 inline-block" 
                          title="Delete Listing"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default IndustryListingsPage;
