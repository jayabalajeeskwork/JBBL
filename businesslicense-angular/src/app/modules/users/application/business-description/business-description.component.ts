import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { settingConfig } from 'src/app/configs';
import { ApplicationService } from 'src/app/core/http/users/application.service';
import { UsersService } from 'src/app/core/services';
import { IDropdownSettings } from 'ng-multiselect-dropdown';

@Component({
  selector: 'app-business-description',
  templateUrl: './business-description.component.html',
  styleUrls: ['./business-description.component.css']
})
export class BusinessDescriptionComponent implements OnInit {
  public businessApplication: FormGroup;
  public currentApplication:any;
  public isSubmit:any;
  public isDoc=true;
  public isDoc1=true;
  public setting_Config=settingConfig
  public propertyLeaseDoc:any;
  public locationMapDoc:any;


  private subscription: Subscription = new Subscription();
  constructor(public fb:FormBuilder,private applicationService: ApplicationService, private router: Router, private userService: UsersService) { }
    dropdownSettings:IDropdownSettings;

  ngOnInit() {
    this.initbusinessApplication()
     this.dropdownSettings = {
      singleSelection: false,
      idField: 'value',
      textField: 'key',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 3,
      allowSearchFilter: false,
    };
    this.currentApplication = this.userService.getCurrentApplication();
    this.checkPremisesDoc() 
    this.checkPremisesDoc1() 
    let njbrcs =  this.currentApplication.response.bl_business_description ? this.currentApplication.response.bl_business_description : null;
    let  njbrc =  njbrcs ? njbrcs.njbrc : null
    if (njbrc) {
      this.patchFormValue();
    }
    let  ein =  njbrcs ? njbrcs.ein : null

    if(ein){

      this.businessApplication.get('ein').setValue(ein);

      // this.businessApplication.controls.ein.setValue(ein)
    }
    this.subscription.add(this.userService.checkSaveAndExit().subscribe(data => {
      if (data.isSaveAndExit && data.currentForm == 'busniess') {
        this.userService.isSaveAndExit.next({ isSaveAndExit: false, currentForm: null });
        this.onClickContinue(1);
      }
    }));
    this.subscription.add(this.userService.checkResubmit().subscribe(data => {
      if (data.isResubmit && data.currentForm == 'busniess') {
        this.userService.isResubmit.next({ isResubmit: false, currentForm: null });
        this.onClickContinue(4);
      }
    }));
 
  }
  onItemSelect(item: any) {
  }
  onSelectAll(items: any) {
  }

  goToPrevious() {
    this.router.navigate(['user/application/applicant']);
  }
  initbusinessApplication(){
    this.businessApplication = this.fb.group({
      // business: ['', [Validators.required]],
      // business_address: ['', [Validators.required]],
      business_as: ['', [Validators.required]],
      business_cycle:['', [Validators.required]],
      // business_email:['', [Validators.required,Validators.email]],
      business_name:['', [Validators.required]],
      business_phone:['', [Validators.required]],
      // business_type:['', [Validators.required]],
      business_website:['',[Validators.required]],
      // email: ['', [Validators.required, Validators.email]],
      days_of_operation:['', [Validators.required]],
      ein:['', [Validators.required]],
      full_time_employee:['', [Validators.required]],
      njbrc:['', [Validators.required]],
      njbrc_number:['', [Validators.required]],
      part_time_employee:['', [Validators.required]],
      payroll_taxes:['', [Validators.required]],
      summary_of_product:['', [Validators.required]],
      njbrc_document:[''],
      formation_document:['',[Validators.required]],
    })
  }

  onClickContinue(isSaveAndExit) {
    this.isSubmit = true;
    debugger
    if (this.businessApplication.invalid) {
      return false;
    }
  
    const payload = new FormData();
    payload.append('tab', '6');
    payload.append('application_id', this.currentApplication.response.id);
    // payload.append('business',this.businessApplication.value.business),
    // payload.append('business_address',this.businessApplication.value.business_address),
    payload.append('business_cycle',this.businessApplication.value.business_cycle),
    // payload.append('business_email',this.businessApplication.value.business_email),
    payload.append('business_name',this.businessApplication.value.business_name),
    payload.append('business_phone',this.businessApplication.value.business_phone),
    payload.append('njbrc',this.businessApplication.value.njbrc),
    // payload.append('business_type',this.businessApplication.value.business_type),
    payload.append('business_website',this.businessApplication.value.business_website),
    payload.append('business_as',this.businessApplication.value.business_as),
    // payload.append('email',this.businessApplication.value.email),
    payload.append('days_of_operation',JSON.stringify(this.businessApplication.value.days_of_operation)),
    payload.append('ein',this.businessApplication.value.ein),
    payload.append('full_time_employee',this.businessApplication.value.full_time_employee);
    // njbrc',this.businessApplication.value.);
    payload.append('njbrc_number',this.businessApplication.value.njbrc_number);
    payload.append('part_time_employee',this.businessApplication.value.part_time_employee);
    payload.append('payroll_taxes',this.businessApplication.value.payroll_taxes);
    payload.append('summary_of_product',this.businessApplication.value.summary_of_product);
    if(this.propertyLeaseDoc){
      payload.append('njbrc_document',this.propertyLeaseDoc);
    }
    payload.append('formation_document',this.locationMapDoc);
    this.subscription.add(
      this.applicationService.callApplicationAPI(payload).subscribe((data) => {
        this.isSubmit = false;
        if (isSaveAndExit == 1) {
          this.router.navigate(['user/index']);
        } else if (isSaveAndExit == 2) {
          this.userService.setCurrentApplication(data);
          this.applicationService.applicationData.next(data);
          this.router.navigate(['user/application/ownership']);
        }
        else if (isSaveAndExit == 3) {
          this.userService.setCurrentApplication(data);
          this.applicationService.applicationData.next(data);
        }
        // this.subscription.unsubscribe();
      })
    );
    if (isSaveAndExit == 4) {
      this.subscription.add(
        this.applicationService.resubmitApplication({'application_id': this.currentApplication.response.id}).subscribe((data) => {
          this.router.navigate(['user/index']);
        })
      );
    }
  }
 
  uploadFiles(event, value) {
    if (value == 1) {
      this.propertyLeaseDoc = event.target.files[0];
      this.businessApplication.controls.njbrc_document.setValue(this.propertyLeaseDoc.name);
    } else if (value == 2) {
      this.locationMapDoc = event.target.files[0];
      this.businessApplication.controls.formation_document.setValue(this.locationMapDoc.name);
    }
  }

  getApplicationById() {
    this.subscription.add(this.userService.getApplicationById(this.currentApplication.response.id).subscribe(data => {
      this.currentApplication = data;
      this.userService.setCurrentApplication({response:this.currentApplication});
      
      this.currentApplication = this.userService.getCurrentApplication();

      // this.checkPremisesDoc();
      // this.checkPremisesDoc1();
    }));
  }
  removeUploadedFile(value) {
    if(value == 1){
      this.propertyLeaseDoc = null;
      this.businessApplication.controls.njbrc_document.setValue(null);
    }else if(value == 2){
      this.propertyLeaseDoc = null;
      this.businessApplication.controls.formation_document.setValue(null); 
    }
   
 }
  deleteDocument(id,value){
    debugger
    let paylaod = {
      "application_id":this.currentApplication.response.id,
      "document_id":id
    }
    if(value == 1){
      this.isDoc = true
      this.businessApplication.controls.njbrc_document.setValue(null)
    }else if(value == 2){
        this.isDoc1 = true
        this.businessApplication.controls.formation_document.setValue(null)
    }
    this.userService.deleteDocument(paylaod).subscribe(()=>{
      this.getApplicationById()
    })
  }

  checkPremisesDoc(){

    this.currentApplication.response.application_document.forEach(ele=>{
      // for (let i = 0; i <  this.currentApplication.response.application_document; i++) {
        // const ele =  this.currentApplication.response.application_document[i];
  
        if( ele.document_type == 2){
          this.isDoc = false
    
          // break;
        } 
        // else{
        //   
        //   this.isDoc = true
        // }
      // }
      
      // if( ele.document_type == 3){
      //   this.isDoc1 = false
      //   
      //   // return true;
      // }else{
      //   this.isDoc1 = true
      // }
    })
  }

  checkPremisesDoc1(){

    this.currentApplication.response.application_document.forEach(ele=>{
      // for (let i = 0; i <  this.currentApplication.response.application_document; i++) {
        // const ele =  this.currentApplication.response.application_document[i];
  
    
      
      if( ele.document_type == 3){
        this.isDoc1 = false
  
        // return true;
      }
      // else{
      //   
      //   this.isDoc1 = true
      // }
    })
  }
  ngbrc:any;

  format:any;
  patchFormValue(){
 
    for (let i = 0; i < this.currentApplication.response.application_document.length; i++) {
      const element = this.currentApplication.response.application_document[i];
      if(element.document_type == 2){
         this.ngbrc = element.document
      }
      if(element.document_type == 3){
        this.format = element.document
      }
    }

    let daysOfOperation = JSON.parse(this.currentApplication.response['bl_business_description'].days_of_operation)
    if(daysOfOperation){
      var filter_data = daysOfOperation.map((ele)=>{
        return { key: ele.key,value: parseInt(ele.value)};
      })
    }
      this.businessApplication.patchValue({
      
      // business: this.currentApplication.response['bl_business_description'].business,
      // business_address: this.currentApplication.response['bl_business_description'].business_address,
      business_as: this.currentApplication.response['bl_business_description'].business_as,
      business_cycle: this.currentApplication.response['bl_business_description'].business_cycle,
      // business_email: this.currentApplication.response['bl_business_description'].business_email,
      business_name: this.currentApplication.response['bl_business_description'].business_name,
      business_phone: this.currentApplication.response['bl_business_description'].business_phone,
      // business_type: this.currentApplication.response['bl_business_description'].business_type,
      business_website: this.currentApplication.response['bl_business_description'].business_website,
      summary_of_product: this.currentApplication.response['bl_business_description'].summary_of_product,
      days_of_operation: filter_data,
      full_time_employee: this.currentApplication.response['bl_business_description'].full_time_employee,
      njbrc_number: this.currentApplication.response['bl_business_description'].njbrc_number,
      njbrc: this.currentApplication.response['bl_business_description'].njbrc,
      ein: this.currentApplication.response['bl_business_description'].ein,
      part_time_employee: this.currentApplication.response['bl_business_description'].part_time_employee,
      payroll_taxes: this.currentApplication.response['bl_business_description'].payroll_taxes,
      njbrc_document: this.ngbrc,
      formation_document: this.format,
    })
  }

  // selectNjbrc(event){
  //   if(event.target.value == 2){;
  //     this.businessApplication.controls.njbrc_number.setValue('000000000');
  //     this.businessApplication.get('njbrc_document').clearValidators();
  //     this.businessApplication.get('njbrc_document').setErrors(null);
  //   }else if(event.target.value == 1){
  //     this.businessApplication.controls.njbrc_number.setValue('');
  //     if(!this.ngbrc){
  //       this.businessApplication.get('njbrc_document').setValidators(Validators.required);
  //       this.businessApplication.get('njbrc_document').setErrors({required: true});
  //     }
     
  //   }
  // }
}

