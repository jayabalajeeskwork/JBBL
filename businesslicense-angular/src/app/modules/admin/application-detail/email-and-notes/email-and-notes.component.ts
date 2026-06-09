import { ToastrService } from 'ngx-toastr';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { AdminService } from 'src/app/core/services/admin/admin.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-email-and-notes',
  templateUrl: './email-and-notes.component.html',
  styleUrls: ['./email-and-notes.component.css']
})
export class EmailAndNotesComponent implements OnInit, OnDestroy {

  public currentApplication = null;
  public currentTab = 1 //1-Email, 2-Notes
  public isTrue :boolean = false;
  public description = '';
  public emailForm: FormGroup;
  public isSubmit = false;
  public emailList = [];
  public application_id = "";

  private subscription: Subscription = new Subscription();

  constructor(private adminService: AdminService,     private activatedRoute: ActivatedRoute,    private router: Router,
    private fb: FormBuilder, private toasterService: ToastrService) { }

  ngOnInit() {
    this.activatedRoute.queryParams.subscribe(data => {
      this.application_id = data.id;
    });
    this.initializeEmailForm();
    this.getCurrentApplication();
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  initializeEmailForm() {
    this.emailForm = this.fb.group({
      to: ['', [Validators.required, Validators.email]],
      cc: ['', [Validators.email]],
      subject: ['', [Validators.required]],
      description: ['', [Validators.required]]
    });
  }

  getCurrentApplication() {
    this.subscription.add(this.adminService.getCurrentApplication().subscribe(data => {
      this.currentApplication = data;
      if (data) {
        this.emailList = data.bl_email_notes;
        if(this.emailList != undefined){
          this.emailList.forEach((emailObj: any) => {
            let ccList = [];
            if(emailObj.cc && emailObj.cc.includes(',')) {
              ccList = emailObj.cc.split(',')
            } else if (emailObj.cc) {
              ccList = [emailObj.cc];
            } else {
              ccList = ['_'];
            }
            emailObj.cc = ccList;
          });
       }
        if (this.currentApplication && this.currentApplication.user_detail) {
          this.emailForm.controls.to.setValue(this.currentApplication.user_detail.email);
        }
      }
    }));
  }



  selectCurrentTab(tab) {
    this.currentTab = tab;
  }

  submitNote() {
    if (this.description == '') {
      this.isTrue = true;
      return false;
    }
    const payload = {
      description: this.description,
      application_id: this.currentApplication.id
    };
    this.subscription.add(this.adminService.submitNote(payload).subscribe(data => {
      this.emailList = data.bl_email_notes;
       this.emailList.forEach((emailObj: any) => {
          let ccList = [];
          this.isTrue = false;
          if(emailObj.cc && emailObj.cc.includes(',')) {
            ccList = emailObj.cc.split(',')
          } else if (emailObj.cc) {
            ccList = [emailObj.cc];
          } else {
            ccList = ['_'];
          }
          emailObj.cc = ccList;
        });
      this.description = '';
    }));
  }

  submitEmail() {
    this.isSubmit = true;
    if (this.emailForm.invalid) {
      return false;
    };
    const payload = {
      ...this.emailForm.value,
      'to': (this.emailForm.value.to).toLowerCase(),
      'cc': (this.emailForm.value.cc).toLowerCase(),
      application_id: this.currentApplication.id
    }
    this.subscription.add(this.adminService.postEmail(payload).subscribe(data => {
      this.emailList = data.bl_email_notes;
      this.emailList.forEach((emailObj: any) => {
        let ccList = [];
        if(emailObj.cc && emailObj.cc.includes(',')) {
          ccList = emailObj.cc.split(',')
        } else if (emailObj.cc) {
          ccList = [emailObj.cc];
        } else {
          ccList = ['_'];
        }
        emailObj.cc = ccList;
      });
      this.isSubmit = false
      this.emailForm.reset();
      this.emailForm.controls.to.setValue(this.currentApplication.user_detail.email);
    }));
  }

  deleteNote(id) {
    const payload = {
      id,
      application_id: this.currentApplication.id
    };
    this.subscription.add(this.adminService.deleteNote(payload).subscribe(data => {
      this.getApplicationById(this.application_id)

    }));
  }

  sendAddedQuestionsLink(application) {
    this.subscription.add(this.adminService.sendAdditionalInfoDocLink({id: application.id}).subscribe((data: any) => {
      if (data) {
        this.toasterService.success('Added questions sent successfully');
        this.getApplicationById(application.id);
      }
    }));
  }

  getApplicationById(id) {
    this.subscription.add(this.adminService.getApplicationById(id).subscribe(data => {
      this.currentApplication = data;
      this.adminService.setCurrentApplication(this.currentApplication);
    }));
  }

}
