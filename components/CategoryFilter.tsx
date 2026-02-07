import React, { useState } from 'react';

interface CategoryFilterProps {
  selectedCategories: string[];
  onCategoryChange: (categories: string[]) => void;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selectedCategories,
  onCategoryChange,
}) => {
  const categories = [
    {
      id: 'immediate',
      label: 'Immediate Revenue',
      description: '0-30 days',
      color: 'bg-red-500',
      hoverColor: 'hover:bg-red-600',
      selectedColor: 'bg-red-600'
    },
    {
      id: 'growth',
      label: 'Growth Revenue',
      description: '1-6 months',
      color: 'bg-yellow-500',
      hoverColor: 'hover:bg-yellow-600',
      selectedColor: 'bg-yellow-600'
    },
    {
      id: 'scale',
      label: 'Scale Revenue',
      description: '6+ months',
      color: 'bg-green-500',
      hoverColor: 'hover:bg-green-600',
      selectedColor: 'bg-green-600'
    }
  ];

  const handleCategoryClick = (categoryId: string) => {
    const updatedCategories = selectedCategories.includes(categoryId)
      ? selectedCategories.filter(id => id !== categoryId)
      : [...selectedCategories, categoryId];
    
    onCategoryChange(updatedCategories);
  };

  const clearAllFilters = () => {
    onCategoryChange([]);
  };

  const selectAllFilters = () => {
    onCategoryChange(categories.map(cat => cat.id));
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Revenue Categories
        </h3>
        <div className="flex gap-2">
          <button
            onClick={selectAllFilters}
            className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
          >
            Select All
          </button>
          <span className="text-gray-300">|</span>
          <button
            onClick={clearAllFilters}
            className="text-sm text-gray-600 hover:text-gray-800 transition-colors"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {categories.map((category) => {
          const isSelected = selectedCategories.includes(category.id);
          
          return (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.id)}
              className={`w-full flex items-center justify-between p-4 rounded-lg border transition-all duration-200 ${
                isSelected
                  ? `${category.selectedColor} text-white border-transparent`
                  : `bg-gray-50 text-gray-700 border-gray-200 ${category.hoverColor} hover:text-white`
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${
                  isSelected ? 'bg-white' : category.color
                }`} />
                <div className="text-left">
                  <div className="font-medium">
                    {category.label}
                  </div>
                  <div className={`text-sm ${
                    isSelected ? 'text-gray-100' : 'text-gray-500'
                  }`}>
                    {category.description}
                  </div>
                </div>
              </div>
              
              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                isSelected 
                  ? 'bg-white border-white' 
                  : 'border-gray-300'
              }`}>
                {isSelected && (
                  <svg className="w-3 h-3 text-gray-700" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {selectedCategories.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="text-sm text-gray-600">
            {selectedCategories.length} of {categories.length} categories selected
          </div>
        </div>
      )}
    </div>
  );
};