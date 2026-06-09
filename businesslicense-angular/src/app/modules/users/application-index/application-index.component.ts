import { environment } from './../../../../environments/environment';
import { ToastrService } from 'ngx-toastr';
import { ApplicationService } from 'src/app/core/http/users/application.service';
import { Router, ActivatedRoute, RoutesRecognized } from '@angular/router';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild,} from '@angular/core';
import { settingConfig } from 'src/app/configs';
import { UsersService } from 'src/app/core/services';
import { Subscription } from 'rxjs';
import { AdminService } from 'src/app/core/services/admin/admin.service';
import * as moment from 'moment';
import { AuthenticationService } from 'src/app/core/authentication/authentication.service';
import { browserRefresh } from 'src/app/app.component';
import { filter, pairwise } from 'rxjs/operators';
import { Location } from '@angular/common';
import { HttpParams } from '@angular/common/http';

@Component({
  selector: 'app-application-index',
  templateUrl: './application-index.component.html',
  styleUrls: ['./application-index.component.css']
})
export class ApplicationIndexComponent implements OnInit, OnDestroy {

  public settingsConfig = settingConfig;
  public pagination = {
    page: 1,
    limit: 10,
    totalDocuments: 0,
    search_string: ''
  };
  public applicationList = [];
  public cityList = [];
  public selectedCity = '';
  public openDocDiv = false;
  public browserRefresh = false;
  public previousUrl: string;
  public fee_type:any;
  public isPaynow:any= true


  private subscription: Subscription = new Subscription();


  @ViewChild('cityModal', { static: false }) cityModal: ElementRef;
  @ViewChild('cityModalCloseref', { static: false }) cityModalCloseref: ElementRef;
  @ViewChild('doc_modal', { static: false }) doc_modal: ElementRef;
  @ViewChild('openDocModal', { static: false }) openDocModal;
  @ViewChild('permitModal', { static: false }) permitModal: ElementRef;

  constructor(private router: Router, private userService: UsersService, private applicationService: ApplicationService, private toasterService: ToastrService, private adminService: AdminService, private route: ActivatedRoute, private authenticationService: AuthenticationService, private location: Location) {

  }

  ngOnInit() {
    this.userService.removeSelectedCity();
    
    this.userService.removeApplication();
    this.userService.removeLicenseTypeForSelectedCity();
    this.adminService.removeCurrentStaff();
    // this.browserRefresh = browserRefresh;
    // console.log('Refresh?: ', this.browserRefresh);
    // this.router.events
    //   .pipe(filter((e: any) => e instanceof RoutesRecognized),
    //     pairwise()
    //   ).subscribe((e: any) => {
    //     console.log(e[0].urlAfterRedirects); // previous url
    //   });
    this.subscription.add(this.route.queryParams.subscribe((data: any) => {
      if (data && data.csrfToken) {
        debugger
        this.subscription.add(this.applicationService.verifyCSRFToken({ token: data.csrfToken }).subscribe((data: any) => {
          this.authenticationService.loginDetailsBs.next(data.response);
          this.authenticationService.loggedOutBs.next(false);
          this.getCityList();
          this.applicationService.setSaveAndExit(false);
          const [path, query] = this.location.path().split('?');
          const params = new HttpParams({ fromString: query });
          const theValueIWant = params.get('theParamIWant');
          this.location.replaceState(path, params.delete('csrfToken').toString());
        }))
      } else {
        this.getCityList();
        this.applicationService.setSaveAndExit(false);
      }
    }));

  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  getCityList() {
    this.subscription.add(this.userService.getCityList().subscribe(data => {
      this.cityList = data;

      // console.log("data is ===>",  this.cityList)
      this.getApplicationList(this.pagination);
    }));
  }
  selectedTeam = {};
 
  getcityobj(v){
    // console.log("object",v)
  }
  selectCity(id) {
    let airportAddress = ''
    // console.log("valu is ===>",id)
    this.permitModal.nativeElement.click();
    this.cityList.forEach(val=>{
      if(id == val.id){
        // console.log("data is ==>",val)
        airportAddress = val.airport_address
      }
    })
    localStorage.setItem('airportAddress',airportAddress) 
    this.userService.setSelectedCity(id);
    this.selectedCity = id;
    this.cityList.forEach((cityObj) => {
      if (cityObj.id == this.selectedCity) {
        this.userService.setLicenseTypeForSelectedCity(JSON.stringify(cityObj.city_license_fee));
      }
    });
  }
  cityModalClose(){
   this.cityModalCloseref.nativeElement.value = '';
   this.selectedCity = '';
  }
  hideModal() {
    this.cityModal.nativeElement.click();
  }

  onClickSubmit() {
    if (this.selectedCity) {
      this.hideModal();
      setTimeout(() => {
        this.openDocModal.nativeElement.click();
      }, 350);
    }
  }

  onClickOkayGotIt() {
    // this.openDocDiv = false;
    // this.doc_modal.nativeElement.click();
    if (this.selectedCity) {
      this.hideModal();
      setTimeout(() => {
        this.openDocModal.nativeElement.click();
      }, 350);

      this.router.navigate(['user/application/type']);
    }
  }
 
  getApplicationList(pagination) {
    this.subscription.add(this.userService.getApplicationList(pagination).subscribe(data => {
      // console.log("valu is ===>",data)
      
     
      this.applicationList = data.response.map((arrayElement) => Object.assign({}, arrayElement));
      this.applicationList.forEach((obj) => {
        if (obj.application_payment_data && obj.application_payment_data.length > 1) {
         

         
          const paymentDetailsArraySorted = obj.application_payment_data.sort((a, b) => {
            // var c: any = moment(new Date(a.createdAt)).format('MM-DD-YYYY');
            // var d: any = moment(new Date(b.createdAt)).format('MM-DD-YYYY');
            var c: any = Number(moment(new Date(a.createdAt)));
            var d: any = Number(moment(new Date(b.createdAt)));
            return   c -d;
          });
          // console.log(paymentDetailsArraySorted)
          obj.application_payment_data = paymentDetailsArraySorted;
        }
      });
      this.applicationList.forEach((obj) => {
        let currentDate = new Date();
        if( obj.expiry_permit_date != null && moment(new Date(obj.expiry_permit_date)).format('MM-DD-YYYY') ==  moment(new Date(currentDate)).format('MM-DD-YYYY')){
          obj.expireStatus= false; 
        }
       else if (obj.expiry_permit_date != null && new Date(obj.expiry_permit_date).toISOString() <  new Date(currentDate).toISOString()) {
           obj.expireStatus= true;
       }else{
         obj.expireStatus= false;
        //  console.log("data is ==>",obj.expiry_permit_date,false)
       }
     });
      this.applicationList.forEach((obj) => {
        if (obj.application_payment_data && obj.application_payment_data.length > 0) {
          obj.application_payment_data.forEach(paymentData => {
           
            if (paymentData.status == null || paymentData.status == 0) {
              obj['payment_status_added'] = null;
            }
            if (obj.status == 1 && (paymentData.fee_type == 0 && paymentData.status == 3)) {
              // obj.status = 4;
              obj['submitted_date'] = paymentData.updatedAt;
            } else if (obj.status == 1 && (paymentData.fee_type == 0 && paymentData.status == 4)) {
              // obj.status = 4;
              obj['submitted_date'] = paymentData.updatedAt;
            } else if (paymentData.fee_type == 0 && paymentData.status == 4) {
              obj['submitted_date'] = paymentData.updatedAt;
            }
            if (paymentData.fee_type == 0) {
              obj['initial_payment_success'] = paymentData.status;
            }
            if (paymentData.fee_type == 0 && (paymentData.status == null || paymentData.status == 0 || paymentData.status == 2)) {
              // console.log("value is ===>",this.fee_type,0 )
              obj['fee_type'] = 0;
            } else if (paymentData.fee_type == 0 && (paymentData.status == 3 || paymentData.status == 4 || paymentData.status == 5 || paymentData.status == 1)) {
              obj['fee_type'] = 1;
              // console.log("value is ===>",this.fee_type ,1)

              obj['submitted_date'] = obj['submitted_date'] ? obj['submitted_date'] : paymentData.updatedAt;
            }
            if (paymentData.fee_type == 0 && paymentData.status == 2) {
              obj['submitted_date'] = '';
            }
            if (paymentData.riciept_url) {
              obj['riciept_url'] = paymentData.riciept_url;
            }
          });
        } else {
          obj['initial_payment_success'] = obj['payment_status'];
        }
        if (obj.cn_decisions && obj.cn_decisions.length > 0) {
          obj.cn_decisions.forEach((decisionObj) => {
            if (obj.status == 5 && decisionObj.decision == 5) {
              obj['approvedDate'] = decisionObj.updatedAt;
            }
          })
        }
        // this.cityList.forEach((cityObj) => {
        //   if (cityObj.id == obj.city_id) {
        //     if (cityObj.city_license_fee.length > 0) {
        //       cityObj.city_license_fee.forEach((licenseObj) => {
        //         if (licenseObj.id == obj.license_type) {
        //           obj['license_type_name'] = licenseObj.fee_name;
        //         }
        //       });
        //     }
        //   }
        // });
      });
      // console.log("data is ===>",this.applicationList)
      this.pagination.page = data.pagination.page;
      this.pagination.limit = data.pagination.limit;
      this.pagination.totalDocuments = data.pagination.totalDocuments;
    }));
  }
  
   
  paginate(page) {
    this.applicationList = [];
    this.pagination['page'] = page;
    this.getApplicationList(this.pagination);
  }

  checkPayNow(paymentData)  {
      
  // for (let index = 0; index < paymentData.length; index++) {

  //   const element = paymentData[index];
  //   if( paymentData[index].status == 0 ){
  //     this.isPaynow = true;
  //     break;
  //   }
  //    else if( paymentData[index].status == 3 ||  paymentData[index].status == 4 ||  paymentData[index].status == 5){
  //       this.isPaynow = false
  //       return false
  //     }else{
  //       this.isPaynow = true
  //       return true
  //     }
    
  // }
  const paymentStatus = paymentData.filter(val => val.status == 0);

  console.log("status",paymentStatus)
  paymentData.filter((val=>{

      // if(val.status == 0 ){
      //   this.isPaynow = true;
      //   return false
      // }
      //  else if( val.status == 3 || val.status == 4 || val.status == 5){
      //     this.isPaynow = false
      //     return false
      //   }
        // else{
        //   this.isPaynow = false;
        //   return true
        // }
      }))

      
      for (let i = 0; i < paymentData.length; i++) {
        const element = paymentData[i];
        if(element.status == 0 ){
          this.isPaynow = true;
          break;
          // return false
        }
         else if( element.status == 3 || element.status == 4 || element.status == 5){
            this.isPaynow = false
            // return false
          }
          // else{
          //   this.isPaynow = false;
          //   return true
          // }
        
      }

     

  }
  

  searchApplication(event) {
    if (event.target.value.length > 2 || event.target.value.length == 0) {
      this.pagination.search_string = event.target.value;
      this.getApplicationList(this.pagination);
    }
  }

  editApplication(application) {

    // if (application['initial_payment_success'] == 3 || application['initial_payment_success'] == 1 || application['initial_payment_success'] == 4) {
    //   this.goToApplicationDetailsPageAfterPaymentComplete(application);
    // } else {
      this.subscription.add(this.userService.getApplicationById(application.id).subscribe((data: any) => {
        this.userService.setCurrentApplication({ response: data, isEdit: true });
        debugger
        // this.userService.setLicenseTypeForSelectedCity(JSON.stringify(data.city_detail.city_license_fee));
        // if (data.bl_acknowledge_data && data.bl_owner && data.bl_owner.length > 0) {
        //   this.router.navigate(['user/application/type']);
        // } else 
        
        // console.log("data is edit",data)
        // if (data.application_payment_data && data.application_payment_data.length > 0) {
        //   application.application_payment_data.forEach((element) => {
        //     if (element.fee_type == 0 && element.status == 3) {
        //       console.log("enter 1")
        //       // this.fee_type = 1
        //       return 
        //     } 
        //     else if (element.fee_type == 0 && (element.status == 0 || element.status == null)) {
        //       console.log("enter 0")
        //       // this.fee_type = 0
        //       return 0;
        //     }
        //   });
        // } else {
        //   console.log("enter outSide")
        //   this.fee_type = 0
        //   return 0;
        // }
        let fti = data.bl_business_description ?  data.bl_business_description : null
        let fti_number = fti ? fti.is_fti_number : null

        let njbrcCheck = data.bl_business_description ? data.bl_business_description : null
        let business_name = njbrcCheck ? njbrcCheck.business_name : null
        if(data.status == 2){
          this.router.navigate(['user/application/type']);
          localStorage.setItem('airportAddress',data.city_detail.airport_address) 
        }else if(data.status == 1 || data.status == 0 || data.status == 2){
          localStorage.setItem('airportAddress',data.city_detail.airport_address) 
          if (data.bl_premises_data && data.bl_owner && data.bl_owner.length > 0 && data.bl_acknowledge_data) {
            this.router.navigate(['user/application/review']);
          } else if(data.bl_premises_data && data.bl_owner && data.bl_owner.length > 0){
            this.router.navigate(['user/application/acknowledgement']);
          }else if (data.bl_owner.length > 0) {
            this.router.navigate(['user/application/premises']);
          } else if (business_name) {
            this.router.navigate(['user/application/ownership']);
          } else if (data.bl_applicant_data) {  
            this.router.navigate(['user/application/busniess']);
          } else if (fti_number) {  
            this.router.navigate(['user/application/applicant']);
          } else if (data.location_type) {
            this.router.navigate(['user/application/ein']);
          }else if (data.type) {
            this.router.navigate(['user/application/location']);
          }
        }else{
          this.router.navigate(['user/application/basic-details']);
        }
       
      }));
    // }
  }

  goToApplicationDetailsPageAfterPaymentComplete(application) {
    this.subscription.add(this.userService.getApplicationById(application.id).subscribe((data: any) => {
      this.userService.setCurrentApplication({ response: data, isEdit: true });
      this.userService.setLicenseTypeForSelectedCity(JSON.stringify(data.city_detail.city_license_fee));
      this.router.navigate(['user/application/basic-details']);
    }));
  }

  navigateToPaymentPage(applicationId, feeType, application) {
    debugger
    if (application.bl_acknowledge_data && application.bl_premises_data && application.bl_owner.length > 0) {
      this.router.navigate(['user/application/payment'], { queryParams: { applicationId, feeType } });
    } else if (!application.bl_acknowledge_data) {
      this.toasterService.error('Please submit all application details');
    } else if (application.bl_acknowledge_data && application.bl_premises_data && application.bl_owner.length == 0) {
      this.toasterService.error('Please add Owners / Officers');
    }
  }

  downloadPermit(id) {
    this.applicationService.downloadPermit(id, 2, 1);
  }

  checkAllPaymentNotCompleted(paymentList, status = null) {
    const found = paymentList.filter(el => el['status'] == status || el['status'] == 0 || el['status'] == 2)
    if (paymentList.length > 0 && found.length == 0) {
      return true;
    } else {
      return false;
    }
  }

  modifyApplication(application) {
    this.subscription.add(this.userService.getApplicationById(application.id).subscribe((data: any) => {
      this.userService.setCurrentApplication({ response: data, isEdit: true });
      this.userService.setLicenseTypeForSelectedCity(JSON.stringify(data.city_detail.city_license_fee));
      if (data.bl_acknowledge_data  && data.cn_ownership_detail && data.bl_owner.length > 0) {
      this.router.navigate(['user/application/type']);
      } else if (data.bl_premises_data && data.bl_owner && data.bl_owner.length > 0) {
        this.router.navigate(['user/application/acknowledgement']);
      } else if (data.bl_owner.length > 0) {
        this.router.navigate(['user/application/premises']);
      } else if (data.bl_applicant_data) {
        this.router.navigate(['user/application/ownership']);
      } else if (data.location_type) {
        this.router.navigate(['user/application/applicant']);
      } else if (data.bl_owner) {
        this.router.navigate(['user/application/premises']);
      }else{
        this.router.navigate(['user/application/location']);
      }
    }));
  }

  downloadReceipt(receiptUrl) {
    if (receiptUrl) {
      window.open(receiptUrl, '_blank');
    }
  }

  downloadOwnerConsentSample() {
    window.open(environment.host + 'uploads/Property_Access_Consent_Form.docx', '_blank');
  }

  goToAdditionalInfo(application) {
    if (application.is_additional_form_submit == 1) {
      window.open(`${environment.host}user/application/additional-info?id=${application.id}`, '_blank');
    } else {
      this.router.navigate(['user/application/additional-info'], { queryParams: { id: application.id } });
    }
  }

 


}
