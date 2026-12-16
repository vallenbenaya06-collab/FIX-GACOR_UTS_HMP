import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AnimationController } from '@ionic/angular';
import { Product, ProductService } from '../../services/product.service';
import { Transaction, TransactionService } from '../../services/transaction.service';
import { CartService } from '../../services/cart.service';
import { DexieService } from '../../services/dexie.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false,
})
export class DashboardPage implements OnInit {
  currentDate: Date = new Date();

  totalProduk: number = 0;
  totalTransaksiHariIni = { count: 0, totalRupiah: 0, totalUntung: 0 };
  produkTerlaris: { nama: string; totalTerjual: number } | null = null;
  criticalStockProducts: Product[] = [];
  totalCartItems: number = 0;

  isLoading: boolean = false;
  fromCache: boolean = false;
  errorMessage: string = '';

  constructor(
    public productService: ProductService,
    private transactionService: TransactionService,
    private cartService: CartService,
    private dexieService: DexieService,
    private animationCtrl: AnimationController,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {}

  ionViewWillEnter() {
    this.totalCartItems = this.cartService.getTotalItemCount();
    this.refreshDashboardData();
  }

  ionViewDidEnter() {
    this.playDashboardAnimation();
  }

  refreshDashboardData() {
    this.isLoading = true;
    this.errorMessage = '';
    this.fromCache = false;
    this.totalCartItems = this.cartService.getTotalItemCount();

    this.productService.productList().subscribe({
      next: (prods: any) => {
        if (!prods || prods.result === 'error' || prods.length === undefined) {
          this.dexieService.getAllProducts().then((cachedProds: Product[]) => {
            if (cachedProds && cachedProds.length > 0) {
              this.fromCache = true;
              this.errorMessage = 'Server bermasalah: menampilkan data terakhir dari IndexedDB.';
              this.applyProducts(cachedProds);
            } else {
              this.errorMessage = 'Gagal memuat data toko dari server.';
            }
            this.isLoading = false;
            this.cdr.markForCheck();
          });
          return;
        }
        this.dexieService.saveProducts(prods);
        this.applyProducts(prods);
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.dexieService.getAllProducts().then((cachedProds: Product[]) => {
          if (cachedProds && cachedProds.length > 0) {
            this.fromCache = true;
            this.errorMessage = 'Mode offline: menampilkan data terakhir dari IndexedDB.';
            this.applyProducts(cachedProds);
          } else {
            this.errorMessage = 'Gagal memuat data toko dari server.';
          }
          this.isLoading = false;
          this.cdr.markForCheck();
        });
      },
    });

    this.transactionService.transactionList().subscribe({
      next: (trxs: any) => {
        if (!trxs || trxs.result === 'error' || trxs.length === undefined) {
          this.dexieService.getAllTransactions().then((cachedTrxs: Transaction[]) => {
            if (cachedTrxs && cachedTrxs.length > 0) {
              this.applyTransactions(cachedTrxs);
              if (!this.errorMessage) {
                this.errorMessage = 'Server bermasalah: menampilkan ringkasan transaksi dari cache.';
              }
            } else if (!this.errorMessage) {
              this.errorMessage = 'Gagal memuat riwayat transaksi dari server.';
            }
            this.cdr.markForCheck();
          });
          return;
        }
        this.dexieService.saveTransactions(trxs);
        this.applyTransactions(trxs);
        this.cdr.markForCheck();
      },
      error: () => {
        this.dexieService.getAllTransactions().then((cachedTrxs: Transaction[]) => {
          if (cachedTrxs && cachedTrxs.length > 0) {
            this.applyTransactions(cachedTrxs);
            if (!this.errorMessage) {
              this.errorMessage = 'Mode offline: menampilkan ringkasan transaksi dari IndexedDB.';
            }
          } else if (!this.errorMessage) {
            this.errorMessage = 'Gagal memuat riwayat transaksi dari server.';
          }
          this.cdr.markForCheck();
        });
      },
    });
  }

  applyProducts(prods: Product[]) {
    this.totalProduk = prods.length;
    const critical: Product[] = [];
    for (let i = 0; i < prods.length; i++) {
      if (prods[i].stok <= 5) {
        critical.push(prods[i]);
      }
    }
    this.criticalStockProducts = critical;
  }

  applyTransactions(trxs: Transaction[]) {
    this.totalTransaksiHariIni = this.transactionService.getTotalTransaksiHariIni(trxs);
    this.produkTerlaris = this.transactionService.getProdukTerlaris(trxs);
  }

  today_ind(): string {
    const dH = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const dB = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
    ];
    const d = dH[this.currentDate.getDay()];
    const m = dB[this.currentDate.getMonth()];
    return `${d}, ${this.currentDate.getDate()} ${m} ${this.currentDate.getFullYear()}`;
  }

  playDashboardAnimation() {
    const cardEl = document.querySelector('#dashboardHeaderCard') as HTMLElement;
    if (cardEl) {
      const animation = this.animationCtrl
        .create()
        .addElement(cardEl)
        .duration(600)
        .easing('ease-out')
        .fromTo('opacity', '0', '1')
        .fromTo('transform', 'translateY(15px)', 'translateY(0px)');
      animation.play();
    }
  }

  formatRupiah(amount: number): string {
    return 'Rp ' + (amount || 0);
  }
}
