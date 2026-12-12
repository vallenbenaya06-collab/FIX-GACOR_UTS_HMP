import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { CartItem } from './cart.service';
import { DexieService } from './dexie.service';
import { NetworkService } from './network.service';

export interface CustomerInfo {
  id?: number;
  nama: string;
  telepon: string;
  alamat: string;
}

export interface BranchInfo {
  id: number;
  nama: string;
  alamat: string;
  jamOperasional?: string;
}

export interface TransactionItem {
  productId: number;
  nama: string;
  hargaBeli: number;
  hargaJual: number;
  kuantitas: number;
  subtotal: number;
}

export interface Transaction {
  id: string;
  tanggal: string | Date;
  pelanggan: CustomerInfo;
  cabang?: BranchInfo;
  items: TransactionItem[];
  totalBayar: number;
  totalUntung: number;
  metodePembayaran: string;
  catatan?: string;
}

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  public transactions: Transaction[] = [];

  constructor(
    private http: HttpClient,
    private dexieService: DexieService,
    private networkService: NetworkService
  ) {}

  getTransactions(): Transaction[] {
    return this.transactions;
  }

  async loadTransactions(): Promise<{
    transactions: Transaction[];
    fromCache: boolean;
    errorMessage: string;
  }> {
    if (this.networkService.getIsOnline()) {
      try {
        const res = await firstValueFrom(
          this.http.get<Transaction[]>(environment.apiBaseUrl + '/transactions.php')
        );
        if (Array.isArray(res)) {
          this.transactions = res;
          await this.dexieService.saveTransactions(res);
          return { transactions: res, fromCache: false, errorMessage: '' };
        }
      } catch (err) {
        console.warn('Gagal memuat transaksi dari API:', err);
      }
    }

    const cached = await this.dexieService.getAllTransactions();
    if (cached && cached.length > 0) {
      this.transactions = cached;
      return {
        transactions: cached,
        fromCache: true,
        errorMessage: 'Offline: menampilkan riwayat transaksi terakhir dari cache.',
      };
    }

    this.transactions = [];
    return {
      transactions: [],
      fromCache: false,
      errorMessage: 'Gagal memuat data transaksi dari server dan cache offline masih kosong.',
    };
  }

  async loadTransactionById(id: string): Promise<{
    transaction?: Transaction;
    fromCache: boolean;
    errorMessage: string;
  }> {
    if (this.networkService.getIsOnline()) {
      try {
        const res: any = await firstValueFrom(
          this.http.get(environment.apiBaseUrl + '/transaction_detail.php?id=' + encodeURIComponent(id))
        );
        if (res && res.id) {
          return { transaction: res as Transaction, fromCache: false, errorMessage: '' };
        }
        if (res && res.result === 'error') {
          return { transaction: undefined, fromCache: false, errorMessage: res.message };
        }
      } catch (err) {
        console.warn('Gagal memuat detail transaksi dari API:', err);
      }
    }

    const cached = await this.dexieService.getTransactionById(id);
    if (cached) {
      return {
        transaction: cached,
        fromCache: true,
        errorMessage: 'Menampilkan nota dari cache offline IndexedDB.',
      };
    }

    return {
      transaction: undefined,
      fromCache: false,
      errorMessage: 'Nota tidak ditemukan atau perangkat sedang offline.',
    };
  }

  checkout(
    items: CartItem[],
    metodePembayaran: string = 'Tunai',
    catatan: string = '',
    pelanggan: CustomerInfo = { nama: 'Pelanggan Umum', telepon: '-', alamat: 'Surabaya' },
    branchId: number = 1
  ): Observable<any> {
    const payloadItems: any[] = [];
    for (let i = 0; i < items.length; i++) {
      const c = items[i];
      payloadItems.push({
        productId: c.product.id,
        nama: c.product.nama,
        hargaBeli: c.product.hargaBeli,
        hargaJual: c.product.hargaJual,
        kuantitas: c.kuantitas,
      });
    }

    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('metodePembayaran', metodePembayaran);
    body.set('catatan', catatan || '');
    body.set('pelangganNama', pelanggan.nama || 'Pelanggan Umum');
    body.set('pelangganTelepon', pelanggan.telepon || '-');
    body.set('pelangganAlamat', pelanggan.alamat || 'Surabaya');
    body.set('branchId', String(branchId || 1));
    body.set('items', JSON.stringify(payloadItems));

    return this.http.post(environment.apiBaseUrl + '/new_transaction.php', body.toString(), { headers });
  }

  getTotalTransaksiHariIni(list?: Transaction[]): { count: number; totalRupiah: number; totalUntung: number } {
    const source = list || this.transactions;
    const todayStr = new Date().toDateString();
    let count = 0;
    let totalRupiah = 0;
    let totalUntung = 0;

    for (let i = 0; i < source.length; i++) {
      const t = source[i];
      const tDate = new Date(t.tanggal).toDateString();
      if (tDate === todayStr) {
        count++;
        totalRupiah += Number(t.totalBayar || 0);
        totalUntung += Number(t.totalUntung || 0);
      }
    }

    return { count, totalRupiah, totalUntung };
  }

  getProdukTerlaris(list?: Transaction[]): { nama: string; totalTerjual: number } | null {
    const source = list || this.transactions;
    if (source.length === 0) return null;

    const salesMap: { [nama: string]: number } = {};
    for (let i = 0; i < source.length; i++) {
      const trx = source[i];
      if (!trx.items) continue;
      for (let j = 0; j < trx.items.length; j++) {
        const item = trx.items[j];
        if (salesMap[item.nama]) {
          salesMap[item.nama] += Number(item.kuantitas);
        } else {
          salesMap[item.nama] = Number(item.kuantitas);
        }
      }
    }

    let topProduct: string | null = null;
    let maxQty = 0;

    for (const nama in salesMap) {
      if (salesMap[nama] > maxQty) {
        maxQty = salesMap[nama];
        topProduct = nama;
      }
    }

    if (!topProduct) return null;

    return {
      nama: topProduct,
      totalTerjual: maxQty,
    };
  }
}
