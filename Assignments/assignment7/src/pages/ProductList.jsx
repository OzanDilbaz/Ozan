import { useSearchParams } from 'react-router-dom';
import { fetchProducts } from '../api/productsApi';
import { useFetch } from '../hooks/useFetch';
import { ProductCard } from '../components/ProductCard';

export const ProductList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  
 
  const { data, loading, error } = useFetch(
    (signal) => fetchProducts(signal), 
    []
  );

  const categoryParam = searchParams.get('category') || '';
  const searchParam = searchParams.get('q') || '';

  const handleSearchChange = (e) => {
    const newParams = new URLSearchParams(searchParams);
    if (e.target.value) {
      newParams.set('q', e.target.value);
    } else {
      newParams.delete('q');
    }
    setSearchParams(newParams);
  };

  const handleCategoryChange = (e) => {
    const newParams = new URLSearchParams(searchParams);
    if (e.target.value) {
      newParams.set('category', e.target.value);
    } else {
      newParams.delete('category');
    }
    setSearchParams(newParams);
  };

  if (loading) return <div>Loading products...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!data || !data.products) return <div>No products found.</div>;

  // Derive categories dynamically from fetched products
  const categories = [...new Set(data.products.map(p => p.category))];

  // Derive filtered products directly during render
  const filteredProducts = data.products.filter(product => {
    const matchesCategory = categoryParam ? product.category === categoryParam : true;
    const matchesSearch = product.title.toLowerCase().includes(searchParam.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div>
      <h2>Products</h2>
      
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <input 
          type="text" 
          placeholder="Search by title..." 
          value={searchParam}
          onChange={handleSearchChange}
        />
        
        <select value={categoryParam} onChange={handleCategoryChange}>
          <option value="">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {filteredProducts.length === 0 ? (
        <p>No products match your filters.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};