import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Product, ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { NetworkService } from '../../services/network.service';
import { DexieService } from '../../services/dexie.service';

@Component({
  selector: 'app-produk',
  templateUrl: './produk.page.html',
  styleUrls: ['./produk.page.scss'],
  standalone: false,
})
export class ProdukPage implements OnInit {
  searchQuery: string = '';
  selectedCategory: string = 'Semua';
  categories: string[] = [];
  allProducts: Product[] = [];
  filteredProducts: Product[] = [];
  totalCartItems: number = 0;
  defaultImage: string = '';

  isLoading: boolean = false;
  fromCache: boolean = false;
  errorMessage: string = '';
  lastSync: string = '';

  isAlertOpen: boolean = false;
  alertMessage: string = '';
  public alertButtons: string[] = ['OK'];

  constructor(
    public productService: ProductService,
    private cartService: CartService,
    private networkService: NetworkService,
    private dexieService: DexieService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.defaultImage = this.productService.DEFAULT_IMAGE;
    this.networkService.onReconnect(() => {
      this.loadProductsFromService();
    });
  }

  ionViewWillEnter() {
    this.totalCartItems = this.cartService.getTotalItemCount();
    this.loadProductsFromService();
  }

  loadProductsFromService() {
    this.isLoading = true;
    this.errorMessage = '';
    this.fromCache = false;

    this.productService.productList().subscribe({
      next: (data: any) => {
        if (!data || data.result === 'error' || data.length === undefined) {
          this.loadFromOfflineCache();
          return;
        }
        this.allProducts = data;
        this.dexieService.saveProducts(data);
        this.lastSync = this.dexieService.getLastSync();
        this.refreshCategories();
        this.filterProduk();
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loadFromOfflineCache();
      },
    });
  }

  loadFromOfflineCache() {
    this.dexieService.getAllProducts().then((cached: Product[]) => {
      this.lastSync = this.dexieService.getLastSync();
      if (cached && cached.length > 0) {
        this.allProducts = cached;
        this.fromCache = true;
        this.errorMessage = 'Koneksi terputus / server tidak terjangkau. Menampilkan cache offline terakhir.';
      } else {
        this.allProducts = [];
        this.fromCache = false;
        this.errorMessage = 'Gagal memuat data produk dari server dan belum ada data tersimpan di IndexedDB.';
      }
      this.refreshCategories();
      this.filterProduk();
      this.isLoading = false;
      this.cdr.markForCheck();
    });
  }

  refreshCategories() {
    this.categories = this.productService.getCategories(this.allProducts);
  }

  filterProduk() {
    let list = this.allProducts;

    if (this.selectedCategory && this.selectedCategory !== 'Semua') {
      const tempList: Product[] = [];
      for (let i = 0; i < list.length; i++) {
        if (list[i].kategori === this.selectedCategory) {
          tempList.push(list[i]);
        }
      }
      list = tempList;
    }

    if (this.searchQuery && this.searchQuery.trim() !== '') {
      const q = this.searchQuery.toLowerCase().trim();
      const tempList: Product[] = [];
      for (let i = 0; i < list.length; i++) {
        const nama = list[i].nama.toLowerCase();
        const kat = list[i].kategori.toLowerCase();
        if (nama.includes(q) || kat.includes(q)) {
          tempList.push(list[i]);
        }
      }
      list = tempList;
    }

    this.filteredProducts = list;
  }

  resetPencarian() {
    this.searchQuery = '';
    this.selectedCategory = 'Semua';
    this.filterProduk();
  }

  addToCart(product: Product, event: Event) {
    event.stopPropagation();

    if (product.stok <= 0) {
      this.alertMessage = 'Maaf, stok barang ini sedang habis!';
      this.isAlertOpen = true;
      return;
    }

    const res = this.cartService.addToCart(product, 1);
    this.totalCartItems = this.cartService.getTotalItemCount();

    this.alertMessage = res.message;
    this.isAlertOpen = true;
  }

  goToDetail(productId: number) {
    this.router.navigate(['/detail-produk', productId]);
  }

  formatRupiah(amount: number): string {
    return 'Rp ' + (amount || 0);
  }
}
