import { Component, OnInit, OnDestroy,ViewChild,ElementRef,AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { settingConfig } from 'src/app/configs/settings.config';
import { ApplicationService } from 'src/app/core/http/users/application.service';
import { UsersService } from 'src/app/core/services';
import { ActivatedRoute } from '@angular/router';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-application-type',
  templateUrl: './application-type.component.html',
  styleUrls: ['./application-type.component.css']
})
export class ApplicationTypeComponent implements OnInit, OnDestroy,AfterViewInit{
  @ViewChild('permitModal',{static:false}) permitModal: ElementRef;
  @ViewChild('unitModal',{static:false}) unitModal: ElementRef;

  public settingConfig = settingConfig;
  public isSubmit = false;
  private subscription: Subscription = new Subscription();
  public applicationType: any;
  public currentApplication : any = null;
  public selectedCity = '';
  public continueBtnClicked = false;
  public licenseType: any;
  public TypeFormData:any;
  public licenseTypeList = [];
  public typeList = [];
  public subTypeList = [];
  public selecetedSubList = [];
  public type_id:any;
  public applicationSelected:any;
  public standardLicenseTypeList = [];
  public microLicenseTypeList = [];
  public city_id:any;
  public unit:any;
  public standardLicense = {
    type: {
      'Stacked Grower' : 0,
      'Consumption': 0,
      'terms':0,
    
    }
  };

  constructor(private fb: FormBuilder,private activatedroute:ActivatedRoute, private applicationService: ApplicationService, private router: Router, private userService: UsersService) { }

  ngOnInit() {
    this.currentApplication = this.userService.getCurrentApplication();
   
     this.city_id =  sessionStorage.getItem('selectedCity')
    if(!this.city_id){
       this.city_id = this.currentApplication.response.city_id
    }
    // if(this.currentApplication){
    //   this.getTypeList( this.currentApplication.response.this.city_id )
    // }else{
      this.getTypeList(this.city_id)
    // }
    // this.licenseTypeList = this.userService.getLicenseTypeForSelectedCity();
    if(this.licenseTypeList && this.licenseTypeList.length > 0) {
      this.licenseTypeList.forEach((licenseObj) => {
        if (licenseObj.license_type == 1) {
          this.standardLicenseTypeList.push(licenseObj);
    
        } else if (licenseObj.license_type == 2) {
          this.microLicenseTypeList.push(licenseObj);
        }
      });
    }
    if(this.currentApplication) {
      this.applicationType = this.currentApplication.response.license_type;
      
      this.selectedCity = this.currentApplication.response.city_id;
      this.selectApplicationType(this.applicationType);
      this.licenseType = this.currentApplication.response['license_type'];
      if (this.currentApplication.response.standar_license == 3) {
        this.standardLicense.type['Stacked Grower'] = 1;
        this.standardLicense.type['Consumption'] = 1;
      } else if (this.currentApplication.response.standar_license == 2) {
        this.standardLicense.type['Consumption'] = 1;
      } else if (this.currentApplication.response.standar_license == 1) {
        this.standardLicense.type['Stacked Grower'] = 1;
      }
    } else {
      this.applicationType = this.settingConfig.type.typeOfApplication[0].value;
      this.selectApplicationType(this.applicationType);
      this.selectedCity = this.userService.getSelectedCity();
    }
    this.subscription.add(this.userService.checkSaveAndExit().subscribe(data => {
      if (data.isSaveAndExit && data.currentForm == 'type') {
        this.userService.isSaveAndExit.next({ isSaveAndExit: false, currentForm: null});
        this.createApplication(1);
      }
    }));
  }
  ngAfterViewInit(){
    if(this.currentApplication){
      if(!this.currentApplication.response.bl_sub_type){
        }
    }else{
      this.permitModal.nativeElement.click();

    }
 
  }
  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
  

  selectApplicationType(type) {
    if (type == this.settingConfig.type.typeOfApplication[1].value) {
      this.applicationType = this.settingConfig.type.typeOfApplication[1].value;
      this.licenseType = '';
      this.isSubmit = false;
    } else if (type == this.settingConfig.type.typeOfApplication[0].value) {
      this.applicationType = this.settingConfig.type.typeOfApplication[0].value;
      this.licenseType = '';
      this.isSubmit = false;
    } else if (type == this.settingConfig.type.typeOfApplication[2].value) {
      this.applicationType = this.settingConfig.type.typeOfApplication[2].value;
      this.licenseType = '';
      this.isSubmit = false;
    }
  }

  selectLicenseType(licenseType) {
    this.licenseType = licenseType;
  }
  displayStyle:any;

  createApplication(isSaveAndExit = null) {
    debugger


// return
if(isSaveAndExit == 'checkValidation'){
  this.isSubmit = true;
    return
}else{
  if (this.currentApplication && this.currentApplication.response && this.currentApplication.response.status == 4) {
    this.router.navigate(['user/application/types']);
  } else {
    this.isSubmit = true;
    if(!this.type_id){
      this.currentApplication ? this.currentApplication :null
      this.type_id = this.currentApplication.response.license_type 
    }
    
    if(this.data.length == 0){
      this.currentApplication ? this.currentApplication.response :null
      // if( this.currentApplication.response.bl_sub_type ){
      //   // this.data = this.currentApplication.response.bl_sub_type 
      // }else{
        //  this.data = JSON.parse(this.currentApplication.response.sube_types)
      // }

    }
  if (this.selecetedSubList.length == 0 || !this.applicationSelected) {
    return false;
  }
  if(this.currentApplication ? this.currentApplication.response : null){
    this.data.map(val=>{
      return val.application_id = this.currentApplication.response.id
    })
  }
 let currentval =  this.currentApplication ? this.currentApplication.response : null;
 let currentval1 = currentval ? currentval.bl_sub_type : null
  if(!currentval1){
     if(this.data.length == 0){
        this.data = JSON.parse(this.currentApplication.response.sube_types)
     }
  }


 
  const payload = {
    
    "tab" : this.settingConfig.applicationTab[0].value, // 1
    // "type": this.applicationType,
    "license_type":    this.type_id  ,
    "standar_license": (this.standardLicense.type['Stacked Grower'] == 1 && this.standardLicense.type['Consumption'] == 1) ? 3 : (this.standardLicense.type['Stacked Grower'] == 1 && this.standardLicense.type['Consumption'] == 0) ? 1 : (this.standardLicense.type['Stacked Grower'] == 0 && this.standardLicense.type['Consumption'] == 1) ? 2 : 0,
    "city_id": this.city_id
  }
  if (this.licenseType) {
    payload['license_type'] = this.type_id;
  }



  if(this.data.length > 0){
    payload['sube_types'] = JSON.stringify(this.data);

  }
  if (this.currentApplication && this.currentApplication.response.location_type) {
    payload['location_type'] = this.currentApplication.response.location_type;
    payload['address'] = this.currentApplication.response.address;
    payload['address_id'] = this.currentApplication.response.address_id;
    payload['google_address'] = this.currentApplication.response.google_address;
    payload['zoning_designation'] = this.currentApplication.response.zoning_designation;
    payload['application_id'] = this.currentApplication.response.id;
    // 

    // return;
    // this.subscription.add(
    //   this.applicationService.callApplicationAPI(payload).subscribe((data) => {
    //     this.isSubmit = false;
  
    //     if (isSaveAndExit == 1) {
    //       this.router.navigate(['user/index']);
    //     } else if (isSaveAndExit == 2) {
    //       this.userService.setCurrentApplication(data);
    //       this.applicationService.applicationData.next(data);
    //       this.router.navigate(['user/application/types']);
    //     } else if (isSaveAndExit == 3) {
    //       this.userService.setCurrentApplication(data);
    //       this.applicationService.applicationData.next(data);
    //     }
    //     // this.subscription.unsubscribe();
    //   })
    // );
  } else {
    this.isSubmit = false;
    if (isSaveAndExit == 2) {
      this.userService.setCurrentApplication({response: payload});
      this.applicationService.applicationData.next({response: payload});
      this.router.navigate(['user/application/types']);
    } else if (isSaveAndExit == 3) {
      this.userService.setCurrentApplication({response: payload});
      this.applicationService.applicationData.next({response: payload});
    }
    // this.subscription.unsubscribe();
  }
  }
}

    if (this.currentApplication && this.currentApplication.response && this.currentApplication.response.status == 4) {
      this.router.navigate(['user/application/types']);
    } else {
      this.isSubmit = true;
      if(!this.type_id){
        this.currentApplication ? this.currentApplication :null
        this.type_id = this.currentApplication.response.license_type 
      }
      
      if(this.data.length == 0){
        this.currentApplication ? this.currentApplication.response :null
        // if( this.currentApplication.response.bl_sub_type ){
        //   // this.data = this.currentApplication.response.bl_sub_type 
        // }else{
          //  this.data = JSON.parse(this.currentApplication.response.sube_types)
        // }

      }
    if (this.selecetedSubList.length == 0 || !this.applicationSelected) {
      return false;
    }
    if(this.currentApplication ? this.currentApplication.response : null){
      this.data.map(val=>{
        return val.application_id = this.currentApplication.response.id
      })
    }
   let currentval =  this.currentApplication ? this.currentApplication.response : null;
   let currentval1 = currentval ? currentval.bl_sub_type : null
    if(!currentval1){
       if(this.data.length == 0){
          this.data = JSON.parse(this.currentApplication.response.sube_types)
       }
    }
    console.log("data is===>",this.data)

    this.data.forEach(item => {
      this.selectedUnit.forEach((selectedUnitItem)=>{
        if(item.id == selectedUnitItem.id){
          console.log("data is===>",item.id,selectedUnitItem.id)

          item.calculated_unit = selectedUnitItem.calculated_unit
        }
      })
    });
    console.log("data is===>",this.data)
    this.data.forEach(item=>{
      if(item.calculated_unit == undefined ){
       item.calculated_unit = 0;
      }
    })
    if(this.data){
      this.data =  this.data.map(val=>{
        return {'sube_type':val.id,'type_id':val.type_id,"calculated_unit":val.calculated_unit}
      })}
      console.log("data is",this.data)

    const payload = {
      "tab" : this.settingConfig.applicationTab[0].value, // 1
      // "type": this.applicationType,
      "license_type":    this.type_id  ,
      "sube_types":JSON.stringify(this.data),
      "standar_license": (this.standardLicense.type['Stacked Grower'] == 1 && this.standardLicense.type['Consumption'] == 1) ? 3 : (this.standardLicense.type['Stacked Grower'] == 1 && this.standardLicense.type['Consumption'] == 0) ? 1 : (this.standardLicense.type['Stacked Grower'] == 0 && this.standardLicense.type['Consumption'] == 1) ? 2 : 0,
      "city_id": this.city_id
    }
    if (this.licenseType) {
      payload['license_type'] = this.type_id;
    }
    if (this.currentApplication && this.currentApplication.response.location_type) {
      payload['location_type'] = this.currentApplication.response.location_type;
      payload['address'] = this.currentApplication.response.address;
      payload['address_id'] = this.currentApplication.response.address_id;
      payload['google_address'] = this.currentApplication.response.google_address;
      payload['zoning_designation'] = this.currentApplication.response.zoning_designation;
      payload['application_id'] = this.currentApplication.response.id;
      // 

      // return;
      this.subscription.add(
        this.applicationService.callApplicationAPI(payload).subscribe((data) => {
          this.isSubmit = false;
    
          if (isSaveAndExit == 1) {
            this.router.navigate(['user/index']);
          } else if (isSaveAndExit == 2) {
            this.userService.setCurrentApplication(data);
            this.applicationService.applicationData.next(data);
            this.router.navigate(['user/application/types']);
          } else if (isSaveAndExit == 3) {
            this.userService.setCurrentApplication(data);
            this.applicationService.applicationData.next(data);
          }
          // this.subscription.unsubscribe();
        })
      );
    } else {
      this.isSubmit = false;
      if (isSaveAndExit == 2) {
        this.userService.setCurrentApplication({response: payload});
        this.applicationService.applicationData.next({response: payload});
        this.router.navigate(['user/application/types']);
      } else if (isSaveAndExit == 3) {
        this.userService.setCurrentApplication({response: payload});
        this.applicationService.applicationData.next({response: payload});
      }
      // this.subscription.unsubscribe();
    }
    }
  }

  selectStandardLicenseType(event, key) {
    this.standardLicense.type[key] = event.target.checked ? 1: 0;
  }
  isTrue= true
  selectApplicationType1(id){
    this.selecetedSubList = [];
    this.applicationSelected = id;
    this.getSubTypeList(this.city_id,id)
  }
  data = [];
  subTypeId:any;
  getSelecetedSubList(sub_item){
    this.type_id = sub_item.type_id;
    this.subTypeId = sub_item.id;
    this.selecetedSubList = [...new Set(this.selecetedSubList)];
    let index = this.selecetedSubList.indexOf(sub_item.id);
    if(index != -1){
    this.subTypeList.forEach((item,i)=>{
    if(item.id == sub_item.id){
      item.calculated_unit = null; 
      this.selectedUnit.splice(index,1)

    }
      // if(item.name == sub_item.id){
      //     this.subTypeList[i].active = false; 
      // }  
    })
      this.selecetedSubList.splice(index,1);
    }
    
    else{

      this.selecetedSubList.push(sub_item.id);
      this.subTypeList.indexOf(sub_item.id)
       this.subTypeList.filter((item,i)=>{
        this.subTypeId = sub_item.id;
          if(item.id == sub_item.id){       
            item.active = true;
          }
        if(item.fee_type == 2   && item.id == this.subTypeId){
          this.unit = null
          this.unitModal.nativeElement.click();
        }

    })
    } 
   this.data =  this.selecetedSubList.map(val=>{
      return {'id':val,'type_id':this.type_id,'calculated_unit':val.calculated_unit}
    })
    this.subTypeList.forEach(subItem => {
      this.data.forEach(element => {
        if(subItem.active == true && subItem.id == element.id ){
          element.calculated_unit = subItem.calculated_unit;

        }
      });
    });
  }
  selectedUnit = [];
  isUnit = false;
  closeUnitModal(){
    this.selecetedSubList = [...new Set(this.selecetedSubList)];
    this.isUnit = false;

    let index = this.selecetedSubList.indexOf(this.subTypeId.id);

    this.subTypeList.forEach((item,i)=>{
      if(item.id == this.subTypeId){
        // this.subTypeList[i].active = false
        item.active = false; 
        this.selecetedSubList.splice(index,1);
      
      }
      
    })
   
  }
  addUnit(){
    if(!this.unit){
      this.isUnit = true;
      return false;
    }
    this.selectedUnit.push({"calculated_unit":this.unit,"id":this.subTypeId});
    this.unitModal.nativeElement.click();
    this.subTypeList.forEach((item,i)=>{
      this.selectedUnit.forEach(unitItem => {
      if(item.id == unitItem.id){
        item.calculated_unit = unitItem.calculated_unit;
        item.active = true;
        this.isUnit = false;

      }
      });
    })
  


  }
  validateNumber(control) {
    const value = control.value;

    // Check if the value starts with '0'
    if (/^0/.test(value)) {
      return { invalidStart: true };
    }

    return null;
  }

  getTypeList(id) {
    debugger
    this.subscription.add(this.userService.getTypeList(id).subscribe((data: any) => {
      this.typeList = data;
      this.typeList.sort((a, b) => {
        return a.name.localeCompare(b.name);
      });
      if(this.currentApplication ?this.currentApplication.response : null ){
        this.applicationSelected = this.currentApplication.response.license_type ;
        this.subTypeList  = this.currentApplication.response.bl_sub_type
                if(!this.subTypeList){
          this.subTypeList = JSON.parse(this.currentApplication.response.sube_types)
        }
        
        this.subTypeList.map(val=>{
          this.selecetedSubList.push(val.sube_type)
        })
      }
      
      else{
        this.applicationSelected = this.typeList[0].id
      }
      this.getSubTypeList(id,this.applicationSelected)

    }));
  }

  getSubTypeList(id,sub_id) {
    let staticSub = [];
    this.subscription.add(this.userService.getSubTypeListId(id,sub_id).subscribe((data: any) => {
      this.subTypeList = data
      this.currentApplication ? this.currentApplication : null
      if(this.currentApplication){
        if(!this.currentApplication.response.bl_sub_type){
          staticSub =   JSON.parse(this.currentApplication.response.sube_types)
    
        }else{
          staticSub =  this.currentApplication.response.bl_sub_type
        }
      }

        if(staticSub){
          staticSub.forEach(val=>{
            this.subTypeList.forEach((item,i)=>{
              if(item.id == val.sube_type ){
                item.calculated_unit = val.calculated_unit;
              this.subTypeList[i].active = true; 
              }
            })
          })
          this.subTypeList.sort((a, b) => {
            return a.name.localeCompare(b.name);
          });
        }
        this.subTypeList.forEach((item)=>{
            if(item.active == true){
              this.data.push(item);
              this.selectedUnit.push(item);
            }
        })
    }));

  }
  redirectProject(){
    window.open(environment.tradeWasteHost + '_blank');
  }
  
}
