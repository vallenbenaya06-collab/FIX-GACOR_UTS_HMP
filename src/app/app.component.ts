import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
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
export class AppComponent implements OnInit {
  showSplash: boolean = true;
  isOnline: boolean = true;
  syncMessage: string = '';

  constructor(
    private networkService: NetworkService,
    private productService: ProductService,
    private transactionService: TransactionService,
    private dexieService: DexieService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    defineCustomElements(window);
  }

  ngOnInit() {
    // 1. Terapkan preferensi Dark Mode dari Local Storage
    const savedDark = localStorage.getItem('simobile_dark_mode') === 'true';
    document.documentElement.classList.toggle('ion-palette-dark', savedDark);

    // 2. Splash screen PWA selama 1.2 detik saat aplikasi dibuka
    setTimeout(() => {
      this.showSplash = false;
      this.cdr.markForCheck();
    }, 1200);

    // 3. Pantau status koneksi internet
    this.isOnline = this.networkService.getIsOnline();
    this.networkService.onStatusChange((online: boolean) => {
      this.isOnline = online;
      this.cdr.markForCheck();
    });

    // 4. Auto-sinkronisasi saat koneksi kembali menyala
    this.networkService.onReconnect(() => {
      this.syncMessage = 'Koneksi kembali tersambung. Menyinkronkan data dengan server...';
      this.cdr.markForCheck();

      this.productService.productList().subscribe({
        next: (prods: any) => {
          this.dexieService.saveProducts(prods);
          this.transactionService.transactionList().subscribe({
            next: (trxs: any) => {
              this.dexieService.saveTransactions(trxs);
            },
          });
          this.syncMessage = 'Sinkronisasi otomatis berhasil! Data produk dan transaksi telah diperbarui.';
          this.cdr.markForCheck();
          setTimeout(() => {
            this.syncMessage = '';
            this.cdr.markForCheck();
          }, 4000);
        },
        error: () => {
          this.syncMessage = 'Koneksi tersedia, namun server belum merespons. Menggunakan cache lokal.';
          this.cdr.markForCheck();
          setTimeout(() => {
            this.syncMessage = '';
            this.cdr.markForCheck();
          }, 4000);
        },
      });
    });

    // 5. Jika dibuka dalam keadaan offline total dan cache produk kosong, tampilkan halaman fallback
    this.checkInitialOfflineFallback();
  }

  checkInitialOfflineFallback() {
    if (!this.networkService.getIsOnline()) {
      this.dexieService.getAllProducts().then((cached) => {
        if (!cached || cached.length === 0) {
          this.router.navigate(['/offline']);
        }
      });
    }
  }
}
