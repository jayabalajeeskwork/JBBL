import { Router } from '@angular/router';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { settingConfig } from 'src/app/configs';
import { ApplicationService } from 'src/app/core/http/users/application.service';
import { UsersService } from 'src/app/core/services';
import * as moment from 'moment';

@Component({
  selector: 'app-application-types',
  templateUrl: './application-types.component.html',
  styleUrls: ['./application-types.component.css']
})
export class ApplicationTypesComponent implements OnInit {
  public maxDate = new Date();
  public minDate = moment(new Date()).add(-50, 'years').toDate();
  public settingConfig = settingConfig;
  public isSubmit = false;
  public whatForm: FormGroup;
  private subscription: Subscription = new Subscription();
  public applicationType: any;
  public currentApplication : any = null;
  public selectedCity = '';
  public continueBtnClicked = false;
  public application_type:any;
  constructor(private fb: FormBuilder, private applicationService: ApplicationService, private router: Router, private userService: UsersService) { }
  ngOnInit() {
    this.application_type = localStorage.getItem('application_type')
    this.whatFormInitialize();
    this.currentApplication = this.userService.getCurrentApplication();
    if(this.currentApplication) {
      this.applicationType = this.currentApplication.response['type'];
      this.selectedCity = this.currentApplication.response.city_id;
      this.patchFormValue();
    }else {
      // this.applicationType = this.settingConfig.what.typeOfWhat[0].value;
      this.selectedCity = this.userService.getSelectedCity();
    }
    this.subscription.add(this.userService.checkSaveAndExit().subscribe(data => {
      if (data.isSaveAndExit && data.currentForm == 'types') {
        this.userService.isSaveAndExit.next({ isSaveAndExit: false, currentForm: null});
        this.createApplication(1);
      }
    }));
    // this.checkFormChanges();
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  whatFormInitialize() {
    this.whatForm = this.fb.group({
      permitNumber: [],
      njbrc_number: ['',Validators.required],
      ein:['',Validators.required],
      // is_business_license: ['', [Validators.required]],
      license_no: ['', []]
    });
  }

  patchFormValue() {
    console.log("", this.currentApplication.response.njbrc_number)
let njbrc_number = this.currentApplication.response.bl_business_description && this.currentApplication.response.bl_business_description.njbrc_number;
let ein = this.currentApplication.response.bl_business_description && this.currentApplication.response.bl_business_description.ein
    this.whatForm.patchValue({
      permitNumber: this.currentApplication.response['permit_number'],
      ein: ein ?ein: this.currentApplication.response.ein,
      njbrc_number: njbrc_number? njbrc_number :this.currentApplication.response.njbrc_number,
     
      // is_business_license: this.currentApplication.response['is_business_license'],
      license_no: this.currentApplication.response['license_no']
    });
    if(this.applicationType == 2){
      this.whatForm.controls.ein.clearValidators();
      this.whatForm.controls.ein.setErrors(null);
      this.whatForm.controls.ein.updateValueAndValidity();

      this.whatForm.controls.njbrc_number.clearValidators();
      this.whatForm.controls.njbrc_number.setErrors(null);
      this.whatForm.controls.njbrc_number.updateValueAndValidity();
    }

  }

  createApplication( isSaveAndExit = null) {
    debugger;
    this.isSubmit = true;
    if(!this.applicationType){
      return false;
    }
    if(this.applicationType == 2 && (!this.whatForm.get('permitNumber') || this.whatForm.controls['permitNumber'].value == "" )    ){
      this.whatForm.get('permitNumber').setValidators(Validators.required);
      this.whatForm.get('permitNumber').setErrors({required: true});
    }
    if (this.whatForm.invalid) {
      return false;
    }
   
    const payload = {
      "tab" : this.settingConfig.applicationTab[1].value, // 1
      "type": this.applicationType,
   
      "permit_number": this.whatForm.value.permitNumber,
      // "is_business_license": this.whatForm.value.is_business_license,
      "license_no": this.whatForm.value.license_no,
      "njbrc_number": this.whatForm.value.njbrc_number,
      "ein": this.whatForm.value.ein,
      "city_id": this.selectedCity,
      "application_type": this.application_type,
      "license_type":this.currentApplication.response.license_type,
      "sube_types":this.currentApplication.response.sube_types,
      "standar_license":this.currentApplication.response.standar_license

    }


    if (this.currentApplication && this.currentApplication.response.id) {
      payload['application_id'] = this.currentApplication.response.id;
    }

    if (this.currentApplication && this.currentApplication.response.location_type) {
      this.subscription.add(
        this.applicationService.callApplicationAPI(payload).subscribe((data) => {
          this.isSubmit = false;
          
          if (isSaveAndExit == 1) {
            this.router.navigate(['user/index']);
          } else if (isSaveAndExit == 2) {
            this.userService.setCurrentApplication(data);
            this.applicationService.applicationData.next(data);
            this.router.navigate(['user/application/location']);
          }
        })
      );
    } else {
      this.isSubmit = false;
      if (isSaveAndExit == 2) {
        localStorage.setItem("TypesData",JSON.stringify(payload))
        this.userService.setCurrentApplication({response: payload});
        this.applicationService.applicationData.next({response: payload});
        // ,{queryParams:{type:this.applicationType,license_no:this.whatForm.value.license_no, "is_business_license": this.whatForm.value.is_business_license,}}
        this.router.navigate(['user/application/location']);
      }
    }
  }

  selectApplicationType(type) {
   if (type == 'New') {
      this.whatForm.controls.license_no.setValidators(Validators.required);
      this.whatForm.controls.license_no.setErrors({required: true});
      this.whatForm.controls.license_no.updateValueAndValidity();

      this.whatForm.controls.ein.clearValidators();
      this.whatForm.controls.ein.setErrors(null);
      this.whatForm.controls.ein.updateValueAndValidity();

      this.whatForm.controls.njbrc_number.setValidators(Validators.required);
      this.whatForm.controls.njbrc_number.setErrors({required: true});
      this.whatForm.controls.njbrc_number.updateValueAndValidity();
    }
    else {
      this.whatForm.controls.license_no.clearValidators();
      this.whatForm.controls.license_no.setErrors(null);
      this.whatForm.controls.license_no.updateValueAndValidity();

      this.whatForm.controls.ein.clearValidators();
      this.whatForm.controls.ein.setErrors(null);
      this.whatForm.controls.ein.updateValueAndValidity();

      this.whatForm.controls.njbrc_number.clearValidators();
      this.whatForm.controls.njbrc_number.setErrors(null);
      this.whatForm.controls.njbrc_number.updateValueAndValidity();
    }
    if (type == this.settingConfig.what.typeOfWhat[0].key) {
      this.applicationType = this.settingConfig.what.typeOfWhat[0].value;
      this.whatForm.get('permitNumber').clearValidators();
      this.whatForm.get('permitNumber').setErrors(null);
      this.whatForm.get('permitNumber').setValue(null);
      if (this.currentApplication) {
        if (this.applicationType != this.currentApplication.response['type_of_what'] && this.whatForm.invalid) {
          this.applicationService.setTabChange(true);
        } else {
          this.applicationService.setTabChange(false);
        }
      }
    } else if (type == this.settingConfig.what.typeOfWhat[1].key) {
      this.applicationType = this.settingConfig.what.typeOfWhat[1].value;
      this.whatForm.get('permitNumber').setValidators(Validators.required);
      this.whatForm.get('permitNumber').setErrors({required: true});
      if (this.currentApplication) {
        if (this.applicationType != this.currentApplication.response['type_of_what'] && this.whatForm.invalid) {
          this.applicationService.setTabChange(true);
        } else {
          this.applicationService.setTabChange(false);
        }
      }
    }
  }

  setBusinessLicenseNumberValidations(event) {
    const val = Number(event.target.value);
    if (val == 1) {
      this.whatForm.controls.license_no.setValidators(Validators.required);
      this.whatForm.controls.license_no.setErrors({required: true});
      this.whatForm.controls.license_no.updateValueAndValidity();
    }
    else {
      this.whatForm.controls.license_no.clearValidators();
      this.whatForm.controls.license_no.setErrors(null);
      this.whatForm.controls.license_no.updateValueAndValidity();
    }
  }
  goToPrevious() {
    this.router.navigate(['user/application/type']);
  }
}
