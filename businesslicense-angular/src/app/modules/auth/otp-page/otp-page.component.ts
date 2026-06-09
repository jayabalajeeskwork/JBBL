import { Component, OnInit } from '@angular/core';
import { AuthenticationService } from 'src/app/core/authentication/authentication.service';
import { ToastrService } from 'ngx-toastr';
import { appToaster } from 'src/app/configs';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-otp-page',
  templateUrl: './otp-page.component.html',
  styleUrls: ['./otp-page.component.css']
})
export class OtpPageComponent implements OnInit {
  private subscription: Subscription = new Subscription();

  constructor(private authenticationService: AuthenticationService,) { }

  ngOnInit() {
  }
  onOtpChange(value ){
    
    console.log("otp value is ====>",value)
      }
verifyOtp(){
  let payloads = {
    "otp":30266,
    "login_key":8181050321
  }
  this.subscription.add(this.authenticationService.getOtp(payloads).subscribe(res => {
    // this.router.navigate(['auth/otp']);

}))
}


}
