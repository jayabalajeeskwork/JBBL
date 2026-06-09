import { ToastrService } from 'ngx-toastr';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { settingConfig } from 'src/app/configs';
import { AuthenticationService } from 'src/app/core/authentication/authentication.service';
import { AdminService } from 'src/app/core/services/admin/admin.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-add-staff',
  templateUrl: './add-staff.component.html',
  styleUrls: ['./add-staff.component.css']
})
export class AddStaffComponent implements OnInit, OnDestroy {

  public staffForm: FormGroup;
  public isSubmit = false;
  public isActive = true;
  public editAdmin = null;
  public settingConfig = settingConfig;
  public currentAdmin = null;
  public adminRole = [];
  private subscription: Subscription = new Subscription();

  constructor(private fb: FormBuilder,
    private router: Router,
    private adminService: AdminService,
    private authenticationService: AuthenticationService,
    private toasterService: ToastrService) { }

  ngOnInit() {
    this.subscription.add(this.authenticationService.getUserInfo().subscribe(data => {
      if (data) {
        this.currentAdmin = data;
      }
    }));
    this.initializeStaffForm();
    this.editAdmin = this.adminService.getCurrentStaff();
    if(!this.staffForm.controls.department.value){
      this.settingConfig.adminRole = []
    }
    let depart = this.editAdmin ? this.editAdmin.department :null;
    if(depart){
  
      this.selectDepartMent(this.editAdmin.department)
    }
    // console.log("id is ===>",this.editAdmin.id)
   
    if (this.editAdmin) {
      this.patchFormValue();
    }
    this.adminRoleValue();

    
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
  adminRoleValue(){
    this.adminRole =  [
      {
        key: 'Zonning',
        value: 7
      },
      {
        key: 'Payroll',
        value: 8
      },
      {
        key: 'Police (Pre-approval)',
        value: 9
      },
      {
        key: 'Police (Final Approval)',
        value: 10
      },
      {
        key: 'Licensing (Pre-approval)',
        value: 11
      },
      {
        key: 'Licensing (Final Approval)',
        value: 12
      },
      {
        key: 'Clerk',
        value: 13
      },
  
     
  
  
    ]
  }

  initializeStaffForm() {
    this.staffForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      first_name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(20)]],
      last_name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(20)]],
      phone: ['', [Validators.required, Validators.minLength(14), Validators.maxLength(14)]],
      department:['',Validators.required],
      role: ['',[Validators.required]]
    });
  }

  patchFormValue() {
    this.staffForm.patchValue({
      email: this.editAdmin.email,
      first_name: this.editAdmin.first_name,
      last_name: this.editAdmin.last_name ? this.editAdmin.last_name : '',
      phone: this.editAdmin.phone ? this.editAdmin.phone : '',
      role: this.editAdmin.role,
      department:this.editAdmin.department,
    });
    this.isActive = this.editAdmin.bl_status === 1 ? true : false;
  }

  submitForm() {
    this.isSubmit = true;
    debugger
    if (this.staffForm.invalid) {
      return false;
    }
    const payload = {
      ...this.staffForm.value,
      city: this.currentAdmin.city,
      status: this.isActive ? 1 : 0,
      bl_status: this.isActive ? 1 : 0,
    }
    if (this.editAdmin) {
  
      payload['id'] = this.editAdmin.id,
      payload['cityAdminId'] = this.editAdmin.id,
      payload['city_id'] = this.editAdmin.id,
      payload['status'] = this.editAdmin.status
      // payload['department'] = this.editAdmin.department
    }
    this.subscription.add(this.adminService.addStaff(payload).subscribe(data => {
      if (this.editAdmin) {
        this.toasterService.success('Staff updated successfully');
      } else {
        this.toasterService.success('Staff added successfully');
      }
      this.router.navigate(['admin/staff']);
      this.settingConfig.adminRole = this.adminRole
    }));
  }

  goToStaffIndex() {
    this.router.navigate(['admin/staff'])
  }
  filterRole = []
  selectDepartMent(department){
    debugger
    this.filterRole = []
    this.adminRoleValue();

    if( this.adminRole.length > 0){
      this.settingConfig.adminRole = this.adminRole  
    }
    this.staffForm.controls.role.setValidators(Validators.required)

    this.staffForm.controls.role.setErrors({required: true})

    if(department == 1){
      this.settingConfig.adminRole.forEach(element => {
        if(element.value == 7 && department == 1){
          this.filterRole.push(element )
        }  
        });
    }
      if(department == 2){
        this.settingConfig.adminRole.forEach(element => {
          if(element.value == 8 && department == 2){
            this.filterRole.push(element )
          }
          });
      }
      if(department == 3){
        this.settingConfig.adminRole.forEach(element => {
          if(element.value == 9 || element.value == 10 && department == 3){
            this.filterRole.push(element )
          }
          });
      }
      if(department == 4){
        this.settingConfig.adminRole.forEach(element => {
          if(element.value == 11 || element.value == 12 || element.value == 13 && department == 4){
            this.filterRole.push(element )
          }
          });
      }
  
      this.settingConfig.adminRole = this.filterRole

  }
}
