import { useParams, useNavigate, Link } from 'react-router-dom';
import { fetchProduct } from '../api/productsApi';
import { useFetch } from '../hooks/useFetch';
import { useCartStore } from '../store/cartStore';

export const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const addItem = useCartStore((state) => state.addItem);

  const { data: product, loading, error } = useFetch(
    (signal) => fetchProduct(id, signal),
    [id] 
  );

  if (loading) return <div>Loading details...</div>;
  if (error) return <div>Product not found.</div>;
  if (!product) return null;

  return (
    <div>
      <button onClick={() => navigate('/products')} style={{ marginBottom: '20px' }}>
        &larr; Back to list
      </button>

      <div style={{ display: 'flex', gap: '30px' }}>
        <img src={product.thumbnail} alt={product.title} style={{ width: '300px', borderRadius: '8px' }} />
        <div>
          <h2>{product.title}</h2>
          <p><strong>Category:</strong> {product.category}</p>
          <p>{product.description}</p>
          <h3 style={{ color: 'green' }}>${product.price}</h3>
          
          <button 
            onClick={() => addItem(product)}
            style={{ padding: '10px 20px', cursor: 'pointer' }}
          >
            Add to cart
          </button>
        </div>
      </div>
      
      
      <div style={{ marginTop: '30px' }}>
        <Link to={`/products/${Number(id) + 1}`}>Next Product</Link>
      </div>
    </div>
  );
};