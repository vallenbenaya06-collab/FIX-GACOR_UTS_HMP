import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CartItem, CartService } from '../../services/cart.service';
import { TransactionService } from '../../services/transaction.service';
import { Branch, BranchService } from '../../services/branch.service';
import { DexieService } from '../../services/dexie.service';

@Component({
  selector: 'app-keranjang',
  templateUrl: './keranjang.page.html',
  styleUrls: ['./keranjang.page.scss'],
  standalone: false,
})
export class KeranjangPage implements OnInit {
  cartItems: CartItem[] = [];
  branches: Branch[] = [];

  metodePembayaran: string = 'Tunai';
  selectedBranchId: number = 1;
  pelangganNama: string = '';
  pelangganTelepon: string = '';
  pelangganAlamat: string = '';
  catatanTransaksi: string = '';

  totalBelanja: number = 0;
  totalItemsCount: number = 0;
  isSubmitting: boolean = false;
  isLoadingBranches: boolean = false;
  branchErrorMessage: string = '';

  isAlertOpen: boolean = false;
  alertHeader: string = '';
  alertMessage: string = '';
  public alertButtons: string[] = ['OK'];

  constructor(
    public cartService: CartService,
    private transactionService: TransactionService,
    private branchService: BranchService,
    private dexieService: DexieService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const prefs = this.cartService.getCheckoutPrefs();
    this.metodePembayaran = prefs.metodePembayaran;
    this.selectedBranchId = prefs.branchId;
    this.refreshCart();
  }

  ionViewWillEnter() {
    this.refreshCart();
    this.loadBranches();
  }

  loadBranches() {
    this.isLoadingBranches = true;
    this.branchErrorMessage = '';
    this.branchService.branchList().subscribe({
      next: (data: any) => {
        if (data && data.result !== 'error' && data.length > 0) {
          this.branches = data;
          this.dexieService.saveBranches(data);
        } else {
          this.branches = this.branchService.DEFAULT_BRANCHES;
          this.branchErrorMessage = 'Gagal memuat cabang dari server. Menggunakan daftar cabang bawaan.';
        }
        this.isLoadingBranches = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.dexieService.getAllBranches().then((cached: Branch[]) => {
          if (cached && cached.length > 0) {
            this.branches = cached;
            this.branchErrorMessage = 'Mode offline: cabang dimuat dari cache lokal.';
          } else {
            this.branches = this.branchService.DEFAULT_BRANCHES;
            this.branchErrorMessage = 'Mode offline: menggunakan daftar cabang bawaan.';
          }
          this.isLoadingBranches = false;
          this.cdr.markForCheck();
        });
      },
    });
  }

  refreshCart() {
    this.cartItems = this.cartService.getCart();
    this.totalBelanja = this.cartService.getTotalBelanja();
    this.totalItemsCount = this.cartService.getTotalItemCount();
  }

  onPreferenceChange() {
    this.cartService.saveCheckoutPrefs(this.metodePembayaran, this.selectedBranchId);
  }

  incrementQty(item: CartItem) {
    if (item.kuantitas >= item.product.stok) {
      this.alertHeader = 'Stok Terbatas';
      this.alertMessage = 'Maksimal stok tersedia hanya ' + item.product.stok + ' unit!';
      this.isAlertOpen = true;
      return;
    }
    this.cartService.updateQuantity(item.product.id, item.kuantitas + 1, item.product.stok);
    this.refreshCart();
  }

  decrementQty(item: CartItem) {
    if (item.kuantitas <= 1) {
      this.cartService.removeFromCart(item.product.id);
      this.refreshCart();
    } else {
      this.cartService.updateQuantity(item.product.id, item.kuantitas - 1, item.product.stok);
      this.refreshCart();
    }
  }

  removeItemSliding(productId: number) {
    this.cartService.removeFromCart(productId);
    this.refreshCart();
  }

  clearAllCart() {
    if (this.cartItems.length === 0) return;
    this.cartService.clearCart();
    this.refreshCart();
    this.alertHeader = 'Keranjang Dikosongkan';
    this.alertMessage = 'Semua barang di keranjang telah berhasil dihapus.';
    this.isAlertOpen = true;
  }

  konfirmasiTransaksi() {
    if (this.cartItems.length === 0) {
      this.alertHeader = 'Keranjang Kosong';
      this.alertMessage = 'Keranjang belanja masih kosong!';
      this.isAlertOpen = true;
      return;
    }

    this.cartService.saveCheckoutPrefs(this.metodePembayaran, this.selectedBranchId);
    this.isSubmitting = true;

    this.transactionService
      .checkout(
        this.cartItems,
        this.metodePembayaran,
        this.catatanTransaksi,
        {
          nama: this.pelangganNama.trim() || 'Pelanggan Umum',
          telepon: this.pelangganTelepon.trim() || '-',
          alamat: this.pelangganAlamat.trim() || 'Surabaya',
        },
        this.selectedBranchId
      )
      .subscribe({
        next: (res: any) => {
          this.isSubmitting = false;
          if (res && res.result === 'success' && res.transaction) {
            this.cartService.clearCart();
            this.refreshCart();
            this.pelangganNama = '';
            this.pelangganTelepon = '';
            this.pelangganAlamat = '';
            this.catatanTransaksi = '';

            this.alertHeader = 'Transaksi Berhasil';
            this.alertMessage = 'Transaksi tersimpan ke server dengan No. Nota: ' + res.transaction.id;
            this.isAlertOpen = true;
          } else {
            this.alertHeader = 'Gagal Checkout';
            this.alertMessage = (res && res.message) ? res.message : 'Gagal memproses transaksi di server.';
            this.isAlertOpen = true;
          }
          this.cdr.markForCheck();
        },
        error: () => {
          this.isSubmitting = false;
          this.alertHeader = 'Koneksi Gagal';
          this.alertMessage =
            'Tidak dapat mengirim transaksi ke server. Data keranjang tetap aman tersimpan di Local Storage.';
          this.isAlertOpen = true;
          this.cdr.markForCheck();
        },
      });
  }

  onAlertDismiss() {
    this.isAlertOpen = false;
    if (this.alertHeader === 'Transaksi Berhasil') {
      this.router.navigate(['/tabs/transaksi']);
    }
  }

  formatRupiah(amount: number): string {
    return 'Rp ' + (amount || 0);
  }
}
