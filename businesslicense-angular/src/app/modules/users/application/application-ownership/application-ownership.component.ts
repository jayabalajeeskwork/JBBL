import { ToastrService } from 'ngx-toastr';
import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { settingConfig } from 'src/app/configs';
import { ApplicationService } from 'src/app/core/http/users/application.service';
import { UsersService } from 'src/app/core/services';
import * as moment from 'moment'
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-application-ownership',
  templateUrl: './application-ownership.component.html',
  styleUrls: ['./application-ownership.component.css']
})
export class ApplicationOwnershipComponent implements OnInit, OnDestroy {

  public settingConfig = settingConfig;
  public ownerForm: FormGroup;
  public ownerLicensedForm: FormGroup;
  public isSubmit = false;
  public currentApplication : any = null;
  public minDate = moment(new Date()).subtract(100, 'years').toDate();
  public maxDate = moment(new Date()).toDate();
  public selectedDate = null;
  public ownerPhotoId: any;
  public ownersOfficersList: any = [];
  public isEdit = false;
  public editOwnersOfficersObj: any;
  public document_type = true;
  public photoID:any;
  public photoLicenseID:any;
  public years = [];
  public months = [];
  public days = [];
  public currentDay:any;
  public month:any;
  public year:any;
  public day:any;
  public owner_type = 1;
  private subscription: Subscription = new Subscription();
  public editLicensedPemit:boolean=false;
  @ViewChild('owner', { static: false }) owner: ElementRef;
  @ViewChild('addBtn', {static: false}) addBtn;
  @ViewChild('editLicensed', {static: false}) editLicensed;


  constructor(private fb: FormBuilder, private userService: UsersService, public applicationService: ApplicationService, private router: Router, private toasterService: ToastrService) { }

  ngOnInit() {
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
    this.initializeOwnerForm();
    this.initializeLicenseOwnerForm();
    this.currentApplication = this.userService.getCurrentApplication();
    if(this.currentApplication && this.currentApplication.response['bl_owner']) {
      this.ownersOfficersList = this.currentApplication['response']['bl_owner'] ? this.currentApplication['response']['bl_owner'].map((arrayElement) => Object.assign({}, arrayElement)) : [];
    }
    this.subscription.add(this.userService.checkSaveAndExit().subscribe(data => {
      if (data.isSaveAndExit && data.currentForm == 'ownership') {
        this.userService.isSaveAndExit.next({ isSaveAndExit: false, currentForm: null });
        this.onClickContinue(1);
      }
    }));
    this.subscription.add(this.userService.checkResubmit().subscribe(data => {
      if (data.isResubmit && data.currentForm == 'ownership') {
        this.userService.isResubmit.next({ isResubmit: false, currentForm: null });
        this.onClickContinue(4);
      }
    }));
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
  selectMonths(e){
    this.month = e.target.value
    if(this.month && this.year){
      let day = moment(`${this.year}-${this.month}`, "YYYY-MM").daysInMonth() 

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
    if(day){
      for(let i =1;i<=day;i++){
  
        this.days.push({day:i})
      }
    }
    console.log("days  is ",this.days)
  }
  selectDays(e){
    this.day = e.target.value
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
      photo_id: ['', [Validators.required]]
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

  handleDateRange(event) {
    this.selectedDate = moment(new Date(event)).format('MM-DD-YYYY');
  }


  addOwnerOfficerBtnClicked() {
    this.isSubmit = false;
    this.isEdit = false;
    this.owner_type = 1;
      this.ownerForm.controls.role.reset('');
      this.ownerForm.controls.first_name.reset();
      this.ownerForm.controls.last_name.reset();
      this.ownerForm.controls.sbi_cn.reset('');
      this.ownerForm.controls.year.reset('');
      this.ownerForm.controls.month.reset('');
      this.ownerForm.controls.day.reset('');
      this.ownerForm.controls.email.reset('');
      this.ownerForm.controls.photo_id.reset('');
      this.ownerForm.controls.photo_id.setValue('');
      this.ownerPhotoId = null;
  }

  onClickSave() {
    debugger
    let payload = new FormData();
    this.isSubmit = true;
    if (this.ownerForm.invalid && this.owner_type == 1) {
      return false;
    } else {
      this.owner.nativeElement.click();
      this.isSubmit = false;
      if (this.isEdit && this.owner_type == 1 ) {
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
        this.subscription.add(this.applicationService.callApplicationAPI(payload).subscribe((data: any) => {
          this.ownersOfficersList = data.response.bl_owner;
          this.userService.setCurrentApplication(data);
          this.applicationService.applicationData.next(data);
        }));

      } else if(!this.isEdit && this.owner_type == 1) {
        let dat = (this.month+'-'+this.day+'-'+this.year)
          payload.append('tab','5');
          payload.append('owner_type', "1");
          payload.append('application_id', this.currentApplication.response.id);
          payload.append('role', this.ownerForm.controls.role.value);
          payload.append('date_of_birth',String(dat));
          payload.append('first_name', this.ownerForm.controls.first_name.value);
          payload.append('last_name', this.ownerForm.controls.last_name.value);
          payload.append('sbi_cn', this.ownerForm.controls.sbi_cn.value);
          payload.append('email', this.ownerForm.controls.email.value);
          if ( this.photoID) {
            payload.append('photo_id', this.photoID);
          }
          this.subscription.add(this.applicationService.callApplicationAPI(payload).subscribe((data) => {
            this.ownersOfficersList = data.response.bl_owner;
            this.userService.setCurrentApplication(data);
            this.applicationService.applicationData.next(data);
          }));
      }
    }
    let ischeckOneField =  !this.ownerLicensedForm.controls.name.value && !this.ownerLicensedForm.controls.phone.value && !this.ownerLicensedForm.controls.license_type.value && !this.ownerLicensedForm.controls.license_number.value && !this.ownerLicensedForm.controls.license_address.value && !this.ownerLicensedForm.controls.license_photo_id.value
    if((this.ownerLicensedForm.invalid && this.owner_type == 2) || ischeckOneField ){
      return false;
    }else if(!this.ownerLicensedForm.invalid && this.owner_type == 2){
          payload.append('tab','5');
          payload.append('owner_type', "2");
          payload.append('application_id', this.currentApplication.response.id);
          if(this.editLicensedPemit ){
            payload.append('owner_id', this.editOwnersOfficersObj.id);
          }
          payload.append('first_name', this.ownerLicensedForm.controls.name.value);
          payload.append('phone', this.ownerLicensedForm.controls.phone.value);
          payload.append('license_type', this.ownerLicensedForm.controls.license_type.value);
          payload.append('license_number', this.ownerLicensedForm.controls.license_number.value);
          payload.append('license_address', this.ownerLicensedForm.controls.license_address.value);
          if ( this.photoLicenseID) {
            payload.append('photo_id', this.photoLicenseID);
          }else{
            payload.append('photo_id', null);
          }
          this.subscription.add(this.applicationService.callApplicationAPI(payload).subscribe((data) => {
            this.ownersOfficersList = data.response.bl_owner;
            this.editLicensedPemit = false;
            this.editLicensed.nativeElement.click();
            this.userService.setCurrentApplication(data);
            this.applicationService.applicationData.next(data);
          }));
    }
  }

  goToPrevious() {
    this.router.navigate(['user/application/busniess']);
  }
  addOwnerLicensed(){
    this.owner_type = 2;
    this.editLicensedPemit = false;
    this.ownerLicensedForm.controls.name.reset('');
    this.ownerLicensedForm.controls.phone.reset('');
    this.ownerLicensedForm.controls.license_type.reset('');
    this.ownerLicensedForm.controls.license_number.reset('');
    this.ownerLicensedForm.controls.license_address.reset('');
    this.ownerLicensedForm.controls.license_photo_id.reset('');
    this.ownerPhotoId = null;
    this.photoLicenseID = null;


  }
  onClickContinue(isSaveAndExit) {
    let ownerTypeOneData = this.ownersOfficersList.filter(item=>{
      if(item.owner_type == 1 || item.owner_type == null ){
        return item
      }
    })
    if (this.ownersOfficersList.length == 0) {
      this.toasterService.error('Please add Owners');
    } else {

      if (isSaveAndExit == 1) {
        this.router.navigate(['user/index']);
      } else if (isSaveAndExit == 2) {
        this.router.navigate(['user/application/premises']);
      } else if (isSaveAndExit == 4) {
        this.subscription.add(
          this.applicationService.resubmitApplication({'application_id': this.currentApplication.response.id}).subscribe((data) => {
            this.router.navigate(['user/index']);
          })
        );
      }
    }

  }

  onClickActionEdit(obj,owner_type) {
    debugger
    this.isEdit = true;
    this.owner_type = owner_type
    // setTimeout()
    let month = moment(new Date(obj.date_of_birth)).format('MM');
    let Year = moment(new Date(obj.date_of_birth)).format('YYYY');
    let day = moment(new Date(obj.date_of_birth)).format('DD');
    this.month = month;
    this.year = Year;
    this.day = day;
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
    console.log("day",day)
    let splitbeforeZeroDay = day.split('0', 2);
    let changeDayString
    splitbeforeZeroDay.forEach(val=>{
      console.log("changeDayString",val)
      
      changeDayString = val
    })
  
  
    // this.addBtn.nativeElement.click();
    // console.log("changeDayString",changeDayString)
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
      // percentage_of_ownership: obj.percentage_of_ownership,
      photo_id: obj.document ? obj.document.document : null
    });
  }

  patchOwnerLicense(val){
    this.owner_type = 2;
    this.editOwnersOfficersObj = val;
    this.editLicensedPemit = true;
    this.ownerLicensedForm.patchValue({
      name:val.first_name,
      phone:val.phone,
      license_type:val.license_type,
      license_number:val.license_number,
      license_address:val.license_address,
      license_photo_id: val.document ? val.document.document : null

    })
  }

  onClickActionDelete(obj) {
    const payload = {
      owner_id: obj.id,
      application_id: obj.application_id
    }
    this.subscription.add(this.applicationService.removeOwnerOfficer(payload).subscribe((data) => {
      this.ownersOfficersList = data.response.bl_owner;
      this.userService.setCurrentApplication(data);
      this.applicationService.applicationData.next(data);
    }));
  }

  uploadPhotoId(event) {
    this.ownerPhotoId = event.target.files[0];
    this.ownerForm.controls.photo_id.setValue(this.ownerPhotoId.name);
  }

  clear() {
    this.ownerPhotoId = null;
    this.ownerForm.controls.photo_id.setValue(null);

  }

 

  openUplodedFile(fileName) {
    if(!fileName) return
    window.open( environment.imageBasePath + fileName, '_blank');
  }

  uploadFiles(event, value) {
    if (value == 1) {
      this.photoID = event.target.files[0];
      this.ownerForm.controls.photo_id.setValue(this.photoID.name);
    }else if (value == 2) {
      this.photoLicenseID = event.target.files[0];
      this.ownerLicensedForm.controls.license_photo_id.setValue(this.photoLicenseID.name);
    }
  }
  removeUploadedFile(type) {
    if(type == 1){
      this.photoID = null;
      this.ownerForm.controls.photo_id.setValue(null);
    }else{
      this.photoLicenseID = null;
      this.ownerLicensedForm.controls.license_photo_id.setValue(null);
    }
  }
  getApplicationById() {
    this.subscription.add(this.userService.getApplicationById(this.currentApplication.response.id).subscribe(data => {
      this.currentApplication = data;
      this.userService.setCurrentApplication({response:this.currentApplication});
      
      this.currentApplication = this.userService.getCurrentApplication();

      this.photoIDCheck('');
    }));
  }
  deleteDocument(id){
    let paylaod = {
      "application_id":this.currentApplication.response.id,
      "document_id":id
    }
    this.userService.deleteDocument(paylaod).subscribe(()=>{
      this.getApplicationById()
    })
  }

  photoIDCheck(value){
    if(value == 1){
      this.document_type = false;
      return true;
    }else{
      this.document_type = true;
    }

  }

}
