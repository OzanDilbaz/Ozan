import { Link } from 'react-router-dom';

export const ProductCard = ({ product }) => {
  return (
    <div style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px' }}>
      <img 
        src={product.thumbnail} 
        alt={product.title} 
        style={{ width: '100%', height: '150px', objectFit: 'cover' }} 
      />
      <h3>{product.title}</h3>
      <p>{product.category}</p>
      <p><b>${product.price}</b></p>
      <Link to={`/products/${product.id}`}>View Details</Link>
    </div>
  );
};