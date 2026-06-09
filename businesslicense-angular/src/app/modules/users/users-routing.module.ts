import { ApplicationNavComponent } from './application/application-nav/application-nav.component';
import { ApplicationComponent } from './application/application.component';
import { HomeComponent } from './home/home.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { UserAuthGuard } from 'src/app/core/guards/user-auth.guard';
import { UpdateProfileComponent } from './update-profile/update-profile.component';
import { ApplicationIndexComponent } from './application-index/application-index.component';
import { ApplicationPremisesComponent } from './application/application-premises/application-premises.component';
import { ApplicationReviewComponent } from './application/application-review/application-review.component';
import { AchComponent } from './ach/ach.component';
import { AchIndexComponent } from './ach/ach-index/ach-index.component';
import { RegisterAccountComponent } from './ach/register-account/register-account.component';
import { PaymentComponent } from './payment/payment/payment.component';
import { PaymentSuccessfulComponent } from './payment/payment-successful/payment-successful.component';
import { ApplicationTypeComponent } from './application/application-type/application-type.component';
import { ApplicationLocationComponent } from './application/application-location/application-location.component';
import { ApplicationApplicantComponent } from './application/application-applicant/application-applicant.component';
import { ApplicationOwnershipComponent } from './application/application-ownership/application-ownership.component';
import { ApplicationAcknowledgementComponent } from './application/application-acknowledgement/application-acknowledgement.component';
import { ApplicationBasicDetailsComponent } from './application/application-basic-details/application-basic-details.component';
import { AdditionalInfoLetterComponent } from 'src/app/modules/users/additional-info-letter/additional-info-letter.component';
import { ApplicationTypesComponent } from './application/application-types/application-types.component';
import { BusinessDescriptionComponent } from './application/business-description/business-description.component';
import { ApplicationEinComponent } from './application/application-ein/application-ein.component';
// import { TimeLineComponent } from '../admin/application-detail/time-line/time-line.component';


const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    children: [
      // {
      //   path: '',
      //   component: HomeComponent
      // },
      {
        path: 'index',
        component: ApplicationIndexComponent,
        // canActivateChild : [UserAuthGuard]
      },
      {
        path: 'application',
        component: ApplicationComponent,
        canActivateChild: [UserAuthGuard],
        children: [
          {
            path: 'types',
            component: ApplicationTypesComponent
          },
          {
            path: 'ein',
            component: ApplicationEinComponent
          },
          {
            path: 'type',
            component: ApplicationTypeComponent
          },
          {
            path: 'location',
            component: ApplicationLocationComponent
          },
          
          {
            path: 'applicant',
            component: ApplicationApplicantComponent
          },
          {
            path: 'busniess',
            component: BusinessDescriptionComponent
          },
          {
            path: 'ownership',
            component: ApplicationOwnershipComponent
          },
          {
            path: 'premises',
            component: ApplicationPremisesComponent
          },
          {
            path: 'acknowledgement',
            component: ApplicationAcknowledgementComponent
          },
          {
            path: 'review',
            component: ApplicationReviewComponent
          },
          {
            path: 'basic-details',
            component: ApplicationBasicDetailsComponent
          },
          // {
          //   path: 'basic-details',
          //   component: TimeLineComponent
          // }
        ]
      },
      {
        path: 'ach',
        component: AchComponent,
        children: [
          {
            path: 'index',
            component: AchIndexComponent
          },
          {
            path: 'register-account',
            component: RegisterAccountComponent
          }
        ]
      },
      {
        path: 'update-profile',
        component: UpdateProfileComponent
      },
      {
        path: 'application/payment',
        component: PaymentComponent
      },
      {
        path: 'application/payment-success',
        component: PaymentSuccessfulComponent
      },
      {
        path: 'application/additional-info',
        component: AdditionalInfoLetterComponent
      },

    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UsersRoutingModule {
  static component = [
    HomeComponent,
    UpdateProfileComponent,
    ApplicationIndexComponent,
    ApplicationComponent,
    ApplicationNavComponent,
    ApplicationTypeComponent,
    ApplicationLocationComponent,
    ApplicationApplicantComponent,
    ApplicationOwnershipComponent,
    ApplicationPremisesComponent,
    ApplicationAcknowledgementComponent,
    ApplicationReviewComponent,
    AchComponent,
    AchIndexComponent,
    RegisterAccountComponent,
    PaymentComponent,
    PaymentSuccessfulComponent,
    ApplicationBasicDetailsComponent,
    AdditionalInfoLetterComponent
  ]
}
