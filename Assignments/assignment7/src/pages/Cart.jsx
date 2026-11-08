import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';

export const Cart = () => {
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const clear = useCartStore((state) => state.clear);

  
  const totalPrice = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  if (items.length === 0) {
    return (
      <div>
        <h2>Your Cart</h2>
        <p>Cart is explicitly empty right now.</p>
        <Link to="/products">Go back to products</Link>
      </div>
    );
  }

  return (
    <div>
      <h2>Your Cart</h2>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {items.map(item => (
          <li key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
            <span style={{ width: '200px' }}>{item.title}</span>
            <span>${item.price} x </span>
            <input 
              type="number" 
              value={item.quantity} 
              onChange={(e) => setQuantity(item.id, parseInt(e.target.value))}
              style={{ width: '50px' }}
            />
            <button onClick={() => removeItem(item.id)}>Remove</button>
          </li>
        ))}
      </ul>
      <h3>Total: ${totalPrice.toFixed(2)}</h3>
      <button onClick={clear} style={{ background: 'red', color: 'white', padding: '10px' }}>
        Clear cart
      </button>
    </div>
  );
};