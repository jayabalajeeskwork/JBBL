import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { settingConfig } from 'src/app/configs';
import { ApplicationService } from 'src/app/core/http/users/application.service';
import { UsersService } from 'src/app/core/services';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-application-premises',
  templateUrl: './application-premises.component.html',
  styleUrls: ['./application-premises.component.css']
})
export class ApplicationPremisesComponent implements OnInit, OnDestroy {

  public settingConfig = settingConfig;
  public isSubmit = false;
  public premisesForm: FormGroup;
  private subscription: Subscription = new Subscription();
  public currentApplication : any = null;
  public propertyLeaseDoc: any;
  public locationMapDoc: any;
  public coDoc: any;
  public affidavit_owner_consent: any;
  public zoning_determination_letter_doc: any;
  public isDoc:boolean = true;
  public isDoc1:boolean = true;
  public userData:any;

  constructor(private fb: FormBuilder, private applicationService: ApplicationService, private router: Router, private userService: UsersService) { }

  ngOnInit() {
    this.premisesFormInitialize();
    this.currentApplication = this.userService.getCurrentApplication();
    this.userData = JSON.parse(localStorage.getItem('currentUser'))
    // console.log("user data is ==>",this.userData)
    this.checkPremisesDoc();
    if (this.currentApplication.response.bl_premises_data) {
      this.patchFormValue();
    }
    this.subscription.add(this.userService.checkSaveAndExit().subscribe(data => {
      if (data.isSaveAndExit && data.currentForm == 'premises') {
        this.userService.isSaveAndExit.next({ isSaveAndExit: false, currentForm: null });
        this.onClickContinue(1);
      }
    }));
    this.subscription.add(this.userService.checkResubmit().subscribe(data => {
      if (data.isResubmit && data.currentForm == 'premises') {
        this.userService.isResubmit.next({ isResubmit: false, currentForm: null });
        this.onClickContinue(4);
      }
    }));
  }

  ngOnDestroy() {
    this.subscription.unsubscribe()
  }

  premisesFormInitialize() {
    this.premisesForm = this.fb.group({
      // is_property_owner: ['', [Validators.required]],
      property_owner: ['', [Validators.required]],
      full_address: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.minLength(14), Validators.maxLength(14)]],
      premises_lease: ['',[Validators.required]],
      premises_certificate_of_occupancy:['',[Validators.required,]]
    
    });
  }
  lease_contract:any;
  premises_certificate:any;
  patchFormValue() {
    for (let i = 0; i < this.currentApplication.response.application_document.length; i++) {
      const element = this.currentApplication.response.application_document[i];
      if(element.document_type == 6){
         this.premises_certificate = element.document
      }
      if(element.document_type == 5){
        this.lease_contract = element.document
      
    }
   }
    this.premisesForm.patchValue({
      // is_property_owner: this.currentApplication.response['bl_premises_data'].is_property_owner,
      property_owner: this.currentApplication.response['bl_premises_data'].property_owner,
      email: this.currentApplication.response['bl_premises_data'].email,
      phone: this.currentApplication.response['bl_premises_data'].phone,
      property_lease_doc: this.currentApplication.response['bl_premises_data'].property_lease_doc,
      location_map_doc: this.currentApplication.response['bl_premises_data'].location_map_doc,
      full_address: this.currentApplication.response['bl_premises_data'].full_address,
      affidavit_owner_consent: this.currentApplication.response['bl_premises_data'].affidavit_owner_consent,
      zoning_determination_letter_doc: this.currentApplication.response['bl_premises_data'].zoning_determination_letter_doc,
      premises_certificate_of_occupancy: this.premises_certificate,
      premises_lease:this.lease_contract

    })
  }

  goToPrevious() {
    this.router.navigate(['user/application/ownership']);
  }

  onClickContinue(isSaveAndExit) {
    this.isSubmit = true;
    if (this.premisesForm.invalid) {
      return false;
    }
    const payload = new FormData();
    payload.append('tab', '7');
    payload.append('application_id', this.currentApplication.response.id);
    // payload.append('is_property_owner', this.premisesForm.value.is_property_owner);
    payload.append('property_owner', this.premisesForm.value.property_owner)
    payload.append('full_address', this.premisesForm.value.full_address);
    payload.append('email', this.premisesForm.value.email);
    payload.append('phone', this.premisesForm.value.phone);
    if (this.propertyLeaseDoc) {
      payload.append('premises_lease', this.propertyLeaseDoc);
    }
    if (this.locationMapDoc) {
      payload.append('premises_certificate_of_occupancy', this.locationMapDoc);
    }
    if (this.coDoc) {
      payload.append('co_doc', this.coDoc);
    }
    if (this.affidavit_owner_consent) {
      payload.append('affidavit_owner_consent', this.affidavit_owner_consent)
    }
    if (this.zoning_determination_letter_doc) {
      payload.append('zoning_determination_letter_doc', this.zoning_determination_letter_doc)
    }

    this.subscription.add(
      this.applicationService.callApplicationAPI(payload).subscribe((data) => {
        this.isSubmit = false;
        if (isSaveAndExit == 1) {
          this.router.navigate(['user/index']);
        } else if (isSaveAndExit == 2) {
          this.userService.setCurrentApplication(data);
          this.applicationService.applicationData.next(data);
          this.router.navigate(['user/application/acknowledgement']);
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
      this.premisesForm.controls.premises_lease.setValue(this.propertyLeaseDoc.name);
    } else if (value == 2) {
      this.locationMapDoc = event.target.files[0];
      this.premisesForm.controls.premises_certificate_of_occupancy.setValue(this.locationMapDoc.name);
    } else if (value == 3) {
      this.coDoc = event.target.files[0];
      this.premisesForm.controls.co_doc.setValue(this.coDoc.name);
    } else if (value == 4) {
      this.affidavit_owner_consent = event.target.files[0];
      this.premisesForm.controls.affidavit_owner_consent.setValue(this.affidavit_owner_consent.name);
    } else if (value == 5) {
      this.zoning_determination_letter_doc = event.target.files[0];
      this.premisesForm.controls.zoning_determination_letter_doc.setValue(this.zoning_determination_letter_doc.name);
    }
  }

  


  openUplodedFile(fileName, val) {
    if (val == 1) {
      if (this.currentApplication.response.bl_premises_data.property_lease_doc && (this.currentApplication.response.bl_premises_data.property_lease_doc == this.premisesForm.controls.property_lease_doc.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 2) {
      if (this.currentApplication.response.bl_premises_data.location_map_doc && (this.currentApplication.response.bl_premises_data.location_map_doc == this.premisesForm.controls.location_map_doc.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 3) {
      if (this.currentApplication.response.bl_premises_data.co_doc && (this.currentApplication.response.bl_premises_data.co_doc == this.premisesForm.controls.co_doc.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 4) {
      if (this.currentApplication.response.bl_premises_data.affidavit_owner_consent && (this.currentApplication.response.bl_premises_data.affidavit_owner_consent == this.premisesForm.controls.affidavit_owner_consent.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 5) {
      if (this.currentApplication.response.bl_premises_data.zoning_determination_letter_doc && (this.currentApplication.response.bl_premises_data.zoning_determination_letter_doc == this.premisesForm.controls.zoning_determination_letter_doc.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    }
  }

  checkPropertyOwnerApplicant(event) {
    const isPropertyOwnerApplicant = event.target.value;
    if (isPropertyOwnerApplicant == 1) {
      this.premisesForm.controls.property_owner.setValue(this.userData.first_name+ ' ' + this.userData.last_name );
      this.premisesForm.controls.full_address.setValue(this.userData.address);
      this.premisesForm.controls.email.setValue(this.userData.email);
      if(this.userData.mobile_number){
        this.premisesForm.controls.phone.setValue(this.userData.mobile_number);
      }
      
      // this.premisesForm.controls.phone.setValue(this.currentApplication.response.user_detail.mobile_number ? this.currentApplication.response.user_detail.mobile_number : '');
    } else if (isPropertyOwnerApplicant == 2) {
      if (this.userData) {
        // this.premisesForm.controls.property_owner.setValue(this.currentApplication.response['bl_premises_data'].property_owner);
        // this.premisesForm.controls.address.setValue(this.currentApplication.response['bl_premises_data'].address);
        this.premisesForm.controls.property_owner.setValue(null);
        this.premisesForm.controls.full_address.setValue(null);
        this.premisesForm.controls.email.setValue(null);
        this.premisesForm.controls.phone.reset('');

        // this.premisesForm.controls.phone.setValue(null);
        
        // this.premisesForm.controls.phone.setValue(this.userData.email);
     


        // this.premisesForm.controls.phone.setValue(this.currentApplication.response['bl_premises_data'].phone ? this.currentApplication.response['bl_premises_data'].phone : '');
      } else {
        this.premisesForm.controls.property_owner.reset('');
        this.premisesForm.controls.address.reset('');
        this.premisesForm.controls.email.reset('');
        this.premisesForm.controls.phone.reset('');
      }
    }
  }

  

  getApplicationById() {
    this.subscription.add(this.userService.getApplicationById(this.currentApplication.response.id).subscribe(data => {
      this.currentApplication = data;
      this.userService.setCurrentApplication({response:this.currentApplication});
      
      this.currentApplication = this.userService.getCurrentApplication();
      // console.log("valu is ===>",this.currentApplication)
      // this.checkPremisesDoc('');
 
    }));
  }
  deleteDocument(id,value){
    let paylaod = {
      "application_id":this.currentApplication.response.id,
      "document_id":id
    }
    if(value == 1){
      this.premisesForm.controls.premises_lease.setValue("")
      this.isDoc = true
    }else if(value == 2){
      this.premisesForm.controls.premises_certificate_of_occupancy.setValue("")
        this.isDoc1 = true
    }
    this.userService.deleteDocument(paylaod).subscribe(()=>{
      this.getApplicationById()
    })
  }

  removeUploadedFile(value) {
    if(value == 1){
      this.propertyLeaseDoc = null;
      this.premisesForm.controls.premises_lease.setValue(null);
    }else if(value == 2){
      this.propertyLeaseDoc = null;
      this.premisesForm.controls.premises_certificate_of_occupancy.setValue(null); 
    }
   
 }

  checkPremisesDoc(){
      this.currentApplication.response.application_document.map(ele=>{
        if( ele.document_type == 5){
          this.isDoc = false
          // console.log("inneer 2 funcall", ele.document_type)
        }
        // else{
        //   this.isDoc = true
        // }
        if( ele.document_type == 6){
          this.isDoc1 = false
          // console.log("inneer 3 funcall", ele.document_type)
        }
      })
    
    // })
  }

  // checkPremisesDocs(){
  //   // console.log("fun call",type)
  //   switch(type) {
  //     case 5:
  //       // type == 6
  //       this.isDoc1 = false
        
  //       break;  
  //     default:
  //       this.isDoc1 = true
  //   }
  // }

}
