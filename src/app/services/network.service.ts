import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NetworkService {
  public isOnline$ = new BehaviorSubject<boolean>(navigator.onLine);
  public reconnected$ = new Subject<void>();

  constructor() {
    window.addEventListener('online', () => {
      const wasOffline = !this.isOnline$.value;
      this.isOnline$.next(true);
      if (wasOffline) {
        this.reconnected$.next();
      }
    });

    window.addEventListener('offline', () => {
      this.isOnline$.next(false);
    });
  }

  getIsOnline(): boolean {
    return navigator.onLine && this.isOnline$.value;
  }
}
