import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ProductService } from '../../services/product.service';
import { TransactionService } from '../../services/transaction.service';
import { Branch, BranchService } from '../../services/branch.service';
import { DexieService } from '../../services/dexie.service';

@Component({
  selector: 'app-profil',
  templateUrl: './profil.page.html',
  styleUrls: ['./profil.page.scss'],
  standalone: false,
})
export class ProfilPage implements OnInit {
  totalProduk: number = 0;
  totalTransaksi: number = 0;
  branches: Branch[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private productService: ProductService,
    private transactionService: TransactionService,
    private branchService: BranchService,
    private dexieService: DexieService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {}

  ionViewWillEnter() {
    this.refreshStats();
  }

  refreshStats() {
    this.isLoading = true;
    this.errorMessage = '';
    let pending = 3;
    const doneOne = () => {
      pending--;
      if (pending <= 0) {
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    };

    this.productService.productList().subscribe({
      next: (prods: any) => {
        if (!prods || prods.result === 'error' || prods.length === undefined) {
          this.dexieService.getAllProducts().then((cached) => {
            this.totalProduk = cached.length;
            this.errorMessage = 'Gagal terhubung ke server, menampilkan statistik dari cache offline.';
            doneOne();
          });
          return;
        }
        this.totalProduk = prods.length;
        doneOne();
      },
      error: () => {
        this.dexieService.getAllProducts().then((cached) => {
          this.totalProduk = cached.length;
          this.errorMessage = 'Perangkat sedang offline, menampilkan statistik dari cache IndexedDB.';
          doneOne();
        });
      },
    });

    this.transactionService.transactionList().subscribe({
      next: (trxs: any) => {
        if (!trxs || trxs.result === 'error' || trxs.length === undefined) {
          this.dexieService.getAllTransactions().then((cached) => {
            this.totalTransaksi = cached.length;
            doneOne();
          });
          return;
        }
        this.totalTransaksi = trxs.length;
        doneOne();
      },
      error: () => {
        this.dexieService.getAllTransactions().then((cached) => {
          this.totalTransaksi = cached.length;
          doneOne();
        });
      },
    });

    this.branchService.branchList().subscribe({
      next: (data: any) => {
        if (data && data.result !== 'error' && data.length > 0) {
          this.branches = data;
        } else {
          this.branches = this.branchService.DEFAULT_BRANCHES;
        }
        doneOne();
      },
      error: () => {
        this.dexieService.getAllBranches().then((cached: Branch[]) => {
          this.branches = (cached && cached.length > 0) ? cached : this.branchService.DEFAULT_BRANCHES;
          doneOne();
        });
      },
    });
  }
}
