import { ToastrService } from 'ngx-toastr';
import { Component, OnDestroy, OnInit,ElementRef,ViewChild} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { settingConfig } from 'src/app/configs';
import { AuthenticationService } from 'src/app/core/authentication/authentication.service';
import { AdminService } from 'src/app/core/services/admin/admin.service';
import * as moment from 'moment';
import { UsersService } from 'src/app/core/services';
import * as xlsx from 'xlsx';

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.css']
})


export class ReportComponent implements OnInit, OnDestroy{
  @ViewChild('report', { static: false }) report: ElementRef;
  @ViewChild('selectMonths', { static: true }) selectMonths: ElementRef;
  @ViewChild('selectTypes', { static: true }) selectTypes: ElementRef;
  @ViewChild('selectSubTypes', { static: true }) selectSubTypes: ElementRef;
  @ViewChild('myModal', { static: true }) myModal: ElementRef;
  @ViewChild('selectZipCodes', { static: true }) selectZipCodes: ElementRef;
  @ViewChild('mySmsModal', { static: true }) mySmsModal: ElementRef;

  public smsFormGroup: FormGroup;
  public selectedFile = null;
  public errorMessage = '';
  public imageName:string ;
  public hideModal = false;
  public currentUser = null;
  public  optionValue:any = null;
  public  ShowDateField:boolean = true;
  public  isTruehh:boolean = true;
  public isTrue = false;
  public description = null;
  public page = 1
  public isDate=true;
  public isTrues = false;
  public selectAllCheck = false;
  public isTrueaa = true;
  public newArray = [];
  public checkCounter = null;
  public checkResult = undefined;
  public isDaterangepickerOpen = false;
  public pagination = {
    page: 1,
    limit: 10,
    totalDocuments: 0,
    all:1,
    subtype_id:null,
    type_id:null,
    zip_code:null,
    airtport_address:null,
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
      all:0
    }
  }
  public maxDate = new Date();
  public currentDate = new Date();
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
  public Array = [];
  public month_to_date:any;
  public quertly_to_date:any;
  public year_to_date:any;
  public lastFromDate:any;
  public lastToDate:any;
  public last_quarterToDate:any;
  public last_quarterFromDate:any;
  public last_year_FromDate:any;
  public last_year_ToDate:any;
  public bsRangeValue: Date[];
  public postSelected = []
  public selectOnea = [];
  public selectOne = [];
  public sendApplication = [];
  public typeList = [];
  public SUbTypeList = [];
  public zipCodeList = [];
  public isSubmitSms = false;
  private subscription: Subscription = new Subscription();
  @ViewChild('checkbox', { static: false }) checkbox: ElementRef;

  constructor(private adminService: AdminService, private fb: FormBuilder,private authenticationService: AuthenticationService, private router: Router, private activatedRoute: ActivatedRoute, private toasterService: ToastrService, private userService: UsersService) { }

  ngOnInit() {
    this.initializesmsFormGroup();
    this.userService.removeApplication();
    this.adminService.removeCurrentStaff();
    this.subscription.add(this.activatedRoute.queryParams.subscribe(data => {
      this.applicationType = data.type ? data.type : 1;
      this.getExpirePermit(this.pagination);
    }));
    this.subscription.add(this.authenticationService.getUserInfo().subscribe(data => {
      this.currentUser = data;
    }));
    this.getTypesList();
    let date = new Date();
    this.Array = [];
    let months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
    for(let i=1 ; i<13; i++){
        let perv_month = date.getMonth() - i
        let year = date.getFullYear();
        if(perv_month < 0){
            perv_month = 13 - i;
            year = year - 1;
        }
        this.Array.push({month:months[Math.abs(perv_month)],year:year,monthnum:perv_month} );
    }
    this.zipCodeLists();
  }


  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
  initializesmsFormGroup() {
    this.smsFormGroup = this.fb.group({
      phone_no: ['', [Validators.required]],
      sms_discriptions: ['', [Validators.required]]
    });
  }
 
  selectFile(event) {
    this.selectedFile = event.target.files[0];
    this.errorMessage = '';
  }

  clearSelectedFile() {
    this.selectedFile  = null;
    this.description = null;
    this.errorMessage = '';

  }

  clearSendsms(){
    this.smsFormGroup.reset();
    this.smsFormGroup.controls.phone_no.setValue('');
  }

  uploadAddress() {
    this.selectedFile = null;
  }


  uploadAddressFile() {
   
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
 
  getExpirePermit(pagination) {
    //
    if (this.searchFilter.startDate) {
      // pagination.submission_from = this.searchFilter.startDate.toISOString()
            pagination.expire_from = this.searchFilter.startDate.toISOString()

    } else {
      // pagination.submission_from = null;
      // delete pagination.submission_from;
      delete pagination.expire_from
    }
    if (this.searchFilter.endDate) {
      // pagination.submission_to = this.searchFilter.endDate.toISOString()
            pagination.expire_to = this.searchFilter.endDate.toISOString()

    } else {
      // pagination.submission_to = null;
      delete pagination.expire_to;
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
    this.subscription.add(this.adminService.adminexpirePermit({ ...pagination }).subscribe(data => {
      this.applicationList = data.response.map((arrayElement) => Object.assign({}, arrayElement));
      this.applicationList.forEach((obj) => {
        if (obj.payment_details && obj.payment_details.length > 1) {
          const paymentDetailsArraySorted = obj.payment_details.sort((a, b) => {
            var c: any = moment(new Date(a.createdAt)).format('MM-DD-YYYY');
            var d: any = moment(new Date(b.createdAt)).format('MM-DD-YYYY');
            return c - d;
          });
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
        let newArray = [];
        this.checkResult = undefined;
        for (let i = 0; i < this.pagination.totalDocuments ; i++) {  

          let s = this.sendApplication.every(obj=>obj.active == true )
          let checkCounter = null;
          this.applicationList.filter(item=>{
            this.sendApplication.filter(items=>{
              if(items.active == true && item.id == items.id){
                  item.active = true,
                  item.pageNo = items.pageNo;
                  newArray.push(item)
                debugger
                  if(newArray.length >= 1  && newArray.length < 10  ){
                    this.isTrue = true
                  }else{
                    this.isTrue = false;
                  }
              }
            })
            if(item.active == true && item.pageNo == this.page){
                checkCounter = checkCounter + 1;
              }
            this.checkResult =  checkCounter == null ? null : (checkCounter == this.applicationList.length)?'allCheck':'-minus';
            if(this.checkResult == '-minus'){
              this.isTrue = true;
              this.checkbox.nativeElement.checked = false
            }else if(this.checkResult == 'allCheck'){
              this.isTrue = false;
              this.checkbox.nativeElement.checked = true
            }else{
              this.isTrue = false;
              this.checkbox.nativeElement.checked = false
            }
          })
          if(newArray.length == 0){
            this.isTrue = false
          }
          this.newArray = newArray
          break;  
        }
      });
      this.applicationList.forEach((obj) => {
        let currentDate = new Date();
        if(obj.expiry_permit_date != null && moment(new Date(obj.expiry_permit_date)).format('MM-DD-YYYY') ==  moment(new Date(currentDate)).format('MM-DD-YYYY')){
          obj.expireStatus= false; 
        }
       else if (obj.expiry_permit_date != null && new Date(obj.expiry_permit_date).toISOString() <  new Date(currentDate).toISOString()) {
           obj.expireStatus= true;
       }else{
         obj.expireStatus= false;
       }
     });
      this.pagination.page = data.pagination.page;
      this.pagination.limit = data.pagination.limit;
      this.pagination.totalDocuments = data.pagination.totalDocuments;
    }));   
  }
  
  paginate(page) {
    this.checkResult = undefined;
    this.applicationList = [];
    this.pagination['page'] = page;
    this.page = page;
    this.getExpirePermit(this.pagination);
    
  }

  searchApplication() {
    //
    if (this.searchString.length > 2 || this.searchString.length == 0) {
      if (this.searchString) {
        this.pagination['search_string'] = this.searchString
      } else {
        delete this.pagination['search_string'];
      }
      this.pagination['page'] = 1;
      let pagination = { ...this.pagination, };
      this.getExpirePermit(pagination);
    }
  }

  goToApplicationDetail(application) {
    if (this.currentUser.role != 6) {
      this.router.navigate(['admin/application-detail'], { queryParams: { id: application.id } });
    }
  }

  selectFilter(event, mainKey, key) {
    this.searchFilter[mainKey][key] = event.target.checked ? 1 : 0;
  }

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
        all:0
      }
    }
    this.pagination['page'] = 1;
    // this.permitType('all')
    // this.getExpirePermit(this.pagination);

  }

  handleDateRange(event) {
  if(event == null ){
    event = [];
  }
    if (event.length > 0  ) {
      this.searchFilter.startDate = new Date(event[0]),
        this.searchFilter.endDate = new Date(event[1])
          this.searchApplication();
          this.uncheckApplication();
    }
  }

  sendAddedQuestion(application) {
    this.subscription.add(this.adminService.sendAdditionalInfoDocLink({ id: application.id }).subscribe((data: any) => {
      if (data) {
        this.toasterService.success('Added questions sent successfully');
        this.getExpirePermit(this.pagination);
      }
    }));
  }


  omit_number(event) {
    var  k = event.charCode;  //         k = event.keyCode;  (Both can be used)
     return((k > 64 && k < 91) || (k > 96 && k < 123) || k == 8 || k == 32 || (k >= 48 && k <= 57)); 
  }

  
  resetSearch(){
    this.selectTypes.nativeElement.value = "";
    this.selectMonths.nativeElement.value = "";
    this.selectSubTypes.nativeElement.value = "";
    this.selectZipCodes.nativeElement.value = "";
    this.sendApplication = [];
    this.bsRangeValue = [];
    this.searchFilter.startDate = null;
    this.searchFilter.endDate = null;
    this.pagination.subtype_id = null;
    this.pagination.type_id = null;
    this.pagination.zip_code = null;
    this.pagination.airtport_address = null;
    this.searchFilter.endDate = null;
    this.selectAllCheck = false;
    this.SUbTypeList = [];
    this.resetSearchFilter();
      this.searchString = '' 
      delete this.pagination['search_string'];
      this.pagination['page'] = 1;
      let pagination = { ...this.pagination, };
      this.getExpirePermit(pagination);
  }
 

selectAll(val){
  this.selectAllCheck = val;
if(val == true){
  this.sendApplication.push(...this.applicationList);
    this.applicationList.forEach(item=>{
    item.active = true,
    item.pageNo  = this.page
  })
}

if(val == false){
  this.applicationList.forEach(item=>{
    item.active = false;
    this.isTrue = false;
     this.sendApplication.forEach(val=>{
      if(item.active == false && val.pageNo == this.page){
        val.active = false;
        item.active = false
      }
    });
  })
  this.sendApplication = this.sendApplication.filter(item=>item.active == true)
}
this.sendApplication = this.sendApplication.reduce((unique, o) => {
  if(!unique.some(obj => obj.id === o.id)) {
    unique.push(o);
  }
  return unique;
},[])
}
descriptionTrue = false
discription(val){
  console.log(val)
 if(val.length == 0){
  this.descriptionTrue = true;
 }else{
  this.descriptionTrue = false;
 }
}
postSelectedData(value){
  const formData = new FormData();
  if(this.sendApplication.length == 0){
    this.toasterService.warning("please select at least one application for send notification");
    return true;
  }else{
    if(value == 1){
      this.myModal.nativeElement.click()
      return true;
    }
  }
   
  if(value == 2){
    if (!this.selectedFile ) {
      this.errorMessage = 'please upload Document'
    }
    if (!this.description) {
      this.descriptionTrue = true;
    }
    if(!this.selectedFile || !this.description)
    return false;
  }
 
 

  this.postSelected = this.sendApplication.map(item=>{
    return {
      address_id:item.address_id,
      address:item.address,
      airtport_address:item.airtport_address,
      business_zip_code:item.business_zip_code,
      city_id:item.city_id,
      createdAt:item.createdAt,
      ein:item.ein,
      expiry_permit_date:item.expiry_permit_date,
      gate:item.gate,
      google_address:item.google_address,
      id:item.id,
      is_business_license:item.is_business_license,
      issue_permit_date:item.issue_permit_date,
      last_updatted_date:item.last_updatted_date,
      legal_address:item.legal_address,
      license_no:item.license_no,
      license_type:item.license_type,
      location_type:item.location_type,
      payment_status:item.payment_status,
      payroll_status:item.payroll_status,
      permit_number:item.permit_number,
      police_status:item.police_status,
      postal_address:item.postal_address,
      reference_number:item.reference_number,
      standar_license:item.standar_license,
      status:item.status,
      submitted_date:item.submitted_date,
      terminal:item.terminal,
      type:item.type,
      updatedAt:item.updatedAt,
      user_id:item.user_id,
      zoning_status:item.zoning_status,
      user_detail:item.user_detail,
    }
  })
  // this.postSelected.forEach((obj, index) => {
  //   // formData.append(`array[${index}][user_detail]`, obj.user_detail);

  // });

   formData.append(`mail_array`,JSON.stringify(this.postSelected));
   formData.append(`document`,this.selectedFile);
   formData.append(`body`,this.description);
   this.subscription.add(this.adminService.postSelectedData(formData).subscribe((data: any) => {
    this.uncheckApplication();
    this.myModal.nativeElement.click();
    this.description = null;
    this.selectedFile  = null;
    // this.smsFormGroup.reset();
  }, (error: any) => {

  }));
}

sendSmsExpirePermit(){
  if(this.smsFormGroup.invalid){
    this.isSubmitSms = true;
    return false;
  }
  var normalizedNumber = this.smsFormGroup.controls.phone_no.value.replace(/\D/g, "");
  console.log(normalizedNumber )
 

  // return;
  let payloadSendSms = {
    mobileNumber:`${normalizedNumber}`,
    message:this.smsFormGroup.controls.sms_discriptions.value
  }
  this.subscription.add(this.adminService.sendSmsExpirePermit(payloadSendSms).subscribe((data: any) => {
    this.uncheckApplication();
    this.mySmsModal.nativeElement.click();
    this.smsFormGroup.reset();
    this.smsFormGroup.controls.phone_no.setValue('');
    // this.smsFormGroup.controls.sms_discriptions.setValue(null)
   this.isSubmitSms = false;
    this.description = null;
    this.selectedFile  = null;
  }, (error: any) => {

  }));
}
selectFiles(event) {
  this.selectedFile = event.target.files[0];
  this.imageName = event.target.files[0].name;
}
uncheckApplication(){
  this.checkbox.nativeElement.checked = false
  this.selectAllCheck = false;
  this.sendApplication = [];
  this.applicationList.forEach(item=>item.active=false);
}

selectApplication(val,application){
  this.selectOne.push(...this.sendApplication)
  this.selectOnea.push(...this.sendApplication)
  this.sendApplication.push(application);
  this.sendApplication = this.sendApplication.reduce((unique, o) => {
    if(!unique.some(obj => obj.id === o.id)) {
      unique.active = true;
      unique.push(o);
    }
    return unique;
},[])
  if(val == true){
    this.sendApplication.forEach(item=>{
      if(item.id == application.id){
        item.active = true;
        item.pageNo = this.page;
        this.selectOnea.push(item)
        this.selectOnea = this.selectOnea.reduce((unique, o) => {
            if(!unique.some(obj => obj.id === o.id)) {
              unique.active = true;
              unique.push(o);
            }
            return unique;
        },[])
        this.selectOnea = this.selectOnea.filter(item=>item.active == true)
        this.selectOnea = []
        this.applicationList.filter(item=>{
            if(item.active == true){
                this.selectOnea.push(item)
            }
        })
        if(this.selectOnea.length == this.applicationList.length){
          this.isTrue = false
          this.checkbox.nativeElement.checked = true
          this.selectAllCheck = true;
        }else{
          this.isTrue = true
          this.checkbox.nativeElement.checked = false
          this.selectAllCheck = false;
        }
      }

    })
  }
  
  if(val == false){
    this.selectOne = []
    this.sendApplication.forEach(item=>{
      if(item.id == application.id){
        item.active = false;
        item.pageNo = undefined;
        this.selectOne.push(item)
        this.selectOne = this.selectOne.reduce((unique, o) => {
          if(!unique.some(obj => obj.id === o.id)) {
            unique.push(o);
          }
          return unique;
      },[])
      this.applicationList.forEach(item=>{
        if(item.id == application.id){
            item.active = false;
        }
      })
      this.selectOne = this.selectOne.filter(item=>item.active == true)        
      this.applicationList.filter(item=>{
          if(item.active == true){
              this.selectOne.push(item)
          }
      })
      if(this.selectOne.length == this.applicationList.length){
        this.isTrue = false
        this.checkbox.nativeElement.checked = true
        this.selectAllCheck = true;
      }else{
        this.isTrue = true
        this.checkbox.nativeElement.checked = false
        this.selectAllCheck = false;
      }
      }
    })
  }
  this.sendApplication = this.sendApplication.filter(item=>item.active == true)
}

  exportToExcel() {
    if(this.sendApplication.length == 0){
      this.toasterService.warning("please select at least one application for export");
      return true;
    }
    const ws: xlsx.WorkSheet =   
    xlsx.utils.table_to_sheet(this.report.nativeElement);
    const wb: xlsx.WorkBook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(wb, ws, 'Sheet1');
    xlsx.writeFile(wb, 'report.xlsx');
    this.uncheckApplication();
  
   }
   
   selectMonth(val){
    this.uncheckApplication()
    let result = val.split(',')
    for(let i=0;i<=result.length;i++){
      var monthDate = result[0];
      var yearDate = result[1]   
      if(i == 0) break; 
      }
    var lastday = function(y,m){
    return  new Date(y, m +1, 0).getDate();
    }
    let minDate = lastday(yearDate,parseInt(monthDate))
    this.minDate = new Date(`'${parseInt(monthDate)+1}/${minDate}/${yearDate}'`) 
    this.maxDate =  new Date(`${parseInt(monthDate)+1}/${'01'}/${yearDate}`)
    this.bsRangeValue = [this.maxDate,this.minDate ];
    this.optionValue = monthDate
    const date = new Date();
    let currentDate= date.getMonth()+1+"/"+date.getDate()+"/"+date.getFullYear()
     if(this.optionValue == 'month_to_date'){
      this.isDate = true;
      this.ShowDateField = true;
      this.monthToDate();
      this.maxDate = new Date(this.month_to_date)
      this.minDate = new Date(currentDate)
      this.bsRangeValue = [this.maxDate,this.minDate ];
      this.searchFilter.startDate = this.maxDate,
      this.searchFilter.endDate =  this.minDate
      this.searchApplication()
    }else if(this.optionValue == 'quarter_to_date'){
      this.isDate = true;
      this.ShowDateField = true;
      // this.quertlyToDate();
      let quarter_month = 1;
      if(date.getMonth() == 0){
        quarter_month = 1
      }else if(date.getMonth() == 3){
        quarter_month = 4
      }else if(date.getMonth() == 6){
        quarter_month = 6
      }else if(date.getMonth() == 10){
        quarter_month = 10
      }
      this.quertly_to_date = new Date(`${quarter_month}/${1}/${date.getFullYear()}`)
      this.maxDate = this.quertly_to_date;
      this.minDate = new Date(currentDate)
      this.bsRangeValue = [this.maxDate,this.minDate ];
      this.searchFilter.startDate = this.maxDate,
      this.searchFilter.endDate =  this.minDate
      this.searchApplication()
    }else if(this.optionValue == 'year_to_date'){
      this.isDate = true;
      this.ShowDateField = true;
      this.yearToDate();
      this.maxDate = new Date(this.year_to_date)
      this.minDate = new Date(currentDate)
      this.bsRangeValue = [this.maxDate,this.minDate ];
      this.searchFilter.startDate = this.maxDate,
      this.searchFilter.endDate =  this.minDate
      this.searchApplication()
    }else if(this.optionValue == 'last_month'){
      this.isDate = true;
      this.ShowDateField = true;
      this.lastMonth();
      this.maxDate = new Date(this.lastFromDate)
      this.minDate = new Date(this.lastToDate)
      this.bsRangeValue = [this.maxDate,this.minDate ];
      this.searchFilter.startDate = this.maxDate,
      this.searchFilter.endDate =  this.minDate
      this.searchApplication()
    }else if(this.optionValue == 'last_quarter'){
      this.isDate = true;
      this.ShowDateField = true;
      this.lastQuarter();
      this.maxDate = new Date(this.last_quarterFromDate)
      this.minDate = new Date(this.last_quarterToDate)
      this.bsRangeValue = [this.maxDate,this.minDate ];
      this.searchFilter.startDate = this.maxDate,
      this.searchFilter.endDate =  this.minDate
      this.searchApplication()
    }else if(this.optionValue == 'last_year'){
      this.isDate = true;
      this.ShowDateField = true;
      this.lastYear();
      this.maxDate = new Date(this.last_year_FromDate)
      this.minDate = new Date(this.last_year_ToDate)
      this.bsRangeValue = [this.maxDate,this.minDate ];
      this.searchFilter.startDate = this.maxDate,
      this.searchFilter.endDate =  this.minDate
      this.searchApplication()
    }
    else if(this.optionValue == 'custom'){
      this.isDate = false;
      this.ShowDateField = false;
      this.bsRangeValue = []
      this.isDaterangepickerOpen=true;

    }else if(this.optionValue == 'in-three-month'){
      let currentDate= date.getMonth()+1+"/"+1+"/"+date.getFullYear()
      this.isDate = true;
      this.ShowDateField = true;
      // this.quertlyToDate();
      let quarter_month = 1;
      let fullYear = date.getFullYear()
      if(date.getMonth() == 0){
        quarter_month = 3 
        if(quarter_month = 3){
          var dayInMonthThree = 31
        }
      }else if(date.getMonth() == 1){
        quarter_month = 4
        if(quarter_month = 4){
          var dayInMonthThree = 30
        }
      }else if(date.getMonth() == 2){
        quarter_month = 5
        if(quarter_month = 5){
          var dayInMonthThree = 31
        }
      }else if(date.getMonth() == 3){
        quarter_month = 6
        if(quarter_month = 6){
          var dayInMonthThree = 30
        }
      }else if(date.getMonth() == 4){
        quarter_month = 7
        if(quarter_month = 7){
          var dayInMonthThree = 31
        }
      }else if(date.getMonth() == 5){
        quarter_month = 8
        if(quarter_month = 8){
          var dayInMonthThree = 31
        }
      }else if(date.getMonth() == 6){
        quarter_month = 9
        if(quarter_month = 9){
          var dayInMonthThree = 30
        }
      }else if(date.getMonth() == 7){
        quarter_month = 10
        if(quarter_month = 10){
          var dayInMonthThree = 31
        }
      }else if(date.getMonth() == 8){
        quarter_month = 12
        if(quarter_month = 12){
          var dayInMonthThree = 31
        }
      }else if(date.getMonth() == 9){
        quarter_month = 12
        if(quarter_month = 12){
          var dayInMonthThree = 31
        }
      }else if(date.getMonth() == 10){
        quarter_month = 1
        if(quarter_month = 1){
          var dayInMonthThree = 31
          fullYear =  fullYear+1
        }
      }
      else if(date.getMonth() == 11){
        quarter_month = 2
        if(quarter_month = 2){
          var dayInMonthThree = 28
          fullYear =  fullYear+1
        }
      }
     
      this.quertly_to_date = new Date(`${quarter_month}/${dayInMonthThree}/${fullYear}`)
      this.maxDate =  new Date(currentDate)
      this.minDate = this.quertly_to_date;
      this.bsRangeValue = [this.maxDate,this.minDate ];
      this.searchFilter.startDate = this.maxDate,
      this.searchFilter.endDate =  this.minDate
      this.searchApplication()
    }
    else if(this.optionValue == 'in-six-month'){
      let currentDate= date.getMonth()+1+"/"+1+"/"+date.getFullYear()

      this.isDate = true;
      this.ShowDateField = true;
      // this.quertlyToDate();
      let quarter_month = 1;
      let fullYear = date.getFullYear()
      if(date.getMonth() == 0){
        quarter_month = 6 
        if(quarter_month = 3){
          var dayInMonthThree = 30
        }
      }else if(date.getMonth() == 1){
        quarter_month = 7
        if(quarter_month = 7){
          var dayInMonthThree = 31
        }
      }else if(date.getMonth() == 2){
        quarter_month = 8
        if(quarter_month = 8){
          var dayInMonthThree = 31
        }
      }else if(date.getMonth() == 3){
        quarter_month = 9
        if(quarter_month = 9){
          var dayInMonthThree = 30
        }
      }else if(date.getMonth() == 4){
        quarter_month = 10
        if(quarter_month = 10){
          var dayInMonthThree = 31
        }
      }else if(date.getMonth() == 5){
        quarter_month = 11
        if(quarter_month = 11){
          var dayInMonthThree = 30
        }
      }else if(date.getMonth() == 6){
        quarter_month = 12
        if(quarter_month = 12){
          var dayInMonthThree = 31
        }
      }else if(date.getMonth() == 7){
        quarter_month = 1
        if(quarter_month = 1){
          var dayInMonthThree = 31
          fullYear =  fullYear+1
        }
      }else if(date.getMonth() == 8){
        quarter_month = 2
        if(quarter_month = 2){
          var dayInMonthThree = 28
          fullYear =  fullYear+1
        }
      }else if(date.getMonth() == 9){
        quarter_month = 3
        if(quarter_month = 3){
          var dayInMonthThree = 31
          fullYear =  fullYear+1
        }
      }else if(date.getMonth() == 10){
        quarter_month = 4
        if(quarter_month = 4){
          var dayInMonthThree = 30
          fullYear =  fullYear+1
        }
      }else if(date.getMonth() == 11){
        quarter_month = 5
        if(quarter_month = 5){
          var dayInMonthThree = 31
          fullYear =  fullYear+1
        }
      }
     
      this.quertly_to_date = new Date(`${quarter_month}/${dayInMonthThree}/${fullYear}`)
      this.maxDate =  new Date(currentDate)
      this.minDate = this.quertly_to_date;
      this.bsRangeValue = [this.maxDate,this.minDate ];
      this.searchFilter.startDate = this.maxDate,
      this.searchFilter.endDate =  this.minDate
      this.searchApplication()
    }
    else{
      this.isDate = true;
      this.ShowDateField = true;
      this.isDaterangepickerOpen=false;
      this.searchFilter.startDate = this.maxDate,
      this.searchFilter.endDate =  this.minDate
      this.searchApplication()
    }
   }
   
   monthToDate(){
    const date = new Date();
    let currentDate= date.getMonth()+1+"/"+date.getDate()+"/"+date.getFullYear()
    let currentDat2= date.getMonth()+1+"/"+1+"/"+date.getFullYear()
    date.setMonth(date.getMonth() - 1);
    let monthToDate = date.toLocaleDateString('en-US', {year: 'numeric', month: 'numeric', day: 'numeric'})
    this.month_to_date = currentDat2
   }
   quertlyToDate(){
    const date = new Date('1-1-2022');
     date.setMonth(date.getMonth());
     let quertlyToDateMin = date.toLocaleDateString('en-US', {year: 'numeric', month: 'numeric', day: 'numeric'})
  }
  yearToDate(){
    const date = new Date();
    let currentDate= date.getMonth()+1+"/"+date.getDate()+"/"+date.getFullYear()
    date.setMonth(date.getMonth()+1 - 12);
    let yearToDate = date.toLocaleDateString('en-US', {year: 'numeric', month: 'numeric', day: 'numeric'})
    this.year_to_date = yearToDate
    let result = this.year_to_date.split('/')
   for(let i=0;i<=result.length;i++){
     var year_month = result[0];
     var year_day = result[1];
     var yearTO_year = result[2]   
     if(i == 0) break; 
     }
     this.year_to_date = new Date(`${1}/${1}/${date.getFullYear()+1}`)
  }

  lastMonth(){
    const date = new Date();
    date.setMonth(date.getMonth() - 1);
    let LastMonth = date.toLocaleDateString('en-US', {year: 'numeric', month: 'numeric', day: 'numeric'})
    let result = LastMonth.split('/')
    for(let i=0;i<=result.length;i++){
      var lastMonth = result[0];
      var lastYear = result[2]   
      if(i == 0) break; 
      }
    var lastday = function(y,m){
      return  new Date(y, m +1, 0).getDate();
      }
    let dayInMonth =  lastday(date.getFullYear(),date.getMonth())
    this.lastFromDate = `${lastMonth}/${'1'}/${lastYear}` 
    this.lastToDate =  `${lastMonth}/${dayInMonth}/${lastYear}`
  }


  lastYear(){
      const date = new Date();
      date.setMonth(date.getMonth() - 13);
      let LastMonth = date.toLocaleDateString('en-US', {year: 'numeric', month: 'numeric', day: 'numeric'})
      let result = LastMonth.split('/')
      for(let i=0;i<=result.length;i++){
        var lastMonth = result[0];
        var lastYear = result[2]   
        if(i == 0) break; 
        }
      var lastday = function(y,m){
        return  new Date(y, m +1, 0).getDate();
        }
      let dayInMonth =  lastday(date.getFullYear(),date.getMonth())
      this.last_year_FromDate = `${lastMonth}/${'1'}/${lastYear}`
      this.last_year_ToDate = `${12}/${dayInMonth}/${lastYear}`
    }

  lastQuarter(){
      const date = new Date();
      date.setMonth(date.getMonth() - 4);
      let LastMonth = date.toLocaleDateString('en-US', {year: 'numeric', month: 'numeric', day: 'numeric'})  
      let result = LastMonth.split('/')
      for(let i=0;i<=result.length;i++){
        var lastMonth = result[0];
        var lastYear = result[2]   
        if(i == 0) break; 
        }
      var lastday = function(y,m){
        return  new Date(y, m +1, 0).getDate();
        }
      let dayInMonth =  lastday(date.getFullYear(),date.getMonth())
      this.last_quarterFromDate = `${lastMonth}/${'1'}/${lastYear}`
      this.last_quarterToDate = `${12}/${dayInMonth}/${lastYear}`
    }
  
    navigateToDasboard(){
      this.router.navigate(['admin/dasboard'])
    }

 
    getTypesList() {
      this.adminService.getTypesList().subscribe(data => {
         this.typeList = data
      })
    }
  
    selectType(id){
      this.uncheckApplication()
      if(id == 'null'){
        this.pagination.type_id = id
        this.pagination.subtype_id = null
        this.pagination['page'] = 1;
        let pagination = { ...this.pagination, };
        this.getExpirePermit(pagination);
        this.SUbTypeList = [];
        return false;
      }
     else if(id){
       this.getSubTypeList(id)
       this.pagination.type_id = id
      this.pagination['page'] = 1;
      let pagination = { ...this.pagination, };
      this.getExpirePermit(pagination);
     }
    }
    selectSubTypeType(SubType_id){
      this.uncheckApplication()
      if(SubType_id == 'null'){
        this.pagination.subtype_id = null
        this.pagination['page'] = 1;
        let pagination = { ...this.pagination, };
        this.getExpirePermit(pagination);
        return false;
      }
     else if(SubType_id){
       this.pagination.subtype_id = SubType_id
       this.pagination['page'] = 1;
       let pagination = { ...this.pagination, };
       this.getExpirePermit(pagination);
     }
    }
  
    getSubTypeList(id) {
      this.adminService.getSubTypesList(id).subscribe(data => {
        this.SUbTypeList = data
      })
    }

    
    zipCodeLists() {
      this.adminService.zipCodeLists().subscribe(data => {
        this.zipCodeList = data
        if(this.currentUser.airport_address){
          this.zipCodeList.unshift({zipcode:'Airport Address'})
        }
      })
    }
    selectZipCode(zip_code){
      this.uncheckApplication();
      if(zip_code == 'null'){
        this.pagination.zip_code = zip_code;
        this.pagination.airtport_address = null;
        this.pagination['page'] = 1;
        let pagination = { ...this.pagination, };
        this.getExpirePermit(pagination);
        return false;
      }
     else if(zip_code == 'Airport Address'){
       this.pagination.airtport_address = this.currentUser.airport_address;
       this.pagination.zip_code = null;
      this.pagination['page'] = 1;
      let pagination = { ...this.pagination, };
      this.getExpirePermit(pagination);
     }
     else{
      this.pagination.zip_code = zip_code;
      this.pagination.airtport_address = null;
     this.pagination['page'] = 1;
     let pagination = { ...this.pagination, };
     this.getExpirePermit(pagination);
    }
    }
}



