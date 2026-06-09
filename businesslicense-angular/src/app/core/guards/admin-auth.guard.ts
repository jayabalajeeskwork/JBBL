import { Injectable } from '@angular/core';
import { CanActivate, CanActivateChild, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { AuthenticationService } from '../authentication/authentication.service';

@Injectable({
  providedIn: 'root'
})
export class AdminAuthGuard implements CanActivate, CanActivateChild {

  constructor(private router: Router, private authenticationService: AuthenticationService) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    return this.chekUser(route, state);

  }

  canActivateChild(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    return this.chekUser(route, state);
  }

  private chekUser(route, state): boolean {
    const userType = this.authenticationService.getUserType();
    const isLogin = this.authenticationService.isLogin();
    // userType === 'client' &&
    if (isLogin) {
      return true;
    // }
    // else if (isLogin) {
    //   this.toasterService.error(appToaster.errorHead, 'Unauthorized: Access is denied');
    //   this.router.navigate(['/client/dashboard']);

    //   this.router.navigateByUrl('/auth/403');
    //   return false;
    } else {
      // this.logger.log('Not authenticated, redirecting...');
      this.router.navigate(['/auth/sign-in'], { queryParams: { returnUrl: state.url, type: 'admin' } });
      return false;
    }
  }

}
