import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { settingConfig } from 'src/app/configs';
import { ApplicationService } from 'src/app/core/http/users/application.service';
import { UsersService } from 'src/app/core/services';

@Component({
  selector: 'app-application-acknowledgement',
  templateUrl: './application-acknowledgement.component.html',
  styleUrls: ['./application-acknowledgement.component.css']
})
export class ApplicationAcknowledgementComponent implements OnInit, OnDestroy {

  public settingConfig = settingConfig;
  public isSubmit = false;
  private subscription: Subscription = new Subscription();
  public currentApplication : any = null;

  public acknowledgement = {
    terms: {
      'acknowledge_1' : 0,
      'acknowledge_2': 0,
      'acknowledge_3': 0,
      
    }
  };


  constructor( private applicationService: ApplicationService, private router: Router, private userService: UsersService) { }

  ngOnInit() {
    this.currentApplication = this.userService.getCurrentApplication();
    if(this.currentApplication.response.bl_acknowledge_data) {
      this.acknowledgement.terms['acknowledge_1'] = Number(this.currentApplication.response.bl_acknowledge_data.acknowledge_1);
      this.acknowledgement.terms['acknowledge_2'] = Number(this.currentApplication.response.bl_acknowledge_data.acknowledge_2);
      this.acknowledgement.terms['acknowledge_3'] = Number(this.currentApplication.response.bl_acknowledge_data.acknowledge_3);
    }
    this.subscription.add(this.userService.checkSaveAndExit().subscribe(data => {
      if (data.isSaveAndExit && data.currentForm == 'acknowledgement') {
        this.userService.isSaveAndExit.next({ isSaveAndExit: false, currentForm: null });
        this.onClickContinue(1);
      }
    }));
    this.subscription.add(this.userService.checkResubmit().subscribe(data => {
      if (data.isResubmit && data.currentForm == 'acknowledgement') {
        this.userService.isResubmit.next({ isResubmit: false, currentForm: null });
        this.onClickContinue(4);
      }
    }));
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  onClickContinue(isSaveAndExit) {
    debugger
    this.isSubmit = true;
    if(this.acknowledgement.terms['acknowledge_1'] == 0 || this.acknowledgement.terms['acknowledge_2'] == 0 || this.acknowledgement.terms['acknowledge_3'] == 0) {
      return false;
    }
    const payload = {
      "tab" : 8, // 6
      "application_id": this.currentApplication.response.id,
      ...this.acknowledgement.terms
    }
    this.subscription.add(
      this.applicationService.callApplicationAPI(payload).subscribe((data: any) => {
        this.isSubmit = false;
        if (isSaveAndExit == 1) {
          this.router.navigate(['user/index']);
        } else if (isSaveAndExit == 2){
          this.applicationService.applicationData.next(data);
          this.userService.setCurrentApplication(data);
          this.router.navigate(['user/application/review']);
        }  else if (isSaveAndExit == 3){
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

  goToPrevious() {
    this.router.navigate(['user/application/premises']);
  }

  selectAcknowlegdementTerms(event, key) {
    this.acknowledgement.terms[key] = event.target.checked ? 1: 0;
  }

}
