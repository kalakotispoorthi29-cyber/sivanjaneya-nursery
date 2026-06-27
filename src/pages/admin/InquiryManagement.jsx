import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, ChevronUp } from 'lucide-react';
import { useNursery } from '../../context/NurseryContext';
import { TableSkeleton } from '../../components/SkeletonLoader';

const InquiryManagement = () => {
  const { orders, loading, updateOrderStatus, addOrderNote } = useNursery();

  const [inquirySearch, setInquirySearch] = useState('');
  const [inquiryFilterStatus, setInquiryFilterStatus] = useState('All');
  const [expandedInquiries, setExpandedInquiries] = useState({});

  const toggleInquiryExpand = (id) => {
    setExpandedInquiries(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredInquiries = useMemo(() => {
    if (!orders) return [];
    return orders.filter(inq => {
      const matchSearch = inq.customerName?.toLowerCase().includes(inquirySearch.toLowerCase()) ||
                          inq.customerPhone?.includes(inquirySearch) ||
                          inq.deliveryAddress?.toLowerCase().includes(inquirySearch.toLowerCase());
      const matchStatus = inquiryFilterStatus === 'All' || inq.status === inquiryFilterStatus;
      return matchSearch && matchStatus;
    });
  }, [orders, inquirySearch, inquiryFilterStatus]);

  const getInquiryStatusBadge = (status) => {
    switch(status) {
      case 'New': return 'bg-amber-500/10 text-amber-500 border border-amber-500/20 animate-pulse';
      case 'Contacted': return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'Completed': return 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20';
      case 'Cancelled': return 'bg-rose-500/10 text-rose-500 border border-rose-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border border-gray-500/20';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="glass-card p-6 rounded-3xl border border-gray-200 dark:border-green-950/30 bg-white/80 dark:bg-[#081b10]/60 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search inquiries (Name, phone, location)..."
            value={inquirySearch}
            onChange={(e) => setInquirySearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-[#020a05]/50 border border-gray-200 dark:border-green-950/30 rounded-xl text-xs font-semibold focus:outline-none focus:border-primary-500 text-gray-900 dark:text-white"
          />
        </div>
        
        {/* Status filters */}
        <div className="flex flex-wrap gap-1.5">
          {['All', 'New', 'Contacted', 'Completed'].map(status => (
            <button
              key={status}
              onClick={() => setInquiryFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                inquiryFilterStatus === status
                  ? 'bg-primary-600 text-white border-primary-500 shadow-sm'
                  : 'bg-gray-100 dark:bg-green-950/10 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-green-900/30 hover:border-gray-300 dark:hover:border-green-800'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Accordion list */}
      <div className="space-y-4">
        {loading ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="p-5 bg-gray-50 dark:bg-[#26272B] border border-gray-200 dark:border-green-955/20 rounded-2xl flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-2 w-1/3">
                <div className="h-3 w-20 bg-gray-300 dark:bg-gray-700 rounded animate-shimmer" />
                <div className="h-5 w-full bg-gray-300 dark:bg-gray-700 rounded animate-shimmer" />
              </div>
              <div className="flex items-center gap-3">
                <div className="h-5 w-24 bg-gray-300 dark:bg-gray-700 rounded animate-shimmer" />
                <div className="h-5 w-20 bg-gray-300 dark:bg-gray-700 rounded-full animate-shimmer" />
                <div className="w-4 h-4 bg-gray-300 dark:bg-gray-700 rounded animate-shimmer" />
              </div>
            </div>
          ))
        ) : filteredInquiries.length === 0 ? (
          <p className="text-xs text-gray-500 py-12 text-center">No customer inquiries match current filters.</p>
        ) : (
          filteredInquiries.map(inquiry => {
            const isExpanded = !!expandedInquiries[inquiry.id];
            return (
              <div 
                key={inquiry.id} 
                className="bg-gray-50 dark:bg-[#020a05]/40 border border-gray-200 dark:border-green-950/20 rounded-2xl overflow-hidden text-xs"
              >
                {/* Accordion Header */}
                <div 
                  onClick={() => toggleInquiryExpand(inquiry.id)}
                  className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-gray-100 dark:hover:bg-green-950/10 transition"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-450 block font-bold">Ref: {inquiry.id}</span>
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                      {inquiry.customerName}
                      <span className="text-[10px] text-gray-400 font-semibold">({inquiry.date})</span>
                    </h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-primary-400">Total: ₹{inquiry.totalAmount}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${getInquiryStatusBadge(inquiry.status)}`}>
                      {inquiry.status}
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                  </div>
                </div>

                {/* Accordion Content */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="border-t border-gray-200 dark:border-green-950/25 bg-gray-100 dark:bg-green-950/5 overflow-hidden"
                    >
                      <div className="p-4 sm:p-5 space-y-4 text-gray-600 dark:text-gray-400 font-semibold">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <h4 className="text-gray-900 dark:text-white text-[10px] uppercase font-bold tracking-wider mb-1">Customer Details</h4>
                            <p>Phone: <span className="text-gray-900 dark:text-white">{inquiry.customerPhone}</span></p>
                            <p>Location Address: <span className="text-gray-900 dark:text-white">{inquiry.deliveryAddress}</span></p>
                            {inquiry.note && <p className="italic mt-1.5 text-amber-500">Note: "{inquiry.note}"</p>}
                          </div>
                          
                          <div className="space-y-2">
                            <h4 className="text-gray-900 dark:text-white text-[10px] uppercase font-bold tracking-wider mb-1">Update Status</h4>
                            <div className="flex items-center gap-2">
                              <select
                                value={inquiry.status}
                                onChange={async (e) => await updateOrderStatus(inquiry.id, e.target.value)}
                                className="px-3 py-1.5 bg-white dark:bg-[#020a05] border border-gray-200 dark:border-green-950/45 rounded-xl text-xs font-bold text-gray-900 dark:text-white cursor-pointer focus:outline-none"
                              >
                                <option value="New">New</option>
                                <option value="Contacted">Contacted</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        {/* Items requested */}
                        <div>
                          <h4 className="text-gray-900 dark:text-white text-[10px] uppercase font-bold tracking-wider mb-1.5">Requested Plants</h4>
                          <div className="space-y-1 bg-white dark:bg-[#020a05]/20 p-3 rounded-xl border border-gray-200 dark:border-green-950/15">
                            {inquiry.items?.map((item, idx) => (
                              <div key={idx} className="flex justify-between">
                                <span className="text-gray-700 dark:text-gray-300">{item.name} (Qty: {item.quantity})</span>
                                <span className="text-gray-900 dark:text-white font-bold">₹{item.price * item.quantity}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Admin notes */}
                        <div className="space-y-1.5">
                          <label className="text-gray-900 dark:text-white text-[10px] uppercase font-bold tracking-wider block">Admin Private Notes</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Add internal shipping or payment status notes..."
                              defaultValue={inquiry.notes || ''}
                              onBlur={async (e) => await addOrderNote(inquiry.id, e.target.value)}
                              className="w-full px-3 py-2 bg-white dark:bg-[#020a05] border border-gray-200 dark:border-green-950/30 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-primary-500"
                            />
                            <button className="px-4 py-2 bg-gray-200 border border-gray-300 text-gray-700 dark:bg-green-950 dark:border-green-800 dark:text-green-400 font-bold rounded-xl text-xs cursor-pointer">Save</button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>
    </motion.div>
  );
};

export default InquiryManagement;
