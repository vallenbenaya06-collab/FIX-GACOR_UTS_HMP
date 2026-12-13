import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Product, ProductService } from '../../services/product.service';
import { DexieService } from '../../services/dexie.service';

@Component({
  selector: 'app-edit-produk',
  templateUrl: './edit-produk.page.html',
  styleUrls: ['./edit-produk.page.scss'],
  standalone: false,
})
export class EditProdukPage implements OnInit {
  productId: number = 0;
  product?: Product;
  productForm!: FormGroup;

  categories: string[] = [
    'Sembako',
    'Makanan Ringan',
    'Minuman',
    'Kebersihan',
    'Bumbu Dapur',
    'Lainnya',
  ];

  imageType: string = 'URL';
  base64Image: string = '';
  cameraError: string = '';

  isLoading: boolean = false;
  isSubmitting: boolean = false;
  loadError: string = '';

  errorNama: string = '';
  errorHargaBeli: string = '';
  errorHargaJual: string = '';
  errorStok: string = '';
  isPriceLoss: boolean = false;

  isAlertOpen: boolean = false;
  alertHeader: string = '';
  alertMessage: string = '';
  public alertButtons: string[] = ['OK'];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private productService: ProductService,
    private dexieService: DexieService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.initForm();
    this.route.params.subscribe((params) => {
      this.productId = Number(params['id']);
      this.loadProductData();
    });
  }

  private initForm() {
    this.productForm = this.fb.group({
      nama: [''],
      kategori: ['Sembako'],
      hargaBeli: [null],
      hargaJual: [null],
      stok: [0],
      foto: [''],
      deskripsi: [''],
    });
  }

  private loadProductData() {
    this.isLoading = true;
    this.loadError = '';

    this.productService.productDetail(this.productId).subscribe({
      next: (res: any) => {
        if (res && res.id) {
          this.applyProductForm(res);
        } else {
          this.loadError = (res && res.message) ? res.message : 'Produk tidak ditemukan.';
        }
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.dexieService.getProductById(this.productId).then((cached) => {
          if (cached) {
            this.applyProductForm(cached);
            this.loadError = 'Menampilkan data dari cache offline IndexedDB.';
          } else {
            this.loadError = 'Produk tidak ditemukan atau perangkat sedang offline.';
          }
          this.isLoading = false;
          this.cdr.markForCheck();
        });
      },
    });
  }

  private applyProductForm(prod: Product) {
    this.product = prod;
    this.productForm = this.fb.group({
      nama: [prod.nama],
      kategori: [prod.kategori],
      hargaBeli: [prod.hargaBeli],
      hargaJual: [prod.hargaJual],
      stok: [prod.stok],
      foto: [prod.foto],
      deskripsi: [prod.deskripsi],
    });
    this.checkPriceLoss();
  }

  async captureImage() {
    this.cameraError = '';
    try {
      const image = await Camera.getPhoto({
        quality: 60,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera,
      });

      if (image && image.base64String) {
        this.base64Image = 'data:image/png;base64,' + image.base64String;
        this.cdr.markForCheck();
      }
    } catch (err: any) {
      const msg = (err && err.message) ? String(err.message) : '';
      const lower = msg.toLowerCase();
      if (lower.includes('denied') || lower.includes('permission') || lower.includes('not allowed')) {
        this.cameraError =
          'Izin akses kamera ditolak. Aktifkan izin kamera pada browser/perangkat, atau gunakan pilihan URL Foto.';
      } else if (lower.includes('cancel')) {
        this.cameraError = 'Pengambilan foto dibatalkan oleh pengguna.';
      } else {
        this.cameraError =
          'Kamera tidak tersedia atau gagal diakses (' + (msg || 'perangkat tidak mendukung') + '). Gunakan pilihan URL Foto.';
      }
      this.cdr.markForCheck();
    }
  }

  clearCapturedImage() {
    this.base64Image = '';
    this.cameraError = '';
  }

  checkPriceLoss() {
    const beli = Number(this.productForm.value.hargaBeli || 0);
    const jual = Number(this.productForm.value.hargaJual || 0);
    this.isPriceLoss = beli > 0 && jual > 0 && jual <= beli;
  }

  onSubmit() {
    this.errorNama = '';
    this.errorHargaBeli = '';
    this.errorHargaJual = '';
    this.errorStok = '';

    const val = this.productForm.value;
    let isValid = true;

    if (!val.nama || val.nama.trim().length < 3) {
      this.errorNama = 'Nama barang wajib diisi minimal 3 karakter!';
      isValid = false;
    }
    if (val.hargaBeli === null || val.hargaBeli === '' || Number(val.hargaBeli) <= 0) {
      this.errorHargaBeli = 'Harga beli harus berupa angka lebih dari 0!';
      isValid = false;
    }
    if (val.hargaJual === null || val.hargaJual === '' || Number(val.hargaJual) <= 0) {
      this.errorHargaJual = 'Harga jual harus berupa angka lebih dari 0!';
      isValid = false;
    }
    if (val.stok === null || val.stok === '' || Number(val.stok) < 0) {
      this.errorStok = 'Stok tidak boleh negatif (minimal 0)!';
      isValid = false;
    }

    this.checkPriceLoss();
    if (this.isPriceLoss) {
      this.errorHargaJual = 'Harga jual tidak boleh lebih kecil atau sama dengan harga beli!';
      isValid = false;
    }

    if (!isValid) {
      this.alertHeader = 'Form Belum Lengkap';
      this.alertMessage = 'Harap perbaiki isian yang masih belum sesuai.';
      this.isAlertOpen = true;
      return;
    }

    this.isSubmitting = true;

    if (this.imageType === 'Camera' && this.base64Image) {
      this.productService.uploadImage(val.nama.trim(), this.base64Image).subscribe({
        next: (uploadRes: any) => {
          if (uploadRes && uploadRes.result === 'success' && uploadRes.url) {
            this.saveUpdatedProduct(val, uploadRes.url);
          } else {
            this.isSubmitting = false;
            this.alertHeader = 'Gagal Upload Foto';
            this.alertMessage =
              (uploadRes && uploadRes.error) ? uploadRes.error : 'Server gagal menyimpan foto kamera.';
            this.isAlertOpen = true;
            this.cdr.markForCheck();
          }
        },
        error: () => {
          this.isSubmitting = false;
          this.alertHeader = 'Gagal Upload Foto';
          this.alertMessage = 'Tidak dapat mengunggah foto ke server. Periksa koneksi internet.';
          this.isAlertOpen = true;
          this.cdr.markForCheck();
        },
      });
    } else {
      const manualUrl = val.foto ? val.foto.trim() : '';
      this.saveUpdatedProduct(val, manualUrl);
    }
  }

  private saveUpdatedProduct(val: any, fotoUrl: string) {
    this.productService
      .updateProduct(this.productId, {
        nama: val.nama.trim(),
        kategori: val.kategori,
        hargaBeli: Number(val.hargaBeli),
        hargaJual: Number(val.hargaJual),
        stok: Number(val.stok),
        foto: fotoUrl,
        deskripsi: val.deskripsi ? val.deskripsi.trim() : '',
      })
      .subscribe({
        next: (res: any) => {
          this.isSubmitting = false;
          if (res && res.result === 'success') {
            this.alertHeader = 'Berhasil';
            this.alertMessage = `Data "${val.nama}" berhasil diperbarui di server!`;
            this.isAlertOpen = true;
          } else {
            this.alertHeader = 'Gagal';
            this.alertMessage = (res && res.message) ? res.message : 'Gagal memperbarui data produk.';
            this.isAlertOpen = true;
          }
          this.cdr.markForCheck();
        },
        error: () => {
          this.isSubmitting = false;
          this.alertHeader = 'Koneksi Gagal';
          this.alertMessage = 'Tidak dapat terhubung ke server untuk menyimpan perubahan.';
          this.isAlertOpen = true;
          this.cdr.markForCheck();
        },
      });
  }

  onAlertDismiss() {
    this.isAlertOpen = false;
    if (this.alertHeader === 'Berhasil') {
      this.router.navigate(['/detail-produk', this.productId]);
    }
  }
}
