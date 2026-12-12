import { Component, OnInit } from '@angular/core';
import { DexieService } from '../../services/dexie.service';
import { NetworkService } from '../../services/network.service';
import { ProductService } from '../../services/product.service';
import { TransactionService } from '../../services/transaction.service';

@Component({
  selector: 'app-pengaturan',
  templateUrl: './pengaturan.page.html',
  styleUrls: ['./pengaturan.page.scss'],
  standalone: false,
})
export class PengaturanPage implements OnInit {
  private readonly DARK_MODE_KEY = 'simobile_dark_mode';

  isDarkMode: boolean = false;
  isOnline: boolean = true;
  lastSyncProducts: string | null = null;
  cachedCount: number = 0;
  isSyncing: boolean = false;
  syncStatusMessage: string = '';

  constructor(
    private networkService: NetworkService,
    private dexieService: DexieService,
    private productService: ProductService,
    private transactionService: TransactionService
  ) {}

  ngOnInit() {
    this.isDarkMode =
      localStorage.getItem(this.DARK_MODE_KEY) === 'true' ||
      document.documentElement.classList.contains('ion-palette-dark');
  }

  async ionViewWillEnter() {
    await this.refreshInfo();
  }

  async refreshInfo() {
    this.isOnline = this.networkService.getIsOnline();
    this.lastSyncProducts = await this.dexieService.getLastSync('products');
    const cached = await this.dexieService.getAllProducts();
    this.cachedCount = cached ? cached.length : 0;
  }

  toggleDarkMode(event: any) {
    this.isDarkMode = event.detail.checked;
    document.documentElement.classList.toggle('ion-palette-dark', this.isDarkMode);
    localStorage.setItem(this.DARK_MODE_KEY, this.isDarkMode ? 'true' : 'false');
  }

  async syncNow() {
    this.isSyncing = true;
    this.syncStatusMessage = '';
    const ok = await this.productService.syncProductsFromServer();
    await this.transactionService.loadTransactions();
    await this.refreshInfo();
    this.isSyncing = false;
    if (ok) {
      this.syncStatusMessage = 'Sinkronisasi data produk dan transaksi dengan server berhasil.';
    } else {
      this.syncStatusMessage = 'Gagal sinkronisasi. Periksa koneksi internet Anda.';
    }
  }
}
