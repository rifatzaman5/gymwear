"use client";
import React from 'react';
import { addToCart } from '../../../../helper/cartHelper';

// Temporary debug component to test cart functionality
export default function CartDebug() {
  const testAddToCart = async () => {
    console.log('🧪 Testing cart functionality...');
    
    await addToCart({
      productId: 'test-product-id',
      productName: 'Test Product',
      price: 99.99,
      quantity: 1,
      stock: 10
    });
  };

  const setTestToken = () => {
    // Create a simple test JWT token
    const testPayload = {
      userId: 'test-user-123',
      id: 'test-user-123',
      email: 'test@example.com'
    };
    
    // Simple base64 encoding (not real JWT signing)
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify(testPayload));
    const signature = 'test-signature';
    
    const testToken = `${header}.${payload}.${signature}`;
    
    localStorage.setItem('authToken', testToken);
    console.log('✅ Test token set in localStorage');
  };

  const clearToken = () => {
    localStorage.removeItem('authToken');
    sessionStorage.removeItem('authToken');
    console.log('🗑️ Auth tokens cleared');
  };

  const checkTokens = () => {
    const localToken = localStorage.getItem('authToken');
    const sessionToken = sessionStorage.getItem('authToken');
    
    console.log('📋 Current tokens:');
    console.log('- localStorage:', localToken ? 'EXISTS' : 'NULL');
    console.log('- sessionStorage:', sessionToken ? 'EXISTS' : 'NULL');
    
    if (localToken) {
      try {
        const payload = JSON.parse(atob(localToken.split('.')[1]));
        console.log('- Decoded payload:', payload);
      } catch (e) {
        console.log('- Token decode error:', e);
      }
    }
  };

  return (
    <div className="fixed bottom-4 right-4 bg-white p-4 rounded-lg shadow-lg border max-w-sm">
      <h3 className="font-bold mb-3 text-sm">🧪 Cart Debug Panel</h3>
      
      <div className="space-y-2">
        <button
          onClick={setTestToken}
          className="w-full bg-green-500 text-white px-3 py-1 rounded text-xs hover:bg-green-600"
        >
          Set Test Token
        </button>
        
        <button
          onClick={clearToken}
          className="w-full bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600"
        >
          Clear Tokens
        </button>
        
        <button
          onClick={checkTokens}
          className="w-full bg-blue-500 text-white px-3 py-1 rounded text-xs hover:bg-blue-600"
        >
          Check Tokens
        </button>
        
        <button
          onClick={testAddToCart}
          className="w-full bg-purple-500 text-white px-3 py-1 rounded text-xs hover:bg-purple-600"
        >
          Test Add to Cart
        </button>
      </div>
      
      <p className="text-xs text-gray-500 mt-2">
        Open console to see debug output
      </p>
    </div>
  );
}