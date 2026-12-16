import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { NetworkService } from './services/network.service';
import { ProductService } from './services/product.service';
import { TransactionService } from './services/transaction.service';
import { DexieService } from './services/dexie.service';
import { BranchService } from './services/branch.service';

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
    private branchService: BranchService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    defineCustomElements(window);
  }

  syncBranchesCache() {
    this.branchService.branchList().subscribe({
      next: (branches: any) => {
        if (branches && branches.result !== 'error' && branches.length > 0) {
          this.dexieService.saveBranches(branches);
        }
      },
      error: () => {
      },
    });
  }

  ngOnInit() {
    // load dark mode
    const savedDark = localStorage.getItem('simobile_dark_mode') === 'true';
    document.documentElement.classList.toggle('ion-palette-dark', savedDark);

    // timer splash
    setTimeout(() => {
      this.showSplash = false;
      this.cdr.markForCheck();
    }, 1200);

    // pantau koneksi
    this.isOnline = this.networkService.getIsOnline();
    this.networkService.onStatusChange((online: boolean) => {
      this.isOnline = online;
      this.cdr.markForCheck();
    });

    if (this.isOnline) {
      this.syncBranchesCache();
    }

    // sync saat online
    this.networkService.onReconnect(() => {
      this.syncMessage = 'Koneksi kembali tersambung. Menyinkronkan data dengan server...';
      this.cdr.markForCheck();
      this.syncBranchesCache();

      this.productService.productList().subscribe({
        next: (prods: any) => {
          if (!prods || prods.result === 'error' || prods.length === undefined) {
            this.syncMessage = 'Koneksi tersedia, namun server belum merespons. Menggunakan cache lokal.';
            this.cdr.markForCheck();
            setTimeout(() => {
              this.syncMessage = '';
              this.cdr.markForCheck();
            }, 4000);
            return;
          }
          this.dexieService.saveProducts(prods).then(() => {
            this.transactionService.transactionList().subscribe({
              next: (trxs: any) => {
                if (trxs && trxs.result !== 'error' && trxs.length !== undefined) {
                  this.dexieService.saveTransactions(trxs).then(() => {
                    this.syncMessage = 'Sinkronisasi otomatis berhasil! Data produk dan transaksi telah diperbarui.';
                    this.cdr.markForCheck();
                  });
                } else {
                  this.syncMessage = 'Sinkronisasi produk berhasil.';
                  this.cdr.markForCheck();
                }
                setTimeout(() => {
                  this.syncMessage = '';
                  this.cdr.markForCheck();
                }, 4000);
              },
              error: () => {
                this.syncMessage = 'Sinkronisasi produk berhasil, transaksi menunggu koneksi.';
                this.cdr.markForCheck();
                setTimeout(() => {
                  this.syncMessage = '';
                  this.cdr.markForCheck();
                }, 4000);
              },
            });
          });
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

    // cek offline awal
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
