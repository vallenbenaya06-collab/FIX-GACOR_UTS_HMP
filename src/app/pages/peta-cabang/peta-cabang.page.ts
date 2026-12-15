import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import * as L from 'leaflet';
import { Branch, BranchService } from '../../services/branch.service';
import { DexieService } from '../../services/dexie.service';

@Component({
  selector: 'app-peta-cabang',
  templateUrl: './peta-cabang.page.html',
  styleUrls: ['./peta-cabang.page.scss'],
  standalone: false,
})
export class PetaCabangPage implements OnInit, OnDestroy {
  branches: Branch[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';
  fromCache: boolean = false;
  geoMessage: string = '';

  map: any;
  markers: any[] = [];
  userMarker: any;

  constructor(
    private branchService: BranchService,
    private dexieService: DexieService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {}

  ionViewDidEnter() {
    this.loadDataAndMap();
  }

  ionViewWillLeave() {
    this.destroyMap();
  }

  ngOnDestroy() {
    this.destroyMap();
  }

  destroyMap() {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
    this.markers = [];
    this.userMarker = null;
  }

  loadDataAndMap() {
    this.isLoading = true;
    this.errorMessage = '';
    this.fromCache = false;

    this.branchService.branchList().subscribe({
      next: (data: any) => {
        if (data && data.result !== 'error' && data.length > 0) {
          this.branches = data;
          this.dexieService.saveBranches(data);
        } else {
          this.branches = this.branchService.DEFAULT_BRANCHES;
          this.errorMessage = 'Server cabang bermasalah. Menampilkan data cabang bawaan.';
        }
        this.isLoading = false;
        this.cdr.markForCheck();
        setTimeout(() => {
          this.initMap();
        }, 150);
      },
      error: () => {
        this.dexieService.getAllBranches().then((cached: Branch[]) => {
          if (cached && cached.length > 0) {
            this.branches = cached;
            this.fromCache = true;
            this.errorMessage = 'Menampilkan lokasi cabang terakhir dari cache offline.';
          } else {
            this.branches = this.branchService.DEFAULT_BRANCHES;
            this.fromCache = true;
            this.errorMessage = 'Tidak terhubung ke server. Menampilkan data cabang bawaan.';
          }
          this.isLoading = false;
          this.cdr.markForCheck();
          setTimeout(() => {
            this.initMap();
          }, 150);
        });
      },
    });
  }

  initMap() {
    this.destroyMap();
    const mapContainer = document.getElementById('branchMap');
    if (!mapContainer) {
      return;
    }

    const centerLat = this.branches.length > 0 ? this.branches[0].lat : -7.32059;
    const centerLon = this.branches.length > 0 ? this.branches[0].lon : 112.76636;

    this.map = L.map('branchMap').setView([centerLat, centerLon], 12);

    const googleStreets = L.tileLayer(
      'https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      { maxZoom: 20, subdomains: ['mt0', 'mt1', 'mt2', 'mt3'] }
    );
    googleStreets.addTo(this.map);

    const storeIcon = L.icon({
      iconUrl: 'icons/marker-toko.png',
      iconSize: [40, 40],
      iconAnchor: [20, 40],
    });

    for (let i = 0; i < this.branches.length; i++) {
      const b = this.branches[i];
      const popupHtml =
        '<div style="min-width: 190px;">' +
        '<strong style="color:#b71c1c;">' + b.nama + '</strong><br/>' +
        '<small>' + b.alamat + '</small><br/>' +
        '<small><b>Jam Buka:</b> ' + b.jamOperasional + '</small><br/>' +
        '<small><b>Telp:</b> ' + b.telepon + '</small>' +
        '</div>';

      const marker = L.marker([b.lat, b.lon], { icon: storeIcon })
        .bindPopup(popupHtml)
        .addTo(this.map);

      this.markers.push({ branchId: b.id, marker: marker });
    }

    setTimeout(() => {
      if (this.map) {
        this.map.invalidateSize();
      }
    }, 250);
  }

  focusBranch(branch: Branch) {
    if (!this.map) return;
    this.map.flyTo([branch.lat, branch.lon], 15);
    for (let i = 0; i < this.markers.length; i++) {
      if (this.markers[i].branchId === branch.id) {
        this.markers[i].marker.openPopup();
        break;
      }
    }
  }

  resetMapView() {
    if (!this.map) return;
    this.map.flyTo([-7.32059, 112.75], 12);
  }

  locateMe() {
    this.geoMessage = '';
    if (!navigator.geolocation) {
      this.geoMessage = 'Perangkat atau browser tidak mendukung Geolocation.';
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const uLat = pos.coords.latitude;
        const uLon = pos.coords.longitude;
        if (this.map) {
          const userIcon = L.icon({
            iconUrl: 'icons/marker-user.png',
            iconSize: [40, 40],
            iconAnchor: [20, 40],
          });
          if (this.userMarker) {
            this.userMarker.setLatLng([uLat, uLon]);
          } else {
            this.userMarker = L.marker([uLat, uLon], { icon: userIcon })
              .bindPopup('<b>Posisi Anda Saat Ini</b>')
              .addTo(this.map);
          }
          this.map.flyTo([uLat, uLon], 14);
          this.userMarker.openPopup();
        }
        this.cdr.markForCheck();
      },
      (err) => {
        this.geoMessage = 'Tidak dapat mengambil lokasi GPS (' + err.message + ').';
        this.cdr.markForCheck();
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }
}
