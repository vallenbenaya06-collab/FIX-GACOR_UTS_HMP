import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DexieService } from '../../services/dexie.service';
import { NetworkService } from '../../services/network.service';
import { ProductService } from '../../services/product.service';
import { TransactionService } from '../../services/transaction.service';
import { BranchService } from '../../services/branch.service';

@Component({
  selector: 'app-pengaturan',
  templateUrl: './pengaturan.page.html',
  styleUrls: ['./pengaturan.page.scss'],
  standalone: false,
})
export class PengaturanPage implements OnInit {
  private DARK_MODE_KEY = 'simobile_dark_mode';

  isDarkMode: boolean = false;
  isOnline: boolean = true;
  lastSyncProducts: string = '';
  cachedCount: number = 0;
  isSyncing: boolean = false;
  syncStatusMessage: string = '';

  constructor(
    private networkService: NetworkService,
    private dexieService: DexieService,
    private productService: ProductService,
    private transactionService: TransactionService,
    private branchService: BranchService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.isDarkMode =
      localStorage.getItem(this.DARK_MODE_KEY) === 'true' ||
      document.documentElement.classList.contains('ion-palette-dark');
  }

  ionViewWillEnter() {
    this.refreshInfo();
  }

  refreshInfo() {
    this.isOnline = this.networkService.getIsOnline();
    this.lastSyncProducts = this.dexieService.getLastSync();
    this.dexieService.getAllProducts().then((cached) => {
      this.cachedCount = cached ? cached.length : 0;
      this.cdr.markForCheck();
    });
  }

  toggleDarkMode(event: any) {
    this.isDarkMode = event.detail.checked;
    document.documentElement.classList.toggle('ion-palette-dark', this.isDarkMode);
    localStorage.setItem(this.DARK_MODE_KEY, this.isDarkMode ? 'true' : 'false');
  }

  syncNow() {
    this.isSyncing = true;
    this.syncStatusMessage = '';

    this.productService.productList().subscribe({
      next: (prods: any) => {
        if (!prods || prods.result === 'error' || prods.length === undefined) {
          this.isSyncing = false;
          this.syncStatusMessage = 'Server API sedang bermasalah saat mengambil data produk.';
          this.refreshInfo();
          this.cdr.markForCheck();
          return;
        }
        this.dexieService.saveProducts(prods).then(() => {
          this.branchService.branchList().subscribe({
            next: (branches: any) => {
              if (branches && branches.result !== 'error' && branches.length > 0) {
                this.dexieService.saveBranches(branches);
              }
            },
            error: () => {},
          });
          this.transactionService.transactionList().subscribe({
            next: (trxs: any) => {
              if (trxs && trxs.result !== 'error' && trxs.length !== undefined) {
                this.dexieService.saveTransactions(trxs).then(() => {
                  this.isSyncing = false;
                  this.syncStatusMessage = 'Sinkronisasi data produk dan transaksi dengan server berhasil.';
                  this.refreshInfo();
                  this.cdr.markForCheck();
                });
              } else {
                this.isSyncing = false;
                this.syncStatusMessage = 'Produk tersinkron, namun data transaksi gagal dimuat.';
                this.refreshInfo();
                this.cdr.markForCheck();
              }
            },
            error: () => {
              this.isSyncing = false;
              this.syncStatusMessage = 'Produk tersinkron, namun gagal memuat transaksi terbaru.';
              this.refreshInfo();
              this.cdr.markForCheck();
            },
          });
        });
      },
      error: () => {
        this.isSyncing = false;
        this.syncStatusMessage = 'Gagal sinkronisasi. Periksa koneksi internet Anda.';
        this.refreshInfo();
        this.cdr.markForCheck();
      },
    });
  }
}
