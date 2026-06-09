import { Router } from '@angular/router';
import { Component, OnInit,ViewChild, OnDestroy,ElementRef } from '@angular/core';
import { settingConfig } from 'src/app/configs';
import { Subscription } from 'rxjs';
import { UsersService } from 'src/app/core/services';
import { environment } from 'src/environments/environment';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import * as moment from 'moment';

@Component({
  selector: 'app-application-basic-details',
  templateUrl: './application-basic-details.component.html',
  styleUrls: ['./application-basic-details.component.css']
})
export class ApplicationBasicDetailsComponent implements OnInit, OnDestroy {

  public currentApplication = null;
  public settingsConfig:any;
  public settingConfig = settingConfig;
  public   allPermits = [];
  public days_of_operation = [];
  private subscription: Subscription = new Subscription();
  public licenseTypeList = [];
  public licenseType: any;
  public documentForm:FormGroup;
  public document:any;
  public approval_details = [];
  public filterApproval_details1 = [];
  public filterApproval_details2 = [];
  public filterApproval_details3 = [];
  public filterApproval_details = [];
  public sortDataByDate1 = [];
  public sortDataByDate2 = [];
  public sortDataByDate3 = [];
  public ap_result =  [];
  public cnData = [];
  public cn_result = [];
  public tw_result = [];
  public health_result = [];
  public fire_result = [];
  public einDocumentLists = [];
  public firePermitNumber=[];
  public healthPermitNumber=[];
  public tradeWatePermitNumber=[];
  public alaramPermitNumber=[];
  public cannbisPermitNumber=[];
  public fire_permit:any;
  public tradewaste_permit:any;
  public health_permit:any;
  public cannabis_permit:any;
  public alarm_permit:any;
  public applicationData:any;
  public application_id:any;
  public isTrue = false;
  constructor(private router: Router, private userService: UsersService,private fb: FormBuilder,  ) { }
  @ViewChild('documentModal', { static: false }) documentModal: ElementRef;
  @ViewChild('timelineProperty', { static: false }) timelineProperty: ElementRef;

  ngOnInit() {
    // this.licenseTypeList = this.userService.getLicenseTypeForSelectedCity();
    this.currentApplication = this.userService.getCurrentApplication();
    let DaysOfOperation = this.currentApplication ? this.currentApplication.response.bl_business_description : null
    this.days_of_operation  = DaysOfOperation ? JSON.parse(DaysOfOperation.days_of_operation) : null
    this.currentApplication =  this.currentApplication.response
    this.application_id = this.currentApplication.id
    if( this.currentApplication ){
      this.approval_details =  this.currentApplication.approval_details;
      this.einDocumentList();
      if( this.approval_details){
        this.filterUniqueData()
      }
    }
    this.documentValidate();
  }

  setLicenseType(data) {
    this.licenseTypeList.forEach((licenseObj) => {
      if (licenseObj.id == data.response.license_type) {
        this.licenseType = licenseObj.fee_name;
      }
    });
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
  documentValidate(){
    this.documentForm = this.fb.group({
      title:['',[Validators.required]],
      document:['',[Validators.required]],
    })
  }
  uploadFiles(event) {
      this.document = event.target.files[0];
      this.documentForm.controls.document.setValue(this.document.name);
  }
  isDocumentFormSubmit:boolean=false
  count:any=1
  documentSubmit(){
    this.isDocumentFormSubmit = true;
    const payload = new FormData();
    if(this.documentForm.invalid){
      return false;
    }
      payload.append('title',this.documentForm.controls.title.value),
      payload.append('document',this.document),
      payload.append('application_id',this.currentApplication.id)
      this.documentModal.nativeElement.click();
      this.subscription.add(this.userService.document(payload).subscribe((data: any) => {
          this.isDocumentFormSubmit = false;
          this.getApplicationById();
          this.documentForm.reset();
      }));
    }
    removeFile(){
      this.document = null;
      this.documentForm.controls.document.setValue(null);
  }

  getApplicationById() {
    this.subscription.add(this.userService.getApplicationById(this.currentApplication.id).subscribe(data => {
      this.currentApplication = data;
      this.approval_details = this.currentApplication.approval_details
      if( this.approval_details){
        this.filterUniqueData()
      }
      let DaysOfOperation = this.currentApplication ? this.currentApplication.bl_business_description : null
      this.days_of_operation  = DaysOfOperation ? JSON.parse(DaysOfOperation.days_of_operation) : null
    }));
  }
  navigateToIndexPage() {
    this.router.navigate(['user/index']);
  }

  editApplicationDetails(val) {
    if (val == 1) {
      this.router.navigate(['user/application/type']);
    } else if (val == 2) {
      this.router.navigate(['user/application/location']);
    } else if (val == 3) {
      this.router.navigate(['user/application/applicant']);
    } else if (val == 4) {
      this.router.navigate(['user/application/ownership']);
    } else if (val == 5) {
      this.router.navigate(['user/application/premises']);
    } else if (val == 6) {
      this.router.navigate(['user/application/acknowledgement']);
    }
  }

  openUplodedFile(fileName) {
    window.open(environment.host + environment.imageBasePath + fileName, '_blank');
  }
  openDocument(name){
    if(!name){
      return;
    }else{
      window.open(environment.imageBasePath + name, '_blank');
    }
  }

  downloadReceipt(receiptUrl) {
    if(receiptUrl){
      window.open(receiptUrl, '_blank');
    }
  }
  getAssociateList(){
          this.subscription.add(this.userService.associateList(this.currentApplication.id).subscribe(data => {
           if(data.ap_permits.length > 0 || data.tw_permits.length > 0 || data.cn_permits.length > 0 || data.fire_permits.length > 0 || data.health_permits.length > 0){
            this.allPermits =[...data.ap_permits,...data.tw_permits,...data.cn_permits,...data.fire_permits,...data.health_permits]
            this.allPermits.forEach(item => {
          if(item.permit_type == 1){
            let exp_date = item.ap_associate_permit_data ? item.ap_associate_permit_data : null
            item.permit_number =  exp_date ? exp_date.permit_number : null
            item.expiration_date =  exp_date ? exp_date.application_decision_data[0].expiration_date : null
          }else if( item.permit_type == 3 || item.permit_type == 4 || item.permit_type == 5){
            let exp_date = item.tw_associate_permit_data ? item.tw_associate_permit_data : null
            item.permit_number =  exp_date ? exp_date.permit_number : null
            item.expiration_date =  exp_date ? exp_date.application_decision[0].expiration_date : null
          }
          else if(item.permit_type == 2 ){
            let exp_date = item.cn_associate_permit_data ? item.cn_associate_permit_data : null
            item.permit_number =  exp_date ? exp_date.permit_number : null
            item.expiration_date =  exp_date ? exp_date.cn_decisions[0].expiration_date : null
          }
            });
      }
      }));

  }

  deleteDocument(id){
    debugger
    let paylaod = {
      "application_id":this.currentApplication.id,
      "document_id":id
    }
   
    this.userService.deleteDocument(paylaod).subscribe(()=>{
      this.getApplicationById()
    })
  }

  filterUniqueData(){
    let action_taken1 = []
    let action_taken2 = []
    let action_taken3 = []
    this.filterApproval_details1 = [];
    this.filterApproval_details2 = [];
    this.filterApproval_details3 = [];
     this.approval_details.filter(item=>{
      if(item.action_taken == 1){
          action_taken1.push(item)
          this.sortDataByDate1 = action_taken1.sort((a, b) => {
          var a: any = Number(moment(new Date(a.createdAt)));
          var b: any = Number(moment(new Date(b.createdAt)));
          return b-a;
        }); 
      }
    })
    this.approval_details.filter(item=>{
      if(item.action_taken == 2){
        action_taken2.push(item)
        this.sortDataByDate2 = action_taken2.sort((a, b) => {
        var a: any = Number(moment(new Date(a.createdAt)));
        var b: any = Number(moment(new Date(b.createdAt)));
        return b-a;
      });    
    }
    })
    this.approval_details.filter(item=>{
      if(item.action_taken == 3){
        action_taken3.push(item)
        this.sortDataByDate3 = action_taken3.sort((a, b) => {
        var a: any = Number(moment(new Date(a.createdAt)));
        var b: any = Number(moment(new Date(b.createdAt)));
        return b-a;
      });        
    }
    })
    if(this.sortDataByDate1){
     if(this.sortDataByDate1[0]){
       this.filterApproval_details1.push(this.sortDataByDate1[0])
     }
    }
    if(this.sortDataByDate2){
      if( this.sortDataByDate2 ){
        this.filterApproval_details2.push(this.sortDataByDate2[0])
      }
    }
    if(this.sortDataByDate3){
      if(this.sortDataByDate3[0]){
        this.filterApproval_details3.push(this.sortDataByDate3[0])
      }
    }
    if(this.sortDataByDate1[0]  || this.sortDataByDate2[0]   || this.sortDataByDate3[0] ){
      this.filterApproval_details = [...this.filterApproval_details1, ...this.filterApproval_details2, ...this.filterApproval_details3]
    }
    if(this.filterApproval_details){
      this.filterApproval_details = this.filterApproval_details.filter((item=>item?item.id:null))
      this.filterApproval_details = this.filterApproval_details.filter(item=>item.status !=1)

    }
    console.log("filterApproval_details",this.filterApproval_details)
  }

  getTimeLine(application_id){
    this.userService.getTimeLine(application_id).subscribe(data => {
      this.applicationData = data.response;
        this.applicationData.map((timeline: any) => {
        timeline.applicationdetailLength = Object.keys(timeline.application_details).length
        Object.keys(data.timeline_application_status_config).map((status, i) => {
          if (timeline.application_status == i) {
            timeline.applicationKey = data.timeline_application_status_config[i]
          }
        })
      })
    })
  }
  permitList(){
    this.getAssociateList();
  }
 
  timeLine(){
    if(this.timelineProperty.nativeElement.getAttribute('aria-expanded') != "true"){
      this.getTimeLine(this.application_id)
    }
  }

  einDocumentList(){
    this.subscription.add(this.userService.einDocumentList(this.currentApplication.id).subscribe((data) => {
      this.einDocumentLists = data;
      if(   this.einDocumentLists.length > 0){
        console.log("data is",this.einDocumentLists)
        this.einDocumentLists.forEach(element => {
        if(element.type == 1 &&  element.title != "undefined"){
          if(element.title == 'null'){
            element.title = null;
          }
          this.fire_permit = element;
        }  if(element.type == 2 &&  element.title != "undefined"){
          if(element.title == 'null'){
            element.title = null;
          }
          this.tradewaste_permit = element;
        }  if(element.type == 3 &&  element.title != "undefined"){
          if(element.title == 'null'){
            element.title = null;
          }
          this.health_permit = element;
        } if(element.type == 4 &&  element.title != "undefined"){
          if(element.title == 'null'){
            element.title = null;
          }
          this.alarm_permit = element;
        }if(element.type == 5 &&  element.title != "undefined"){
          if(element.title == 'null'){
            element.title = null;
          }
          this.cannabis_permit = element.title;
        }
      });

      }
      this.permitNumber();
    }));
  }
permitNumber(){
this.firePermitNumber  = this.einDocumentLists.filter(item=>item.type == 1 && item.title != "undefined");
if(this.firePermitNumber.length == 0){
  this.fire_permit = null;
 
}
this.tradeWatePermitNumber  = this.einDocumentLists.filter(item=>item.type == 2 && item.title != "undefined");
if(this.tradeWatePermitNumber.length==0){
  this.tradewaste_permit = null;
}
this.healthPermitNumber  = this.einDocumentLists.filter(item=>item.type == 3 && item.title != "undefined");
if(this.tradeWatePermitNumber.length==0){
  this.health_permit = null;
}
this.alaramPermitNumber  = this.einDocumentLists.filter(item=>item.type == 4 && item.title != "undefined");
if(this.alaramPermitNumber.length==0){
  this.alarm_permit = null;
}
this.cannbisPermitNumber  = this.einDocumentLists.filter(item=>item.type == 5 && item.title != "undefined");
 if(this.cannbisPermitNumber.length==0){
  this.cannabis_permit = null;
}
}
}
