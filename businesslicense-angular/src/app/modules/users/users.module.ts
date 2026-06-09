import { UserAuthGuard } from './../../core/guards/user-auth.guard';
import { LayoutsModule } from './../../core/layouts.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UsersRoutingModule } from './users-routing.module';
import { NgxPaginationModule } from 'ngx-pagination';
import { SharedModule } from 'src/app/shared/modules/shared.module';
import { ApplicationTypesComponent } from './application/application-types/application-types.component';
import { BusinessDescriptionComponent } from './application/business-description/business-description.component';
import { ApplicationEinComponent } from './application/application-ein/application-ein.component';
import { NgMultiSelectDropDownModule } from "ng-multiselect-dropdown";


@NgModule({
  imports: [
    CommonModule,
    UsersRoutingModule,
    LayoutsModule,
    NgxPaginationModule,
    SharedModule,
    NgMultiSelectDropDownModule,
    // NgxOtpInputModule
  ],
  declarations: [UsersRoutingModule.component, ApplicationTypesComponent, BusinessDescriptionComponent, ApplicationEinComponent],
  providers: [
    UserAuthGuard
  ]
})
export class UsersModule { }
