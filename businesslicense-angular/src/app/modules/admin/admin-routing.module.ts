import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AdminAuthGuard } from 'src/app/core/guards/admin-auth.guard';
import { AddLicenessTypeComponent } from './add-liceness-type/add-liceness-type.component';
import { AdminIndexComponent } from './admin-index/admin-index.component';
import { AdminComponent } from './admin.component';
import { ApplicationDetailComponent } from './application-detail/application-detail.component';
import { TimeLineComponent } from './application-detail/time-line/time-line.component';
import { AddCityAdminComponent } from './city-admin/add-city-admin/add-city-admin.component';
import { CityAdminComponent } from './city-admin/city-admin.component';
import { DasboardComponent } from './dasboard/dasboard.component';
import { PermitDeniedComponent } from './permit-denied/permit-denied.component';
import { PermitIssuedComponent } from './permit-issued/permit-issued.component';
import { ReportComponent } from './report/report.component';
import { AddStaffComponent } from './staff/add-staff/add-staff.component';
import { StaffComponent } from './staff/staff.component';
import { SummaryComponent } from './summary/summary.component';


const routes: Routes = [
  {
    path: '',
    component: AdminComponent,
    canActivate: [AdminAuthGuard],
    canActivateChild: [AdminAuthGuard],
    children: [
      {
        path: 'city-admin',
        component: CityAdminComponent
      },
      {
        path: 'add-city-admin',
        component: AddCityAdminComponent
      },
      {
        path: 'add-subType',
        component: AddLicenessTypeComponent
      },
      {
        path: 'index',
        component: AdminIndexComponent
      },
      {
        path: 'staff',
        component: StaffComponent
      },
      {
        path: 'add-staff',
        component: AddStaffComponent
      },
      {
        path: 'application-detail',
        component: ApplicationDetailComponent
      },
      {
        path: 'summary',
        component: SummaryComponent
      },
      {
        path: 'report',
        component: ReportComponent
      },
      {
        path: 'dasboard',
        component: DasboardComponent
      },
      {
        path: 'denied-permit',
        component: PermitDeniedComponent
      },
      {
        path: 'issued-permit',
        component: PermitIssuedComponent
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
