import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApplicationService } from 'src/app/core/http/users/application.service';
import { UsersService } from 'src/app/core/services';

@Component({
  selector: 'app-application-nav',
  templateUrl: './application-nav.component.html',
  styleUrls: ['./application-nav.component.css']
})
export class ApplicationNavComponent implements OnInit, OnDestroy {

  public activeRoute: string;
  public currentApplication = null;

  private subscription: Subscription = new Subscription();

  constructor(private userService: UsersService, private router: Router, private applicationService: ApplicationService) {
    /** GET CURRENT ROUTE */
    this.subscription.add(
      this.router.events.subscribe((event: any) => {
        if (event instanceof NavigationEnd) {
          setTimeout(() => {
            this.currentApplication = this.userService.getCurrentApplication();
            this.activeRoute = event.url.split('/')[ event.url.split('/').length - 1]
            let isPrevFormComplete = this.checkPreviousForm(this.activeRoute);
            if ((!isPrevFormComplete) && this.currentApplication && this.activeRoute != 'basic-details') {
              // if (this.currentApplication.response.bl_acknowledge_data || !(this.currentApplication.response.bl_owner.length > 0) ) {
              //   // this.router.navigate(['user/application/review']);
              // }
              // else if (this.currentApplication.response.bl_premises_data || !(this.currentApplication.response.bl_owner.length > 0)) {
              //   this.router.navigate(['user/application/acknowledgement']);
              // }
              // else if (this.currentApplication.response.bl_owner.length > 0) {
              //   this.router.navigate(['user/application/premises']);
              // }
              // else if (this.currentApplication.response.bl_applicant_data_data) {
              //   this.router.navigate(['user/application/ownership']);
              // }
              // else if (this.currentApplication.response.location_type) {
              //   this.router.navigate(['user/application/applicant']);
              // }
             
              // else if(this.currentApplication.response.type){
              //   this.router.navigate(['user/application/type']);
              // }
              //  else if (this.currentApplication.response.type) {
              //   this.router.navigate(['user/application/location']);
              // }
              // else {
              //   this.router.navigate(['user/application/types']);
              // }
            }
          }, 0)
        }
      }));
   }

  ngOnInit() {
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  goToGivenForm(path, formType) {
    this.currentApplication = this.userService.getCurrentApplication();
    let isPrevFormComplete = this.checkPreviousForm(formType);
    if (isPrevFormComplete === false) {
      return false;
    } else {
      this.router.navigate([path]);
    }
  }
 public isFormationDocument:any;
 public isPremisesLeaseDocument:any;
  checkPreviousForm(type) {
    // if (type == 'types') {
    //   return true;
    // } else if (type == 'type') {
    //   if (!this.currentApplication.response.type) {
    //     return false;
    //   } else {
    //     return true;
    //   }
    // }
    let formationDocument = this.currentApplication.response.application_document.filter(item=>item.document_type==3);
    let premisesLeaseDocument = this.currentApplication.response.application_document.filter(item=>item.document_type==5);

    this.isFormationDocument = formationDocument[0] ?  formationDocument[0].document_type : null;
    this.isPremisesLeaseDocument =  premisesLeaseDocument[0] ?  premisesLeaseDocument[0].document_type : null;


      if (type == 'type') {
        return true;
      } else if (type == 'types') {
        if (!this.currentApplication.response.license_type) {
          return false;
        } else {
          return true;
        }
      }else if (type == 'location') {
        if (!this.currentApplication.response.type) {
          return false;
        } else {
          return true;
        }
      }else if (type == 'ein') {
       
        if (!this.currentApplication.response.location_type) {
          return false;
        } else {
          return true;
        }
      } else if (type == 'applicant') {
        let fti = this.currentApplication.response ?  this.currentApplication.response.bl_business_description : null
        let fti_number = fti ? fti.is_fti_number : null
        if (!fti_number) {
          return false;
        } else {
          return true;
        }
      }else if (type == 'busniess') {
        if (!this.currentApplication.response.bl_applicant_data) {
          return false;
        } else {
          return true;
        }
      } else if (type == 'ownership') {
        let njbrcCheck = this.currentApplication.response ? this.currentApplication.response.bl_business_description : null
        let njbrc = njbrcCheck ? njbrcCheck.njbrc : null;
        if (!njbrc || this.isFormationDocument != 3) {
          console.log("return false")
          return false;
        } else {
          console.log("return true")

          return true;
        }
      } else if (type == 'premises') {
        let ownerTypeOneData = this.currentApplication.response.bl_owner.filter(item=>{
          if(item.owner_type == 1 || item.owner_type == null ){
            return item
          }
        })
        console.log("data owner_type",ownerTypeOneData)
        if (!(this.currentApplication.response.bl_owner.length > 0) || this.isFormationDocument != 3) {
          return false;
        } else {
          return true;
        }
      } else if (type == 'acknowledgement' ) {
        console.log("isFormationDocument",this.isFormationDocument,'isPremisesLeaseDocument',this.isPremisesLeaseDocument)

        if(this.isFormationDocument == 3 && this.isPremisesLeaseDocument == 5){
          console.log("true")
              return true;
        }else{
          console.log("false")

          return false;
        }
        if (!this.currentApplication.response.bl_premises_data || !(this.currentApplication.response.bl_owner.length > 0) ) {
          return false;
        } else {
          return true;
        }
      } 
      // !this.currentApplication.response.bl_premises_data || !(this.currentApplication.response.bl_owner.length > 0 ||
      else if (type == 'review' ) {
        if((this.isFormationDocument == 3 && this.isPremisesLeaseDocument == 5) && this.currentApplication.response.bl_acknowledge_data ){
          console.log("true")
              return true;
        }else{
          console.log("false")

          return false;
        }
        // if (!this.currentApplication.response.bl_acknowledge_data |) {
        //   return false ;
        // } else {
        //   return true;
        // }
      }
    }
  

}
