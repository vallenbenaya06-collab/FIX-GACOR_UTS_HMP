import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CartItem } from './cart.service';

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
  constructor(private http: HttpClient) {}

  transactionList(): Observable<any> {
    return this.http.get(environment.apiBaseUrl + '/transactions.php');
  }

  transactionDetail(id: string): Observable<any> {
    return this.http.get(environment.apiBaseUrl + '/transaction_detail.php?id=' + id);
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

  getTotalTransaksiHariIni(list: Transaction[]): { count: number; totalRupiah: number; totalUntung: number } {
    const todayStr = new Date().toDateString();
    let count = 0;
    let totalRupiah = 0;
    let totalUntung = 0;

    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      const tRaw = typeof t.tanggal === 'string' ? t.tanggal.replace(' ', 'T') : t.tanggal;
      const tDate = new Date(tRaw).toDateString();
      if (tDate === todayStr) {
        count++;
        totalRupiah += Number(t.totalBayar || 0);
        totalUntung += Number(t.totalUntung || 0);
      }
    }

    return { count: count, totalRupiah: totalRupiah, totalUntung: totalUntung };
  }

  getProdukTerlaris(list: Transaction[]): { nama: string; totalTerjual: number } | null {
    if (list.length === 0) return null;

    const salesMap: { [nama: string]: number } = {};
    for (let i = 0; i < list.length; i++) {
      const trx = list[i];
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
