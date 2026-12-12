import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Transaction, TransactionService } from '../../services/transaction.service';

@Component({
  selector: 'app-transaksi',
  templateUrl: './transaksi.page.html',
  styleUrls: ['./transaksi.page.scss'],
  standalone: false,
})
export class TransaksiPage implements OnInit {
  transactions: Transaction[] = [];
  totalOmzet: number = 0;
  totalUntung: number = 0;

  isLoading: boolean = false;
  fromCache: boolean = false;
  errorMessage: string = '';

  constructor(
    private transactionService: TransactionService,
    private router: Router
  ) {}

  ngOnInit() {}

  async ionViewWillEnter() {
    await this.refreshTransactions();
  }

  async handleRefresh(event: any) {
    await this.refreshTransactions();
    event.target.complete();
  }

  async refreshTransactions() {
    this.isLoading = true;
    this.errorMessage = '';

    const res = await this.transactionService.loadTransactions();
    this.transactions = res.transactions;
    this.fromCache = res.fromCache;
    this.errorMessage = res.errorMessage;
    this.calculateTotals();

    this.isLoading = false;
  }

  calculateTotals() {
    let omzet = 0;
    let untung = 0;
    for (let i = 0; i < this.transactions.length; i++) {
      omzet += Number(this.transactions[i].totalBayar || 0);
      if (this.transactions[i].totalUntung) {
        untung += Number(this.transactions[i].totalUntung);
      }
    }
    this.totalOmzet = omzet;
    this.totalUntung = untung;
  }

  goToDetail(trxId: string) {
    this.router.navigate(['/detail-transaksi', trxId]);
  }

  formatDate(date: any): string {
    const d = new Date(date);
    const daftarHari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const daftarBulan = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
    ];
    return daftarHari[d.getDay()] + ', ' + d.getDate() + ' ' + daftarBulan[d.getMonth()] + ' ' + d.getFullYear();
  }

  formatRupiah(amount: number): string {
    return 'Rp ' + (amount || 0);
  }
}
