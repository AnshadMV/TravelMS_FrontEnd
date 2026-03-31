import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
    id: number;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message?: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
    toasts = signal<ToastMessage[]>([]);
    private counter = 0;

    show(type: ToastMessage['type'], title: string, message?: string) {
        const id = this.counter++;
        this.toasts.update(t => [...t, { id, type, title, message }]);
        setTimeout(() => this.remove(id), 5000);
    }

    success(title: string, message?: string) { this.show('success', title, message); }
    error(title: string, message?: string) { this.show('error', title, message); }
    warning(title: string, message?: string) { this.show('warning', title, message); }
    info(title: string, message?: string) { this.show('info', title, message); }

    remove(id: number) {
        this.toasts.update(t => t.filter(toast => toast.id !== id));
    }
}
