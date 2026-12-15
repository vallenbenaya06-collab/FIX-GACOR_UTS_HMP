import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Transaction, TransactionService } from '../../services/transaction.service';
import { DexieService } from '../../services/dexie.service';

@Component({
  selector: 'app-detail-transaksi',
  templateUrl: './detail-transaksi.page.html',
  styleUrls: ['./detail-transaksi.page.scss'],
  standalone: false,
})
export class DetailTransaksiPage implements OnInit {
  trxId: string = '';
  transaction?: Transaction;
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private transactionService: TransactionService,
    private dexieService: DexieService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.route.params.subscribe((params) => {
      this.trxId = params['id'];
      this.loadDetail();
    });
  }

  loadDetail() {
    this.isLoading = true;
    this.errorMessage = '';

    this.transactionService.transactionDetail(this.trxId).subscribe({
      next: (res: any) => {
        if (res && res.id) {
          this.transaction = res;
        } else {
          this.transaction = undefined;
          this.errorMessage = (res && res.message) ? res.message : 'Transaksi tidak ditemukan.';
        }
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.dexieService.getTransactionById(this.trxId).then((cached) => {
          if (cached) {
            this.transaction = cached;
            this.errorMessage = 'Menampilkan nota dari cache offline IndexedDB.';
          } else {
            this.transaction = undefined;
            this.errorMessage = 'Nota tidak ditemukan atau perangkat sedang offline.';
          }
          this.isLoading = false;
          this.cdr.markForCheck();
        });
      },
    });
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
