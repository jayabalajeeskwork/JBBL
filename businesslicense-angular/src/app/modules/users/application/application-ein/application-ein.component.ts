import { Component, OnDestroy, OnInit,ViewChild,ElementRef,AfterContentChecked} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UsersService } from 'src/app/core/services';
import { Subscription } from 'rxjs';
import * as moment from 'moment';
import { Router } from '@angular/router';
import { ApplicationService } from 'src/app/core/http/users/application.service';
import { settingConfig } from 'src/app/configs';
import { ToastrService } from 'ngx-toastr';
import { environment } from 'src/environments/environment';


@Component({
  selector: 'app-application-ein',
  templateUrl: './application-ein.component.html',
  styleUrls: ['./application-ein.component.css']
})
export class ApplicationEinComponent implements OnInit,OnDestroy,AfterContentChecked {
  private subscription: Subscription = new Subscription();

  constructor(private fb: FormBuilder, private toasterService: ToastrService,public userSerice:UsersService, private router: Router,private applicationService: ApplicationService,) { }
  public einForm : FormGroup;
  public setting_Config=settingConfig;
  public isSubmit = false;
  public einListap_permits= [];
  public einListtw_permits = [];
  public einListap_fire_permits = [];
  public einListap_health_permits  = [];
  public einListcn_permits  = [];
  public ap_selectedIndexs =  [];
  public tw_selectedIndexs =  [];
  public ap_result =  [];
  public cnData = [];
  public cn_result = [];
  public tw_result = [];
  public apData = [];
  public twData = [];
  public fireData = [];
  public fire_result = [];
  public healthData = [];
  public health_result = [];
  public currentApplication:any;
  public activeProjectIndex: number;
  public isTrueSearch = false;
  public isTrue = false;
  public isCheckSave = true;
  public tw = [];
  public cn = [];
  public fr = [];
  public hl = [];
  public firePermitNumber=[];
  public healthPermitNumber=[];
  public tradeWatePermitNumber=[];
  public alaramPermitNumber=[];
  public cannbisPermitNumber=[];
  public fire_permit:any;
  public tradewaste_permit:any;
  public health_permit:any;
  public cannabis_permit:any;
  public alarm_permit:any;
  public isTrueBydefault= true;
  public isEinClickBtn:boolean = false;
  public expiration_date:any;
  public permitForm: FormGroup;
  public maxDate = new Date();
  public minDate = moment(new Date()).add(-50, 'years').toDate();
  @ViewChild('permitModal', { static: false }) permitModal: ElementRef;
  @ViewChild('fireModal', { static: false }) fireModal: ElementRef;
  @ViewChild('healthModal', { static: false }) healthModal: ElementRef;
  @ViewChild('tradewastModal', { static: false }) tradewastModal: ElementRef;
  @ViewChild('alaramModal', { static: false }) alaramModal: ElementRef;
  @ViewChild('cannbisModal', { static: false }) cannbisModal: ElementRef;
  @ViewChild('myInput',{ static: false }) myInput: ElementRef;


 
  ngOnInit() {
    this.formInizatlion();
    this.permitFormInitialize();
    this.currentApplication = this.userSerice.getCurrentApplication();
    this.subscription.add(this.userSerice.checkSaveAndExit().subscribe(data => {
      if (data.isSaveAndExit && data.currentForm == 'ein') {
        this.userSerice.isSaveAndExit.next({ isSaveAndExit: false, currentForm: null });
       
        if(this.tw_result.length == 0){
           this.tw_result = []
        }
        this.onClickContinue(1);
        this.isCheckSave = false
      }
    }));
   
    if(this.currentApplication.response.bl_business_description){
      this.patchValue();
    }
    if(this.isCheckSave == true){
      this.getAssociateList(); 
      
    }
    this.einDocumentList()
            this.einForm.controls.njbrc.setValue('1');
            this.einForm.controls.is_fti_number.setValue(1)


  }
  ngAfterContentChecked(){
    
    if(this.currentApplication){
      if(!this.currentApplication.response.bl_business_description){
        // this.permitModal.nativeElement.click();
      }
    }
 
  }
  getEinValue(){
    if(!this.einForm.controls.ein.value){
this.resetAssociate();
    }
  }
  ngOnDestroy(){
    this.subscription.unsubscribe();
  } 
  
  permitFormInitialize() {
    this.permitForm = this.fb.group({
      fire_permit: ['', []],
      tradewaste_permit: ['', []],
      health_permit: ['', []],
      alarm_permit: ['', []],
      fire_expiration_date: ['', []],
      tradewaste_expiration_date: ['', []],
      health_expiration_date: ['', []],
      alaram_expiration_date: ['', []],
    });
  }
  formInizatlion(){ 
    this.einForm = this.fb.group({
      is_fti_number:['',Validators.required],
      ein:['',Validators.required],
      njbrc:['',Validators.required],
      // njbrc_number:['',Validators.required]
    })
    this.einForm.controls.njbrc.setValue(1);
    this.einForm.controls.is_fti_number.setValue(1)


  }
  einNubmerValidation = false;
  searchEinNumber(){
   

    this.isTrue = true;
    this.isTrueSearch = true;
    if(!this.einForm['controls'].ein.value ){
     this.toasterService.error("Please enter ein number");
     return false;
    }
    this.ap_selectedIndexs =  [];
    this.tw_selectedIndexs =  [];
    this.userSerice.getEin(this.einForm.controls.ein.value)
    this.subscription.add(this.userSerice.getEin({ein:this.einForm.controls.ein.value}).subscribe(data => {
      this.einListap_permits = data.ap_permits
      this.einListap_permits = data.ap_permits.map((arrayElement) => Object.assign({}, arrayElement));
      console.log("before active", this.ap)
      console.log("before active", this.einListap_permits)

      this.einListap_permits.filter((obj) => {
        obj.active = false;
        this.ap.filter(element => {
          if( obj.id == element.id){
            obj.active = true;
            this.apData.push(obj)
          }
        });
        if (obj.application_decision_data && obj.application_decision_data.length > 1) {
          const ap_shortData = obj.application_decision_data.sort((a, b) => {
            var c: any = Number(moment(new Date(a.createdAt)));
            var d: any = Number(moment(new Date(b.createdAt)));
            return d - c;
          });
         
          
          obj.application_decision_data = ap_shortData;
        }
      });
      this.einListap_permits.map(val1=>{
        val1.application_decision_data.forEach((val2,index)=>{
          let exp_date =  val2.expiration_date
          if(index  == 0){
            val1.permitStatus = val2.status
            val1.expiration_date = exp_date;
          }

        })
      })
     
      this.einListtw_permits = data.tw_permits
      this.einListtw_permits = data.tw_permits.map((arrayElement) => Object.assign({}, arrayElement));

      this.einListtw_permits.filter((obj) => {
        obj.active = false;
        this.tw.filter(element => {
          if( obj.id == element.id){
            obj.active = true;
            this.twData.push(obj)
          }
        });
        if (obj.application_decision && obj.application_decision.length > 1) {
          const tw_shortData = obj.application_decision.sort((a, b) => {
            var c: any = Number(moment(new Date(a.createdAt)));
            var d: any = Number(moment(new Date(b.createdAt)));
            return d - c;
          });
         
          obj.application_decision = tw_shortData;
          console.log("sorting permit set",tw_shortData)
        }
      });

      this.einListtw_permits.filter(val1=>{
        if(val1.application_decision){
          val1.application_decision.forEach((val2,index)=>{
            if(index  == 0){
              val1.expiration_date =  val2.expiration_date
              val1.permitStatus = val2.status
            }
           
          })
        }
       
      })
      // this.einListtw_permits.map(val1=>{
      //   val1.application_decision_data.forEach(val2=>{
      //     let exp_date =  val2.expiration_date
      //     val1.expiration_date = exp_date
      //    
      //   })
      // })
      this.einListcn_permits = data.cn_permits
      this.einListcn_permits = data.cn_permits.map((arrayElement) => Object.assign({}, arrayElement));
     
      this.einListcn_permits.filter((obj) => {
        obj.active = false;
        this.cn.filter(element => {
          if( obj.id == element.id){
            obj.active = true;
            this.cnData.push(obj)
          }
        });
        if (obj.cn_decisions && obj.cn_decisions.length > 1) {
          const cn_shortData = obj.cn_decisions.sort((a, b) => {
            var c: any = Number(moment(new Date(a.createdAt)));
            var d: any = Number(moment(new Date(b.createdAt)));
            return d - c;
          });
         
          obj.cn_decisions = cn_shortData;
        }
      });
      this.einListcn_permits.map(val1=>{
        if(val1.cn_decisions){
          val1.cn_decisions.forEach((val2,index)=>{
            let exp_date =  val2.expiration_date
            if(index  == 0){
              val1.expiration_date = exp_date;
              val1.permitStatus = val2.status;
            }

          })
        }
      })
      this.einListap_fire_permits = data.fire_permits
      this.einListap_fire_permits = data.fire_permits.map((arrayElement) => Object.assign({}, arrayElement));
     
      this.einListap_fire_permits.filter((obj) => {
        obj.active = false;
        this.fr.filter(element => {
          if( obj.id == element.id){
            obj.active = true;
            this.fireData.push(obj)
          }
        });
        if (obj.application_decision && obj.application_decision.length > 1) {
          const fp_shortData = obj.application_decision.sort((a, b) => {
            var c: any = Number(moment(new Date(a.createdAt)));
            var d: any = Number(moment(new Date(b.createdAt)));
            return d - c;
          });
         
          obj.application_decision = fp_shortData;
        }
      });
      this.einListap_fire_permits.map(val1=>{
        if(val1.application_decision){
          val1.application_decision.forEach((val2,index)=>{

            let exp_date =  val2.expiration_date;
            if(index  == 0){
              val1.permitStatus = val2.status
              val1.expiration_date = exp_date
            }
            console.log("expdate",exp_date)
          })
        }
      })

      this.einListap_health_permits = data.health_permits
      this.einListap_health_permits = data.health_permits.map((arrayElement) => Object.assign({}, arrayElement));
     
      this.einListap_health_permits.forEach((obj) => {
        obj.active = false;
        this.hl.filter(element => {
          if( obj.id == element.id){
            obj.active = true;
            this.healthData.push(obj)
          }
        });
        if (obj.application_decision && obj.application_decision.length > 1) {
          const tw_shortData = obj.application_decision.sort((a, b) => {
            var c: any = Number(moment(new Date(a.createdAt)));
            var d: any = Number(moment(new Date(b.createdAt)));
            return d - c;
          });
          obj.application_decision = tw_shortData;
        }
      });
      console.log("after void data ",this.einListap_health_permits)
      this.einListap_health_permits.map(val1=>{
        if(val1.application_decision){
          val1.application_decision.forEach((val2,index)=>{
            let exp_date =  val2.expiration_date
            if(index  == 0){
              val1.permitStatus = val2.status
            }
          
            val1.expiration_date = exp_date;
          })
        }
      })
      let isAssociatePermit =  this.einListap_permits.length == 0 && this.einListtw_permits.length == 0 && this.einListcn_permits.length == 0 && this.einListap_fire_permits.length == 0 &&  this.einListap_health_permits.length == 0;
      console.log("value is",this.einListap_permits,this.einNubmerValidation)
        if(isAssociatePermit){
        this.einNubmerValidation = true;
      }
      if(this.einListap_permits.length == 0 && this.einListtw_permits.length == 0 && this.einListap_fire_permits.length == 0 && this.einListap_health_permits.length == 0 && this.einListcn_permits.length == 0 ){
        this.isTrue = false;
        this.isTrueSearch = false;
       
        }else if(this.einListap_permits.length != 0 || this.einListtw_permits.length != 0 || this.einListap_fire_permits.length != 0 || this.einListap_health_permits.length != 0 || this.einListcn_permits.length != 0  ){
        this.isTrue = true;
        this.isTrueSearch = true;
       
    }
    console.log("einFireList",this.einListap_health_permits)
    }));

  }

  addApPermit(item){
    console.log("before push",this.ap_result)
    this.apData.push(item)
      this.ap_result = this.apData.reduce((unique, o) => {
        if(!unique.some(obj => obj.id === o.id)) {
          unique.push(o);
        }
        return unique;
    },[]);
    console.log("after push",this.ap_result)

  }
  
  public setRowAp(item) { 
    
    this.einListap_permits.forEach(value=>{
      if(item.id == value.id)
        value.active = true
    }) 
   }
 deleteAp(item){
    this.einListap_permits.forEach(element=>{
      if(item.id == element.id){
        element.active = false;
        this.ap_result = this.ap_result.filter(val=>val.id != element.id);
        }
    }) 
    console.log("delete ap",this.ap_result)
  }
  isTrues = false;
  ap = [];
  getAssociateList(){
   
          this.subscription.add(this.userSerice.associateList(this.currentApplication.response.id).subscribe(data => {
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
              item.expiration_date =  exp_date ? exp_date.application_decision[0].expiration_date : null ;
              item.permitStatus =  exp_date ? exp_date.application_decision[0].status : null ;
              console.log("permit status",)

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
              item.permit_number  = exp_date ? exp_date.permit_number : null
              item.expiration_date =  exp_date ? exp_date.cn_decisions[0].expiration_date : null          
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
              item.permit_number  = exp_date ? exp_date.permit_number : null
              item.expiration_date =  exp_date ? exp_date.application_decision[0].expiration_date : null             });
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
              item.permit_number  = exp_date ? exp_date.permit_number : null
              item.expiration_date =  exp_date ? exp_date.application_decision[0].expiration_date : null             });
          }
          if(this.einListap_permits.length == 0 && this.einListtw_permits.length == 0 && this.einListap_fire_permits.length == 0 && this.einListap_health_permits.length == 0 && this.einListcn_permits.length == 0 ){
          this.isTrue = false;
          // this.isTrueSearch = false;
         
          }else if(this.einListap_permits.length != 0 || this.einListtw_permits.length != 0 || this.einListap_fire_permits.length != 0 || this.einListap_health_permits.length != 0 || this.einListcn_permits.length != 0  ){
          this.isTrue = true;
          // this.isTrueSearch = true;
         
      }
      this.ap =  this.einListap_permits.filter(item =>item.active == true)
      this.cn =  this.einListcn_permits.filter(item =>item.active == true)
      this.tw =  this.einListtw_permits.filter(item =>item.active == true)
      this.fr =  this.einListap_fire_permits.filter(item =>item.active == true)
      this.hl =  this.einListap_health_permits.filter(item =>item.active == true)
  
      if(  this.ap.length || this.cn.length || this.tw.length || this.fr.length || this.hl.length ){
        this.isTrues = true;
        // this.isTrueSearch = true;
      }
        
      }));

      if(this.currentApplication.response.bl_business_description.ein && this.isTrueBydefault){
        this.searchEinNumber();
      }
  }

  addTwPermit(item){
    this.twData.push(item)
      this.tw_result = this.twData.reduce((unique, o) => {
        if(!unique.some(obj => obj.id === o.id)) {
          unique.push(o);
        }
        return unique;
    },[]);
  }
  
  public setRowTw(item) { 
        this.einListtw_permits.forEach(value=>{
      if(item.id == value.id)
        value.active = true
    }) 
   }
 deleteTw(item){
      
    this.einListtw_permits.forEach(val=>{
      if(item.id == val.id){
        val.active = false;
        this.tw_result = this.tw_result.filter(element=>element.id != val.id)
        }
    })       
  }

  addCnPermit(item){
    this.cnData.push(item)
      this.cn_result = this.cnData.reduce((unique, o) => {
        if(!unique.some(obj => obj.id === o.id)) {
          unique.push(o);
        }
        return unique;
    },[]);
  }
  
  public setRowCn(item) { 
    this.einListcn_permits.forEach(value=>{
      if(item.id == value.id)
        value.active = true
    }) 
   }
 deleteCn(item,index){
  console.log("before cn data ==",this.cn_result)

  this.einListcn_permits.forEach(element=>{
    if(item.id == element.id){
      element.active = false;
      this.cn_result = this.cn_result.filter(val=>element.id != val.id)
    }
   })    
   console.log("cn data ==",this.cn_result)
  }
  addfirePermit(item){
    this.fireData.push(item)

      this.fire_result = this.fireData.reduce((unique, o) => {
       
        if(!unique.some(obj => obj.id === o.id)) {
          unique.push(o);
        }
        return unique;
    },[]);
  }
  
  public setRowFire(item) { 
    
    this.einListap_fire_permits.forEach(value=>{
      if(item.id == value.id)
        value.active = true
    }) 
   }
 deleteFire(item,index){
    this.einListap_fire_permits.forEach(element=>{
      if(  item.id == element.id){
        element.active = false;
        this.fire_result =  this.fire_result.filter(val=>val.id != element.id)
      }
    })         
  }

  addHealthPermit(item){
    this.healthData.push(item)
      this.health_result = this.healthData.reduce((unique, o) => {
        if(!unique.some(obj => obj.id === o.id)) {
          unique.push(o);
        }
        return unique;
    },[]);
  }
  
  public setRowHealth(item) { 
    
    this.einListap_health_permits.forEach(value=>{
      if(item.id == value.id)
        value.active = true
    }) 
   }
 deleteHealth(item,index){
    this.einListap_health_permits.forEach(element => {
      if(  item.id == element.id){
        element.active = false; 
        this.health_result = this.health_result.filter(val=>val.id != element.id)
        }
    });         
  }

    goToPrevious() {
      this.router.navigate(['user/application/location']);
    }

    associatePermit(){
      let payload= {
         application_id:this.currentApplication.response.id,
         ap_permits:this.ap_result,   
         tw_permits:this.tw_result,
         cn_permits:this.cn_result,
         fire_permits:this.fire_result,
         health_permits:this.health_result
      }
     
      // this.subscription.add(
        this.userSerice.associatePermit(payload).subscribe((data) => {
          // this.permitModal.nativeElement.click();

          // this.subscription.unsubscribe();
        })
      // );
    }
    isAssociatePermit:any;
    onClickContinue(isSaveAndExit){
    
     let associatePermit = this.ap_result.length == 0 && this.tw_result.length == 0 && this.cn_result.length == 0 && this.fire_result.length == 0 &&  this.health_result.length == 0
     if(this.einForm.controls.njbrc.value == 2){
      return true;
     }
     this.isAssociatePermit =  this.einListap_permits.length > 0 || this.einListtw_permits.length > 0 || this.einListcn_permits.length > 0 || this.einListap_fire_permits.length > 0 ||  this.einListap_health_permits.length > 0;
     let avlDataassociatePermit = this.ap_result.length > 0 || this.tw_result.length > 0 || this.cn_result.length > 0 || this.fire_result.length > 0 ||  this.health_result.length > 0

    if(this.isAssociatePermit){
      this.isAssociatePermit  = true;
    }
    if(avlDataassociatePermit){
      this.isAssociatePermit  = false;
    }
    //  if(this.isAssociatePermit){
    //   this.toasterService.error("Please add at least one permit");
    //   return;
    // }
   
      if (this.einForm.invalid   ) {
        this.isSubmit = true;
        console.log("value is ====>,",associatePermit)
        return false;
        // this.permitModal.nativeElement.click();
        
      }else{
        const payload = new FormData();
        payload.append('tab', '6');
        payload.append('application_id', this.currentApplication.response.id);
        payload.append('ein', this.einForm.controls.ein.value);
        payload.append('is_fti_number', this.einForm.controls.is_fti_number.value);
        payload.append('njbrc', this.einForm.controls.njbrc.value);
        // payload.append('njbrc_number', this.einForm.controls.njbrc_number.value);
      this.applicationService.callApplicationAPI(payload).subscribe((data) => {
        this.isSubmit = false;
        this.einNubmerValidation = false;

        this.associatePermit();
        if (isSaveAndExit == 1) {
          this.router.navigate(['user/index']);
        } else if (isSaveAndExit == 2) {
          this.userSerice.setCurrentApplication(data);
          this.applicationService.applicationData.next(data);
          this.router.navigate(['user/application/applicant']);
        }
        else if (isSaveAndExit == 3) {
          this.userSerice.setCurrentApplication(data);
          this.applicationService.applicationData.next(data);
        }
        // this.subscription.unsubscribe();
      })
      }
    }

    patchValue(){
      console.log("this.currentApplication.response.bl_business_description.ein",this.currentApplication.response.bl_business_description.ein)
     
      this.einForm.patchValue({
        is_fti_number: this.currentApplication.response.bl_business_description.is_fti_number,
        ein: this.currentApplication.response.bl_business_description.ein,
        njbrc: this.currentApplication.response.bl_business_description.njbrc,
        // njbrc_number: this.currentApplication.response.bl_business_description.njbrc_number

      })
    }

    resetAssociate(){
      this.isTrueBydefault = false;
      let payload = {
         application_id:this.currentApplication.response.id
      }
       this.subscription.add(this.userSerice.resetAssociate(payload).subscribe(data => {
       this.einListap_permits= [];
        this.einListtw_permits = [];
        this.einListap_fire_permits = [];
        this.einListap_health_permits  = [];
        this.einListcn_permits  = []; 
        this.ap_result= [];
        this.fire_result = [];
        this.health_result = [];
        this.cn_result  = [];
        this.tw_result  = []; 
        this.isTrue = true;
        this.isTrues = false;
        this.isTrueSearch = false;
        this.einNubmerValidation = false;
        this.getAssociateList();
        this.einForm.controls.ein.setValue('')     
       }))
    }

    selectNjbrc(event){
      if(event.target.value == 2){;
        // this.einForm.controls.njbrc_number.setValue('000000000');
        // this.einForm.get('njbrc_document').clearValidators();
        // this.einForm.get('njbrc_document').setErrors(null);
      }else if(event.target.value == 1){
        // this.einForm.controls.njbrc_number.setValue(null);
        // if(!this.ngbrc){
        //   this.einForm.get('njbrc_document').setValidators(Validators.required);
        //   this.einForm.get('njbrc_document').setErrors({required: true});
        // }
       
      }
    }
    uploadDocument(event,type){
      const payload = new FormData();
if(type == 1){
  if(this.permitForm.value.fire_permit){
    payload.append('title',this.permitForm.value.fire_permit);
  }
  if(this.permitForm.value.fire_expiration_date){
    const dateObject = new Date(this.permitForm.value.fire_expiration_date);
    const isoString = dateObject.toISOString();
    payload.append('expiration_date', isoString);
  }
  
  this.fireModal.nativeElement.click();
}else if(type == 2){
  if(this.permitForm.value.tradewaste_permit){
    payload.append('title',this.permitForm.value.tradewaste_permit);
  }
  if(this.permitForm.value.tradewaste_permit){
    const dateObject = new Date(this.permitForm.value.tradewaste_expiration_date);
    const isoString = dateObject.toISOString();
    payload.append('expiration_date', isoString);
  }
 
  this.tradewastModal.nativeElement.click();
}else if(type == 3){
  if(this.permitForm.value.health_permit){
    payload.append('title',this.permitForm.value.health_permit);
  }
  if(this.permitForm.value.health_expiration_date){
    const dateObject = new Date(this.permitForm.value.health_expiration_date);
    const isoString = dateObject.toISOString();
    payload.append('expiration_date', isoString);
  }
 
  this.healthModal.nativeElement.click();
}else if(type == 4){
  if(this.permitForm.value.alarm_permit){
    payload.append('title',this.permitForm.value.alarm_permit);

  }
  if(this.permitForm.value.alarm_permit){
    const dateObject = new Date(this.permitForm.value.alaram_expiration_date);
    const isoString = dateObject.toISOString();
    payload.append('expiration_date', isoString);
  }
  this.alaramModal.nativeElement.click();
}else if(type == 5){
  payload.append('title',this.cannabis_permit);
  this.cannbisModal.nativeElement.click();
}
      let doc = event.target.files[0];
      if(doc != undefined){
        payload.append('type',type);
        payload.append('document',doc);
        payload.append('application_id',this.currentApplication.response.id);
  
        this.subscription.add(this.userSerice.einDocumentUpload(payload).subscribe((data) => {
          this.einDocumentList();
        }));
      }
      

    }
    public einDocumentLists = [];
    einDocumentList(){
      this.subscription.add(this.userSerice.einDocumentList(this.currentApplication.response.id).subscribe((data) => {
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
        this.patchPermitNumber();
      }));
    }

    patchPermitNumber(){
      console.log("data is ===>",this.fire_permit)

      this.permitForm.patchValue({
        fire_permit :this.fire_permit && this.fire_permit.title,
        fire_expiration_date: this.fire_permit && this.fire_permit.expiration_date ?new Date(this.fire_permit.expiration_date):null,

        tradewaste_permit : this.tradewaste_permit && this.tradewaste_permit.title,
        tradewaste_expiration_date: this.tradewaste_permit &&  this.tradewaste_permit.expiration_date ?new Date(this.tradewaste_permit.expiration_date):null,

        health_permit : this.health_permit && this.health_permit.title,
        health_expiration_date: this.health_permit && this.health_permit.expiration_date ?new Date(this.health_permit.expiration_date):null,

        
        alarm_permit : this.alarm_permit && this.alarm_permit.title,
        alaram_expiration_date: this.alarm_permit && this.alarm_permit.expiration_date ?new Date(this.alarm_permit.expiration_date):null
        
      })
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

   
    deleteDocument(id){
      let payload = {
        'application_id':this.currentApplication.response.id,
        id:id
      }

      this.userSerice.einDeleteDocument(payload).subscribe(()=>{
       this.einDocumentList();
    
      })
    }

    openDocument(name){
      if(name){
        window.open( environment.imageBasePath + name, '_blank');
      }
    }
    redirectProject(){
      window.open( environment.tradeWasteHost +  '_blank');

    }


    isEin(){
this.isEinClickBtn = true;
this.resetAssociate();
    }
 
}
