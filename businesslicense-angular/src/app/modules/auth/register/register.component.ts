import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { AuthenticationService } from 'src/app/core/authentication/authentication.service';
import { Subscription } from 'rxjs';
import { UsersService } from 'src/app/core/services';
import { appToaster } from 'src/app/configs';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit, OnDestroy {

  public registerForm: FormGroup;
  public isSubmit = false;
  public EMAIL_REGEX = '[a-z0-9!#$%&\'*+\/=?^_`{|}~.-]+@[a-z0-9]([a-z0-9]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*';
  public isPasswordVisible = false;
  public isPasswordVisibles = false;
  private subscription: Subscription = new Subscription();

  constructor(private router: Router,  private authenticationService: AuthenticationService, private fb: FormBuilder, private usersService: UsersService, private toasterService: ToastrService) { }

  ngOnInit() {
    this.authenticationService.logout();
    this.registerFormInitialize()
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  get email() { return this.registerForm.get('email') }
  get password() { return this.registerForm.get('password') }
  get confirm_password() { return this.registerForm.get('confirm_password') }
  get first_name() { return this.registerForm.get('first_name') }
  get last_name() { return this.registerForm.get('last_name') }
  get agree() { return this.registerForm.get('agree') }

  onClickSignIn() {
    this.router.navigate(['auth/sign-in']);
  }

  registerFormInitialize() {
    this.registerForm = this.fb.group({
      first_name: ['', [Validators.required, Validators.maxLength(250), Validators.minLength(3)]],
      last_name: ['', [Validators.required, Validators.maxLength(250), Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.maxLength(250), Validators.pattern(this.EMAIL_REGEX)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirm_password: ['', [Validators.required, Validators.minLength(6)]],
      agree: ['', [Validators.required]]
    });
  }

  pwdMatchValidator() {
    return this.registerForm.get('password').value === this.registerForm.get('confirm_password').value
      ? false : this.registerForm.get('confirm_password').setErrors({'incorrect': true });
  }

  onSubmit(): boolean {
    debugger;
    if( this.registerForm.controls.password.value != this.registerForm.controls.confirm_password.value ){
      this.toasterService.error("password and confirm password does not match");
      return ;
    }
    this.isSubmit = true;
    if (this.registerForm.invalid || this.registerForm.controls.agree.value != true) {
      return false;
    }
    const payload = {
      first_name: this.registerForm.value.first_name,
      last_name: this.registerForm.value.last_name,
      email: (this.registerForm.value.email).toLowerCase(),
      password: this.registerForm.value.password,
      confirm_password: this.registerForm.value.confirm_password,
      agree: this.registerForm.value.agree
    }
    this.subscription.add(this.usersService.registerUser(payload)
      .subscribe((res) => {
        if (res.status === 'success') {
          this.toasterService.success(appToaster.registerSuccess, res.message);
          this.router.navigate(['auth/sign-in']);
          return true;
        } else {
          this.toasterService.error(appToaster.errorHead, res.message);
          return false;
        }
      })
    );
  }

  passwordVisibilityToggle(passwordField: any){
    if(passwordField.type == 'password'){
      this.isPasswordVisible = true;
    }
    if(passwordField.type == 'text'){
      this.isPasswordVisible = false;
    }
  }
  passwordVisibilityToggles(passwordFields: any){
    if(passwordFields.type == 'password'){
      this.isPasswordVisibles = true;
    }
    if(passwordFields.type == 'text'){
      this.isPasswordVisibles = false;
    }
  }

  checkTermsAndConditions(event) {
    if (event.target.checked == true) {
      this.registerForm.get('agree').clearValidators();
      this.registerForm.get('agree').setErrors(null);
    } else if (event.target.checked == false) {
      this.registerForm.get('agree').setValidators(Validators.required);
      this.registerForm.get('agree').setErrors({'required': true})
    }
  }

}
