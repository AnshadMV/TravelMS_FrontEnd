import { HttpInterceptorFn } from '@angular/common/http';

// All authentication is now cookie-based (HttpOnly JWT).
// This interceptor just ensures credentials (cookies) are sent.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const modified = req.clone({
        withCredentials: true
    });
    return next(modified);
};
