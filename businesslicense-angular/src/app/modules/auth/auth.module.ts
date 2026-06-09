import { LayoutsModule } from './../../core/layouts.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AuthRoutingModule } from './auth-routing.module';
import { NgOtpInputModule } from 'ng-otp-input';
import { OtpPageComponent } from './otp-page/otp-page.component'; // Check the correct module name


@NgModule({
  declarations: [AuthRoutingModule.component, OtpPageComponent],
  imports: [
    CommonModule,
    AuthRoutingModule,
    LayoutsModule,
    NgOtpInputModule
  ]
})
export class AuthModule { }
