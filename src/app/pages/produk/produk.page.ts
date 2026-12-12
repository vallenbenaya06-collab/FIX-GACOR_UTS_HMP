import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Product, ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { NetworkService } from '../../services/network.service';

@Component({
  selector: 'app-produk',
  templateUrl: './produk.page.html',
  styleUrls: ['./produk.page.scss'],
  standalone: false,
})
export class ProdukPage implements OnInit, OnDestroy {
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
  lastSync: string | null = null;

  isAlertOpen: boolean = false;
  alertMessage: string = '';
  public alertButtons: string[] = ['OK'];

  private reconnectSub?: Subscription;

  constructor(
    public productService: ProductService,
    private cartService: CartService,
    private networkService: NetworkService,
    private router: Router
  ) {}

  ngOnInit() {
    this.defaultImage = this.productService.DEFAULT_IMAGE;
    this.reconnectSub = this.networkService.reconnected$.subscribe(() => {
      this.loadProductsFromService();
    });
  }

  async ionViewWillEnter() {
    this.totalCartItems = this.cartService.getTotalItemCount();
    await this.loadProductsFromService();
  }

  ngOnDestroy() {
    if (this.reconnectSub) {
      this.reconnectSub.unsubscribe();
    }
  }

  async handleRefresh(event: any) {
    await this.loadProductsFromService();
    event.target.complete();
  }

  async loadProductsFromService() {
    this.isLoading = true;
    this.errorMessage = '';

    const res = await this.productService.loadProducts();
    this.allProducts = res.products;
    this.fromCache = res.fromCache;
    this.errorMessage = res.errorMessage;
    this.lastSync = res.lastSync;

    this.refreshCategories();
    this.filterProduk();
    this.isLoading = false;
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
