import { ApplicationService } from './../../../../core/http/users/application.service';
import { ToastrService } from 'ngx-toastr';
import { Component,Input, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import * as moment from 'moment'
import { Subscription } from 'rxjs';
import { settingConfig } from 'src/app/configs';
import { AdminService } from 'src/app/core/services/admin/admin.service';
import { AuthenticationService } from 'src/app/core/authentication/authentication.service';
import { ActivatedRoute, Router } from '@angular/router';
@Component({
  selector: 'app-decisions',
  templateUrl: './decisions.component.html',
  styleUrls: ['./decisions.component.css']
})
export class DecisionsComponent implements OnInit, OnDestroy {
  @Input()
  role: number = 0;
  public currentApplication = null;
  public settingConfig = settingConfig;
  public policeData = [];
  public sortDataDecission = null;
  public application_id:any;
  public submission_decision:any;
  public expiration_days = [
    {
      key: '7 Days',
      value: 1,
      days: 7
    },
    {
      key: '30 Days',
      value: 2,
      days: 30
    },
    {
      key: '60 Days',
      value: 3,
      days: 60
    },
    {
      key: '90 Days',
      value: 4,
      days: 90
    },
    {
      key: '6 Month',
      value: 5,
      month: 6
    },
    {
      key: '1 Year',
      value: 6,
      year: 1
    },
    {
      key: '2 Year',
      value: 7,
      year: 2
    },
    {
      key: '3 Year',
      value: 8,
      year: 3
    },
    {
      key: '4 Year',
      value: 9,
      year: 4
    },
    {
      key: '5 Year',
      value: 10,
      year: 5
    }
  ];
  public permitStatus = [
    {key: 'Approve', value: 5},
    {key: 'Deny', value: 6}
  ]
  public selectedDate = null;
  public minDate = moment(new Date()).toDate();
  public maxDate = moment(new Date()).add(5, 'years').toDate();
  public decisionForm: FormGroup;
  public policeForm: FormGroup;
  public isSubmit = false;
  public decisions = [];
  public submission_reviews = [];
  public currentUser: any;

  private subscription: Subscription = new Subscription();

  constructor( private adminService: AdminService,    private activatedRoute: ActivatedRoute,
    private router: Router,private fb: FormBuilder, private toasterService: ToastrService, private applicationService: ApplicationService, private authenticationService: AuthenticationService) { }

  ngOnInit() {
    this.activatedRoute.queryParams.subscribe(data => {
      this.application_id = data.id;
      if (!this.application_id) {
        this.router.navigate(['admin/index'], { queryParams: { type: 1 } });
      }
    });
    this.subscription.add(
          this.adminService.submissionData.subscribe((data) => {
            this.submission_reviews = data;
            if(data.length > 0){
            const submission_reviews = data.sort((a, b) => {
            var c: any = Number(moment(new Date(a.createdAt)));
            var d: any = Number(moment(new Date(b.createdAt)));
            return d-c;
          });
          this.submission_decision = submission_reviews[0]
        }
          
          }));  
    this.subscription.add(this.authenticationService.getUserInfo().subscribe(user => {
      this.currentUser = user ? user : null;
    }));
    
    this.initializeDecisionForm();
    this.initializePoilceForm();
    this.getCurrentApplication();
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  initializeDecisionForm() {
    // this.policeForm = this.fb.group({
    //   decision: ['', [Validators.required]],
    //   expiration_days: [''],
    //   expiration_date: [{value: '', disabled: false}],
    //   description: ['']
    // })
  }
  initializePoilceForm() {
    this.policeForm = this.fb.group({
      decision: ['', [Validators.required]],
      expiration_days: [''],
      expiration_date: [{value: '', disabled: false}],
      description: ['']

    })
  }

  getCurrentApplication() {
    this.subscription.add(this.adminService.getCurrentApplication().subscribe(data => {
      this.currentApplication = data;
      this.submission_reviews = this.currentApplication?this.currentApplication.submission_reviews:null;
      if (this.currentApplication) {
        this.decisions = this.currentApplication.bl_decision_details
        if(this.submission_reviews && this.submission_reviews.length > 0){
            const submission_reviews = this.submission_reviews.sort((a, b) => {
            var c: any = Number(moment(new Date(a.createdAt)));
            var d: any = Number(moment(new Date(b.createdAt)));
            return d-c;
          });
          this.submission_decision = submission_reviews[0]
        }
        this.checkStatus();
      }
    }));
  }

  handleDateRange(event) {
    this.selectedDate = moment(new Date(event)).format('MM-DD-YYYY');
  }

  onDayChange(event) {
      const data = event.target.value;
      let expiryDate = null;
      debugger
      if (data >= 1 && data <= 4) {
        expiryDate = moment(new Date()).add(this.expiration_days[data - 1].days, 'days').toDate();
      }
      if (data == 5) {
        expiryDate = moment(new Date()).add(this.expiration_days[data - 1].month, 'months').toDate();
      }
      if (data > 5) {
        expiryDate = moment(new Date()).add(this.expiration_days[data - 1].year, 'years').toDate();
      }
      this.policeForm.patchValue({
        expiration_date: expiryDate
      });
  }

 

  approvalPlice() {
    this.isSubmit = true;
    debugger;
    if (this.policeForm.invalid) {
      return false;
    }
    const payload = {
      decision: this.policeForm.controls.decision.value,
      description: this.policeForm.controls.description.value,
      application_id: this.currentApplication.id,
      action_taken:'4',
    }
    if (this.policeForm.controls.decision.value == 5) {
      payload['expiry_day'] = this.policeForm.controls.expiration_days.value,
      payload['expiry_date'] = this.policeForm.controls.expiration_date.value
    }
   
    this.subscription.add(this.adminService.postDecision(payload).subscribe(data => {
      this.isSubmit = false;
      this.policeForm.reset();
      
      this.decisions = data.bl_decision_details
      this.checkStatus();
      this.initializePoilceForm();
      // this.adminService.setCurrentApplication(data);

    }));
  }
  finalDecision(id){
    const payload = {
      id:id,
      department:'4',
      application_id: this.currentApplication.id,
    }
    this.subscription.add(this.adminService.finalDecision(payload).subscribe(data => {
      this.decisions = data.bl_decision_details
      
      // this.getApplicationById();
      // this.adminService.setCurrentApplication(data);

    }));
    
  }
  voidDecision(id) {
    const payload = {
      id,
      application_id: this.currentApplication.id
    }
    this.subscription.add(this.adminService.voidDecision(payload).subscribe(data => {
      this.toasterService.success("Void successfully");
      this.decisions = data.bl_decision_details;
        
      this.checkStatus();
    }));
  }

  downloadPermit() {
    this.applicationService.downloadPermit(this.currentApplication.id, 2, 1);
  }

  permitConditionsClick() {
    if (this.policeForm.get('description').value == '') {
      this.policeForm.get('description').setValue('None');
    }
  }

  onSelectDecison(val) {
    // if (val == 5) {
      this.policeForm.controls.expiration_date.setValidators(Validators.required);
      // this.policeForm.controls.expiration_date.setErrors({'required': true});
    // } else {
      // this.policeForm.controls.expiration_date.clearValidators();
      // this.policeForm.controls.expiration_date.setErrors(null);
    // }
  }
  getApplicationById() {
    this.subscription.add(this.adminService.getApplicationById(this.application_id).subscribe(data => {
      this.policeData = data.approval_details;
      // this.checkStatus();
  
      // this.adminService.setCurrentApplication(this.currentApplication);
    }));
  }

  checkStatus(){
    if(this.decisions && this.decisions.length > 0){
      const sortDataDecission = this.decisions.sort((a, b) => {
      var c: any = Number(moment(new Date(a.createdAt)));
      var d: any = Number(moment(new Date(b.createdAt)));
      return d-c;
    });
      this.sortDataDecission = sortDataDecission[0].status
    }else{
      this.sortDataDecission = 7
    }
  }
  // downloadPermit(id){

  // }
}
