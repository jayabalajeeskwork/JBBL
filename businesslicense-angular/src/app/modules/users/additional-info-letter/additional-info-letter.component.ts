import { ToastrService } from 'ngx-toastr';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApplicationService } from 'src/app/core/http/users/application.service';
import { UsersService } from 'src/app/core/services';
import { environment } from 'src/environments/environment';
import { AuthenticationService } from 'src/app/core/authentication/authentication.service';

@Component({
  selector: 'app-additional-info-letter',
  templateUrl: './additional-info-letter.component.html',
  styleUrls: ['./additional-info-letter.component.css']
})
export class AdditionalInfoLetterComponent implements OnInit, OnDestroy {

  public applicationId: any;
  public isSubmit = false;
  public additionalInfoForm: FormGroup;
  public additionalInfoDocUploadForm: FormGroup;
  public isSubmitDoc = false;

  public toSend: any;
  public selectedDocumentsToUpload: any;
  public additionalInfoDoc: any;

  public additionalInfoFormData = null;
  public additionalInfoDocData = '';
  public isAdmin = false;
  public uploadedAdditionalInfoDocs = [];
  public applicationData: any;

  @ViewChild('uploadAdditionalDoc', { static: false }) uploadAdditionalDoc: ElementRef;

  private subscription: Subscription = new Subscription();

  constructor(private route: ActivatedRoute, private router: Router, private applicationService: ApplicationService, private fb: FormBuilder, private userService: UsersService, private toasterService: ToastrService) { }

  ngOnInit() {
    this.toSend = new FormData();
    this.subscription.add(this.route.queryParams.subscribe((data: any) => {
      if (data && data.id) {
        this.applicationId = data.id;
        this.isAdmin = data.admin ? true : false;
        this.getAdditionalInfoData(this.applicationId);
      }
    }));

    this.initializeAdditionalInfoForm();
    this.initializeUploadAdditionalFormDocs();

    this.subscription.add(this.userService.checkSaveAndExit().subscribe(data => {
      if (data.isSaveAndExit && data.currentForm == 'addedQuestionsForm') {
        this.userService.isSaveAndExit.next({ isSaveAndExit: false, currentForm: null});
        this.saveApplicationAdditionalInfo(2);
      }
    }));

  }

  initializeAdditionalInfoForm() {
    this.additionalInfoForm = this.fb.group({
      compliance_information: ['', []],
      qualifications: ['', []],
      full_time_employees: ['', []],
      is_newark_residents: ['', []],
      entity_physical_investments: ['', []],
      applicant_ownership: ['', []],
      area_of_impact: ['', []],
      entity_plans_for: ['', []],
      proposed_business_operations: ['', []],
      proposed_establishment_design: ['', []],
      durable_building_materials: ['', []],
      establishments_plan: ['', []],
      establishments_infrastructure: ['', []],
      business_ng_recognized: ['', []]
    });
  }

  initializeUploadAdditionalFormDocs() {
    this.additionalInfoDocUploadForm = this.fb.group({
      title: ['', [Validators.required]]
    });
  }

  getAdditionalInfoData(id) {
    this.subscription.add(this.applicationService.getAdditionalInfoDoc(id).subscribe((data: any) => {
      this.applicationData = data;
      if (this.applicationData.is_additional_form_submit == 1) {
        this.userService.hideSaveAndExit.next(true);
      } else if (this.applicationData.is_additional_form_submit != 1) {
        this.userService.hideSaveAndExit.next(false);
      }
      this.additionalInfoFormData = data.additional_info_form[0];
      if (this.additionalInfoFormData) {
        this.patchAdditionalInfoForm();
      }
      this.uploadedAdditionalInfoDocs = data.application_form_ducuments;
      if (data.application_form_ducuments.length > 0) {
          data.application_form_ducuments.forEach((docObj, i) => {
              this.additionalInfoDocData = this.additionalInfoDocData + docObj.title + (data.application_form_ducuments.length == i + 1 ? '' : ',');
          });
      }
    }));
  }

  patchAdditionalInfoForm() {
    this.additionalInfoForm.patchValue({
      compliance_information: this.additionalInfoFormData.compliance_information,
      qualifications: this.additionalInfoFormData.qualifications,
      full_time_employees: this.additionalInfoFormData.full_time_employees,
      is_newark_residents: this.additionalInfoFormData.is_newark_residents,
      entity_physical_investments: this.additionalInfoFormData.entity_physical_investments,
      applicant_ownership: this.additionalInfoFormData.applicant_ownership,
      area_of_impact: this.additionalInfoFormData.area_of_impact,
      entity_plans_for: this.additionalInfoFormData.entity_plans_for,
      proposed_business_operations: this.additionalInfoFormData.proposed_business_operations,
      proposed_establishment_design: this.additionalInfoFormData.proposed_establishment_design,
      durable_building_materials: this.additionalInfoFormData.durable_building_materials,
      establishments_plan: this.additionalInfoFormData.establishments_plan,
      establishments_infrastructure: this.additionalInfoFormData.establishments_infrastructure,
      business_ng_recognized: this.additionalInfoFormData.business_ng_recognized
    });
  }

  saveApplicationAdditionalInfo(val?) {

    this.isSubmit = true;
    if (this.additionalInfoForm.invalid) {
      return false;
    }

    const payload = {
      application_id: this.applicationId,
      ...this.additionalInfoForm.value
    };

    if (val == 1) {
      payload['is_additional_form_submit'] = 1;
    } else if (val == 2) {
      payload['is_additional_form_submit'] = 0;
    }

    this.subscription.add(this.applicationService.saveAdditionalInfo(payload).subscribe((data: any) => {
      this.isSubmit = false;
      this.router.navigate(['user/index']);
    }));

  }

  ngOnDestroy(): void {
      this.subscription.unsubscribe();
  }

  submitUploadedAdditionalDoc() {
    this.isSubmitDoc = true;
    if (this.additionalInfoDocUploadForm.invalid || !this.additionalInfoDoc) {
      return false;
    }
    this.toSend.append('application_id', this.applicationId);
    this.toSend.append('title', this.additionalInfoDocUploadForm.value.title);
    this.subscription.add(this.applicationService.uploadAdditionalInfoDoc(this.toSend).subscribe((data: any) => {
      this.uploadedAdditionalInfoDocs = data.application_form_ducuments;
      this.additionalInfoDocData = '';
      if (data.application_form_ducuments.length > 0) {
        data.application_form_ducuments.forEach((docObj, i) => {
            this.additionalInfoDocData = this.additionalInfoDocData + docObj.title + (data.application_form_ducuments.length == i + 1 ? '' : ',');
        });
      }
      this.isSubmitDoc = false;
      this.uploadAdditionalDoc.nativeElement.click();
      this.additionalInfoDocUploadForm.reset();
      this.selectedDocumentsToUpload = null;
      this.additionalInfoDoc = null;
      this.toSend = null;
      this.toSend = new FormData();
    }));

  }

  selectFile(event) {
    this.toSend = null;
    this.toSend = new FormData();
    this.additionalInfoDoc = event.target.files
    this.selectedDocumentsToUpload = Array.from(event.target.files).map(({name}) => name);
    for (let i = 0; i< this.selectedDocumentsToUpload.length; i ++) {
      for(let j = 0; j < this.additionalInfoDoc.length; j++) {
        if (this.additionalInfoDoc[j].name == this.selectedDocumentsToUpload[i]) {
          this.toSend.append('document', this.additionalInfoDoc[j]);
        }
      }
    }
  }

  uploadAdditionalDocumentBtnClicked() {
    this.initializeUploadAdditionalFormDocs();
    this.isSubmitDoc = false;
    this.selectedDocumentsToUpload = null;
    this.additionalInfoDoc = null;
    this.toSend = null;
    this.toSend = new FormData();
  }

  removeUploadedAdditionalDocFiles(id) {
    const payload = {
      application_id: Number(this.applicationId),
      id
    }
    this.subscription.add(this.applicationService.deleteAdditionalInfoDoc(payload).subscribe((data: any) => {
      this.toasterService.success('Document deleted succesfully');
      this.getAdditionalInfoData(this.applicationId);
    }));
  }

  openAdditionalFile(fileName) {
    window.open(environment.host + environment.imageBasePath + fileName, '_blank');
  }

}
