import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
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
  lastSync: string = '';
  statusMessage: string = '';
  isChecking: boolean = false;

  constructor(
    private dexieService: DexieService,
    private networkService: NetworkService,
    private productService: ProductService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {}

  ionViewWillEnter() {
    this.checkStatus();
  }

  checkStatus() {
    this.isOnline = this.networkService.getIsOnline();
    this.lastSync = this.dexieService.getLastSync();
    this.dexieService.getAllProducts().then((cached) => {
      this.cachedProductCount = cached ? cached.length : 0;
      this.cdr.markForCheck();
    });
  }

  tryReconnect() {
    this.isChecking = true;
    this.statusMessage = '';
    this.checkStatus();

    if (this.isOnline) {
      this.productService.productList().subscribe({
        next: (prods: any) => {
          this.dexieService.saveProducts(prods);
          this.isChecking = false;
          this.router.navigate(['/tabs/dashboard']);
          this.cdr.markForCheck();
        },
        error: () => {
          this.isChecking = false;
          this.statusMessage = 'Perangkat terhubung ke jaringan, namun server API belum merespons.';
          this.cdr.markForCheck();
        },
      });
    } else {
      this.isChecking = false;
      this.statusMessage = 'Perangkat masih offline. Periksa koneksi WiFi atau data seluler Anda.';
      this.cdr.markForCheck();
    }
  }
}
