import { create } from 'zustand';

const loadInitialCart = () => {
  try {
    const saved = localStorage.getItem('shop_cart');
    if (saved) return JSON.parse(saved);
  } catch (err) {
    console.error("Cart couldn't be loaded from local storage", err);
  }
  return [];
};

export const useCartStore = create((set) => ({
  items: loadInitialCart(),
  
  addItem: (product) => set((state) => {
    const existingItem = state.items.find(item => item.id === product.id);
    if (existingItem) {
      return {
        items: state.items.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      };
    }
    return {
      items: [...state.items, { id: product.id, title: product.title, price: product.price, quantity: 1 }]
    };
  }),

  removeItem: (id) => set((state) => ({
    items: state.items.filter(item => item.id !== id)
  })),

  setQuantity: (id, quantity) => set((state) => {
    if (quantity < 1) {
      return { items: state.items.filter(item => item.id !== id) };
    }
    return {
      items: state.items.map(item =>
        item.id === id ? { ...item, quantity } : item
      )
    };
  }),

  clear: () => set({ items: [] })
}));

// Component dışından localStorage aboneliği (Hocanın özellikle istediği yer)
useCartStore.subscribe((state) => {
  localStorage.setItem('shop_cart', JSON.stringify(state.items));
});