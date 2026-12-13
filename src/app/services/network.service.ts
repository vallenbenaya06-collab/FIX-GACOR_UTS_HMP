import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class NetworkService {
  isOnline: boolean = navigator.onLine;
  private statusListeners: ((online: boolean) => void)[] = [];
  private reconnectListeners: (() => void)[] = [];

  constructor() {
    window.addEventListener('online', () => {
      const wasOffline = !this.isOnline;
      this.isOnline = true;
      for (let i = 0; i < this.statusListeners.length; i++) {
        this.statusListeners[i](true);
      }
      if (wasOffline) {
        for (let i = 0; i < this.reconnectListeners.length; i++) {
          this.reconnectListeners[i]();
        }
      }
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      for (let i = 0; i < this.statusListeners.length; i++) {
        this.statusListeners[i](false);
      }
    });
  }

  getIsOnline(): boolean {
    return navigator.onLine && this.isOnline;
  }

  onStatusChange(callback: (online: boolean) => void): void {
    this.statusListeners.push(callback);
  }

  onReconnect(callback: () => void): void {
    this.reconnectListeners.push(callback);
  }
}
