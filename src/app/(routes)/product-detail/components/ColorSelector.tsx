"use client";
import React from "react";

export interface ColorOption {
  name: string;
  image: string;
  value: string;
}

interface ColorSelectorProps {
  colorOptions: ColorOption[];
  selectedColor: string;
  onColorChange: (color: ColorOption) => void;
}

const ColorSelector: React.FC<ColorSelectorProps> = ({
  colorOptions,
  selectedColor,
  onColorChange
}) => {
  // Map color names to actual color values
  const getColorValue = (colorName: string) => {
    const colorMap: Record<string, string> = {
      'RED': '#dc2626',
      'BLUE': '#2563eb', 
      'GREEN': '#16a34a',
      'BLACK': '#000000',
      'WHITE': '#ffffff',
      'GRAY': '#6b7280',
      'GREY': '#6b7280',
      'YELLOW': '#eab308',
      'ORANGE': '#ea580c',
      'PURPLE': '#9333ea',
      'PINK': '#ec4899',
      'NAVY': '#1e3a8a',
      'BROWN': '#a3682a',
      'CHARCOAL': '#374151',
      'PEARL': '#f8fafc'
    };
    
    const upperName = colorName.toUpperCase();
    return colorMap[upperName] || '#6b7280'; // default gray if color not found
  };

  if (!colorOptions || colorOptions.length === 0 || !selectedColor) {
    return null;
  }

  return (
    <div className="color-selection-section space-y-1.5">
      <h3 className="color-label text-black font-semibold text-base tracking-tight">
        COLOR: <span>{selectedColor}</span>
      </h3>
      <div className="color-options flex gap-4">
        {colorOptions.map((color) => (
          <div
            key={color.value}
            className={`color-option w-16 h-16 rounded-full cursor-pointer border-4 transition-all duration-200 transform hover:scale-105 relative ${
              selectedColor === color.name ? "border-black ring-2 ring-black ring-offset-2" : "border-gray-300 hover:border-gray-400"
            }`}
            style={{ backgroundColor: getColorValue(color.name) }}
            onClick={() => onColorChange(color)}
            title={color.name}
          >
            {/* White border for light colors visibility */}
            {(color.name.includes('WHITE') || color.name.includes('PEARL')) && (
              <div className="absolute inset-1 rounded-full border border-gray-300"></div>
            )}
            
            {/* Checkmark for selected color */}
            {selectedColor === color.name && (
              <div className="absolute inset-0 flex items-center justify-center">
                <i className={`fas fa-check text-sm ${
                  ['WHITE', 'PEARL', 'YELLOW'].some(c => color.name.includes(c)) 
                    ? 'text-black' 
                    : 'text-white'
                }`}></i>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ColorSelector;