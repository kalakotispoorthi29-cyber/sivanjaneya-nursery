import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, PlusCircle, Edit, Copy, Trash2, FileText } from 'lucide-react';
import { useNursery } from '../../context/NurseryContext';
import ImageUpload from '../../components/ImageUpload';
import { createPortal } from 'react-dom';
import { generatePDFReport } from '../../utils/pdfGenerator';
import { TableSkeleton } from '../../components/SkeletonLoader';

const PlantManagement = () => {
  const { 
    plants, loading, addPlant, updatePlant, deletePlant, 
    BASE_CATEGORIES, dynamicCategories 
  } = useNursery();

  const [plantSearch, setPlantSearch] = useState('');
  
  // Modals & Sub-states
  const [showPlantModal, setShowPlantModal] = useState(false);
  const [editingPlant, setEditingPlant] = useState(null);
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  
  const [plantForm, setPlantForm] = useState({
    name: '', scientificName: '', category: 'Indoor Plants', price: 1000,
    size: 'Medium', sunlight: 'Bright Indirect Light', water: 'Once a week',
    maintenance: 'Low', indoorOutdoor: 'Indoor', stockStatus: 'In Stock',
    stockCount: 50, lowStockLimit: 10, description: '',
    images: [], tags: []
  });

  const handleOpenAddPlant = () => {
    setEditingPlant(null);
    setIsCustomCategory(false);
    setPlantForm({
      name: '',
      scientificName: '',
      category: 'Indoor Plants',
      price: 1000,
      size: 'Medium',
      sunlight: 'Bright Indirect Light',
      water: 'Once a week',
      maintenance: 'Low',
      indoorOutdoor: 'Indoor',
      stockStatus: 'In Stock',
      stockCount: 50,
      lowStockLimit: 10,
      description: '',
      images: [],
      tags: []
    });
    setShowPlantModal(true);
  };

  const handleOpenEditPlant = (plant) => {
    setEditingPlant(plant);
    setIsCustomCategory(!BASE_CATEGORIES.includes(plant.category));
    setPlantForm({
      name: plant.name,
      scientificName: plant.scientificName || '',
      category: plant.category || 'Indoor Plants',
      price: plant.price,
      size: plant.size || 'Medium',
      sunlight: plant.sunlight || 'Bright Indirect Light',
      water: plant.water || 'Once a week',
      maintenance: plant.maintenance || 'Low',
      indoorOutdoor: plant.indoorOutdoor || 'Indoor',
      stockStatus: plant.stockStatus || 'In Stock',
      stockCount: plant.stockCount || 50,
      lowStockLimit: plant.lowStockLimit || 10,
      description: plant.description || '',
      images: plant.images || [],
      tags: plant.tags || []
    });
    setShowPlantModal(true);
  };

  const handlePlantSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPlant) {
        await updatePlant(editingPlant.id, plantForm);
      } else {
        await addPlant(plantForm);
      }
      setShowPlantModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePlantInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'category') {
      let autoDefaults = {};
      
      switch(value) {
        case 'Indoor Plants':
          autoDefaults = { sunlight: 'Bright Indirect Light', water: 'Once a week', maintenance: 'Low', indoorOutdoor: 'Indoor' };
          break;
        case 'Outdoor Plants':
          autoDefaults = { sunlight: 'Full Sun', water: '2–3 times a week', maintenance: 'Medium', indoorOutdoor: 'Outdoor' };
          break;
        case 'Flowering Plants':
          autoDefaults = { sunlight: 'Full Sun to Partial Sun', water: 'Every 2–3 days', maintenance: 'Medium', indoorOutdoor: 'Outdoor' };
          break;
        case 'Fruit Plants':
          autoDefaults = { sunlight: 'Full Sun (6–8 hours)', water: 'Daily or when soil is dry', maintenance: 'High', indoorOutdoor: 'Outdoor' };
          break;
        case 'Cactus':
          autoDefaults = { sunlight: 'Direct Sunlight', water: 'Once every 2–3 weeks', maintenance: 'Very Low', indoorOutdoor: 'Indoor' };
          break;
        case 'Air Plants':
          autoDefaults = { sunlight: 'Bright Indirect Light', water: 'Mist 2–3 times a week or soak weekly', maintenance: 'Low', indoorOutdoor: 'Indoor' };
          break;
        default:
          break;
      }

      setPlantForm(prev => ({
        ...prev,
        category: value,
        ...autoDefaults
      }));
    } else {
      setPlantForm(prev => ({
        ...prev,
        [name]: name === 'price' || name === 'stockCount' || name === 'lowStockLimit' ? Number(value) : value
      }));
    }
  };

  const handleRestock = async (id, currentStock) => {
    try {
      await updatePlant(id, { stockCount: currentStock + 50, stockStatus: 'In Stock' });
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportPDF = () => {
    try {
      const columns = ['Image', 'Plant Name', 'Scientific Name', 'Category', 'Price (₹)', 'Stock', 'Status'];
      const data = filteredPlants.map(p => [
        p.images && p.images.length > 0 ? "🖼️ [Image]" : "N/A",
        p.name || 'N/A',
        p.scientificName || 'N/A',
        p.category || 'N/A',
        p.price ?? 'N/A',
        p.stockCount ?? 'N/A',
        p.stockStatus || 'N/A'
      ]);

      const dateStr = new Date().toISOString().split('T')[0];

      generatePDFReport({
        title: "Premium Plant Inventory Report",
        filename: `Plant_Inventory_${dateStr}.pdf`,
        columns,
        data,
        totalCount: filteredPlants.length
      });
      
      alert("✅ PDF exported successfully.");
    } catch (e) {
      console.error("PDF Export Error:", e);
      alert("❌ Failed to generate PDF.");
    }
  };

  const filteredPlants = useMemo(() => {
    if (!plants) return [];
    return plants.filter(p => 
      p.name.toLowerCase().includes(plantSearch.toLowerCase()) ||
      (p.scientificName && p.scientificName.toLowerCase().includes(plantSearch.toLowerCase())) ||
      p.category.toLowerCase().includes(plantSearch.toLowerCase())
    );
  }, [plants, plantSearch]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="glass-card p-6 rounded-3xl border border-green-950/30 bg-[#081b10]/60 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search plants catalog..."
            value={plantSearch}
            onChange={(e) => setPlantSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#020a05]/50 border border-green-950/30 rounded-xl text-xs font-semibold focus:outline-none focus:border-primary-500 text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportPDF}
            className="px-3 py-2 border border-green-900/40 bg-green-950/15 hover:bg-green-950/45 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>
          <button
            onClick={handleOpenAddPlant}
            className="px-4 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add New Plant</span>
          </button>
        </div>
      </div>

      {/* Plants Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-semibold">
          <thead className="bg-[#020a05]/80 text-gray-400 uppercase tracking-wider text-[9px] border-b border-green-950/30">
            <tr>
              <th className="py-3 px-4">Plant Thumbnail</th>
              <th className="py-3 px-4">Plant Species</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Price</th>
              <th className="py-3 px-4">Stock</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-green-950/15">
            {loading ? (
              <TableSkeleton columns={7} rows={6} />
            ) : filteredPlants.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-8 text-center text-gray-500 font-semibold">
                  No plants found.
                </td>
              </tr>
            ) : (
              filteredPlants.map(plant => (
                <tr key={plant.id} className="hover:bg-green-950/5">
                  <td className="py-2 px-4">
                    <div className="w-10 h-10 flex items-center justify-center bg-green-950/10 rounded-lg border border-green-950/20 overflow-hidden p-0.5 shrink-0">
                      <img 
                        src={plant.images?.[0] || 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=100'} 
                        alt={plant.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  </td>
                  <td className="py-2 px-4">
                    <span className="font-bold text-white block">{plant.name}</span>
                    <span className="text-[10px] italic text-gray-400">{plant.scientificName}</span>
                  </td>
                  <td className="py-2 px-4 text-gray-400">{plant.category}</td>
                  <td className="py-2 px-4 font-bold text-primary-450">₹{plant.price}</td>
                  <td className="py-2 px-4 text-gray-300">{plant.stockCount}</td>
                  <td className="py-2 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                      plant.stockStatus === 'Out of Stock' 
                        ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                        : plant.stockStatus === 'Low Stock' || plant.stockCount <= (plant.lowStockLimit || 10)
                          ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                          : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                    }`}>
                      {plant.stockStatus}
                    </span>
                  </td>
                  <td className="py-2 px-4 text-right flex justify-end gap-1.5 mt-1">
                    <button
                      onClick={() => handleRestock(plant.id, plant.stockCount)}
                      className="p-1 bg-green-950/40 text-green-400 hover:text-white rounded border border-green-900/30"
                      title="Restock +50"
                    >
                      +50
                    </button>
                    <button
                      onClick={() => handleOpenEditPlant(plant)}
                      className="p-1 bg-green-950/30 border border-green-900/40 rounded hover:bg-green-900/30 text-primary-400 cursor-pointer"
                      title="Edit specs"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={async () => {
                        const dup = { 
                          ...plant, 
                          id: `p_dup_${Date.now()}`, 
                          name: `${plant.name} (Copy)` 
                        };
                        await addPlant(dup);
                      }}
                      className="p-1 bg-green-950/30 border border-green-900/40 rounded hover:bg-green-900/30 text-amber-500 cursor-pointer"
                      title="Duplicate"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={async () => {
                        if (window.confirm(`Are you sure you want to delete ${plant.name}?`)) {
                          await deletePlant(plant.id);
                        }
                      }}
                      className="p-1 bg-green-950/30 border border-green-900/40 rounded hover:bg-red-500/10 text-red-500 cursor-pointer"
                      title="Delete record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* PLANT RECORD ADD / EDIT MODAL */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
        {showPlantModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPlantModal(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg bg-white dark:bg-[#081b10] border border-gray-200 dark:border-green-950/40 rounded-3xl p-6 shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-300 text-left custom-scrollbar"
            >
              <h3 className="font-serif font-bold text-lg text-gray-900 dark:text-white mb-4">
                {editingPlant ? 'Edit Plant Details' : 'Add New Plant Record'}
              </h3>
              <form onSubmit={handlePlantSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Plant Name</label>
                    <input 
                      type="text" required name="name" value={plantForm.name} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Scientific Name</label>
                    <input 
                      type="text" name="scientificName" value={plantForm.scientificName} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Category</label>
                    <select 
                      name="category" 
                      value={isCustomCategory ? 'Others' : plantForm.category} 
                      onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      {BASE_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                      {dynamicCategories.filter(cat => !BASE_CATEGORIES.includes(cat)).map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                      <option value="Others">Others</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Price (₹)</label>
                    <input 
                      type="number" required name="price" value={plantForm.price} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Stock Count</label>
                    <input 
                      type="number" required name="stockCount" value={plantForm.stockCount} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Low Stock Limit</label>
                    <input 
                      type="number" required name="lowStockLimit" value={plantForm.lowStockLimit} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Indoor/Outdoor</label>
                    <select 
                      name="indoorOutdoor" value={plantForm.indoorOutdoor} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none"
                    >
                      <option value="Indoor">Indoor</option>
                      <option value="Outdoor">Outdoor</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Sunlight</label>
                    <input 
                      type="text" name="sunlight" value={plantForm.sunlight} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Water</label>
                    <input 
                      type="text" name="water" value={plantForm.water} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Maintenance</label>
                    <select 
                      name="maintenance" value={plantForm.maintenance} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none"
                    >
                      <option value="Very Low">Very Low</option>
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Availability Status</label>
                    <select 
                      name="stockStatus" value={plantForm.stockStatus} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      <option value="In Stock">In Stock</option>
                      <option value="Low Stock">Low Stock</option>
                      <option value="Out of Stock">Out of Stock</option>
                    </select>
                  </div>
                </div>

                {isCustomCategory && (
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Custom Category Name</label>
                    <input 
                      type="text" 
                      required 
                      name="category" 
                      value={plantForm.category} 
                      onChange={(e) => setPlantForm(prev => ({ ...prev, category: e.target.value }))}
                      placeholder="e.g. Exotic Plants"
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Plant Images Upload</label>
                  <ImageUpload 
                    images={plantForm.images}
                    onChange={(urls) => setPlantForm(prev => ({ ...prev, images: urls }))}
                    multiple={true}
                    folder="plants"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Description</label>
                  <textarea 
                    rows="2" name="description" value={plantForm.description} onChange={handlePlantInputChange}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" onClick={() => setShowPlantModal(false)}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-600 dark:bg-green-950 dark:border-green-800 dark:hover:bg-green-900/50 dark:text-gray-300 rounded-xl font-bold cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-xl font-bold cursor-pointer"
                  >
                    Save Plant
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
      )}
    </motion.div>
  );
};

export default PlantManagement;
