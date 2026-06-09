import { ApplicationService } from 'src/app/core/http/users/application.service';
import { UsersService } from 'src/app/core/services';
import { settingConfig } from 'src/app/configs';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-application-applicant',
  templateUrl: './application-applicant.component.html',
  styleUrls: ['./application-applicant.component.css']
})
export class ApplicationApplicantComponent implements OnInit, OnDestroy {

  public settingConfig = settingConfig;
  public applicantForm: FormGroup;
  public individualApplicantForm: FormGroup;
  public isSubmit = false;
  public applicantType: any;
  public currentApplication : any = null;

  public application_id_doc: any;
  public state_license_doc: any;
  public state_license_award_doc: any;
  public financial_doc: any;

  public corp_formation_doc: any;
  public ein_confirm_doc: any;
  public assumed_name_reg_doc: any;
  public share_agreement_doc: any;
  public statement_financial_capability: any;
  public state_license_doc_1: any;

  public bonusPointsForm: FormGroup;
  public evidence_majority_owner_minority: any;
  public evidence_majority_owner_newark_residence: any;
  public evidence_majority_owner_incarcerated_marijuana: any;

  public additionalInfoForm: FormGroup;
  public additional_info_doc: any;

  private subscription: Subscription = new Subscription();

  constructor(private fb: FormBuilder, private userService: UsersService, public applicationService: ApplicationService, private router: Router) { }

  ngOnInit() {
    this.initializeApplicantForm();
    this.currentApplication = this.userService.getCurrentApplication();
    if (this.currentApplication.response.bl_applicant_data && this.currentApplication.response.bl_applicant_data.who_is) {
      this.applicantType = this.currentApplication.response.bl_applicant_data.who_is;
        this.patchapplicantForm();
    } else {
      this.applicantType = 1;
    }

    this.subscription.add(this.userService.checkSaveAndExit().subscribe(data => {
      if (data.isSaveAndExit && data.currentForm == 'applicant') {
        this.userService.isSaveAndExit.next({ isSaveAndExit: false, currentForm: null });
        this.onClickContinue(1);
      }
    }));
    this.subscription.add(this.userService.checkResubmit().subscribe(data => {
      if (data.isResubmit && data.currentForm == 'applicant') {
        this.userService.isResubmit.next({ isResubmit: false, currentForm: null });
        this.onClickContinue(4);
      }
    }));
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  initializeApplicantForm() {
    this.applicantForm = this.fb.group({
      first_name: ['', [Validators.required]],
      last_name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      legal_structure: ['', [Validators.required]],
      phone: ['', [Validators.required]],
      primary_first_name: ['',[Validators.required]],
      primary_last_name: ['',[Validators.required]],
      primary_phone: ['',[Validators.required]],
      primary_email: ['', [Validators.required,Validators.email]],
      emergency_first_name: [''],
      emergency_last_name: [''],
      emergency_email: ['', [Validators.email]],
      emergency_phone: [''],  
    });
  }

  initializeIndividualApplicantForm() {
    this.individualApplicantForm = this.fb.group({
      individaul_first_name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(20)]],
      individaul_last_name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(20)]],
      individaul_email: ['', [Validators.required, Validators.email]],
      individaul_phone: ['', [Validators.required, Validators.minLength(14), Validators.maxLength(14)]],
      individaul_address: ['',],
      ssn: ['', [Validators.required]],
      application_id_doc: ['',[Validators.required]],
      state_license_doc: ['', [Validators.required]],
      state_license_award_doc: ['', [Validators.required]],
      financial_doc: ['', [Validators.required]]
    });
  }

  initializeBonusPointsForm() {
    this.bonusPointsForm = this.fb.group({
      is_majority_owner_minority : ['', [Validators.required]],
      is_majority_owner_newark_residence : ['', [Validators.required]],
      is_majority_owner_incarcenated_marijuana : ['', [Validators.required]],
      evidence_majority_owner_minority: [''],
      evidence_majority_owner_newark_residence: [''],
      evidence_majority_owner_incarcerated_marijuana: ['']
    });
  }

  initializeAdditionInfoForm() {
    this.additionalInfoForm = this.fb.group({
      any_additional_information: [''],
      additional_info_doc: ['']
    })
  }

  patchAdditionalInfoForm() {
    this.additionalInfoForm.patchValue({
      any_additional_information: this.currentApplication.response.bl_applicant_data.any_additional_information,
      additional_info_doc: this.currentApplication.response.bl_applicant_data.additional_info_doc
    });
  }

  patchBonusPointsForm() {
    this.bonusPointsForm.patchValue({
      is_majority_owner_minority : this.currentApplication.response.bl_applicant_data.is_majority_owner_minority,
      is_majority_owner_newark_residence : this.currentApplication.response.bl_applicant_data.is_majority_owner_newark_residence,
      is_majority_owner_incarcenated_marijuana : this.currentApplication.response.bl_applicant_data.is_majority_owner_incarcenated_marijuana,
      evidence_majority_owner_minority: this.currentApplication.response.bl_applicant_data.evidence_majority_owner_minority,
      evidence_majority_owner_newark_residence: this.currentApplication.response.bl_applicant_data.evidence_majority_owner_newark_residence,
      evidence_majority_owner_incarcerated_marijuana: this.currentApplication.response.bl_applicant_data.evidence_majority_owner_incarcerated_marijuana
    });

  }

  onClickContinue(isSaveAndExit) {
    debugger
    const payload = new FormData();
    this.isSubmit = true;
    // if (this.applicantType == 1) {
      if (this.applicantForm.invalid) {
        return false;
      } else {   
          payload.append('tab', '4');
          if( this.currentApplication.response.id){

            payload.append('application_id', this.currentApplication.response.id);
          }
          // payload.append('applicant_type', this.applicantType);
          payload.append('who_is', this.applicantType);
          payload.append('first_name', this.applicantForm.value.first_name);
          payload.append('last_name', this.applicantForm.value.last_name);
          payload.append('email', this.applicantForm.value.email);
          payload.append('legal_structure', this.applicantForm.value.legal_structure);
          payload.append('phone', this.applicantForm.value.phone);

          payload.append('primary_first_name', this.applicantForm.value.primary_first_name);
          payload.append('primary_last_name', this.applicantForm.value.primary_last_name);
          payload.append('primary_phone', this.applicantForm.value.primary_phone);
          payload.append('primary_email', this.applicantForm.value.primary_email);
          payload.append('emergency_first_name', this.applicantForm.value.emergency_first_name);
          payload.append('emergency_last_name', this.applicantForm.value.emergency_last_name);
          payload.append('emergency_email', this.applicantForm.value.emergency_email);
          payload.append('emergency_phone', this.applicantForm.value.emergency_phone);
      }

    this.subscription.add(
      this.applicationService.callApplicationAPI(payload).subscribe((data) => {
        this.isSubmit = false;
        if (isSaveAndExit == 1) {
          this.router.navigate(['user/index']);
        } else if (isSaveAndExit == 2) {
          this.userService.setCurrentApplication(data);
          this.applicationService.applicationData.next(data);
          this.router.navigate(['user/application/busniess']);
        } else if (isSaveAndExit == 3) {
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

  selectApplicantType(event) {
    this.applicantType = Number(event.target.value);
    if (this.applicantType == 2) {
    }
  }

  patchapplicantForm() {
    this.applicantForm.patchValue({
      
      first_name: this.currentApplication.response.bl_applicant_data.first_name,
      last_name : this.currentApplication.response.bl_applicant_data.last_name,
      email: this.currentApplication.response.bl_applicant_data.email,
      legal_structure: this.currentApplication.response.bl_applicant_data.legal_structure,
      phone: this.currentApplication.response.bl_applicant_data.phone,
      primary_first_name: this.currentApplication.response.bl_applicant_data.primary_first_name,
      primary_last_name: this.currentApplication.response.bl_applicant_data.primary_last_name,
      primary_phone: this.currentApplication.response.bl_applicant_data.primary_phone,
      primary_email: this.currentApplication.response.bl_applicant_data.primary_email,
      emergency_first_name: this.currentApplication.response.bl_applicant_data.emergency_first_name,
      emergency_last_name: this.currentApplication.response.bl_applicant_data.emergency_last_name,
      emergency_phone: this.currentApplication.response.bl_applicant_data.emergency_phone,
      emergency_email: this.currentApplication.response.bl_applicant_data.emergency_email,
      assumed_name_reg_doc: this.currentApplication.response.bl_applicant_data.assumed_name_reg_doc,
    });
  }

  patchIndividualApplicantForm() {
    this.individualApplicantForm.patchValue({
      individaul_first_name: this.currentApplication.response.bl_applicant_data.individaul_first_name,
      individaul_last_name: this.currentApplication.response.bl_applicant_data.individaul_last_name,
      individaul_email: this.currentApplication.response.bl_applicant_data.individaul_email,
      individaul_phone: this.currentApplication.response.bl_applicant_data.individaul_phone,
      individaul_address: this.currentApplication.response.bl_applicant_data.individaul_address,
      ssn: this.currentApplication.response.bl_applicant_data.ssn,
      application_id_doc: this.currentApplication.response.bl_applicant_data.application_id_doc,
      state_license_doc: this.currentApplication.response.bl_applicant_data.state_license_doc,
      state_license_award_doc: this.currentApplication.response.bl_applicant_data.state_license_award_doc,
      financial_doc: this.currentApplication.response.bl_applicant_data.financial_doc
    });
  }

  goToPrevious() {
    this.router.navigate(['user/application/ein']);
  }

  uploadFiles(event, val) {
    if (val == 1) {
      this.corp_formation_doc = event.target.files[0];
      this.applicantForm.controls.corp_formation_doc.setValue(this.corp_formation_doc.name);
    } else if (val == 2) {
      this.ein_confirm_doc = event.target.files[0];
      this.applicantForm.controls.ein_confirm_doc.setValue(this.ein_confirm_doc.name);
    } else if (val == 3) {
      this.assumed_name_reg_doc = event.target.files[0];
      this.applicantForm.controls.assumed_name_reg_doc.setValue(this.assumed_name_reg_doc.name);
    } else if (val == 4) {
      this.share_agreement_doc = event.target.files[0];
      this.applicantForm.controls.share_agreement_doc.setValue(this.share_agreement_doc.name);
    } else if (val == 5) {
      this.application_id_doc = event.target.files[0];
      this.individualApplicantForm.controls.application_id_doc.setValue(this.application_id_doc.name);
    } else if (val == 6) {
      this.state_license_doc = event.target.files[0];
      this.individualApplicantForm.controls.state_license_doc.setValue(this.state_license_doc.name);
    } else if (val == 7) {
       this.state_license_award_doc = event.target.files[0];
      this.individualApplicantForm.controls.state_license_award_doc.setValue(this.state_license_award_doc.name);
    } else if (val == 8) {
      this.financial_doc = event.target.files[0];
      this.individualApplicantForm.controls.financial_doc.setValue(this.financial_doc.name);
    }  else if (val == 9) {
      this.evidence_majority_owner_minority = event.target.files[0];
      this.bonusPointsForm.controls.evidence_majority_owner_minority.setValue(this.evidence_majority_owner_minority.name);
    } else if (val == 10) {
      this.evidence_majority_owner_newark_residence = event.target.files[0];
      this.bonusPointsForm.controls.evidence_majority_owner_newark_residence.setValue(this.evidence_majority_owner_newark_residence.name);
    } else if (val == 11) {
      this.evidence_majority_owner_incarcerated_marijuana = event.target.files[0];
      this.bonusPointsForm.controls.evidence_majority_owner_incarcerated_marijuana.setValue(this.evidence_majority_owner_incarcerated_marijuana.name);
    } else if (val == 12) {
      this.statement_financial_capability = event.target.files[0];
      this.applicantForm.controls.statement_financial_capability.setValue(this.statement_financial_capability.name);
    } else if (val == 13) {
      this.state_license_doc_1 = event.target.files[0];
      this.applicantForm.controls.state_license_doc_1.setValue(this.state_license_doc_1.name);
    } else if (val == 14) {
      this.additional_info_doc = event.target.files[0];
      this.additionalInfoForm.controls.additional_info_doc.setValue(this.additional_info_doc.name);
    }

  }

  removeFiles(val) {
    if (val == 1) {
      this.corp_formation_doc = null;
      this.applicantForm.controls.corp_formation_doc.setValue(null);
    } else if (val == 2) {
      this.ein_confirm_doc = null;
      this.applicantForm.controls.ein_confirm_doc.setValue(null);
    } else if (val == 3) {
      this.assumed_name_reg_doc = null;
      this.applicantForm.controls.assumed_name_reg_doc.setValue(null);
    } else if (val == 4) {
      this.share_agreement_doc = null;
      this.applicantForm.controls.share_agreement_doc.setValue(null);
    } else if (val == 5) {
      this.application_id_doc = null;
      this.individualApplicantForm.controls.application_id_doc.setValue(null);
    } else if (val == 6) {
      this.state_license_doc = null;
      this.individualApplicantForm.controls.state_license_doc.setValue(null);
    } else if (val == 7) {
       this.state_license_award_doc = null;
      this.individualApplicantForm.controls.state_license_award_doc.setValue(null);
    } else if (val == 8) {
      this.financial_doc = null;
      this.individualApplicantForm.controls.financial_doc.setValue(null);
    } else if (val == 9) {
      this.evidence_majority_owner_minority = null;
      this.bonusPointsForm.controls.evidence_majority_owner_minority.setValue(null);
    } else if (val == 10) {
      this.evidence_majority_owner_newark_residence = null;
      this.bonusPointsForm.controls.evidence_majority_owner_newark_residence.setValue(null);
    } else if (val == 11) {
      this.evidence_majority_owner_incarcerated_marijuana = null;
      this.bonusPointsForm.controls.evidence_majority_owner_incarcerated_marijuana.setValue(null);
    } else if (val == 12) {
      this.statement_financial_capability = null;
      this.applicantForm.controls.statement_financial_capability.setValue(null);
    } else if (val == 13) {
      this.state_license_doc_1 = null;
      this.applicantForm.controls.state_license_doc_1.setValue(null);
    } else if (val == 14) {
      this.additional_info_doc = null;
      this.additionalInfoForm.controls.additional_info_doc.setValue(null);
    }
  }

  openUplodedFile(fileName, val) {
    if (val == 1) {
      if (this.currentApplication.response.bl_applicant_data.corp_formation_doc && (this.currentApplication.response.bl_applicant_data.corp_formation_doc == this.applicantForm.controls.corp_formation_doc.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 2) {
      if (this.currentApplication.response.bl_applicant_data.ein_confirm_doc && (this.currentApplication.response.bl_applicant_data.ein_confirm_doc == this.applicantForm.controls.ein_confirm_doc.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 3) {
      if (this.currentApplication.response.bl_applicant_data.assumed_name_reg_doc && (this.currentApplication.response.bl_applicant_data.assumed_name_reg_doc == this.applicantForm.controls.assumed_name_reg_doc.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 4) {
      if (this.currentApplication.response.bl_applicant_data.share_agreement_doc && (this.currentApplication.response.bl_applicant_data.share_agreement_doc == this.applicantForm.controls.share_agreement_doc.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 5) {
      if (this.currentApplication.response.bl_applicant_data.application_id_doc && (this.currentApplication.response.bl_applicant_data.application_id_doc == this.individualApplicantForm.controls.application_id_doc.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 6) {
      if (this.currentApplication.response.bl_applicant_data.state_license_doc && (this.currentApplication.response.bl_applicant_data.state_license_doc == this.individualApplicantForm.controls.state_license_doc.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 7) {
      if (this.currentApplication.response.bl_applicant_data.state_license_award_doc && (this.currentApplication.response.bl_applicant_data.state_license_award_doc == this.individualApplicantForm.controls.state_license_award_doc.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 8) {
      if (this.currentApplication.response.bl_applicant_data.financial_doc && (this.currentApplication.response.bl_applicant_data.financial_doc == this.individualApplicantForm.controls.financial_doc.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 9) {
      if (this.currentApplication.response.bl_applicant_data.evidence_majority_owner_minority && (this.currentApplication.response.bl_applicant_data.evidence_majority_owner_minority == this.bonusPointsForm.controls.evidence_majority_owner_minority.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 10) {
      if (this.currentApplication.response.bl_applicant_data.evidence_majority_owner_newark_residence && (this.currentApplication.response.bl_applicant_data.evidence_majority_owner_newark_residence == this.bonusPointsForm.controls.evidence_majority_owner_newark_residence.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 11) {
      if (this.currentApplication.response.bl_applicant_data.evidence_majority_owner_incarcerated_marijuana && (this.currentApplication.response.bl_applicant_data.evidence_majority_owner_incarcerated_marijuana == this.bonusPointsForm.controls.evidence_majority_owner_incarcerated_marijuana.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 12) {
      if (this.currentApplication.response.bl_applicant_data.statement_financial_capability && (this.currentApplication.response.bl_applicant_data.statement_financial_capability == this.applicantForm.controls.statement_financial_capability.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 13) {
      if (this.currentApplication.response.bl_applicant_data.state_license_doc_1 && (this.currentApplication.response.bl_applicant_data.state_license_doc_1 == this.applicantForm.controls.state_license_doc_1.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    } else if (val == 14) {
      if (this.currentApplication.response.bl_applicant_data.additional_info_doc && (this.currentApplication.response.bl_applicant_data.additional_info_doc == this.additionalInfoForm.controls.additional_info_doc.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    }
  }

  checkFormChanges(val=null) {
    if (val == 1) {
      if(this.bonusPointsForm.controls.is_majority_owner_minority.value == 1) {
        this.bonusPointsForm.controls.evidence_majority_owner_minority.setValidators(Validators.required);
        this.bonusPointsForm.controls.evidence_majority_owner_minority.setErrors({'required': true});
      } else {
        this.bonusPointsForm.controls.evidence_majority_owner_minority.clearValidators();
        this.bonusPointsForm.controls.evidence_majority_owner_minority.setErrors(null);
      }
    } else if (val == 2) {
      if(this.bonusPointsForm.controls.is_majority_owner_newark_residence.value == 1) {
        this.bonusPointsForm.controls.evidence_majority_owner_newark_residence.setValidators(Validators.required);
        this.bonusPointsForm.controls.evidence_majority_owner_newark_residence.setErrors({'required': true});
      } else {
        this.bonusPointsForm.controls.evidence_majority_owner_newark_residence.clearValidators();
        this.bonusPointsForm.controls.evidence_majority_owner_newark_residence.setErrors(null);
      }
    } else if (val == 3) {
      if(this.bonusPointsForm.controls.is_majority_owner_incarcenated_marijuana.value == 1) {
        this.bonusPointsForm.controls.evidence_majority_owner_incarcerated_marijuana.setValidators(Validators.required);
        this.bonusPointsForm.controls.evidence_majority_owner_incarcerated_marijuana.setErrors({'required': true});
      } else {
        this.bonusPointsForm.controls.evidence_majority_owner_incarcerated_marijuana.clearValidators();
        this.bonusPointsForm.controls.evidence_majority_owner_incarcerated_marijuana.setErrors(null);
      }
    }

  }

}
