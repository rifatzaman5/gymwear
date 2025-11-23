'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import CreateProduct from '../components/CreateProduct';
import { type Category } from '../components/CategoriesTab';
import { loadCreateTabData } from '../services/productOptionsService';

const CreateProductPage = () => {
  const router = useRouter();

  // Categories and options state
  const [categories, setCategories] = useState<Category[]>([]);
  const [colorOptions, setColorOptions] = useState<string[]>([]);
  const [sizeOptions, setSizeOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Toast state
  const [toast, setToast] = useState<{ show: boolean; msg: string; type: 'success' | 'error' | 'info' }>({
    show: false,
    msg: '',
    type: 'success',
  });
  const showToast = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: '', type }), 2500);
  };

  // Load data for create form
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const { categories: cats, colorOptions: co, sizeOptions: so } = await loadCreateTabData();
        setCategories(cats as unknown as Category[]);
        setColorOptions(co);
        setSizeOptions(so);
      } catch (e) {
        console.error('Failed to load Create tab data', e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="bg-white shadow sm:rounded-lg px-4 py-5 sm:p-6 text-sm text-gray-500">
        Loading...
      </div>
    );
  }

  return (
    <>
      {toast.show && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow ${
            toast.type === 'success'
              ? 'bg-green-50 text-gray-800 border-l-4 border-green-400'
              : toast.type === 'error'
              ? 'bg-red-50 text-red-700 border-l-4 border-red-500'
              : 'bg-blue-50 text-blue-700 border-l-4 border-blue-500'
          }`}
        >
          <div className="flex items-center">
            <span className="font-medium">{toast.msg}</span>
            <button onClick={() => setToast({ show: false, msg: '', type: toast.type })} className="ml-3 text-gray-400 hover:text-gray-600">
              ×
            </button>
          </div>
        </div>
      )}

      <CreateProduct
        categories={categories.filter((c) => c.active)}
        colorOptions={colorOptions}
        sizeOptions={sizeOptions}
        onManageAttributes={() => router.push('/admin/products/attributes')}
        onSuccess={() => {
          showToast('Product created successfully', 'success');
          setTimeout(() => router.push('/admin/products'), 1000);
        }}
      />
    </>
  );
};

export default CreateProductPage;
