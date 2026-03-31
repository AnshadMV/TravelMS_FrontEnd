import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ApiResponse<T> {
    statusCode: number;
    message: string;
    data: T;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
    private http = inject(HttpClient);

    get<T>(endpoint: string, params?: HttpParams | { [param: string]: string | string[] } | any): Observable<ApiResponse<T>> {
        return this.http.get<ApiResponse<T>>(`${environment.apiUrl}${endpoint}`, { params });
    }

    post<T>(endpoint: string, body: any): Observable<ApiResponse<T>> {
        return this.http.post<ApiResponse<T>>(`${environment.apiUrl}${endpoint}`, body);
    }

    put<T>(endpoint: string, body: any): Observable<ApiResponse<T>> {
        return this.http.put<ApiResponse<T>>(`${environment.apiUrl}${endpoint}`, body);
    }

    patch<T>(endpoint: string, body: any): Observable<ApiResponse<T>> {
        return this.http.patch<ApiResponse<T>>(`${environment.apiUrl}${endpoint}`, body);
    }

    delete<T>(endpoint: string, body?: any): Observable<ApiResponse<T>> {
        return this.http.delete<ApiResponse<T>>(`${environment.apiUrl}${endpoint}`, { body });
    }
}
