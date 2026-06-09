import { Router } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { AuthenticationService } from 'src/app/core/authentication/authentication.service';

@Component({
  selector: 'app-auth-home',
  templateUrl: './auth-home.component.html',
  styleUrls: ['./auth-home.component.css']
})
export class AuthHomeComponent implements OnInit {

  constructor(private router: Router, private authenticationService: AuthenticationService) { }

  ngOnInit() {
    this.authenticationService.loggedOutBs.next(false);
  }

  onClickApplicant() {
    this.router.navigate(['auth/sign-in'], { queryParams: { type: 'applicant' } });
  }

  // onClickAP() {
  //   window.open(environment.alarmPermitHost, '_blank');
  // }

}
