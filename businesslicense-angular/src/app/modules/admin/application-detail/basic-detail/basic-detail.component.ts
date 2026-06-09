import { Router,ActivatedRoute, } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { settingConfig } from './../../../../configs/settings.config';
import { Subscription } from 'rxjs';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild,Output, EventEmitter } from '@angular/core';
import { AdminService } from 'src/app/core/services/admin/admin.service';
import * as moment from 'moment';
import { environment } from 'src/environments/environment';
import { IDropdownSettings } from 'ng-multiselect-dropdown';

@Component({
  selector: 'app-basic-detail',
  templateUrl: './basic-detail.component.html',
  styleUrls: ['./basic-detail.component.css']
})
export class BasicDetailComponent implements OnInit, OnDestroy {
  @Output() countChange = new EventEmitter();
  @ViewChild('fireModal', { static: false }) fireModal: ElementRef;
  @ViewChild('healthModal', { static: false }) healthModal: ElementRef;
  @ViewChild('tradewastModal', { static: false }) tradewastModal: ElementRef;
  @ViewChild('alaramModal', { static: false }) alaramModal: ElementRef;
  @ViewChild('cannbisModal', { static: false }) cannbisModal: ElementRef;
  @ViewChild('myInput',{ static: false }) myInput: ElementRef;
  @ViewChild('editLicensed',{ static: false }) editLicensed: ElementRef;
  public currentApplication = null;
  public settingConfig = settingConfig;
  public hideModal = false;
  public isEdit = false;
  public   find_length= null;
  public selectedDate = null;
  public documentForm:FormGroup;
  public ownerLicensedForm: FormGroup;
  public approval_details = [];
  public minDate = moment(new Date()).subtract(100, 'years').toDate();
  public maxDate = moment(new Date()).toDate();
  public ownerPhotoId: any;
  public ownersOfficersList: any = [];
  public editOwnersOfficersObj: any;
  public isOwnerOfficerFormSubmit = false;
  // isSubmit:any;
  public addressList = [];
  public finalPermits = [];
  public ShowPermits = [];
  public showDropDown = false;
  public selectedAddressId = '';
  public address: any;
  public googleAddressShow = false;
  public isDoc = false;
  public isDoc1 = false;
  public document:any;
  public  ngbrc:any
  public  format:any
  public einListap_permits= [];
  public einListtw_permits = [];
  public einListap_fire_permits = [];
  public einListap_health_permits  = [];
  public einListcn_permits  = [];
  public ap_selectedIndexs =  [];
  public tw_selectedIndexs =  [];
  public ap_result =  [];
  public cnData = [];
  public cn_result = [];
  public tw_result = [];
  public apData = [];
  public twData = [];
  public fireData = [];
  public fire_result = [];
  public healthData = [];
  public health_result = [];
  public isTrue = false;
  public isCheckSave = true;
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
  @ViewChild('addHazardousMaterial', { static: false }) addHazardousMaterial: ElementRef;
  @ViewChild('owner', { static: false }) owner: ElementRef;
  @ViewChild('documentModal', { static: false }) documentModal: ElementRef;
  @ViewChild('permitModal', { static: false }) permitModal: ElementRef;
  public businessApplicantForm: FormGroup;
  public permitForm: FormGroup;
  public individualApplicantForm: FormGroup;
  public businessApplication:FormGroup;
  public applicantType: any;
  public application_id_doc: any;
  public state_license_doc: any;
  public state_license_award_doc: any;
  public financial_doc: any;
  public statement_financial_capability: any
  public state_license_doc_1: any;
  public corp_formation_doc: any;
  public ein_confirm_doc: any;
  public assumed_name_reg_doc: any;
  public share_agreement_doc: any;
  public bonusPointsForm: FormGroup;
  public evidence_majority_owner_minority: any;
  public evidence_majority_owner_newark_residence: any;
  public evidence_majority_owner_incarcerated_marijuana: any;
  public isApplicantFormSubmit = false;
  public additionalInfoForm: FormGroup;
  public additional_info_doc: any;
  public locationForm: FormGroup;
  public isLocationFormSubmit = false;
  public ownerForm: FormGroup;
  public premisesForm: FormGroup;
  public einForm:FormGroup;
  public propertyLeaseDoc: any;
  public locationMapDoc: any;
  public coDoc: any;
  public affidavit_owner_consent: any;
  public zoning_determination_letter_doc: any;
  public isPremisesFormSubmit = false;
  private subscription: Subscription = new Subscription();
  public document_type = true;
  public photoID:any;
  public years = [];
  public months = [];
  public days = [];
  public currentDay:any;
  public month:any;
  public year:any;
  public day:any
  public application_id:any;
  public permits = [];
  public days_of_operation = [];
  public application_document = [];
  public filterApproval_details1 = [];
  public filterApproval_details2 = [];
  public filterApproval_details3 = [];
  public filterApproval_details = [];
  public sortDataByDate1 = [];
  public sortDataByDate2 = [];
  public sortDataByDate3 = [];
  public owner_type = 1;
  constructor(private adminService: AdminService, private fb: FormBuilder,    private activatedRoute: ActivatedRoute,
    private toasterService: ToastrService, private router: Router) { }
    dropdownSettings:IDropdownSettings;

  ngOnInit() {
    this.subscription.add(
      this.adminService.aprovalsDetails.subscribe((data) => {
        if(data.length > 0){
          this.approval_details = data
            this.filterUniqueData()
        }
   }));
    this.dropdownSettings = {
      singleSelection: false,
      idField: 'value',
      textField: 'key',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 3,
      allowSearchFilter: false,
    };
    this.activatedRoute.queryParams.subscribe(data => {
      this.application_id = data.id;
    });
    let years = 1950;
    let months =  new Date().getMonth();
    this.currentDay = new Date().getDate()
    let m =  1
    for(let i =m;i<=12 ;i++){
      this.months.push({month:i})
    }
    for (let i = years; i <=  2010; i++) {
       this.years.push({year:i})
    }

    this.initializeBusinessApplicantForm();
    this.initbusinessApplication();
    this.initializeOwnerForm();
    this.premisesFormInitialize();
    this.getCurrentApplication();
    this.documentValidate();
    this.formInizatlion();
    this.permitFormInitialize();
    this.initializeLicenseOwnerForm();
  }
  onItemSelect(item: any) {
  }
  onSelectAll(items: any) {
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
    this.adminService.setCurrentApplication(null);
  }
  permitFormInitialize() {
    this.permitForm = this.fb.group({
      fire_permit: ['', []],
      tradewaste_permit: ['', []],
      health_permit: ['', []],
      alarm_permit: ['', []],
      fire_expiration_date: ['', []],
      tradewaste_expiration_date: ['', []],
      health_expiration_date: ['', []],
      alaram_expiration_date: ['', []],
    });
  }
  initializeLicenseOwnerForm() {
    this.ownerLicensedForm = this.fb.group({
      name: ['' ,[]],
      phone: ['' ,[]],
      license_type: ['' ,[]],
      license_number: ['' ,[]],
      license_address:['',[]],
      license_photo_id: ['' ,[]]
    });
  }
  documentValidate(){
    this.documentForm = this.fb.group({
      title:['',[Validators.required]],
      document:['',[Validators.required]],
    })
  }
  formInizatlion(){
    this.einForm = this.fb.group({
      // is_fti_number:['',Validators.required],
      ein:['',Validators.required],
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
          // "value is==>",action_taken1)              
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
    }
  getCurrentApplication() {
    this.subscription.add(this.adminService.getCurrentApplication().subscribe(data => {
      this.currentApplication = data;
      this.approval_details = this.currentApplication ?  this.currentApplication.approval_details : null;
      if( this.approval_details){
        this.filterUniqueData()
      }
      let DaysOfOperation = this.currentApplication ? this.currentApplication.bl_business_description : null
      this.days_of_operation  = DaysOfOperation ? JSON.parse(DaysOfOperation.days_of_operation) : null
    }));
  }



  initializeBusinessApplicantForm() {
    this.businessApplicantForm = this.fb.group({
      who_is:['',[Validators.required]],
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
      // njbrc_document:['',[Validators.required]],
      // formation_document:['',[Validators.required]],
    })
  }


  onClickSaveApplicant() {
    debugger
    const payload = new FormData();
    this.isApplicantFormSubmit = true;
      if (this.businessApplicantForm.invalid ) {
        return false;
      } else {
        payload.append('tab', '4');
        if( this.currentApplication.id){
          payload.append('application_id', this.currentApplication.id);
        }
        payload.append('who_is', this.businessApplicantForm.value.who_is);
        payload.append('first_name', this.businessApplicantForm.value.first_name);
        payload.append('last_name', this.businessApplicantForm.value.last_name);
        payload.append('email', this.businessApplicantForm.value.email);
        payload.append('legal_structure', this.businessApplicantForm.value.legal_structure);
        payload.append('phone', this.businessApplicantForm.value.phone);
        payload.append('primary_first_name', this.businessApplicantForm.value.primary_first_name);
        payload.append('primary_last_name', this.businessApplicantForm.value.primary_last_name);
        payload.append('primary_phone', this.businessApplicantForm.value.primary_phone);
        payload.append('primary_email', this.businessApplicantForm.value.primary_email);
        payload.append('emergency_first_name', this.businessApplicantForm.value.emergency_first_name);
        payload.append('emergency_last_name', this.businessApplicantForm.value.emergency_last_name);
        payload.append('emergency_email', this.businessApplicantForm.value.emergency_email);
        payload.append('emergency_phone', this.businessApplicantForm.value.emergency_phone);
          this.hideModal = true;
      }
    this.subscription.add(this.adminService.updateApplicationByAdmin(payload).subscribe((data: any) => {
      this.isApplicantFormSubmit = false
      this.getApplicationById();
      this.hideModal = false;
    }));
  }

  onClickSaveBusiness(){
    debugger
    const payload = new FormData();
    if (this.businessApplication.invalid) {
      return false;
    }
    this.isApplicantFormSubmit = true;
    payload.append('tab', '6');
    payload.append('application_id', this.currentApplication.id);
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
    // payload.append('njbrc_document',this.propertyLeaseDoc);
    // payload.append('formation_document',this.locationMapDoc);
    this.hideModal = true;
    this.subscription.add(this.adminService.updateApplicationByAdmin(payload).subscribe((data: any) => {
      this.isApplicantFormSubmit = false
      this.getApplicationById();
      this.hideModal = false;
    }));
  }



  editApplicationDetails(val) {
    debugger
    if (val == 1) {
      if (this.currentApplication && this.currentApplication.bl_applicant_data) {
        this.patchApplicantForm();
      }
    } else if (val == 2) {
      if (this.currentApplication && this.currentApplication.bl_business_description) {
        this.patchBusinessApplicationForm();

      }
    } else if (val == 3) {
      if (this.currentApplication && this.currentApplication.bl_premises_data) {
        this.patchPremisesForm();
      }
    }
  }

  onClickSave(type) {
    debugger
    let payload = new FormData();
    if(type == 1){
      if (this.ownerForm.invalid) {
        return false;
      } else {
        this.owner.nativeElement.click();
        if (this.isEdit  ) {
          this.isEdit = false;
            let dat = (this.month+'-'+this.day+'-'+this.year)
          payload.append('tab','5');
          payload.append('application_id', this.editOwnersOfficersObj.application_id);
          payload.append('owner_id', this.editOwnersOfficersObj.id);
          payload.append('role', this.ownerForm.controls.role.value);
          payload.append('date_of_birth',String(dat));
          payload.append('first_name', this.ownerForm.controls.first_name.value);
          payload.append('last_name', this.ownerForm.controls.last_name.value);
          payload.append('sbi_cn', this.ownerForm.controls.sbi_cn.value);
          payload.append('email', this.ownerForm.controls.email.value);
          if (this.photoID) {
            payload.append('photo_id', this.photoID);
          }
          this.hideModal = true;
          this.subscription.add(this.adminService.updateApplicationByAdmin(payload).subscribe((data: any) => {
            this.isLocationFormSubmit = false;
            this.getApplicationById();
            this.hideModal = false;
          }));
        }
  
      }
    }else if(type == 2){
      let ischeckOneField =  !this.ownerLicensedForm.controls.name.value && !this.ownerLicensedForm.controls.phone.value && !this.ownerLicensedForm.controls.license_type.value && !this.ownerLicensedForm.controls.license_number.value && !this.ownerLicensedForm.controls.license_address.value 
      if(this.ownerLicensedForm.invalid  || ischeckOneField){
        return false;
      }
      payload.append('tab','5');
      // payload.append('owner_type', "2");
      payload.append('application_id', this.editOwnersOfficersObj.application_id);
      payload.append('owner_id', this.editOwnersOfficersObj.id);
      payload.append('first_name', this.ownerLicensedForm.controls.name.value);
      payload.append('phone', this.ownerLicensedForm.controls.phone.value);
      payload.append('license_type', this.ownerLicensedForm.controls.license_type.value);
      payload.append('license_number', this.ownerLicensedForm.controls.license_number.value);
      payload.append('license_address', this.ownerLicensedForm.controls.license_address.value);
      this.subscription.add(this.adminService.updateApplicationByAdmin(payload).subscribe((data: any) => {
        this.isLocationFormSubmit = false;
        this.editLicensed.nativeElement.click();
        this.getApplicationById();
        // this.hideModal = false;
      }));
    }
    
  }

  handleDateRange(event) {
    this.selectedDate = moment(new Date(event)).format('MM-DD-YYYY');
  }

  searchAddress() {
    let search_string = this.locationForm.get("address").value;
    this.subscription.add(this.adminService.searchAddress({ search_string, admin_id: this.currentApplication.city_id }).subscribe(data => {
      this.showDropDown = true;
      this.addressList = data;
    }));
  }

  selectAddress(item) {
    this.googleAddressShow = false;
    this.locationForm.get('google_address').setValue('');
    this.locationForm.get('google_address').clearValidators();
    this.locationForm.get('google_address').setErrors(null);
    this.locationForm.get('address').setValidators(Validators.required);
    this.locationForm.get('address').setErrors({required: true});
    this.showDropDown = false;
    this.selectedAddressId = item.id;
    this.address = item.property_location
    this.locationForm.patchValue({
      address: item.property_location + ' ' + '[SBL - ' + (item.sbl ? item.sbl : '') + "] " + '[QUAL - ' + ((item.qual == "NULL" || (!item.qual)) ? 'REGULAR' : item.qual) + ']'
    });
  }

  showSearchAddress() {
    if(this.locationForm.get('address').value) {
      this.locationForm.get('address').setValue('');
    }
    this.googleAddressShow = !this.googleAddressShow;
    if (this.googleAddressShow) {
      this.locationForm.get('address').clearValidators();
      this.locationForm.get('address').setErrors(null);
      this.locationForm.get('google_address').setValidators(Validators.required);
      this.locationForm.get('google_address').setErrors({required: true});
    } else {
      this.locationForm.get('google_address').clearValidators();
      this.locationForm.get('google_address').setErrors(null);
      this.locationForm.get('address').setValidators(Validators.required);
      this.locationForm.get('address').setErrors({required: true});
    }
  }

  googleAddress(event) {
    this.locationForm.get('google_address').setValue(event.formatted_address);
    this.locationForm.get('address').setValue('');
    this.selectedAddressId = null;
  }


  openUploadedFile(fileName) {
    if(!fileName) return
    window.open(environment.host + environment.imageBasePath + fileName, '_blank')
  }

  selectApplicantType(event) {
    this.applicantType = Number(event.target.value);
    if (this.applicantType == 2) {
      this.individualApplicantForm.controls.individaul_first_name.setValue(this.currentApplication.user_detail.first_name);
      this.individualApplicantForm.controls.individaul_last_name.setValue(this.currentApplication.user_detail.last_name);
      this.individualApplicantForm.controls.individaul_email.setValue(this.currentApplication.user_detail.email);
      this.individualApplicantForm.controls.individaul_phone.setValue(this.currentApplication.user_detail.mobile_number ? this.currentApplication.user_detail.mobile_number : '');
      this.individualApplicantForm.controls.individaul_address.setValue(this.currentApplication.user_detail.address);
    }
  }

  patchApplicantForm() {
    this.businessApplicantForm.patchValue({
      who_is: this.currentApplication.bl_applicant_data.who_is,
      first_name: this.currentApplication.bl_applicant_data.first_name,
      last_name : this.currentApplication.bl_applicant_data.last_name,
      email: this.currentApplication.bl_applicant_data.email,
      legal_structure: this.currentApplication.bl_applicant_data.legal_structure,
      phone: this.currentApplication.bl_applicant_data.phone,
      primary_first_name: this.currentApplication.bl_applicant_data.primary_first_name,
      primary_last_name: this.currentApplication.bl_applicant_data.primary_last_name,
      primary_phone: this.currentApplication.bl_applicant_data.primary_phone,
      primary_email: this.currentApplication.bl_applicant_data.primary_email,
      emergency_first_name: this.currentApplication.bl_applicant_data.emergency_first_name,
      emergency_last_name: this.currentApplication.bl_applicant_data.emergency_last_name,
      emergency_phone: this.currentApplication.bl_applicant_data.emergency_phone,
      emergency_email: this.currentApplication.bl_applicant_data.emergency_email,
      assumed_name_reg_doc: this.currentApplication.bl_applicant_data.assumed_name_reg_doc,
    });
  }

  patchBusinessApplicationForm(){

      for (let i = 0; i < this.currentApplication.application_document.length; i++) {
        const element = this.currentApplication.application_document[i];
        if(element.document_type == 2){
           this.ngbrc = element.document
        }
        if(element.document_type == 3){
          this.format = element.document
        }
      }

      if(this.days_of_operation){
        var filter_data = this.days_of_operation.map((ele)=>{
          return { key: ele.key,value: parseInt(ele.value)};
        })
      }

      this.businessApplication.patchValue({
        // business: this.currentApplication['bl_business_description'].business,
        // business_address: this.currentApplication['bl_business_description'].business_address,
        business_as: this.currentApplication['bl_business_description'].business_as,
        business_cycle: this.currentApplication['bl_business_description'].business_cycle,
        // business_email: this.currentApplication['bl_business_description'].business_email,
        business_name: this.currentApplication['bl_business_description'].business_name,
        business_phone: this.currentApplication['bl_business_description'].business_phone,
        // business_type: this.currentApplication['bl_business_description'].business_type,
        business_website: this.currentApplication['bl_business_description'].business_website,
        summary_of_product: this.currentApplication['bl_business_description'].summary_of_product,
        days_of_operation: filter_data,
        full_time_employee: this.currentApplication['bl_business_description'].full_time_employee,
        njbrc_number: this.currentApplication['bl_business_description'].njbrc_number,
        njbrc: this.currentApplication['bl_business_description'].njbrc,
        ein: this.currentApplication['bl_business_description'].ein,
        part_time_employee: this.currentApplication['bl_business_description'].part_time_employee,
        payroll_taxes: this.currentApplication['bl_business_description'].payroll_taxes,
        // njbrc_document: this.ngbrc,
        // formation_document: this.format,
      })

  }

  patchLocationForm() {
    this.locationForm.patchValue({
      address: (!this.googleAddressShow) ? this.currentApplication.address : '',
      google_address: this.currentApplication.google_address,
      zoning_designation: this.currentApplication.zoning_designation
    });
    this.selectedAddressId = this.currentApplication.address_id;
  }

  onClickSaveLocation() {
    this.isLocationFormSubmit = true;
    if (this.locationForm.invalid) {
      return false;
    } else {
      if ((!this.selectedAddressId || this.selectedAddressId == '') && !this.googleAddressShow) {
        this.toasterService.error("Please select address");
        return false;
      }
      const payload = {
        'tab' : this.settingConfig.applicationTab[0].value, // 1
        'application_id': this.currentApplication.id,
        'location_type': Number(this.currentApplication.location_type),
        'address': this.locationForm.value.address ? this.locationForm.value.address : null,
        'address_id': this.selectedAddressId ? this.selectedAddressId : null,
        // 'also_know_as': this.locationForm.value.also_know_as,
        'google_address': this.locationForm.value.google_address ? this.locationForm.value.google_address : null,
        'zoning_designation': this.locationForm.value.zoning_designation,
        'type': this.currentApplication.type,
        'license_type': this.currentApplication.license_type,
        'standar_license': this.currentApplication.standar_license,
        'city_id': this.currentApplication.city_id
      };
      this.hideModal = true;
      this.subscription.add(this.adminService.updateApplicationByAdmin(payload).subscribe((data: any) => {
        this.isLocationFormSubmit = false;
        this.getApplicationById();
        this.hideModal = false;
      }));
    }

  }



  onClickActionDelete(obj) {
    const payload = {
      owner_id: obj.id,
      application_id: obj.application_id
    }
    this.subscription.add(this.adminService.removeOwnerOfficerByAdmin(payload).subscribe((data: any) => {
      this.getApplicationById();

    }));
  }


  documentDelete(obj) {
    const payload = {
      document_id: obj.id,
      application_id: obj.application_id
    }
    this.subscription.add(this.adminService.deleteDocumentByAdmin(payload).subscribe((data: any) => {
      this.adminService.ApplicationData.next(true)
      this.getCurrentApplication()
    }));
  }

  addOwnerOfficerBtnClicked() {
    this.isOwnerOfficerFormSubmit = false;
    this.isEdit = false;
    this.ownerForm.controls.role.reset('');
    this.ownerForm.controls.dob.reset('');
    this.ownerForm.controls.full_name.reset();
    this.ownerForm.controls.ssn.reset('');
    this.ownerForm.controls.address.reset('');
    this.ownerForm.controls.phone.reset('');
    this.ownerForm.controls.alternate_phone.reset('');
    this.ownerForm.controls.email.reset('');
    this.ownerForm.controls.percentage_of_ownership.reset('');
    this.ownerForm.controls.owner_photo_id.reset('');
    this.ownerPhotoId = null;
  }

  initializeOwnerForm() {
    this.ownerForm = this.fb.group({
      role: ['', [Validators.required]],
      first_name: ['', [Validators.required]],
      last_name: ['', [Validators.required]],
      sbi_cn: ['', [Validators.required]],
      month:['',[Validators.required]],
      day:['',[Validators.required]],
      year:['',[Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      photo_id: ['']
    });
  }

  selectMonths(e){
    // "get months val==>",e.target.value)
    this.month = e.target.value
    if(this.month && this.year){
      let day = moment(`${this.year}-${this.month}`, "YYYY-MM").daysInMonth()
      // "day is===>",day)
      this.getDays(day)
    }
  }
  selectYears(e){
    this.year = e.target.value
    if(this.month && this.year){
      let day = moment(`${this.year}-${this.month}`, "YYYY-MM").daysInMonth()
       this.getDays(day)
    }
  }
  getDays(day){
    this.days = []
    // "current Days===>",this.currentDay)
    if(day){
      for(let i =1;i<=day;i++){
        // "daya is loop ",i)
        this.days.push({day:i})
      }
    }
  }
  selectDays(e){
    this.day = e.target.value
  }

  onClickActionEdit(obj) {
    debugger
    this.isEdit = true;
    // setTimeout()
    // "click edit only===>",this.isEdit)
    let month = moment(new Date(obj.date_of_birth)).format('MM');
    let Year = moment(new Date(obj.date_of_birth)).format('YYYY');
    let day = moment(new Date(obj.date_of_birth)).format('DD');
    this.month = month;
    this.year = Year;
    this.day = day;
    // "month", moment(new Date(obj.date_of_birth)).format('MM-DD-YYYY'),day.substring(1)
    // ,)

      if(month && Year){
        let day = moment(`${Year}-${month}`, "YYYY-MM").daysInMonth()
         this.getDays(day)
      }
      this.editOwnersOfficersObj = obj;
      let splitbeforeZero = month.split('0', 2);
      let changeMonthString
      splitbeforeZero.forEach(val=>{
        changeMonthString = val
      })
      let splitbeforeZeroDay = day.split('0', 2);
      let changeDayString
      splitbeforeZeroDay.forEach(val=>{
        changeDayString = val
      })
        // "data month is ==>",splitbeforeZero,changeMonthString)
        // "data day is ==>",splitbeforeZeroDay,changeDayString)
    // "day value is ===>",day)
    // this.addBtn.nativeElement.click();
    this.ownerForm.patchValue({
      role: obj.role,
      year:Year,
      month:changeMonthString,
      day:(day == "10" || day == "20" || day == "30") ? day : changeDayString,
      first_name: obj.first_name,
      last_name: obj.last_name,
      sbi_cn: obj.sbi_cn,
      address: obj.address,
      phone: obj.phone,
      alternate_phone: obj.alternate_phone,
      email: obj.email,
      photo_id: obj.document ? obj.document.document : null
    });
  }

  uploadPhotoId(event) {
    this.ownerPhotoId = event.target.files[0];
    this.ownerForm.controls.owner_photo_id.setValue(this.ownerPhotoId.name);
  }

  clear() {
    this.ownerPhotoId = null;
    this.ownerForm.controls.owner_photo_id.setValue(null);
  }

  onClickSavePremises() {
    debugger
    this.isPremisesFormSubmit = true;
    if (this.premisesForm.invalid) {
      return false;
    } else {
      const payload = new FormData();
      payload.append('tab', '7');
      payload.append('application_id', this.currentApplication.id);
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
      this.hideModal = true;
      this.subscription.add(this.adminService.updateApplicationByAdmin(payload).subscribe((data: any) => {
        this.isPremisesFormSubmit = false;
         this.getApplicationById();
        this.hideModal = false;
      }));
    }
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
  patchPremisesForm() {
    for (let i = 0; i < this.currentApplication.application_document.length; i++) {
      const element = this.currentApplication.application_document[i];
      if(element.document_type == 6){
         this.premises_certificate = element.document
      }
      if(element.document_type == 5){
        this.lease_contract = element.document

    }
   }
    this.premisesForm.patchValue({
      // is_property_owner: this.currentApplication['bl_premises_data'].is_property_owner,
      property_owner: this.currentApplication['bl_premises_data'].property_owner,
      email: this.currentApplication['bl_premises_data'].email,
      phone: this.currentApplication['bl_premises_data'].phone,
      property_lease_doc: this.currentApplication['bl_premises_data'].property_lease_doc,
      location_map_doc: this.currentApplication['bl_premises_data'].location_map_doc,
      full_address: this.currentApplication['bl_premises_data'].full_address,
      affidavit_owner_consent: this.currentApplication['bl_premises_data'].affidavit_owner_consent,
      zoning_determination_letter_doc: this.currentApplication['bl_premises_data'].zoning_determination_letter_doc,
      premises_certificate_of_occupancy: this.premises_certificate,
      premises_lease:this.lease_contract

    })
  }

  uploadFiles(event) {
      this.document = event.target.files[0];
      this.documentForm.controls.document.setValue(this.document.name);
  }





  checkPropertyOwnerApplicant(event) {
    const isPropertyOwnerApplicant = event.target.value;
    if (isPropertyOwnerApplicant == 1) {
      this.premisesForm.controls.property_owner.setValue(this.currentApplication.user_detail.first_name + ' ' + this.currentApplication.user_detail.last_name);
      this.premisesForm.controls.address.setValue(this.currentApplication.user_detail.address);
      this.premisesForm.controls.email.setValue(this.currentApplication.user_detail.email);
      this.premisesForm.controls.phone.setValue(this.currentApplication.user_detail.mobile_number ? this.currentApplication.user_detail.mobile_number : '');
    } else if (isPropertyOwnerApplicant == 2) {
      this.premisesForm.controls.property_owner.setValue(this.currentApplication['cn_premises_detail'].property_owner);
      this.premisesForm.controls.address.setValue(this.currentApplication['cn_premises_detail'].address);
      this.premisesForm.controls.email.setValue(this.currentApplication['cn_premises_detail'].email);
      this.premisesForm.controls.phone.setValue(this.currentApplication['cn_premises_detail'].phone ? this.currentApplication['cn_premises_detail'].phone : '');
    }
  }



  openFile(fileName) {
    if(fileName){

      window.open( environment.imageBasePath + fileName, '_blank');
    }
  }

  goToAddedQuestionsPage(application) {
    // this.router.navigate(['/user/application/additional-info'],  {queryParams : {id : application.id, admin : true}})
    // this.router.navigate([]).then(result => {  window.open( `user/application/additional-info?id=${application.id}&admin=true`, '_blank'); });
    window.open( `${environment.host}user/application/additional-info?id=${application.id}&admin=true`, '_blank')
  }

  openDocument(name){
    window.open( environment.imageBasePath + name, '_blank');
  }
  deleteDocument(id,value){
    debugger
    let paylaod = {
      "application_id":this.currentApplication.response.id,
      "document_id":id
    }
    if(value == 1){
      this.isDoc = true
      this.businessApplication.controls.njbrc_document.setValue("")
    }else if(value == 2){
        this.isDoc1 = true
        this.businessApplication.controls.formation_document.setValue("")
    }
  }
  deleteDocumentEin(id){
    let payload = {
      'application_id':this.currentApplication.id,
      id:id
    }

    this.adminService.deleteDocumentEin(payload).subscribe(()=>{
     this.einDocumentList();
  
    })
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
      this.subscription.add(this.adminService.document(payload).subscribe((data: any) => {
          this.isDocumentFormSubmit = false;
          this.count = this.count + 1;
          this.adminService.ApplicationData.next(true)
          this.countChange.emit(this.count);
          this.adminService.setCurrentApplication(data.response);
                  this.getCurrentApplication()
          this.documentForm.reset();
      }));
    }
    removeFile(){
      this.document = null;
      this.documentForm.controls.document.setValue(null);
  }

 deletePermit(item,index){
    this.permits.forEach(element=>{
      if(item.id == element.id){
        element.active = false;
        this.finalPermits = this.permits.filter(val=>val.id != element.id);
        }
    })
  }

  adminDeletePermit() {
    debugger
    if(this.ap_result.length == 0){
      this.toasterService.error("plaese Add data for delete");
      return false
    }
    const payload = {
      application_id: this.application_id,
      permits:this.ap_result

    };
    this.subscription.add(this.adminService.deletePermits(payload).subscribe(data => {
      this.getAssociateList()
    }));
  }

  selectNjbrc(e){
    if(e.target.value == 2){
      this.businessApplication['controls'].njbrc_number.setValue('000000000')
    }else{
      this.businessApplication['controls'].njbrc_number.setValue(null)
    this.patchBusinessApplicationForm()
    }

  }
  searchEinNumber(event){
    this.find_length = event.target.value
    if(this.einForm.controls.ein.value.length  == 0){
     this.getAssociateList();
    }
    if(this.einForm.controls.ein.value.length > 2){
      this.find_length = this.einForm.controls.ein.value
    }else{
      return
    }
    if (event.target.value.length >= 3 || event.target.value.length == 0) {
    let payload = {
      ein:this.einForm.controls.ein.value,
      user_id:this.currentApplication.user_detail.id
    }
    this.subscription.add(this.adminService.getEin(payload).subscribe(data => {
     this.permits.push(...data)
     this.permits = this.permits.reduce((unique, o) => {
      if(!unique.some(obj => obj.id === o.id)) {
        unique.push(o);
      }
      return unique;
  },[]);

     this.permits.filter(item => {
      if(item.active != true ){
        item.active = false;
      }
      item.associate_permit_id = item.id
      if(item.permit_type == 1 && item.active != true){
         item.expiration_date = item.application_decision_data ?  item.application_decision_data[0].expiration_date : null
      }
      else if( item.permit_type == 3 || item.permit_type == 4 || item.permit_type == 5){
        if(!item.application_decision){
          let exp_date = item.tw_associate_permit_data ? item.tw_associate_permit_data : null
          item.permit_number =  exp_date ? exp_date.permit_number : null
          item.expiration_date =  exp_date ? exp_date.application_decision[0].expiration_date : null;
          item.permitStatus =  exp_date ? exp_date.application_decision[0].status : null

        }else{
            item.application_decision.sort((a, b) => {
              var c: any = Number(moment(new Date(a.createdAt)));
              var d: any = Number(moment(new Date(b.createdAt)));
              return d - c;
            });
           
            
        
          item.expiration_date = item.application_decision ? item.application_decision[0].expiration_date : null;
          item.permitStatus =  item.application_decision ? item.application_decision[0].status : null
        }
        console.log("data is item.application_decision===>",this.permits)
      }
      else if(item.permit_type == 2 ){
        if(!item.cn_decisions){
          let exp_date = item.cn_associate_permit_data ? item.cn_associate_permit_data : null
          item.expiration_date =  exp_date ? exp_date.cn_decisions[0].expiration_date : null
        }else{
          item.cn_decisions.sort((a, b) => {
            var c: any = Number(moment(new Date(a.createdAt)));
            var d: any = Number(moment(new Date(b.createdAt)));
            return d - c;
          });
          item.expiration_date = item.cn_decisions  ? item.cn_decisions[0].expiration_date : null
        }
      }
    });
    }));
   }
  }

  getAssociateList(){
      this.subscription.add(this.adminService.associateList(this.application_id).subscribe(data => {
        this.ShowPermits = [...data]
       if(data.length > 0){
        this.permitModal.nativeElement.click();
        this.permits = data;
        this.permits = [...this.permits]
        this.permits.forEach(item => {
          item.active = true;
          item.id = item.associate_permit_id;
          if(item.permit_type == 1){
            let exp_date = item.ap_associate_permit_data ? item.ap_associate_permit_data : null
            item.permit_number =  exp_date ? exp_date.permit_number : null;
            item.status =  exp_date ? exp_date.status : null;
            item.expiration_date =  exp_date ? exp_date.application_decision_data[0].expiration_date : null
          }else if( item.permit_type == 3 || item.permit_type == 4 || item.permit_type == 5){
          
            let exp_date = item.tw_associate_permit_data ? item.tw_associate_permit_data : null
            item.permit_number =  exp_date ? exp_date.permit_number : null
            item.status =  exp_date ? exp_date.status : null;
            if(exp_date){
              exp_date.application_decision.sort((a, b) => {
                var c: any = Number(moment(new Date(a.createdAt)));
                var d: any = Number(moment(new Date(b.createdAt)));
                return d - c;
              });
            }
            item.expiration_date =  exp_date ? exp_date.application_decision[0].expiration_date : null;
            item.permitStatus =  exp_date ? exp_date.application_decision[0].status : null;
            item.application_decision =  exp_date ? exp_date.application_decision : null;


          }
          else if(item.permit_type == 2 ){
            let exp_date = item.cn_associate_permit_data ? item.cn_associate_permit_data : null
            item.permit_number =  exp_date ? exp_date.permit_number : null
            item.status =  exp_date ? exp_date.status : null;

            item.expiration_date =  exp_date ? exp_date.cn_decisions[0].expiration_date : null
          }
         this.einForm.controls.ein.setValue(null);
        });
      }else if(data.length == 0){
        this.permits = [];
        this.einForm.controls.ein.setValue(null);
      }
      console.log("tw data ",this.permits)

  }));
  }
  addPermit(item){
    this.permits.filter(value=>{
      if(item.id == value.id)
        value.active = true
    })
  }

  associatePermit(){
    this.finalPermits =  this.permits.filter(item=>item.active == true)
    if(this.finalPermits.length == 0){
      this.permits = [];
    }
    let payload= {
       application_id:this.currentApplication.id,
       selected_permits:this.finalPermits

    }
      this.adminService.associatePermit(payload).subscribe((data) => {
        this.getAssociateList()
        this.permitModal.nativeElement.click();
      })
  }
  permitList(){
    this.getAssociateList();
    this.einDocumentList();

  }
  getApplicationById() {
    this.subscription.add(this.adminService.getApplicationById(this.currentApplication.id).subscribe(data => {
      this.adminService.setCurrentApplication(data);
    }));
  }
  einDocumentList(){
    this.subscription.add(this.adminService.einDocumentList(this.currentApplication.id).subscribe((data) => {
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

patchPermitNumber(){
  console.log("data is ===>",this.fire_permit)

  this.permitForm.patchValue({
    fire_permit :this.fire_permit && this.fire_permit.title,
    fire_expiration_date: this.fire_permit && this.fire_permit.expiration_date ?new Date(this.fire_permit.expiration_date):null,

    tradewaste_permit : this.tradewaste_permit && this.tradewaste_permit.title,
    tradewaste_expiration_date: this.tradewaste_permit &&  this.tradewaste_permit.expiration_date ?new Date(this.tradewaste_permit.expiration_date):null,

    health_permit : this.health_permit && this.health_permit.title,
    health_expiration_date: this.health_permit && this.health_permit.expiration_date ?new Date(this.health_permit.expiration_date):null,

    
    alarm_permit : this.alarm_permit && this.alarm_permit.title,
    alaram_expiration_date: this.alarm_permit && this.alarm_permit.expiration_date ?new Date(this.alarm_permit.expiration_date):null
    
  })
}

deletePermitDocument(id){
  let payload = {
    'application_id':this.currentApplication.response.id,
    id:id
  }

  this.adminService.einAdmimDeleteDocument(payload).subscribe(()=>{
   this.einDocumentList();

  })
}

uploadDocument(event,type){
  const payload = new FormData();
if(type == 1){
if(this.permitForm.value.fire_permit){
payload.append('title',this.permitForm.value.fire_permit);
}
if(this.permitForm.value.fire_expiration_date){
const dateObject = new Date(this.permitForm.value.fire_expiration_date);
const isoString = dateObject.toISOString();
payload.append('expiration_date', isoString);
}

this.fireModal.nativeElement.click();
}else if(type == 2){
if(this.permitForm.value.tradewaste_permit){
payload.append('title',this.permitForm.value.tradewaste_permit);
}
if(this.permitForm.value.tradewaste_permit){
const dateObject = new Date(this.permitForm.value.tradewaste_expiration_date);
const isoString = dateObject.toISOString();
payload.append('expiration_date', isoString);
}

this.tradewastModal.nativeElement.click();
}else if(type == 3){
if(this.permitForm.value.health_permit){
payload.append('title',this.permitForm.value.health_permit);
}
if(this.permitForm.value.health_expiration_date){
const dateObject = new Date(this.permitForm.value.health_expiration_date);
const isoString = dateObject.toISOString();
payload.append('expiration_date', isoString);
}

this.healthModal.nativeElement.click();
}else if(type == 4){
if(this.permitForm.value.alarm_permit){
payload.append('title',this.permitForm.value.alarm_permit);

}
if(this.permitForm.value.alarm_permit){
const dateObject = new Date(this.permitForm.value.alaram_expiration_date);
const isoString = dateObject.toISOString();
payload.append('expiration_date', isoString);
}
this.alaramModal.nativeElement.click();
}else if(type == 5){
payload.append('title',this.cannabis_permit);
this.cannbisModal.nativeElement.click();
}
  let doc = event.target.files[0];
  if(doc != undefined){
    payload.append('type',type);
    payload.append('document',doc);
    payload.append('application_id',this.currentApplication.id);

    this.subscription.add(this.adminService.einAdminDocumentUpload(payload).subscribe((data) => {
      this.einDocumentList();
    }));
  }
  

}

patchOwnerLicense(val){
  this.owner_type = 2;
  this.editOwnersOfficersObj = val;
  this.editOwnersOfficersObj = val;
  // this.editLicensedPemit = true;
  this.ownerLicensedForm.patchValue({
    name:val.first_name,
    phone:val.phone,
    license_type:val.license_type,
    license_number:val.license_number,
    license_address:val.license_address,
    license_photo_id: val.document ? val.document.document : null

  })
}
}

