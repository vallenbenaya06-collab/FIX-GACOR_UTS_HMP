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
    this.productService.productList().subscribe({
      next: (prods: any[]) => {
        this.totalProduk = prods.length;
        this.cdr.markForCheck();
      },
      error: () => {
        this.dexieService.getAllProducts().then((cached) => {
          this.totalProduk = cached.length;
          this.cdr.markForCheck();
        });
      },
    });

    this.transactionService.transactionList().subscribe({
      next: (trxs: any[]) => {
        this.totalTransaksi = trxs.length;
        this.cdr.markForCheck();
      },
      error: () => {
        this.dexieService.getAllTransactions().then((cached) => {
          this.totalTransaksi = cached.length;
          this.cdr.markForCheck();
        });
      },
    });

    this.branchService.branchList().subscribe({
      next: (data: Branch[]) => {
        this.branches = (data && data.length > 0) ? data : this.branchService.DEFAULT_BRANCHES;
        this.cdr.markForCheck();
      },
      error: () => {
        this.dexieService.getAllBranches().then((cached: Branch[]) => {
          this.branches = (cached && cached.length > 0) ? cached : this.branchService.DEFAULT_BRANCHES;
          this.cdr.markForCheck();
        });
      },
    });
  }
}
