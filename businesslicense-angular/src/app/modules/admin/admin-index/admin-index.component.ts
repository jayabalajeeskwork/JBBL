import { ToastrService } from 'ngx-toastr';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { settingConfig } from 'src/app/configs';
import { AuthenticationService } from 'src/app/core/authentication/authentication.service';
import { AdminService } from 'src/app/core/services/admin/admin.service';
import * as moment from 'moment';
import { UsersService } from 'src/app/core/services';

@Component({
  selector: 'app-admin-index',
  templateUrl: './admin-index.component.html',
  styleUrls: ['./admin-index.component.css']
})
export class AdminIndexComponent implements OnInit, OnDestroy {

  public selectedFile = null;
  public errorMessage = '';
  public errorMessageZip = '';
  public hideModal = false;
  public currentUser = null;
  public bsRangeValue: Date[];
  public key:any;
  public pagination = {
    page: 1,
    limit: 10,
    totalDocuments: 0,
    all:1,
  };
  public searchString = '';
  public applicationList = [];
  public applicationType = 1;
  public settingsConfig = settingConfig;
  public searchFilter = {
    startDate: null,
    endDate: null,
    status: {
      draft: 0,
      // complete: 0,
      incomplete: 0,
      accepted: 0,
      submitted: 0,
      approved: 0,
      denied: 0,
      issued:0,
      reviewed:0,
      expire:0,
      all:0
    }
  }
  public maxDate = new Date();
  public minDate = moment(new Date()).add(-50, 'years').toDate();
  public adminData:any;
  public activeTab:any;
  public color=false;
  public subActive:boolean=true;
  public activeNew:boolean=false;
  public activeApproved:boolean=false;
  public activeDenied:boolean=false;
  public activeReview:boolean=false;
  public activeInspect:boolean=false;
  public activeIssued:boolean=false;
  private subscription: Subscription = new Subscription();
  public selectedFileZip:any;
  public ZipimageName:any;
  public isZipAddress=true;
  constructor(private adminService: AdminService, private authenticationService: AuthenticationService, private router: Router, private activatedRoute: ActivatedRoute, private toasterService: ToastrService, private userService: UsersService) { }
@ViewChild('uploadZipCodes',{static:true})uploadZipCodes:ElementRef
  ngOnInit() {
    this.userService.removeApplication();
    this.adminService.removeCurrentStaff();
    this.subscription.add(this.activatedRoute.queryParams.subscribe(data => {
      this.applicationType = data.type ? data.type : 1;
      this.getApplicationIndex(this.pagination);
    }));
    this.subscription.add(this.authenticationService.getUserInfo().subscribe(data => {
      this.currentUser = data;
    }));

  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  selectFile(event) {
    this.selectedFile = event.target.files[0];
    this.errorMessage = '';
  }

  clearSelectedFile() {
    this.selectedFile = null;
    this.errorMessage = '';
  }

  uploadAddress() {
    this.selectedFile = null;
  }

  uploadAddressFile() {
    if (this.errorMessage != '' || !this.selectedFile) {
      return false;
    }
    this.hideModal = true;
    let formData = new FormData();
    formData.append('city_address', this.selectedFile);
    // formData.append('id', this.currentUser.id);
    // let payload = {
    //   id: this.currentUser.id,
    //   city_address: this.selectedFile
    // }
    this.subscription.add(this.adminService.saveAddressCSVFile(formData).subscribe((data: any) => {
      this.toasterService.success("Address uploaded successfully");
      this.selectedFile = null;
      this.hideModal = false;
    }, (error: any) => {
      this.selectedFile = null;
      this.hideModal = false;
    }));
  }


  uploadeZip() {
    if (this.errorMessageZip != '' || !this.selectedFileZip) {
      return false;
    }
    let formData = new FormData();
    if (this.selectedFileZip) {
      formData.append('zip_code', this.selectedFileZip);
    }
    this.subscription.add(this.adminService.saveZipCodeCSVFile(formData).subscribe((data: any) => {
      this.toasterService.success("ZipCode uploaded successfully");
      this.selectedFileZip = null;
      this.ZipimageName = null;
      this.uploadZipCodes.nativeElement.click();
    }, (error: any) => {
      this.selectedFileZip = null;
    }));
  }
  selectFileZip(event) {
    this.selectedFileZip = event.target.files[0];
    this.ZipimageName = event.target.files[0].name;
    this.isZipAddress = false;
    this.errorMessageZip = '';
  }
  clearZip() {
    this.isZipAddress = true;
    this.selectedFileZip = null;
    this.ZipimageName = '';
    this.errorMessageZip = '';

  }
  getApplicationIndex(pagination) {
    debugger
    console.log("date is",)
    if(this.searchFilter.startDate != 'Invalid Date'){
      if (this.searchFilter.startDate) {
        pagination.submission_from = this.searchFilter.startDate.toISOString()
      } else {
        // pagination.submission_from = null;
        delete pagination.submission_from;
      }
      if (this.searchFilter.endDate) {
        pagination.submission_to = this.searchFilter.endDate.toISOString()
      } else {
        // pagination.submission_to = null;
        delete pagination.submission_to;
      }
    }
   
    if (this.searchFilter.status.issued == 1) {
      pagination.issued = 1
    } else {
      // pagination.issued = 0
      delete pagination.issued;
    }
    if (this.searchFilter.status.draft == 1) {
      pagination.draft = 1
    } else {
      // pagination.draft = 0
      delete pagination.draft;
    }
    if (this.searchFilter.status.all == 1) {
      pagination.all = 1
    } else {
      // pagination.all = 0
      delete pagination.all;
    }
    if (this.searchFilter.status.submitted == 1) {
      pagination.submitted = 1
    } else {
      // pagination.submitted = 0
      delete pagination.submitted;
    }
   
    if (this.searchFilter.status.incomplete == 1) {
      pagination.incomplete = 1
    } else {
      // pagination.incomplete = 0
      delete pagination.incomplete;
    }
    //  if (this.searchFilter.status.complete == 1) {
    //   pagination.complete = 1
    // }
    if (this.searchFilter.status.accepted == 1) {
      pagination.accepted = 1
    } else {
      // pagination.accepted = 0
      delete pagination.accepted;
    }
    if (this.searchFilter.status.approved == 1) {
      pagination.approved = 1
    } else {
      // pagination.approved = 0
      delete pagination.approved;
    }
    if (this.searchFilter.status.expire == 1) {
      pagination.expire = 1
    } else {
      // pagination.expire = 0
      delete pagination.expire;
    }
    // if (this.searchFilter.status.issued == 1) {
    //   pagination.approved = 1
    // } else {
    //   // pagination.approved = 0
    //   delete pagination.approved;
    // }
    if (this.searchFilter.status.reviewed == 1) {
      pagination.reviewed = 1
    } else {
      // pagination.reviewed = 0
      delete pagination.reviewed;
    }
    if (this.searchFilter.status.denied == 1) {
      pagination.denied = 1
    } else {
      // pagination.denied = 0
      delete pagination.denied;
    }
    this.subscription.add(this.adminService.getApplicationList({ ...pagination }).subscribe(data => {
      this.applicationList = data.response.map((arrayElement) => Object.assign({}, arrayElement));
      this.applicationList.forEach((obj) => {
        if (obj.payment_details && obj.payment_details.length > 1) {
          const paymentDetailsArraySorted = obj.payment_details.sort((a, b) => {
            var c: any = moment(new Date(a.createdAt)).format('MM-DD-YYYY');
            var d: any = moment(new Date(b.createdAt)).format('MM-DD-YYYY');
            return c - d;
          });
          // console.log(paymentDetailsArraySorted)
          obj.payment_details = paymentDetailsArraySorted;
        }
      });
      this.applicationList = [...data.response]
      this.applicationList.forEach((obj) => {
        if (obj.bl_decision_details.length > 0) {
          const issuedDate = obj.bl_decision_details.sort((a, b) => {
            var c: any = moment(new Date(a.createdAt));
            var d: any = moment(new Date(b.createdAt));
            return d -c ;
          });
          obj.issuedDate = issuedDate[0]
        }
      });
      this.applicationList.forEach((obj) => {
        let currentDate = new Date();
        if( obj.expiry_permit_date != null &&  moment(new Date(obj.expiry_permit_date)).format('MM-DD-YYYY') ==  moment(new Date(currentDate)).format('MM-DD-YYYY')){
          obj.expireStatus= false; 
        }
       else if (obj.expiry_permit_date != null && new Date(obj.expiry_permit_date).toISOString() <  new Date(currentDate).toISOString()) {
           obj.expireStatus= true;
       }else{
         obj.expireStatus= false;
       }
     });
      this.applicationList.forEach((obj) => {
        if (obj.payment_details && obj.payment_details.length > 0) {
          obj.payment_details.forEach((paymentData) => {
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
            if (paymentData.fee_type == 0 && (paymentData.status == null || paymentData.status == 0 || paymentData.status == 2)) {
              obj['fee_type'] = 0;
            } else if (paymentData.fee_type == 0 && (paymentData.status == 3 || paymentData.status == 4 || paymentData.status == 5 || paymentData.status == 1)) {
              obj['fee_type'] = 1;
              obj['submitted_date'] = obj['submitted_date'] ? obj['submitted_date'] : paymentData.updatedAt;
            }
            if (paymentData.fee_type == 0 && paymentData.status == 2) {
              obj['submitted_date'] = '';
            }
          });
        }
        if (obj.city_detail && obj.city_detail.city_license_fee.length > 0) {
          obj.city_detail.city_license_fee.forEach((licenseObj) => {
            if (licenseObj.id == obj.license_type) {
              obj['license_type_name'] = licenseObj.fee_name;
            }
          })
        }
      });
      this.pagination.page = data.pagination.page;
      this.pagination.limit = data.pagination.limit;
      this.pagination.totalDocuments = data.pagination.totalDocuments;
      // console.log("application data ",this.applicationList)
    }));
  }

  paginate(page) {
    this.applicationList = [];
    this.pagination['page'] = page;
    this.getApplicationIndex(this.pagination);
  }

  searchApplication() {
    debugger
    if(this.key){
      this.subActive = false;
      this.activeNew =false;
      this.activeApproved = false;
      this.activeDenied = false;
      this.activeReview = false;
      this.activeIssued = false;
      this.filterReset();
      if(this.key == 'draft'){
        this.searchFilter['status'][this.key] =  1;
      }else if(this.key == 'incomplete'){
        this.searchFilter['status'][this.key] =  1;
      }else if(this.key == 'submitted'){
        this.searchFilter['status'][this.key] =  1;
      }else if(this.key == 'denied'){
        this.searchFilter['status'][this.key] =  1;
      }
    }
   
    if (this.searchString.length > 2 || this.searchString.length == 0) {
      if (this.searchString) {
        this.pagination['search_string'] = this.searchString
      } else {
        delete this.pagination['search_string'];
      }
      // this.pagination['search_string'] = this.searchString ? this.searchString : '';
      this.pagination['page'] = 1;
      let pagination = { ...this.pagination, };
      this.getApplicationIndex(pagination);
    }
  }
  filterReset(){
    this.searchFilter['status']['incomplete'] =  0;
    this.searchFilter['status']['submitted'] =  0;
    this.searchFilter['status']['denied'] =  0;
    this.searchFilter['status']['draft'] =  0;
    this.searchFilter['status']['expire'] =  0;
    this.searchFilter['status']['issued'] =  0;
    this.searchFilter['status']['reviewed'] =  0;
    this.searchFilter['status']['all'] =  0;
  }
  goToApplicationDetail(application) {
    if (this.currentUser.role != 6) {
      this.router.navigate(['admin/application-detail'], { queryParams: { id: application.id } });
    }
  }
  selectFilter(event, mainKey, key) {this.key = key;}

  resetSearchFilter() {
    this.searchFilter = {
      startDate: null,
      endDate: null,
      status: {
        draft: 0,
        // complete: 0,
        incomplete: 0,
        accepted: 0,
        submitted: 0,
        approved: 0,
        denied: 0,
        issued:0,
        reviewed:0,
        expire:0,
        all:0
      }
    }
    this.bsRangeValue = [];
    this.pagination['page'] = 1;
    this.permitType('all')
    // this.getApplicationIndex(this.pagination);

  }

  handleDateRange(event) {
    if (event) {
      this.searchFilter.startDate = new Date(event[0]),
        this.searchFilter.endDate = new Date(event[1])
    }
  }

  sendAddedQuestion(application) {
    this.subscription.add(this.adminService.sendAdditionalInfoDocLink({ id: application.id }).subscribe((data: any) => {
      if (data) {
        this.toasterService.success('Added questions sent successfully');
        this.getApplicationIndex(this.pagination);
      }
    }));
  }

  permitType(value2){    
    // debugger
       this.filterReset();
      this.searchFilter.status.approved = 0;
      this.searchFilter.status.submitted = 0;
      this.searchFilter.status.denied = 0;
      this.searchFilter.status.reviewed = 0;
      this.searchFilter.status.expire = 0;
      this.searchFilter.status.issued = 0;
      this.searchFilter.status.all = 1;
      this.subActive = true;
      this.activeNew =false;
      this.activeApproved = false;
      this.activeDenied = false;
      this.activeReview = false;
      this.activeIssued = false;
     if(value2 == "new"){
      debugger
      this.subActive = false;
      this.activeApproved = false;
      this.activeDenied = false;
      this.activeReview = false;
      this.activeInspect = false;
      this.activeIssued = false;   
      this.activeNew =true;
      this.searchFilter.status.submitted = 1;
      this.searchFilter.status.approved = 0;
      this.searchFilter.status.denied = 0;
      this.searchFilter.status.reviewed = 0;
      this.searchFilter.status.all = 0;
      this.searchFilter.status.expire = 0;
      this.searchFilter.status.issued = 0;
    }else if(value2 == "approved"){
      this.subActive = false;
      this.activeNew =false;
      this.activeDenied = false;
      this.activeReview = false;   
      this.activeInspect = false;   
      this.activeApproved = true;
      this.activeIssued = false;   
      this.searchFilter.status.approved = 1;
      this.searchFilter.status.submitted = 0;
      this.searchFilter.status.denied = 0;
      this.searchFilter.status.reviewed = 0;
      this.searchFilter.status.all = 0;
      this.searchFilter.status.expire = 0;
      this.searchFilter.status.issued = 0;
    }else if(value2 == "denied"){
      this.subActive = false;
      this.activeNew =false;
      this.activeApproved = false;
      this.activeReview = false;
      this.activeInspect = false;
      this.activeDenied = true;
      this.activeIssued = false;   
      this.searchFilter.status.denied = 1;
      this.searchFilter.status.approved = 0;
      this.searchFilter.status.submitted = 0;
      this.searchFilter.status.reviewed = 0;
      this.searchFilter.status.all = 0;
      this.searchFilter.status.expire = 0;
      this.searchFilter.status.issued = 0;
    }else if(value2 == 'review'){
      this.subActive = false;
      this.activeNew =false;
      this.activeApproved = false;
      this.activeDenied = false;
      this.activeInspect = false;
      this.activeIssued = false;   
      this.activeReview = true;
      this.searchFilter.status.denied = 0;
      this.searchFilter.status.approved = 0;
      this.searchFilter.status.submitted = 0;
      this.searchFilter.status.all = 0;
      this.searchFilter.status.expire = 0;
      this.searchFilter.status.issued = 0;
      this.searchFilter.status.reviewed = 1;
    }else if(value2 == 'expire'){
      this.subActive = false;
      this.activeNew =false;
      this.activeDenied = false;
      this.activeReview = false;   
      this.activeInspect = false;  
      this.activeIssued = false;    
      this.activeApproved = true;
      this.searchFilter.status.denied = 0;
      this.searchFilter.status.approved = 0;
      this.searchFilter.status.submitted = 0;
      this.searchFilter.status.all = 0;
      this.searchFilter.status.reviewed = 0;
      this.searchFilter.status.issued = 0;
      this.searchFilter.status.expire = 1;
    }else if(value2 == 'issued'){
      this.subActive = false;
      this.activeNew =false;
      this.activeDenied = false;
      this.activeReview = false;   
      this.activeInspect = false;  
      this.activeApproved = false;
      this.activeIssued = true;    
      this.searchFilter.status.denied = 0;
      this.searchFilter.status.approved = 0;
      this.searchFilter.status.submitted = 0;
      this.searchFilter.status.all = 0;
      this.searchFilter.status.reviewed = 0;
      this.searchFilter.status.expire = 0;
      this.searchFilter.status.issued = 1;
    }
    
    this.pagination['page'] = 1;
    this.getApplicationIndex(this.pagination);
  }
  omit_number(event) {
    var  k = event.charCode;  //         k = event.keyCode;  (Both can be used)
     return((k > 64 && k < 91) || (k > 96 && k < 123) || k == 8 || k == 32 || (k >= 48 && k <= 57)); 
  }
  resetSearch(){
    console.log("clear value is ==>",)
      this.resetSearchFilter();
      this.bsRangeValue = [];
      this.searchFilter.startDate = null
        this.searchFilter.endDate = null
      this.searchString = '' 
      delete this.pagination['search_string'];
      this.pagination['page'] = 1;
      let pagination = { ...this.pagination, };
      this.getApplicationIndex(pagination);
  }
  goToDasBoard(){
    this.router.navigate(['/admin/dasboard'])

  }
}
