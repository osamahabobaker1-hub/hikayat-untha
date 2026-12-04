
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  oldPrice: number | null;
  image: string;
  label: string;
};

export type ProductOptions = {
  color?: string;
  coffeeContainer?: string;
  giftBag?: boolean;
  shape?: string;
  giftCardText?: string;
};

export type CartItem = {
  itemKey: string;
  product: Product;
  quantity: number;
  options?: ProductOptions;
};

type CartContextType = {
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  isLoaded: boolean;
  addToCart: (product: Product, options?: ProductOptions) => void;
  updateQuantity: (itemKey: string, quantity: number) => void;
  removeFromCart: (itemKey: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = "hikayat-untha-cart";
const GIFT_BAG_PRICE = 3;

export function getCartItemUnitPrice(item: CartItem) {
  return item.product.price + (item.options?.giftBag ? GIFT_BAG_PRICE : 0);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(STORAGE_KEY);

      if (savedCart) {
        const parsed = JSON.parse(savedCart);

        if (Array.isArray(parsed)) {
          const normalizedCart: CartItem[] = parsed.map((item) => ({
            ...item,
            itemKey: item.itemKey ?? `${item.product.id}::legacy`,
          }));

          setCart(normalizedCart);
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }, [cart, isLoaded]);

  function addToCart(product: Product, options?: ProductOptions) {
    const itemKey = JSON.stringify([
      product.id,
      options?.color ?? "",
      options?.coffeeContainer ?? "",
      options?.giftBag ? "bag" : "no-bag",
      options?.shape ?? "",
      options?.giftCardText?.trim() ?? "",
    ]);

    setCart((current) => {
      const existing = current.find((item) => item.itemKey === itemKey);

      if (existing) {
        return current.map((item) =>
          item.itemKey === itemKey
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...current,
        {
          itemKey,
          product,
          quantity: 1,
          options,
        },
      ];
    });
  }

  function updateQuantity(itemKey: string, quantity: number) {
    if (quantity <= 0) {
      removeFromCart(itemKey);
      return;
    }

    setCart((current) =>
      current.map((item) =>
        item.itemKey === itemKey ? { ...item, quantity } : item
      )
    );
  }

  function removeFromCart(itemKey: string) {
    setCart((current) =>
      current.filter((item) => item.itemKey !== itemKey)
    );
  }

  function clearCart() {
    setCart([]);
  }

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + getCartItemUnitPrice(item) * item.quantity,
    0
  );

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      cartTotal,
      isLoaded,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    }),
    [cart, cartCount, cartTotal, isLoaded]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}

export default CartProvider;
