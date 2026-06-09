import { ApplicationService } from './../../../../core/http/users/application.service';
import { ToastrService } from 'ngx-toastr';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import * as moment from 'moment'
import { Subscription } from 'rxjs';
import { settingConfig } from 'src/app/configs';
import { AdminService } from 'src/app/core/services/admin/admin.service';
import { AuthenticationService } from 'src/app/core/authentication/authentication.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-police',
  templateUrl: './police.component.html',
  styleUrls: ['./police.component.css']
})
export class PoliceComponent implements OnInit {
  public currentApplication = null;
  public sortDataDecission = null;
  public settingConfig = settingConfig;
  public policeData = [];
  public application_id:any;
  public submission_decision:any;
  isShow= [];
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
    }
  ];
  public permitStatus = [
    {key: 'Approve', value: 5},
    {key: 'Deny', value: 6}
  ]
  public selectedDate = null;
  public minDate = moment(new Date()).toDate();
  public maxDate = moment(new Date()).add(3, 'years').toDate();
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
    this.policeForm = this.fb.group({
      decision: ['', [Validators.required]],
      expiration_days: [''],
      expiration_date: [{value: '', disabled: false}],
      description: ['']
    })
  }
  initializePoilceForm() {
    this.policeForm = this.fb.group({
      decision: ['', [Validators.required]],
      description: ['']

    })
  }

  getCurrentApplication() {
    this.subscription.add(this.adminService.getCurrentApplication().subscribe(data => {
      this.currentApplication = data;
      this.submission_reviews = this.currentApplication?this.currentApplication.submission_reviews:null;
      if (this.currentApplication) {
        this.policeData = this.currentApplication.approval_details;
        
        if(this.submission_reviews && this.submission_reviews.length > 0){
            const submission_reviews = this.submission_reviews.sort((a, b) => {
            var c: any = Number(moment(new Date(a.createdAt)));
            var d: any = Number(moment(new Date(b.createdAt)));
            return d-c;
          });
          this.submission_decision = submission_reviews[0]
        }
        this.checkStatus();
        this.apprveButton();
      }
    }));
  }
 
  apprveButton(){
    if(this.policeData != undefined){
      this.policeData = this.policeData.filter(item=>item.action_taken == 3)
      const approveButton =  this.policeData.sort((a, b) => {
        var c: any = Number(moment(new Date(a.createdAt)));
        var d: any = Number(moment(new Date(b.createdAt)));
        return d-c;
      });
      this.isShow = approveButton
    }
    
  }

  handleDateRange(event) {
    this.selectedDate = moment(new Date(event)).format('MM-DD-YYYY');
  }

  onDayChange(event) {
      const data = event.target.value;
      let expiryDate = null;
      if (data >= 1 && data <= 4) {
        expiryDate = moment(new Date()).add(this.expiration_days[data - 1].days, 'days').toDate();
      }
      if (data == 5) {
        expiryDate = moment(new Date()).add(this.expiration_days[data - 1].month, 'months').toDate();
      }
      if (data > 5) {
        expiryDate = moment(new Date()).add(this.expiration_days[data - 1].year, 'years').toDate();
      }
      this.decisionForm.patchValue({
        expiration_date: expiryDate
      });
  }

  submitDecision() {
    this.isSubmit = true;
    if (this.decisionForm.invalid) {
      return false;
    }
    const payload = {
      decision: this.decisionForm.controls.decision.value,
      description: this.decisionForm.controls.description.value,
      application_id: this.currentApplication.id,
    }
    if (this.decisionForm.controls.decision.value == 5) {
      payload['expiration_days'] = this.decisionForm.controls.expiration_days.value,
      payload['expiration_date'] = this.decisionForm.controls.expiration_date.value
    }
    this.subscription.add(this.adminService.postDecision(payload).subscribe(data => {
      if(this.decisionForm.controls.decision.value == 5) {
        this.toasterService.success("License issued successfully");
      } else if (this.decisionForm.controls.decision.value == 5) {
        this.toasterService.success("License denied successfully");
      }
      this.isSubmit = false;
      this.decisionForm.reset();
      this.initializeDecisionForm();
      this.decisions = data;
    }));
  }

  approvalPlice() {
    this.isSubmit = true;
    if (this.policeForm.invalid) {
      return false;
    }
    const payload = {
      decision: this.policeForm.controls.decision.value,
      description: this.policeForm.controls.description.value,
      application_id: this.currentApplication.id,
      action_taken:'3',
    }
   
    this.subscription.add(this.adminService.approvalPlice(payload).subscribe(data => {
      this.isSubmit = false;
      this.policeForm.reset();
      this.initializePoilceForm();
      this.policeData = data.approval_details;
      this.policeData = this.policeData.filter(item=>item.action_taken == 3)

      this.checkStatus();
      this.apprveButton();
      
      this.adminService.aprovalsDetails.next(data.approval_details)
    }));
  }
  finalAprovalPolice(id){
    const payload = {
      id:id,
      department:'3',
      application_id: this.currentApplication.id,
    }
    this.subscription.add(this.adminService.finalAprovalPolice(payload).subscribe(data => {
      this.policeData = data.approval_details;
      this.apprveButton();
      
      this.adminService.aprovalsDetails.next(data.approval_details)
      // this.adminService.setCurrentApplication(data);
      // this.getApplicationById();
    }));

  }
  voidApproval(id) {
    const payload = {
      id,
      application_id: this.currentApplication.id
    }
    this.subscription.add(this.adminService.voidApproval(payload).subscribe(data => {
      this.toasterService.success("Void successfully");
      this.policeData = data.approval_details;
          this.policeData = this.policeData.filter(item=>item.action_taken == 3)
          this.checkStatus();
          this.apprveButton();
          ;
          this.adminService.aprovalsDetails.next(data.approval_details);

    }));
  }

  downloadPermit(id) {
    this.applicationService.downloadPermit(id, 2, 2);
  }

  permitConditionsClick() {
    if (this.decisionForm.get('description').value == '') {
      this.decisionForm.get('description').setValue('None');
    }
  }

  getApplicationById() {
    this.subscription.add(this.adminService.getApplicationById(this.application_id).subscribe(data => {
      this.policeData = data.approval_details;
          this.policeData = this.policeData.filter(item=>item.action_taken == 3)
          const approveButton =  this.policeData.sort((a, b) => {
            var c: any = Number(moment(new Date(a.createdAt)));
            var d: any = Number(moment(new Date(b.createdAt)));
            return d-c;
          });
    
          this.checkStatus();
          this.apprveButton();
    
      // this.adminService.setCurrentApplication(this.currentApplication);
    }));
  }
 
  checkStatus(){
    if(this.policeData != undefined){
      this.policeData = this.policeData.filter(item=>item.action_taken == 3)
      if(this.policeData && this.policeData.length > 0){
        const sortDataDecission = this.policeData.sort((a, b) => {
        var c: any = Number(moment(new Date(a.createdAt)));
        var d: any = Number(moment(new Date(b.createdAt)));
        return d-c;
      });
        this.sortDataDecission = sortDataDecission[0].status
      }else{
        this.sortDataDecission = 7
      }
    }else{
      this.sortDataDecission = 7
 }

  }

}
