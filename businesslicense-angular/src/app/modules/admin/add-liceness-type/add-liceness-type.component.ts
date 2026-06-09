import { settingConfig } from './../../../configs/settings.config';
import { Subscription } from 'rxjs';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminService } from 'src/app/core/services/admin/admin.service';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environment';
@Component({
  selector: 'app-add-liceness-type',
  templateUrl: './add-liceness-type.component.html',
  styleUrls: ['./add-liceness-type.component.css']
})
export class AddLicenessTypeComponent implements OnInit {

  public isSubmit = false;
  public isActive = true;
  public editAdmin = null;
  public selectedFile: any = null;
  public imageName:string ;
  public isAddress = true;
  public typeList = [];
  public SubtypeList = [];
  public fee_type:any;
  public setConfig = settingConfig
  public pagination = {
    page: 1,
    limit: 10,
    totalDocuments: 0,
    city_id:0,
  };
  public  paginationSub  = {
    page: 1,
    limit: 10,
    totalDocuments: 0,
    city_id:0,
  };
  public allTypeList=[];
  public adminDetails = true;
  public addTypeAndFeeForCity = false;
  public cityAdminDetails: any;
  public settingConfig = settingConfig;
  public licenseList: any;
  public addLicenseWithFeeForm: FormGroup;
  public addTypeForm:FormGroup;
  public isSubmitLicense = false;
  public isEdit = false;
  public editLicenseTypeObj: any;
  public editTypeObj:any;


  private subscription: Subscription = new Subscription();

  @ViewChild('addType', { static: false }) addType: ElementRef;
  @ViewChild('addTypsub', { static: false }) addTypsub: ElementRef;

  @ViewChild('addressupl', { static: false }) addressupl: ElementRef;

  public feeInputFocused = false;
  public apporaval_signature: any;

  constructor(private fb: FormBuilder, private adminService: AdminService, private router: Router, private toasterService: ToastrService) { }

  ngOnInit() {
    this.initializeAddLicenseWithFeeForm();
    this.initializeAddTypeForm();
    this.editAdmin = JSON.parse(localStorage.getItem('currentUser'))
    
   
    if (this.editAdmin) {
     
      this.cityAdminDetails = this.editAdmin;
      this.licenseList = this.editAdmin.city_license_fee;
      this.getCityAdmin(this.editAdmin.id);
      this.pagination.city_id =  this.editAdmin.id;
      this.paginationSub.city_id =  this.editAdmin.id;
      this.getTypeList(this.pagination);
      this.getAllTypeList(this.editAdmin.id)
      // this.getSubTypeList(this.paginationSub)
    }
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  getCityAdmin(id) {
    this.subscription.add(this.adminService.getCityAdmin(id).subscribe((data: any) => {
      this.adminService.setCurrentStaff(data);
      this.cityAdminDetails = data;
      this.licenseList = this.cityAdminDetails.city_license_fee;
      this.editAdmin = this.adminService.getCurrentStaff();
    }));
  }
  subData = [];
  getTypeList(pagination) {
    this.subscription.add(this.adminService.getTypeList(pagination).subscribe((data: any) => {
     this.subData = [];
      this.typeList = data.response
      this.pagination.page = data.pagination.page;
      this.pagination.limit = data.pagination.limit;
      this.pagination.totalDocuments = data.pagination.totalDocuments;
      // for (let index = 0; index < this.typeList.length; index++) {
      //   const element = this.typeList[index];
      //   element.bl_admin_sub_types.map(ele=>{
      //     this.subData.push(ele);
      //     return ele.add_type = element.name
      //   })
      //  
      // }
      //
    }));
  }

  getAllTypeList(id){
    
     this.subscription.add(this.adminService.getAllTypeList(id).subscribe((data: any) => {
        this.allTypeList = data
          }));

  }
  getSubTypeList(pagination) {
    this.subscription.add(this.adminService.getSubTypeList(pagination).subscribe((data: any) => {
     this.subData = [];
      this.SubtypeList = data.response
      // this.getSubTypeList(this.pagination)
      this.pagination.page = data.pagination.page;
      this.pagination.limit = data.pagination.limit;
      this.pagination.totalDocuments = data.pagination.totalDocuments;
      // for (let index = 0; index < this.typeList.length; index++) {
      //   const element = this.typeList[index];
      //   element.bl_admin_sub_types.map(ele=>{
      //     this.subData.push(ele);
      //     return ele.add_type = element.name
      //   })
      //  
      // }
      //
    }));
  }

  initializeAddLicenseWithFeeForm() {
    this.addLicenseWithFeeForm = this.fb.group({
      type_id: ['', [Validators.required]],
      name: ['', [Validators.required]],
      fee_type: ['', [Validators.required]],
      amount: [''],
      unit:['']
    });
  }

  initializeAddTypeForm() {
    this.addTypeForm = this.fb.group({
      name: ['', [Validators.required]],
    });
  }

 
  searchString:any;
  paginate(page) {
   
    this.typeList = [];
    this.pagination['page'] = page;
    this.getTypeList(this.pagination);
  }

  paginateSub(page) {
   
    this.SubtypeList = [];
    this.paginationSub['page'] = page;
    this.getSubTypeList(this.paginationSub);
  }

  changeTab(val) {
    if (val == 1) {
      this.pagination['page'] = 1;
      this.getTypeList(this.pagination);
    } else if (val == 2) {
      this.paginationSub['page'] = 1;
      this.getSubTypeList(this.paginationSub);
      this.getAllTypeList(this.editAdmin.id)
    } 
  }
  searchApplication() {
    // if (this.searchString.length) {
      if (this.searchString) {
        this.pagination['search_string'] = this.searchString
      } else {
        delete this.pagination['search_string'];
      }
      // this.pagination['search_string'] = this.searchString ? this.searchString : '';
      this.pagination['page'] = 1;
      let pagination = { ...this.pagination, };
      this.getTypeList(pagination);
    // }
  }
  searchStringSub:any;
  searchSubType() {
    // if (this.searchString.length) {
      if (this.searchStringSub) {
        this.paginationSub['search_string'] = this.searchStringSub
      } else{
        this.paginationSub['search_string'] = '';
      }
      // this.paginationSub['search_string'] = this.searchString ? this.searchString : '';
      this.paginationSub['page'] = 1;
      let pagination = { ...this.paginationSub};
      this.getSubTypeList(pagination);
    // }
  }

  navigateToCityAdmin() {
    this.router.navigate(['admin/index']);
  }

  filterTypeList(eve){
   
    if(eve.target.value){
      this.paginationSub['type_id'] = eve.target.value
    }else{
     delete this.paginationSub['type_id'] 
    }
    this.paginationSub['page'] = 1;
      let pagination = { ...this.paginationSub};
      this.getSubTypeList(pagination);
  }

  selectFile(event) {
    this.selectedFile = event.target.files[0];
    this.imageName = event.target.files[0].name;
    this.isAddress = false
  }

  clear() {
    this.isAddress = true;
    this.selectedFile = null;
    this.imageName = '';
  }

  addressUpload() {
    this.addressupl.nativeElement.click()
  }

  clickedTab(val) {
    if (val == 1) {
      this.adminDetails = true;
      this.addTypeAndFeeForCity = false;
    } else if (val == 2) {
      if (this.cityAdminDetails) {
        this.adminDetails = false;
        this.addTypeAndFeeForCity = true;
      } else {
        this.toasterService.error("Please add city admin");
      }
    }
  }

  addLicenseWithFee() {
    debugger
    this.isSubmitLicense = true
    if (this.addLicenseWithFeeForm.invalid) {
      return false;
    }
    if (this.isEdit && this.addLicenseWithFeeForm.controls.type_id.value) {
      const payload = {
        city_id: this.cityAdminDetails.id,
        sub_type_id: this.editLicenseTypeObj.id,
        ...this.addLicenseWithFeeForm.value
      }
     if(this.fee_type == 1){
      payload['unit'] = null;
     }
      this.subscription.add(this.adminService.addSubType(payload).subscribe((data: any) => {
        this.addTypsub.nativeElement.click();
        this.getSubTypeList(this.paginationSub)
        // this.getTypeList(this.editAdmin.id);
        this.isSubmitLicense = false;
      }));

    } else {
      const payload = {
        city_id: this.cityAdminDetails.id,
        ...this.addLicenseWithFeeForm.value
  }

console.log("sub Type value=>",payload)
      // return
      this.subscription.add(this.adminService.addSubType(payload).subscribe((data: any) => {
        this.addTypsub.nativeElement.click();
        this.getSubTypeList(this.paginationSub)
        // this.getTypeList(this.editAdmin.id);
        this.isSubmitLicense = false;
      }));
    }
  }

  editLicenseType(obj) {
    this.isEdit = true;
    this.editLicenseTypeObj = obj;
    // this.addTypeBtn.nativeElement.click();
    this.addLicenseWithFeeForm.patchValue({
      type_id: obj.admin_type.id,
      name: obj.name,
      amount: obj.amount,
      unit: obj.unit,
      fee_type: obj.fee_type,
      // amount: obj.amount,
    });
    this.feeInputFocused = true;
  }

  selectFeeType(eve){
   
    this.fee_type = eve.target.value
    if(this.fee_type == 1){
      this.addLicenseWithFeeForm.controls.amount.setValidators(Validators.required)
      // this.addLicenseWithFeeForm.controls.amount.setErrors({required:true})
      this.addLicenseWithFeeForm.controls.unit.clearValidators()
      this.addLicenseWithFeeForm.controls.unit.setErrors(null)
    }else if(this.fee_type == 2) {
      // this.addLicenseWithFeeForm.get('amount').clearValidators()
      // this.addLicenseWithFeeForm.get('amount').setErrors(null)
      this.addLicenseWithFeeForm.get('amount').setValidators(Validators.required)
      // this.addLicenseWithFeeForm.get('amount').setErrors({required:true})
      // this.addLicenseWithFeeForm.get('amount').setValue(null)
      this.addLicenseWithFeeForm.get('unit').setValidators(Validators.required)
      // this.addLicenseWithFeeForm.get('unit').setErrors({required:true})
    }
  }

  editTypeList(obj){
    this.isEdit = true;
    this.editTypeObj = obj;
    // this.addTypeBtn.nativeElement.click();
    this.addTypeForm.patchValue({
      name: obj.name
    });
    // this.feeInputFocused = true;
  }

  deleteLicenseType(obj) {
    const payload = {
      type_id: obj.id,
    }
    this.subscription.add(this.adminService.deleteType(payload).subscribe((data) => {
      // this.typeList = data.bl_admin_types
      this.getTypeList(this.pagination);
    }));
  }

  deleteLicenseSubType(obj) {
    const payload = {
      sub_type_id: obj.id,
    }
    this.subscription.add(this.adminService.deleteSubType(payload).subscribe((data) => {
      this.getSubTypeList(this.paginationSub)
        // this.typeList = data.bl_admin_types
        // this.getTypeList(this.editAdmin.id);
       }));
  }

  
  addTypeBtnClicked(val) {
    this.isSubmitLicense = false;
    this.feeInputFocused = false;
    if(val == 1){
        this.addTypeForm.controls.name.reset('');
        this.isEdit = false;
        // this.addLicenseWithFeeForm.controls.amount.reset();
    }else if(val == 2){
      this.addLicenseWithFeeForm.controls.fee_type.reset('');
      this.addLicenseWithFeeForm.controls.type_id.reset('');
      this.addLicenseWithFeeForm.controls.name.reset('');
      this.addLicenseWithFeeForm.controls.amount.reset();
      this.addLicenseWithFeeForm.controls.unit.reset();
   
      this.isEdit = false;
    }
   
 
  }

  addDollarSign() {
    if (this.feeInputFocused == true && !this.addLicenseWithFeeForm.controls.amount.value) {
      this.feeInputFocused = false;
    } else if (this.feeInputFocused == false && !this.addLicenseWithFeeForm.controls.amount.value) {
      this.feeInputFocused = true;
    }
  }

  submitType(){
    this.isSubmitLicense = true
    if (this.addTypeForm.invalid) {
      return false;
    }
    if (this.isEdit && this.addTypeForm.controls.name.value) {
      const payload = {
        city_id: this.cityAdminDetails.id,
        type_id: this.editTypeObj.id,
        ...this.addTypeForm.value
      }

      this.subscription.add(this.adminService.addType(payload).subscribe((data: any) => {
        this.addType.nativeElement.click();
        this.isSubmitLicense = false;
        this.getTypeList(this.pagination);
      }));

    } 
    else {
      const payload = {
        city_id: this.cityAdminDetails.id,
        ...this.addTypeForm.value
      }
     
      // return
      this.subscription.add(this.adminService.addType(payload).subscribe((data: any) => {
        this.addType.nativeElement.click();      
        this.getTypeList(this.pagination);
        this.isSubmitLicense = false;
      }));
    }
  }
}
