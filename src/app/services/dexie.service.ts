import { Injectable } from '@angular/core';
import Dexie from 'dexie';
import { Product } from './product.service';

@Injectable({
  providedIn: 'root',
})
export class DexieService extends Dexie {
  products: Dexie.Table<Product, number>;
  transactions: Dexie.Table<any, string>;
  branches: Dexie.Table<any, number>;

  constructor() {
    super('SimobileOfflineDB');
    this.version(1).stores({
      products: 'id, nama, kategori',
      transactions: 'id, tanggal',
      branches: 'id, nama',
    });

    this.products = this.table('products');
    this.transactions = this.table('transactions');
    this.branches = this.table('branches');
  }

  async saveProducts(list: Product[]): Promise<void> {
    await this.products.clear();
    if (list && list.length > 0) {
      for (let i = 0; i < list.length; i++) {
        await this.products.add(list[i]);
      }
    }
    this.setLastSync();
  }

  async getAllProducts(): Promise<Product[]> {
    return this.products.toArray();
  }

  async getProductById(id: number): Promise<Product | undefined> {
    return this.products.get(Number(id));
  }

  async saveTransactions(list: any[]): Promise<void> {
    await this.transactions.clear();
    if (list && list.length > 0) {
      for (let i = 0; i < list.length; i++) {
        await this.transactions.add(list[i]);
      }
    }
  }

  async getAllTransactions(): Promise<any[]> {
    return this.transactions.toArray();
  }

  async getTransactionById(id: string): Promise<any | undefined> {
    return this.transactions.get(id);
  }

  async saveBranches(list: any[]): Promise<void> {
    await this.branches.clear();
    if (list && list.length > 0) {
      for (let i = 0; i < list.length; i++) {
        await this.branches.add(list[i]);
      }
    }
  }

  async getAllBranches(): Promise<any[]> {
    return this.branches.toArray();
  }

  setLastSync(): void {
    const now = new Date();
    const jam = ('0' + now.getHours()).slice(-2);
    const menit = ('0' + now.getMinutes()).slice(-2);
    const detik = ('0' + now.getSeconds()).slice(-2);
    const tgl =
      now.getDate() + '/' + (now.getMonth() + 1) + '/' + now.getFullYear() + ' ' + jam + ':' + menit + ':' + detik;
    localStorage.setItem('simobile_last_sync', tgl);
  }

  getLastSync(): string {
    return localStorage.getItem('simobile_last_sync') || '';
  }
}
