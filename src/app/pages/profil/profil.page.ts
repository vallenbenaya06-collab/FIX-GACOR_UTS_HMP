import { Component, OnInit } from '@angular/core';
import { ProductService } from '../../services/product.service';
import { TransactionService } from '../../services/transaction.service';
import { Branch, BranchService } from '../../services/branch.service';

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
    private branchService: BranchService
  ) {}

  ngOnInit() {}

  async ionViewWillEnter() {
    await this.refreshStats();
  }

  async refreshStats() {
    const prodRes = await this.productService.loadProducts();
    const trxRes = await this.transactionService.loadTransactions();
    const branchRes = await this.branchService.loadBranches();

    this.totalProduk = prodRes.products.length;
    this.totalTransaksi = trxRes.transactions.length;
    this.branches = branchRes.branches;
  }
}
