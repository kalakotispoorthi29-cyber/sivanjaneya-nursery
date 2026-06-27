import React from 'react';

// Reusable animated shimmer placeholder
export const Shimmer = ({ className }) => {
  return (
    <div className={`animate-shimmer rounded-xl ${className}`} />
  );
};

// Plant Catalog Card Skeleton
export const PlantCardSkeleton = () => {
  return (
    <div className="glass-card rounded-2xl overflow-hidden flex flex-col h-full border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#2A2B30] shadow-sm">
      {/* Image Area */}
      <div className="relative h-64 sm:h-72 lg:h-80 flex items-center justify-center bg-gray-50/50 dark:bg-[#26272B] p-2">
        <Shimmer className="w-full h-full" />
      </div>
      {/* Details Area */}
      <div className="p-4 flex-grow flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          {/* Category */}
          <Shimmer className="w-24 h-4" />
          {/* Title */}
          <Shimmer className="w-full h-6" />
          {/* Stars */}
          <Shimmer className="w-32 h-4" />
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-gray-150 dark:border-green-955/15">
          {/* Price */}
          <Shimmer className="w-16 h-6" />
          {/* Add to Cart button */}
          <Shimmer className="w-24 h-8 rounded-lg" />
        </div>
      </div>
    </div>
  );
};

// Plant Details Page Skeleton
export const PlantDetailsSkeleton = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-left">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-12">
        {/* Left Column: Image Gallery */}
        <div className="space-y-4">
          <div className="relative pt-[95%] rounded-3xl overflow-hidden border border-gray-250 dark:border-green-955/20 bg-gray-50/50 dark:bg-[#26272B]">
            <div className="absolute inset-0 flex items-center justify-center p-4">
              <Shimmer className="w-full h-full rounded-2xl" />
            </div>
          </div>
          {/* Thumbnail list */}
          <div className="flex gap-3 overflow-x-auto pb-2">
            {[1, 2, 3].map((i) => (
              <Shimmer key={i} className="w-14 h-14 shrink-0 rounded-xl" />
            ))}
          </div>
        </div>

        {/* Right Column: Plant Metadata Info */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <Shimmer className="w-32 h-5" />
            <Shimmer className="w-3/4 h-10" />
            <Shimmer className="w-1/2 h-6" />
            <Shimmer className="w-28 h-6" />
            <div className="flex items-center gap-2">
              <Shimmer className="w-24 h-5" />
              <Shimmer className="w-20 h-5" />
            </div>
            <Shimmer className="w-full h-24" />
          </div>
          
          <div className="space-y-4 pt-6 border-t border-gray-150 dark:border-green-955/15">
            <div className="flex items-center gap-4">
              <Shimmer className="w-28 h-10" />
              <Shimmer className="w-full h-12 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Gallery Page Skeleton
export const GallerySkeleton = () => {
  return (
    <div className="masonry-grid">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div 
          key={i} 
          className={`relative rounded-3xl overflow-hidden border border-gray-200/50 dark:border-green-955/20 bg-gray-100 dark:bg-[#2A2B30] ${
            i % 3 === 0 ? 'masonry-item-tall' : i % 4 === 0 ? 'masonry-item-wide' : ''
          }`}
        >
          <Shimmer className="w-full h-full animate-shimmer" />
        </div>
      ))}
    </div>
  );
};

// Blog Page Card Skeleton
export const BlogCardSkeleton = () => {
  return (
    <div className="glass-card rounded-3xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#2A2B30] shadow-sm flex flex-col h-full">
      {/* Post Image */}
      <div className="relative pt-[55%] bg-gray-50/50 dark:bg-[#26272B]">
        <div className="absolute inset-0 p-4">
          <Shimmer className="w-full h-full rounded-2xl" />
        </div>
      </div>
      {/* Details */}
      <div className="p-6 flex flex-col flex-grow space-y-4">
        <div className="flex gap-4">
          <Shimmer className="w-20 h-4" />
          <Shimmer className="w-20 h-4" />
        </div>
        <Shimmer className="w-full h-8" />
        <Shimmer className="w-5/6 h-5" />
        <div className="pt-4 flex items-center justify-between border-t border-gray-150 dark:border-green-955/15">
          <Shimmer className="w-28 h-8 rounded-lg" />
        </div>
      </div>
    </div>
  );
};

// Table Rows Loader for Admin Dashboard
export const TableSkeleton = ({ columns = 5, rows = 5 }) => {
  return (
    <>
      {[...Array(rows)].map((_, rIdx) => (
        <tr key={rIdx} className="border-b border-green-955/15 dark:border-white/5">
          {[...Array(columns)].map((_, cIdx) => (
            <td key={cIdx} className="py-4 px-4">
              <Shimmer className={`h-5 ${cIdx === 0 ? 'w-10' : cIdx === 1 ? 'w-24' : 'w-16'}`} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
};
