import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { NetworkService } from './services/network.service';
import { ProductService } from './services/product.service';
import { TransactionService } from './services/transaction.service';
import { DexieService } from './services/dexie.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  showSplash: boolean = true;
  isOnline: boolean = true;
  syncMessage: string = '';

  private onlineSub?: Subscription;
  private reconnectSub?: Subscription;

  constructor(
    private networkService: NetworkService,
    private productService: ProductService,
    private transactionService: TransactionService,
    private dexieService: DexieService,
    private router: Router
  ) {}

  ngOnInit() {
    // 1. Terapkan preferensi Dark Mode dari Local Storage
    const savedDark = localStorage.getItem('simobile_dark_mode') === 'true';
    document.documentElement.classList.toggle('ion-palette-dark', savedDark);

    // 2. Splash screen PWA selama 1.2 detik saat aplikasi dibuka
    setTimeout(() => {
      this.showSplash = false;
    }, 1200);

    // 3. Pantau status koneksi internet
    this.isOnline = this.networkService.getIsOnline();
    this.onlineSub = this.networkService.isOnline$.subscribe((online) => {
      this.isOnline = online;
    });

    // 4. Auto-sinkronisasi saat koneksi kembali menyala
    this.reconnectSub = this.networkService.reconnected$.subscribe(async () => {
      this.syncMessage = 'Koneksi kembali tersambung. Menyinkronkan data dengan server...';
      const ok = await this.productService.syncProductsFromServer();
      await this.transactionService.loadTransactions();
      if (ok) {
        this.syncMessage = 'Sinkronisasi otomatis berhasil! Data produk dan transaksi telah diperbarui.';
      } else {
        this.syncMessage = 'Koneksi tersedia, namun server belum merespons. Menggunakan cache lokal.';
      }
      setTimeout(() => {
        this.syncMessage = '';
      }, 4000);
    });

    // 5. Jika dibuka dalam keadaan offline total dan cache produk kosong, tampilkan halaman fallback
    this.checkInitialOfflineFallback();
  }

  async checkInitialOfflineFallback() {
    if (!this.networkService.getIsOnline()) {
      const cached = await this.dexieService.getAllProducts();
      if (!cached || cached.length === 0) {
        this.router.navigate(['/offline']);
      }
    }
  }

  ngOnDestroy() {
    if (this.onlineSub) {
      this.onlineSub.unsubscribe();
    }
    if (this.reconnectSub) {
      this.reconnectSub.unsubscribe();
    }
  }
}
