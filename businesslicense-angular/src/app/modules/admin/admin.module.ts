import { AgmCoreModule } from '@agm/core';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminRoutingModule } from './admin-routing.module';
import { AdminComponent } from './admin.component';
import { AdminIndexComponent } from './admin-index/admin-index.component';
import { CityAdminComponent } from './city-admin/city-admin.component';
import { AddCityAdminComponent } from './city-admin/add-city-admin/add-city-admin.component';
import { AddStaffComponent } from './staff/add-staff/add-staff.component';
import { StaffComponent } from './staff/staff.component';
import { ApplicationDetailComponent } from './application-detail/application-detail.component';
import { BasicDetailComponent } from './application-detail/basic-detail/basic-detail.component';
import { SubmissionReviewComponent } from './application-detail/submission-review/submission-review.component';
import { DecisionsComponent } from './application-detail/decisions/decisions.component';
import { FeeAndPaymentComponent } from './application-detail/fee-and-payment/fee-and-payment.component';
import { EmailAndNotesComponent } from './application-detail/email-and-notes/email-and-notes.component';
import { LayoutsModule } from 'src/app/core/layouts.module';
import { NgxPaginationModule } from 'ngx-pagination';
import {ProgressBarModule} from "angular-progress-bar"

import { AdminAuthGuard } from 'src/app/core/guards/admin-auth.guard';
import { SharedModule } from 'src/app/shared/modules/shared.module';
import { SummaryComponent } from './summary/summary.component';
import { AddLicenessTypeComponent } from './add-liceness-type/add-liceness-type.component';
import { ZoningComponent } from './application-detail/zoning/zoning.component';
import { PayrollComponent } from './application-detail/payroll/payroll.component';
import { PoliceComponent } from './application-detail/police/police.component';
import { NgMultiSelectDropDownModule } from "ng-multiselect-dropdown";
import { TimeLineComponent } from './application-detail/time-line/time-line.component';
import { ReportComponent } from './report/report.component';
import { DasboardComponent } from './dasboard/dasboard.component';
import { PermitIssuedComponent } from './permit-issued/permit-issued.component';
import { PermitDeniedComponent } from './permit-denied/permit-denied.component';
import { MatProgressBarModule } from '@angular/material'; 


@NgModule({
  declarations: [
    AdminComponent,
    AdminIndexComponent,
    CityAdminComponent,
    AddCityAdminComponent,
    StaffComponent,
    AddStaffComponent,
    ApplicationDetailComponent,
    BasicDetailComponent,
    SubmissionReviewComponent,
    DecisionsComponent,
    FeeAndPaymentComponent,
    EmailAndNotesComponent,
    SummaryComponent,
    AddLicenessTypeComponent,
    ZoningComponent,
    PayrollComponent,
    PoliceComponent,
    TimeLineComponent,
    ReportComponent,
    DasboardComponent,
    PermitIssuedComponent,
    PermitDeniedComponent
  ],
  imports: [
    CommonModule,
    AdminRoutingModule,
    LayoutsModule,
    NgxPaginationModule,
    SharedModule,
    ProgressBarModule,
    MatProgressBarModule,
    AgmCoreModule,
  

    NgMultiSelectDropDownModule
  ],
  providers: [
    AdminAuthGuard
  ],
})
export class AdminModule { }
