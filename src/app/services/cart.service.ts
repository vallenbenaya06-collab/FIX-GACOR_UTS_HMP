import { Injectable } from '@angular/core';
import { Product } from './product.service';

export interface CartItem {
  product: Product;
  kuantitas: number;
}

export interface CheckoutPreferences {
  metodePembayaran: string;
  branchId: number;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly CART_STORAGE_KEY = 'simobile_cart';
  private readonly PREF_STORAGE_KEY = 'simobile_checkout_prefs';

  public items: CartItem[] = [];

  constructor() {
    this.loadCartFromStorage();
  }

  private loadCartFromStorage(): void {
    try {
      const raw = localStorage.getItem(this.CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.items = parsed;
        }
      }
    } catch (e) {
      this.items = [];
    }
  }

  private saveCartToStorage(): void {
    try {
      localStorage.setItem(this.CART_STORAGE_KEY, JSON.stringify(this.items));
    } catch (e) {
      console.warn('Gagal menyimpan keranjang ke localStorage:', e);
    }
  }

  saveCheckoutPrefs(metodePembayaran: string, branchId: number): void {
    try {
      localStorage.setItem(
        this.PREF_STORAGE_KEY,
        JSON.stringify({ metodePembayaran, branchId })
      );
    } catch (e) {
      console.warn('Gagal menyimpan preferensi checkout:', e);
    }
  }

  getCheckoutPrefs(): CheckoutPreferences {
    try {
      const raw = localStorage.getItem(this.PREF_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          metodePembayaran: parsed.metodePembayaran || 'Tunai',
          branchId: Number(parsed.branchId) || 1,
        };
      }
    } catch (e) {
      // Abaikan jika JSON rusak
    }
    return { metodePembayaran: 'Tunai', branchId: 1 };
  }

  getCart(): CartItem[] {
    return this.items;
  }

  addToCart(product: Product, kuantitas: number = 1): { success: boolean; message: string } {
    if (product.stok <= 0) {
      return { success: false, message: 'Stok barang habis!' };
    }

    let existingIndex = -1;
    for (let i = 0; i < this.items.length; i++) {
      if (this.items[i].product.id === product.id) {
        existingIndex = i;
        break;
      }
    }

    if (existingIndex !== -1) {
      const currentQty = this.items[existingIndex].kuantitas;
      if (currentQty + kuantitas > product.stok) {
        return {
          success: false,
          message: `Maksimal stok tersedia hanya ${product.stok} unit!`,
        };
      }
      this.items[existingIndex].kuantitas += kuantitas;
    } else {
      if (kuantitas > product.stok) {
        return {
          success: false,
          message: `Maksimal stok tersedia hanya ${product.stok} unit!`,
        };
      }
      this.items.push({
        product: product,
        kuantitas: kuantitas,
      });
    }

    this.saveCartToStorage();
    return { success: true, message: `${product.nama} berhasil ditambahkan ke keranjang.` };
  }

  updateQuantity(productId: number, newQty: number, maxStock: number): boolean {
    for (let i = 0; i < this.items.length; i++) {
      if (this.items[i].product.id === productId) {
        if (newQty <= 0) {
          this.removeFromCart(productId);
          return true;
        }
        if (newQty > maxStock) {
          return false;
        }
        this.items[i].kuantitas = newQty;
        this.saveCartToStorage();
        return true;
      }
    }
    return false;
  }

  removeFromCart(productId: number): void {
    for (let i = 0; i < this.items.length; i++) {
      if (this.items[i].product.id === productId) {
        this.items.splice(i, 1);
        break;
      }
    }
    this.saveCartToStorage();
  }

  clearCart(): void {
    this.items = [];
    this.saveCartToStorage();
  }

  getTotalItemCount(): number {
    let total = 0;
    for (let i = 0; i < this.items.length; i++) {
      total += this.items[i].kuantitas;
    }
    return total;
  }

  getTotalBelanja(): number {
    let total = 0;
    for (let i = 0; i < this.items.length; i++) {
      total += this.items[i].product.hargaJual * this.items[i].kuantitas;
    }
    return total;
  }
}
