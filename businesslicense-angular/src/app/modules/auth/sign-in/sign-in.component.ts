import { Router, ActivatedRoute } from '@angular/router';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthenticationService } from 'src/app/core/authentication/authentication.service';
import { ToastrService } from 'ngx-toastr';
import { appToaster } from 'src/app/configs';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-sign-in',
  templateUrl: './sign-in.component.html',
  styleUrls: ['./sign-in.component.css']
})
export class SignInComponent implements OnInit, OnDestroy {

  public loginForm: FormGroup;
  public isSubmit: boolean = false;
  public EMAIL_REGEX = "[a-z0-9!#$%&'*+\/=?^_`{|}~.-]+@[a-z0-9]([a-z0-9]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*";
  public returnUrl;
  public isPasswordVisible = false;
  private subscription: Subscription = new Subscription();

  constructor(private router: Router, private authenticationService: AuthenticationService, private toasterService: ToastrService, private route: ActivatedRoute, private activatedRoute: ActivatedRoute) { }

  ngOnInit() {
    this.authenticationService.logout();
    this.authenticationService.loggedOutBs.next(true);
    this.loginForm = new FormGroup(this.formValidations);
    this.activatedRoute.queryParams.subscribe(path => {
      if (path.type == 'admin') {
        // this.loginForm.get("isAdmin").setValue(true);
        this.returnUrl = this.route.snapshot.queryParams.returnUrl || 'admin/index';
      } else {
        // this.loginForm.get("isAdmin").setValue("");
        this.returnUrl = this.route.snapshot.queryParams.returnUrl || 'user/index';
      }
    })
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  onClickForgotPassword() {
    if (this.loginForm.value.isAdmin) {
      this.router.navigate(['auth/forgot-password/send-link'], { queryParams: { type: 'admin' } });
    } else {
      this.router.navigate(['auth/forgot-password/send-link'], { queryParams: { type: 'applicant' } });
    }
  }

  onClickRegister() {
    this.router.navigate(['auth/register']);
  }

  public formValidations = {
    // 'email': new FormControl('', [
    //   Validators.maxLength(250),
    //   Validators.pattern(this.EMAIL_REGEX)
    // ]),
    // 'password': new FormControl('', [
    //   Validators.minLength(6),
    // ]),
    // 'isAdmin': new FormControl('', []),
    'phone_number': new FormControl('', [])

  };

  // get email() {
  //   return this.loginForm.get('email');
  // }

  // get password() {
  //   return this.loginForm.get('password');
  // }
  get phone_number() {
    return this.loginForm.get('phone_number');
  }

  onSubmit(): boolean {
console.log("this.loginForm.value.phone_number.length",this.isPhoneNumberLength)
debugger;
    if (this.isPhoneNumberLength.length != 14) {
      return false;
    }
    let cleanedPhoneNumber = this.isPhoneNumberLength.replace(/\D/g, "");


    let payloads = {
      "login_key":cleanedPhoneNumber
    }
    // return
    this.subscription.add(this.authenticationService.getOtp(payloads).subscribe(res => {
      this.router.navigate(['auth/otp']);

  }))

  return




    debugger
    this.isSubmit = true;
    if (this.loginForm.invalid) {
      return false;
    }

    const payload = {
      email: (this.loginForm.value.email).toLowerCase(),
      password: this.loginForm.value.password,
      isAdmin: this.loginForm.value.isAdmin
    }

    let isAdmin = this.loginForm.get('isAdmin').value;

    if (isAdmin) {
      this.subscription.add(this.authenticationService
        .adminLogin(payload)
        .subscribe(res => {
          // console.log("data is login===>",res)

          if (res.status === 'success') {
            this.toasterService.success(appToaster.loginSuccess);
            if (this.returnUrl == 'admin/index') {
              this.router.navigate([this.returnUrl], { queryParams: { type: 1 } });
              return true;
            } else {
              if (this.returnUrl.includes("?")) {
                if (this.returnUrl.split('?')[1].split("=")[0] == 'id') {
                  this.router.navigate([this.returnUrl.split('?')[0]], { queryParams: { id: this.returnUrl.split('?')[1].split("=")[1] } });
                  return true;
                } else if (this.returnUrl.split('?')[1].split("=")[0] == 'type') {
                  this.router.navigate([this.returnUrl.split('?')[0]], { queryParams: { type: this.returnUrl.split('?')[1].split("=")[1] } });
                  return true;
                }
              } else {
                this.router.navigate([this.returnUrl]);
                return true;
              }
            }
          }
        })
      );
    } else {
      this.subscription.add(this.authenticationService
        .login(payload)
        .subscribe(res => {
          debugger
          // console.log("else data is login===>",res)

          if (res.status === 'success') {
            // console.log("else data is login===>",res)
            this.authenticationService.loginDetailsBs.next(res.response);
            this.authenticationService.loggedOutBs.next(false);
            this.toasterService.success(appToaster.loginSuccess);
            this.router.navigate([this.returnUrl]);
            return true;
          }
        })
      );
    }
  }

  passwordVisibilityToggle(passwordField: any) {
    if (passwordField.type == 'password') {
      this.isPasswordVisible = true;
    }
    if (passwordField.type == 'text') {
      this.isPasswordVisible = false;
    }
  }

  getOtp(){
    let payload = {
      "login_key":8181050321
    }
    this.subscription.add(this.authenticationService.getOtp(payload).subscribe(res => {

  }))
      
  }
  
  isPhoneNumberLength:any;
  handleKeyDown(event: KeyboardEvent): void {

    const input = event.target as HTMLInputElement;
    const key = event.key;
    console.log("lenght back upper", input.value.length )
    this.isPhoneNumberLength = input.value
    if (key === 'Backspace') {
      const caretStart = input.selectionStart || 0;
      const caretEnd = input.selectionEnd || 0;

      if (caretStart === caretEnd) {
        // Handle the backspace key when the selection range is zero
        const value = input.value;
        const previousChar = value[caretStart - 1];

        // Check if the previous character is a numeric digit and handle its deletion
        if (previousChar && /\d/.test(previousChar)) {
          input.value = value.substring(0, caretStart - 1) + value.substring(caretStart);
          input.setSelectionRange(caretStart - 1, caretStart - 1);
          this.isPhoneNumberLength = input.value
          console.log("lenght back", input.value.length )

          event.preventDefault();
        }
      }
    }else{
      const input = event.target as HTMLInputElement;
      let phoneNumber = input.value.replace(/\D/g, ''); // Remove non-numeric characters
  
      // Apply the desired phone number format
      if (phoneNumber.length > 0 ) {
        console.log("phoneNumber inter length",phoneNumber)
        this.isPhoneNumberLength = input.value

        phoneNumber = phoneNumber.replace(/^(\d{3})(\d{0,3})(\d{0,4}).*/, '($1) $2-$3');
      }
  
      input.value = phoneNumber;
      
     
      console.log("length",phoneNumber.length)
    }
  
      
  }




  
}
