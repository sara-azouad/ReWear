
import { Injectable } from '@angular/core';

export interface CartItem {
  productId: number;
  title: string;
  price: number;
  imageUrl: string;
  size: string;
  condition: string;
  sellerName: string;
  sellerId: number;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class BuyerCartService {

  private storageKey = 'buyerCart';

  getCart(): CartItem[] {
    const cart = localStorage.getItem(this.storageKey);
    return cart ? JSON.parse(cart) : [];
  }

  addToCart(product: any): void {
    const cart = this.getCart();

    const existingItem = cart.find(
      item => item.productId === product.id
    );

    if (existingItem) {
      return;
   
    } else {
      cart.push({
        productId: product.id,
        title: product.title,
        price: product.price,
        imageUrl: product.imageUrl,
        size: product.size,
        condition: product.condition,
        sellerName: product.sellerName,
        sellerId: product.sellerId,
        quantity: 1
      });
    }

    localStorage.setItem(this.storageKey, JSON.stringify(cart));
  }

  getCartCount(): number {
    return this.getCart().reduce(
      (total, item) => total + item.quantity,
      0
    );
  }

  clearCart(): void {
    localStorage.removeItem(this.storageKey);
  }
}
