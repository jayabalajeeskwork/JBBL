import { UsersService } from './../../../../core/services/users/users.service';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { settingConfig } from 'src/app/configs';
import { ApplicationService } from 'src/app/core/http/users/application.service';
import * as moment from 'moment';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-application-review',
  templateUrl: './application-review.component.html',
  styleUrls: ['./application-review.component.css']
})
export class ApplicationReviewComponent implements OnInit, OnDestroy {

  public settingConfig = settingConfig;
  public currentApplication = null;
  public einListap_permits= [];
  public einListtw_permits = [];
  public einListap_fire_permits = [];
  public einListap_health_permits  = [];
  public einListcn_permits  = [];
  public ap_result =  [];
  public cnData = [];
  public cn_result = [];
  public tw_result = [];
  public health_result = [];
  public licenseTypeList = [];
  public fire_result = [];
  public firePermitNumber=[];
  public healthPermitNumber=[];
  public tradeWatePermitNumber=[];
  public alaramPermitNumber=[];
  public cannbisPermitNumber=[];
  public licenseType: any;
  public days_of_operation = [];
  public einDocumentLists = [];
  public fire_permit:any;
  public tradewaste_permit:any;

  public health_permit:any;
  public cannabis_permit:any;
  public alarm_permit:any;
  private subscription: Subscription = new Subscription();

  constructor(private router: Router, private applicationService: ApplicationService, private userService: UsersService) {
  }

  ngOnInit() {
    // this.licenseTypeList = this.userService.getLicenseTypeForSelectedCity();
    this.subscription.add(
      this.applicationService.obsApplicationData.subscribe((data)=> {
        // if (data) {
        //   this.currentApplication = data;
        //   this.setLicenseType(this.currentApplication);
        // } else {
          this.currentApplication = this.userService.getCurrentApplication();
          this.setLicenseType(this.currentApplication);
        // }
      }));
      this.days_of_operation = JSON.parse(this.currentApplication.response.bl_business_description.days_of_operation)
      console.log("currentApplication",this.currentApplication)
      if(this.currentApplication){
        this.getAssociateList();
        this.einDocumentList()
      }
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  goToGivenForm(path) {
    this.router.navigate([path]);
  }

  setLicenseType(data) {
    // this.licenseTypeList.forEach((licenseObj) => {
    //   if (licenseObj.id == data.response.license_type) {
    //     this.licenseType = licenseObj.fee_name;
    //   }
    // })
  }
  openDocument(name){
    if(name){
      window.open( environment.imageBasePath + name, '_blank');
    }
  }


  getAssociateList(){
   
    this.subscription.add(this.userService.associateList(this.currentApplication.response.id).subscribe(data => {
     if(data.ap_permits.length > 0){
      this.einListap_permits =[...data.ap_permits]
      this.ap_result =[...data.ap_permits]
      this.ap_result.forEach(val => {
       return val.id = val.associate_permit_id
      });
     
      this.einListap_permits.forEach(item => {
        item.active = true;
        let exp_date = item.ap_associate_permit_data ? item.ap_associate_permit_data : null
        item.permit_number  = exp_date ? exp_date.permit_number : null
        item.expiration_date =  exp_date ? exp_date.application_decision_data[0].expiration_date : null                
      });
    }
    if(data.tw_permits.length > 0){
      this.einListtw_permits = [...data.tw_permits]
      this.tw_result = [...data.tw_permits] 
      this.tw_result.forEach(val => {
        return val.id = val.associate_permit_id
       });
     
      this.einListtw_permits.forEach(item => {
        item.active = true;
        let exp_date = item.tw_associate_permit_data ? item.tw_associate_permit_data : null
        item.permit_number  = exp_date ? exp_date.permit_number : null;
        if(exp_date){
          exp_date.application_decision.sort((a, b) => {
            var c: any = Number(moment(new Date(a.createdAt)));
            var d: any = Number(moment(new Date(b.createdAt)));
            return d - c;
          });
        }
        item.expiration_date =  exp_date ? exp_date.application_decision[0].expiration_date : null;
        item.permitStatus = exp_date ? exp_date.application_decision[0].status : null;
      });
    }
    if(data.cn_permits.length > 0){
      this.einListcn_permits = [...data.cn_permits]
      this.cn_result = [...data.cn_permits]
      this.cn_result.forEach(val => {
        return val.id = val.associate_permit_id
       });
      this.einListcn_permits.forEach(item => {
        item.active = true;
        let exp_date = item.cn_associate_permit_data ? item.cn_associate_permit_data : null
        item.permit_number  = exp_date ? exp_date.permit_number : null;
        if(exp_date){
          exp_date.application_decision.sort((a, b) => {
            var c: any = Number(moment(new Date(a.createdAt)));
            var d: any = Number(moment(new Date(b.createdAt)));
            return d - c;
          });
        }
        item.expiration_date =  exp_date ? exp_date.cn_decisions[0].expiration_date : null;
        item.permitStatus = exp_date ? exp_date.cn_decisions[0].status : null;       
      });
    }
    if(data.fire_permits.length > 0){
      this.einListap_fire_permits = [...data.fire_permits]
      this.fire_result = [...data.fire_permits]
      this.fire_result.forEach(val => {
        return val.id = val.associate_permit_id
       });
      this.einListap_fire_permits.forEach(item => {

        item.active = true;
        let exp_date = item.tw_associate_permit_data ? item.tw_associate_permit_data : null
        item.permit_number  = exp_date ? exp_date.permit_number : null;
        if(exp_date){
          exp_date.application_decision.sort((a, b) => {
            var c: any = Number(moment(new Date(a.createdAt)));
            var d: any = Number(moment(new Date(b.createdAt)));
            return d - c;
          });
        }
        item.expiration_date =  exp_date ? exp_date.application_decision[0].expiration_date : null;
        item.permitStatus = exp_date ? exp_date.application_decision[0].status : null;       
        });
    }
    if(data.health_permits.length > 0){
      
      this.einListap_health_permits = [...data.health_permits]
      this.health_result = [...data.health_permits]
      this.health_result.forEach(val => {
        return val.id = val.associate_permit_id
       });
      this.einListap_health_permits.forEach(item => {
        item.active = true;
        let exp_date = item.tw_associate_permit_data ? item.tw_associate_permit_data : null
        item.permit_number  = exp_date ? exp_date.permit_number : null;
        if(exp_date){
          exp_date.application_decision.sort((a, b) => {
            var c: any = Number(moment(new Date(a.createdAt)));
            var d: any = Number(moment(new Date(b.createdAt)));
            return d - c;
          });
        }
        item.expiration_date =  exp_date ? exp_date.application_decision[0].expiration_date : null;
        item.permitStatus = exp_date ? exp_date.application_decision[0].status : null;       

                });
    }
}));

}
    einDocumentList(){
      this.subscription.add(this.userService.einDocumentList(this.currentApplication.response.id).subscribe((data) => {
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
 
}
