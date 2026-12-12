import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { DexieService } from './dexie.service';
import { NetworkService } from './network.service';

export interface Product {
  id: number;
  nama: string;
  kategori: string;
  hargaBeli: number;
  hargaJual: number;
  stok: number;
  foto: string;
  deskripsi: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  public readonly DEFAULT_IMAGE =
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80';

  public products: Product[] = [];

  constructor(
    private http: HttpClient,
    private dexieService: DexieService,
    private networkService: NetworkService
  ) {}

  getProducts(): Product[] {
    return this.products;
  }

  getProductsFromApi(): Observable<Product[]> {
    return this.http.get<Product[]>(environment.apiBaseUrl + '/products.php');
  }

  async loadProducts(): Promise<{
    products: Product[];
    fromCache: boolean;
    errorMessage: string;
    lastSync: string | null;
  }> {
    if (this.networkService.getIsOnline()) {
      try {
        const res = await firstValueFrom(this.getProductsFromApi());
        if (Array.isArray(res)) {
          this.products = res;
          await this.dexieService.saveProducts(res);
          const lastSync = await this.dexieService.getLastSync('products');
          return {
            products: res,
            fromCache: false,
            errorMessage: '',
            lastSync: lastSync,
          };
        }
      } catch (err) {
        console.warn('Gagal mengambil data produk dari API:', err);
      }
    }

    const cached = await this.dexieService.getAllProducts();
    const lastSync = await this.dexieService.getLastSync('products');
    if (cached && cached.length > 0) {
      this.products = cached;
      return {
        products: cached,
        fromCache: true,
        errorMessage: 'Koneksi terputus / server tidak terjangkau. Menampilkan cache offline terakhir.',
        lastSync: lastSync,
      };
    }

    this.products = [];
    return {
      products: [],
      fromCache: false,
      errorMessage: 'Gagal memuat data produk dari server dan belum ada data tersimpan di IndexedDB.',
      lastSync: lastSync,
    };
  }

  async syncProductsFromServer(): Promise<boolean> {
    if (!this.networkService.getIsOnline()) {
      return false;
    }
    try {
      const res = await firstValueFrom(this.getProductsFromApi());
      if (Array.isArray(res)) {
        this.products = res;
        await this.dexieService.saveProducts(res);
        return true;
      }
    } catch (err) {
      console.warn('Auto-sync produk gagal:', err);
    }
    return false;
  }

  async loadProductById(id: number): Promise<{
    product?: Product;
    fromCache: boolean;
    errorMessage: string;
  }> {
    if (this.networkService.getIsOnline()) {
      try {
        const res: any = await firstValueFrom(
          this.http.get(environment.apiBaseUrl + '/product_detail.php?id=' + id)
        );
        if (res && res.id) {
          return { product: res as Product, fromCache: false, errorMessage: '' };
        }
        if (res && res.result === 'error') {
          return { product: undefined, fromCache: false, errorMessage: res.message };
        }
      } catch (err) {
        console.warn('Gagal memuat detail produk dari API:', err);
      }
    }

    const cached = await this.dexieService.getProductById(id);
    if (cached) {
      return {
        product: cached,
        fromCache: true,
        errorMessage: 'Menampilkan detail produk dari cache offline IndexedDB.',
      };
    }

    return {
      product: undefined,
      fromCache: false,
      errorMessage: 'Produk tidak ditemukan atau perangkat sedang offline.',
    };
  }

  addProduct(newProduct: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('nama', newProduct.nama);
    body.set('kategori', newProduct.kategori);
    body.set('hargaBeli', String(Number(newProduct.hargaBeli)));
    body.set('hargaJual', String(Number(newProduct.hargaJual)));
    body.set('stok', String(Number(newProduct.stok)));
    body.set('foto', newProduct.foto ? newProduct.foto.trim() : '');
    body.set('deskripsi', newProduct.deskripsi ? newProduct.deskripsi.trim() : '');
    return this.http.post(environment.apiBaseUrl + '/new_product.php', body.toString(), { headers });
  }

  updateProduct(id: number, updatedData: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('id', String(id));
    body.set('nama', updatedData.nama);
    body.set('kategori', updatedData.kategori);
    body.set('hargaBeli', String(Number(updatedData.hargaBeli)));
    body.set('hargaJual', String(Number(updatedData.hargaJual)));
    body.set('stok', String(Number(updatedData.stok)));
    body.set('foto', updatedData.foto ? updatedData.foto.trim() : '');
    body.set('deskripsi', updatedData.deskripsi ? updatedData.deskripsi.trim() : '');
    return this.http.post(environment.apiBaseUrl + '/update_product.php', body.toString(), { headers });
  }

  deleteProduct(id: number): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('id', String(id));
    return this.http.post(environment.apiBaseUrl + '/delete_product.php', body.toString(), { headers });
  }

  uploadImage(name: string, base64: string): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('name', name);
    body.set('base64', base64);
    return this.http.post(environment.apiBaseUrl + '/upload_image.php', body.toString(), { headers });
  }

  getTotalProductCount(): number {
    return this.products.length;
  }

  getCategories(list?: Product[]): string[] {
    const source = list || this.products;
    const categories: string[] = ['Semua'];
    for (let i = 0; i < source.length; i++) {
      const kat = source[i].kategori;
      if (!categories.includes(kat)) {
        categories.push(kat);
      }
    }
    return categories;
  }
}
