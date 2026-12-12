import { Component, OnDestroy, OnInit } from '@angular/core';
import * as L from 'leaflet';
import { Branch, BranchService } from '../../services/branch.service';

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

  private map: L.Map | null = null;
  private markerList: { branchId: number; marker: L.Marker }[] = [];
  private userMarker: L.Marker | null = null;

  constructor(private branchService: BranchService) {}

  ngOnInit() {}

  async ionViewDidEnter() {
    await this.loadDataAndMap();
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
    this.markerList = [];
    this.userMarker = null;
  }

  async loadDataAndMap() {
    this.isLoading = true;
    const res = await this.branchService.loadBranches();
    this.branches = res.branches;
    this.fromCache = res.fromCache;
    this.errorMessage = res.errorMessage;
    this.isLoading = false;

    setTimeout(() => {
      this.initMap();
    }, 150);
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

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(this.map);

    const storeIcon = L.icon({
      iconUrl: 'icons/marker-toko.png',
      iconSize: [40, 40],
      iconAnchor: [20, 40],
      popupAnchor: [0, -38],
    });

    const bounds: L.LatLngTuple[] = [];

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

      this.markerList.push({ branchId: b.id, marker: marker });
      bounds.push([b.lat, b.lon]);
    }

    if (bounds.length > 1) {
      this.map.fitBounds(bounds, { padding: [35, 35] });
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
    for (let i = 0; i < this.markerList.length; i++) {
      if (this.markerList[i].branchId === branch.id) {
        this.markerList[i].marker.openPopup();
        break;
      }
    }
  }

  fitAllBranches() {
    if (!this.map || this.branches.length === 0) return;
    const bounds: L.LatLngTuple[] = [];
    for (let i = 0; i < this.branches.length; i++) {
      bounds.push([this.branches[i].lat, this.branches[i].lon]);
    }
    this.map.fitBounds(bounds, { padding: [35, 35] });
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
            popupAnchor: [0, -38],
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
      },
      (err) => {
        this.geoMessage = 'Tidak dapat mengambil lokasi GPS (' + err.message + ').';
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }
}
