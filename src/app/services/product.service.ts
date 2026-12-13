import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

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
  public DEFAULT_IMAGE =
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80';

  constructor(private http: HttpClient) {}

  productList(): Observable<any> {
    return this.http.get(environment.apiBaseUrl + '/products.php');
  }

  productDetail(id: number): Observable<any> {
    return this.http.get(environment.apiBaseUrl + '/product_detail.php?id=' + id);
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

  getCategories(list: Product[]): string[] {
    const categories: string[] = ['Semua'];
    for (let i = 0; i < list.length; i++) {
      const kat = list[i].kategori;
      if (!categories.includes(kat)) {
        categories.push(kat);
      }
    }
    return categories;
  }
}
