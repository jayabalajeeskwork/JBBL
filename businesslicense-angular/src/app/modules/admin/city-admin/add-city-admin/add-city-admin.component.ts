import { settingConfig } from './../../../../configs/settings.config';
import { Subscription } from 'rxjs';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminService } from 'src/app/core/services/admin/admin.service';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environment';
import { AuthenticationService } from 'src/app/core/authentication/authentication.service';
@Component({
  selector: 'app-add-city-admin',
  templateUrl: './add-city-admin.component.html',
  styleUrls: ['./add-city-admin.component.css']
})
export class AddCityAdminComponent implements OnInit, OnDestroy {

  public cityAdminForm: FormGroup;
  public isSubmit = false;
  public isActive = true;
  public editAdmin = null;
  public selectedFile: any = null;
  public imageName:string ;
  public isAddress = true;
  public adminDetails = true;
  public addTypeAndFeeForCity = false;
  public cityAdminDetails: any;
  public settingConfig = settingConfig;
  public licenseList: any;
  public addLicenseWithFeeForm: FormGroup;
  public isSubmitLicense = false;
  public isEdit = false;
  public editLicenseTypeObj: any;
  private subscription: Subscription = new Subscription();
  private currentUser:any;
  @ViewChild('addType', { static: false }) addType: ElementRef;
  @ViewChild('addTypeBtn', { static: false }) addTypeBtn: ElementRef;

  @ViewChild('addressupl', { static: false }) addressupl: ElementRef;
  @ViewChild('uploadZip', { static: false }) uploadZip: ElementRef;

  public feeInputFocused = false;
  public apporaval_signature: any;

  constructor(private fb: FormBuilder,public  authenticationService:AuthenticationService,private adminService: AdminService, private router: Router, private toasterService: ToastrService) { }

  ngOnInit() {
    this.initializeCityAdminForm();
    this.initializeAddLicenseWithFeeForm();
    this.editAdmin = this.adminService.getCurrentStaff();
    if (this.editAdmin) {
      this.patchFormValue();
      this.cityAdminDetails = this.editAdmin;
      this.licenseList = this.editAdmin.city_license_fee;
      this.getCityAdmin(this.editAdmin.id);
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

  initializeAddLicenseWithFeeForm() {
    this.addLicenseWithFeeForm = this.fb.group({
      license_type: ['', [Validators.required]],
      fee_name: ['', [Validators.required]],
      amount: ['', [Validators.required]]
    });
  }

  initializeCityAdminForm() {
    this.cityAdminForm = this.fb.group({
      first_name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(20)]],
      last_name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(20)]],
      email: ['', [Validators.required, Validators.email]],
      city: ['', [Validators.required]],
      stripe_id: ['', [Validators.required]],
      mayor_name: ['', [Validators.required]],
      zoning_map_link:[''],
      apporaval_signature: [''],
      airport_address:['',[Validators.required]]

    });
  }

  patchFormValue() {
    this.cityAdminForm.patchValue({
      first_name: this.editAdmin.first_name,
      last_name: this.editAdmin.last_name,
      email: this.editAdmin.email,
      city: this.editAdmin.city,
      stripe_id: this.editAdmin.stripe_id,
      mayor_name: this.editAdmin.mayor_name,
      zoning_map_link: this.editAdmin.zoning_map_link,
      apporaval_signature: this.editAdmin.apporaval_signature,
      airport_address: this.editAdmin.airport_address
    });
    this.isActive = this.editAdmin.bl_status === 1 ? true : false;
  }

  onClickSubmit() {
    const formData = new FormData();
    this.isSubmit = true;
    if (this.cityAdminForm.invalid) {
      return false;
    }
    if (this.editAdmin) {
      formData.append('first_name', this.cityAdminForm.value.first_name),
      formData.append('last_name', this.cityAdminForm.value.last_name),
      formData.append('email', this.cityAdminForm.value.email),
      formData.append('city', this.cityAdminForm.value.city),
      formData.append('stripe_id', this.cityAdminForm.value.stripe_id);
      formData.append('mayor_name', this.cityAdminForm.value.mayor_name);
      formData.append('zoning_map_link', this.cityAdminForm.value.zoning_map_link);
      formData.append('airport_address', this.cityAdminForm.value.airport_address);
      // formData.append('status', this.editAdmin.status);
      formData.append('bl_status', String(this.isActive ? 1 : 0));
      formData.append('cityAdminId', this.editAdmin.id)
      if (this.selectedFile) {
        formData.append('city_address', this.selectedFile);
      }
      if (this.apporaval_signature) {
        formData.append('apporaval_signature', this.apporaval_signature);
      }
      this.subscription.add(this.adminService.updateCityAdmin(formData).subscribe((data: any) => {
        if (this.selectedFile && (JSON.stringify(this.cityAdminForm.value) == JSON.stringify({
          first_name: this.editAdmin.first_name,
          last_name: this.editAdmin.last_name,
          email: this.editAdmin.email,
          city: this.editAdmin.city,
          stripe_id: this.editAdmin.stripe_id,
          mayor_name: this.editAdmin.mayor_name,
          zoning_map_link: this.editAdmin.zoning_map_link,
          apporaval_signature: this.editAdmin.apporaval_signature
        }))) {
          this.toasterService.success("Address updated successfully");
          this.router.navigate(['admin/city-admin']);
          this.cityAdminDetails = data.response;
          this.adminService.setCurrentStaff(this.cityAdminDetails);
          this.editAdmin = this.cityAdminDetails;
          this.licenseList = this.editAdmin.city_license_fee;
          this.adminDetails = false;
          this.addTypeAndFeeForCity = true;
          this.cityAdminForm.controls.apporaval_signature.setValue(this.cityAdminDetails.apporaval_signature);
        } else {
          this.toasterService.success("City Admin updated successfully");
          this.router.navigate(['admin/city-admin']);
          this.cityAdminDetails = data.response;
          this.adminService.setCurrentStaff(this.cityAdminDetails);
          this.editAdmin = this.cityAdminDetails;
          this.licenseList = this.editAdmin.city_license_fee;
          this.adminDetails = false;
          this.addTypeAndFeeForCity = true;
          this.cityAdminForm.controls.apporaval_signature.setValue(this.cityAdminDetails.apporaval_signature);
        }
      }));
    } else {
        // const payload = {
        //   ...this.cityAdminForm.value,
        //   cb_status: this.isActive ? 1 : 0,
        //   city_address: this.selectedFile
        // }
        formData.append('first_name', this.cityAdminForm.value.first_name),
        formData.append('last_name', this.cityAdminForm.value.last_name),
        formData.append('email', this.cityAdminForm.value.email),
        formData.append('city', this.cityAdminForm.value.city),
        formData.append('stripe_id', this.cityAdminForm.value.stripe_id);
        formData.append('mayor_name', this.cityAdminForm.value.mayor_name);
        formData.append('airport_address', this.cityAdminForm.value.airport_address);

        // formData.append('status', String(this.isActive ? 1 : 0));
        formData.append('bl_status', String(this.isActive ? 1 : 0));
        formData.append('zoning_map_link', this.cityAdminForm.value.zoning_map_link);
        if (this.selectedFile) {
          formData.append('city_address', this.selectedFile);
        }
      
        if (this.apporaval_signature) {
          formData.append('apporaval_signature', this.apporaval_signature);
        }
        this.subscription.add(this.adminService.addCityAdmin(formData).subscribe((data: any) => {
          this.cityAdminDetails = data.response;
          this.adminService.setCurrentStaff(this.cityAdminDetails);
          this.adminDetails = false;
          this.addTypeAndFeeForCity = true;
          this.router.navigate(['admin/city-admin']);
        }));
    }
  }

  navigateToCityAdmin() {
    this.router.navigate(['admin/city-admin']);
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
    this.uploadZip.nativeElement.click()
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
    this.isSubmitLicense = true
    if (this.addLicenseWithFeeForm.invalid) {
      return false;
    }
    if (this.isEdit && this.addLicenseWithFeeForm.controls.license_type.value) {
      const payload = {
        city_id: this.cityAdminDetails.id,
        id: this.editLicenseTypeObj.id,
        ...this.addLicenseWithFeeForm.value
      }

      this.subscription.add(this.adminService.updateLicenseFee(payload).subscribe((data: any) => {
        this.addType.nativeElement.click();
        this.isSubmitLicense = false;
        this.licenseList = data[0].city_license_fee;
      }));

    } else {
      const payload = {
        city_id: this.cityAdminDetails.id,
        ...this.addLicenseWithFeeForm.value
      }

      this.subscription.add(this.adminService.addLicenseFee(payload).subscribe((data: any) => {
        this.addType.nativeElement.click();
        this.isSubmitLicense = false;
        this.licenseList = data[0].city_license_fee;
      }));
    }
  }

  editLicenseType(obj) {
    this.isEdit = true;
    this.editLicenseTypeObj = obj;
    // this.addTypeBtn.nativeElement.click();
    this.addLicenseWithFeeForm.patchValue({
      license_type: obj.license_type,
      fee_name: obj.fee_name,
      amount: obj.amount,
    });
    this.feeInputFocused = true;
  }

  deleteLicenseType(obj) {
    const payload = {
      id: obj.id,
      city_id: this.cityAdminDetails.id
    }
    this.subscription.add(this.adminService.deleteLicenseFee(payload).subscribe((data) => {
      this.licenseList = data[0].city_license_fee;
    }));
  }

  addTypeBtnClicked() {
    this.isSubmitLicense = false;
    this.feeInputFocused = false;
    this.addLicenseWithFeeForm.controls.license_type.reset('');
    this.addLicenseWithFeeForm.controls.fee_name.reset('');
    this.addLicenseWithFeeForm.controls.amount.reset();
    this.isEdit = false;
  }

  addDollarSign() {
    if (this.feeInputFocused == true && !this.addLicenseWithFeeForm.controls.amount.value) {
      this.feeInputFocused = false;
    } else if (this.feeInputFocused == false && !this.addLicenseWithFeeForm.controls.amount.value) {
      this.feeInputFocused = true;
    }
  }

  uploadFiles(event, val) {
    if (val == 1) {
      this.apporaval_signature = event.target.files[0];
      this.cityAdminForm.controls.apporaval_signature.setValue(this.apporaval_signature.name);
    }
  }

  openUplodedFile(fileName, val) {
    if (val == 1) {
      if (this.editAdmin.apporaval_signature && (this.editAdmin.apporaval_signature ==  this.cityAdminForm.controls.apporaval_signature.value)) {
        window.open(environment.host + environment.imageBasePath + fileName, '_blank');
      }
    }
  }

  removeFiles(val) {
    if (val == 1) {
      this.apporaval_signature = null;
      this.cityAdminForm.controls.apporaval_signature.setValue(null);
    }
  }

  googleAddress(event) {
    // this.cityAdminForm.get('airport_address').setValue(event.formatted_address);
        this.cityAdminForm.get('airport_address').setValue('');

    this.cityAdminForm.get('airport_address').setValue(event.formatted_address);
    // console.log("google address=>",event.formatted_address)
    // this.getLatLong(event.formatted_address);
    // this.cityAdminForm.get('address').setValue('');
    // this.selectedAddressId = null;
  }

}
