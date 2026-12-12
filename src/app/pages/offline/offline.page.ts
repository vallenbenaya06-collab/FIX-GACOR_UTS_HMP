import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DexieService } from '../../services/dexie.service';
import { NetworkService } from '../../services/network.service';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-offline',
  templateUrl: './offline.page.html',
  styleUrls: ['./offline.page.scss'],
  standalone: false,
})
export class OfflinePage implements OnInit {
  isOnline: boolean = false;
  cachedProductCount: number = 0;
  lastSync: string | null = null;
  statusMessage: string = '';
  isChecking: boolean = false;

  constructor(
    private dexieService: DexieService,
    private networkService: NetworkService,
    private productService: ProductService,
    private router: Router
  ) {}

  ngOnInit() {}

  async ionViewWillEnter() {
    await this.checkStatus();
  }

  async checkStatus() {
    this.isOnline = this.networkService.getIsOnline();
    const cached = await this.dexieService.getAllProducts();
    this.cachedProductCount = cached ? cached.length : 0;
    this.lastSync = await this.dexieService.getLastSync('products');
  }

  async tryReconnect() {
    this.isChecking = true;
    this.statusMessage = '';
    await this.checkStatus();

    if (this.isOnline) {
      const ok = await this.productService.syncProductsFromServer();
      this.isChecking = false;
      if (ok) {
        this.router.navigate(['/tabs/dashboard']);
        return;
      } else {
        this.statusMessage = 'Perangkat terhubung ke jaringan, namun server API belum merespons.';
      }
    } else {
      this.isChecking = false;
      this.statusMessage = 'Perangkat masih offline. Periksa koneksi WiFi atau data seluler Anda.';
    }
  }
}
