import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Branch {
  id: number;
  nama: string;
  alamat: string;
  jamOperasional: string;
  telepon: string;
  lat: number;
  lon: number;
  tipe: string;
}

@Injectable({
  providedIn: 'root',
})
export class BranchService {
  public DEFAULT_BRANCHES: Branch[] = [
    {
      id: 1,
      nama: 'Toko Makmur Jaya - Pusat (Tenggilis)',
      alamat: 'Jl. Raya Tenggilis Mejoyo No. 12, Surabaya',
      jamOperasional: 'Setiap Hari, 06.00 - 21.00 WIB',
      telepon: '0812-3456-7890',
      lat: -7.32059,
      lon: 112.76636,
      tipe: 'Pusat',
    },
    {
      id: 2,
      nama: 'Toko Makmur Jaya - Cabang Rungkut',
      alamat: 'Jl. Raya Rungkut Madya No. 45, Rungkut, Surabaya',
      jamOperasional: 'Setiap Hari, 06.30 - 21.00 WIB',
      telepon: '0812-3456-7891',
      lat: -7.3318,
      lon: 112.7885,
      tipe: 'Cabang',
    },
    {
      id: 3,
      nama: 'Toko Makmur Jaya - Cabang Wiyung',
      alamat: 'Jl. Raya Menganti Wiyung No. 88, Wiyung, Surabaya',
      jamOperasional: 'Setiap Hari, 07.00 - 21.30 WIB',
      telepon: '0812-3456-7892',
      lat: -7.3132,
      lon: 112.6954,
      tipe: 'Cabang',
    },
  ];

  constructor(private http: HttpClient) {}

  branchList(): Observable<any> {
    return this.http.get(environment.apiBaseUrl + '/branches.php');
  }
}
