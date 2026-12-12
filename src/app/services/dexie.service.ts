import { Injectable } from '@angular/core';
import Dexie from 'dexie';

export interface SyncMeta {
  key: string;
  value: string;
}

@Injectable({
  providedIn: 'root',
})
export class DexieService extends Dexie {
  products!: Dexie.Table<any, number>;
  transactions!: Dexie.Table<any, string>;
  branches!: Dexie.Table<any, number>;
  syncMeta!: Dexie.Table<SyncMeta, string>;

  constructor() {
    super('SimobileOfflineDB');
    this.version(1).stores({
      products: 'id, nama, kategori',
      transactions: 'id, tanggal',
      branches: 'id, nama',
      syncMeta: 'key',
    });

    this.products = this.table('products');
    this.transactions = this.table('transactions');
    this.branches = this.table('branches');
    this.syncMeta = this.table('syncMeta');
  }

  async saveProducts(list: any[]): Promise<void> {
    await this.products.clear();
    if (list && list.length > 0) {
      await this.products.bulkPut(list);
    }
    await this.setLastSync('products');
  }

  async getAllProducts(): Promise<any[]> {
    return this.products.toArray();
  }

  async getProductById(id: number): Promise<any | undefined> {
    return this.products.get(Number(id));
  }

  async saveTransactions(list: any[]): Promise<void> {
    await this.transactions.clear();
    if (list && list.length > 0) {
      await this.transactions.bulkPut(list);
    }
    await this.setLastSync('transactions');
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
      await this.branches.bulkPut(list);
    }
    await this.setLastSync('branches');
  }

  async getAllBranches(): Promise<any[]> {
    return this.branches.toArray();
  }

  async setLastSync(name: string): Promise<void> {
    const now = new Date();
    const jam = ('0' + now.getHours()).slice(-2);
    const menit = ('0' + now.getMinutes()).slice(-2);
    const detik = ('0' + now.getSeconds()).slice(-2);
    const tgl = now.getDate() + '/' + (now.getMonth() + 1) + '/' + now.getFullYear() + ' ' + jam + ':' + menit + ':' + detik;
    await this.syncMeta.put({ key: 'last_sync_' + name, value: tgl });
  }

  async getLastSync(name: string): Promise<string | null> {
    const rec = await this.syncMeta.get('last_sync_' + name);
    return rec ? rec.value : null;
  }
}
