import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Transaction, TransactionService } from '../../services/transaction.service';
import { DexieService } from '../../services/dexie.service';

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
    private dexieService: DexieService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {}

  ionViewWillEnter() {
    this.refreshTransactions();
  }

  refreshTransactions() {
    this.isLoading = true;
    this.errorMessage = '';
    this.fromCache = false;

    this.transactionService.transactionList().subscribe({
      next: (data: any) => {
        if (!data || data.result === 'error' || data.length === undefined) {
          this.dexieService.getAllTransactions().then((cached: Transaction[]) => {
            if (cached && cached.length > 0) {
              this.transactions = cached;
              this.fromCache = true;
              this.errorMessage = 'Server bermasalah: menampilkan riwayat transaksi terakhir dari cache.';
            } else {
              this.transactions = [];
              this.fromCache = false;
              this.errorMessage = 'Gagal memuat data transaksi dari server dan cache offline masih kosong.';
            }
            this.calculateTotals();
            this.isLoading = false;
            this.cdr.markForCheck();
          });
          return;
        }
        this.transactions = data;
        this.dexieService.saveTransactions(data);
        this.calculateTotals();
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.dexieService.getAllTransactions().then((cached: Transaction[]) => {
          if (cached && cached.length > 0) {
            this.transactions = cached;
            this.fromCache = true;
            this.errorMessage = 'Offline: menampilkan riwayat transaksi terakhir dari cache.';
          } else {
            this.transactions = [];
            this.fromCache = false;
            this.errorMessage = 'Gagal memuat data transaksi dari server dan cache offline masih kosong.';
          }
          this.calculateTotals();
          this.isLoading = false;
          this.cdr.markForCheck();
        });
      },
    });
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
    const normalized = typeof date === 'string' ? date.replace(' ', 'T') : date;
    const d = new Date(normalized);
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
