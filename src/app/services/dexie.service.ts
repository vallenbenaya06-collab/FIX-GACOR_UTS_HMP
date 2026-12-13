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

  private isSavingProducts: boolean = false;
  private isSavingTransactions: boolean = false;
  private isSavingBranches: boolean = false;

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
    if (this.isSavingProducts || !list) {
      return;
    }
    this.isSavingProducts = true;
    try {
      const existing = await this.products.toArray();
      const incomingIds: number[] = [];
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const numId = Number(item.id);
        incomingIds.push(numId);
        const found = await this.products.where('id').equals(numId).first();
        if (found) {
          await this.products.update(numId, item);
        } else {
          await this.products.add(item);
        }
      }
      for (let i = 0; i < existing.length; i++) {
        const oldId = Number(existing[i].id);
        if (!incomingIds.includes(oldId)) {
          await this.products.delete(oldId);
        }
      }
      this.setLastSync();
    } finally {
      this.isSavingProducts = false;
    }
  }

  async getAllProducts(): Promise<Product[]> {
    return this.products.toArray();
  }

  async getProductById(id: number): Promise<Product | undefined> {
    return this.products.get(Number(id));
  }

  async saveTransactions(list: any[]): Promise<void> {
    if (this.isSavingTransactions || !list) {
      return;
    }
    this.isSavingTransactions = true;
    try {
      const existing = await this.transactions.toArray();
      const incomingIds: string[] = [];
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        incomingIds.push(item.id);
        const found = await this.transactions.where('id').equals(item.id).first();
        if (found) {
          await this.transactions.update(item.id, item);
        } else {
          await this.transactions.add(item);
        }
      }
      for (let i = 0; i < existing.length; i++) {
        if (!incomingIds.includes(existing[i].id)) {
          await this.transactions.delete(existing[i].id);
        }
      }
    } finally {
      this.isSavingTransactions = false;
    }
  }

  async getAllTransactions(): Promise<any[]> {
    return this.transactions.toArray();
  }

  async getTransactionById(id: string): Promise<any | undefined> {
    return this.transactions.get(id);
  }

  async saveBranches(list: any[]): Promise<void> {
    if (this.isSavingBranches || !list) {
      return;
    }
    this.isSavingBranches = true;
    try {
      const existing = await this.branches.toArray();
      const incomingIds: number[] = [];
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const numId = Number(item.id);
        incomingIds.push(numId);
        const found = await this.branches.where('id').equals(numId).first();
        if (found) {
          await this.branches.update(numId, item);
        } else {
          await this.branches.add(item);
        }
      }
      for (let i = 0; i < existing.length; i++) {
        const oldId = Number(existing[i].id);
        if (!incomingIds.includes(oldId)) {
          await this.branches.delete(oldId);
        }
      }
    } finally {
      this.isSavingBranches = false;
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
