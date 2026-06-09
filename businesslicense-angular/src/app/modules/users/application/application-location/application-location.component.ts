import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { settingConfig } from 'src/app/configs/settings.config';
import { ApplicationService } from 'src/app/core/http/users/application.service';
import { UsersService } from 'src/app/core/services';
declare var google;
@Component({
  selector: 'app-application-location',
  templateUrl: './application-location.component.html',
  styleUrls: ['./application-location.component.css']
})


export class ApplicationLocationComponent implements OnInit, OnDestroy {
  geocoder = new google.maps.Geocoder();

  public settingConfig = settingConfig;
  public locationForm: FormGroup;
  public isSubmit = false;
  public currentApplication : any = null;
  public selectedCity = '';
  public selectedAddressId = '';
  public addressList = [];
  public showDropDown = false;
  public address: any;
  public googleAddressShow = false;
  public zoningCity: any;
  public city_id:any;
  public locationDoc: any;
  public document_type = true;
  public zipCodeLists = [];
  private subscription: Subscription = new Subscription();
 google: any;
 color ='colorSet.next()'

  constructor(private fb: FormBuilder, private applicationService: ApplicationService, private router: Router, private userService: UsersService, private toasterService: ToastrService) { }

  ngOnInit() {

    this.selectedCity = this.userService.getSelectedCity();
    // this.city_id = localStorage.getItem(JSON.parse('TypesData').city_id);
    this.getCityListForZoning();
    this.locationFormInitialize();
   
    this.currentApplication = this.userService.getCurrentApplication();
    this.selectedCity = this.selectedCity ? this.selectedCity : this.currentApplication.response.city_id
    // console.log("City_Id is ===>",  this.selectedCity,this.currentApplication.response.city_id )

    this.locationDocCheck();
    if (this.currentApplication.response['location_type']) {
      this.patchFormValue();
      if (this.currentApplication.response['google_address']) {
        this.googleAddressShow = true;
        this.locationForm.get('address').clearValidators();
        this.locationForm.get('address').setErrors(null);
        this.locationForm.get('google_address').setValidators(Validators.required);
        this.locationForm.get('google_address').setErrors({required: true});
      } else {
        this.googleAddressShow = false;
        this.locationForm.get('google_address').clearValidators();
        this.locationForm.get('google_address').setErrors(null);
        // this.locationForm.get('address').setValidators(Validators.required);
        // this.locationForm.get('address').setErrors({required: true});
      }
    }
    this.subscription.add(this.userService.checkSaveAndExit().subscribe(data => {
      if (data.isSaveAndExit && data.currentForm == 'location') {
        this.userService.isSaveAndExit.next({ isSaveAndExit: false, currentForm: null });
        this.onClickContinue(1);
      }
    }));
    if(this.currentApplication.response.address_id){
      this.googleAddressShow = false;
    }
    if(this.locationForm.controls.location_type.value == 1 || this.locationForm.controls.location_type.value == 2 ){
      this.locationForm.get('google_address').clearValidators();
      this.locationForm.get('google_address').setErrors(null);
    }
    this.lat = this.currentApplication.response.latitude;
    this.lng = this.currentApplication.response.longitude;
    this.addressCityName = this.currentApplication.response.addressCityName;
    this.color = 'colorSet.next()';
    if(this.selectedCity){
      this.zipCodeList(this.selectedCity)
    }
  }
  


  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  getCityListForZoning() {
    this.subscription.add(this.userService.getCityList().subscribe(data => {
      data.forEach((cityObj) => {
        if(cityObj.id == (this.selectedCity ? this.selectedCity : this.currentApplication.response.city_id)) {
          this.zoningCity = cityObj;
        }
      })
    }));
  }

  locationFormInitialize() {
    this.locationForm = this.fb.group({
      location_type: ['', [Validators.required]],
      address: ['', ],
      // document:[''],
      postal_address:[''],
      zip_code_business:[''],
      terminal:[''],
      gate:[''],
      airport_address:[''],
      // [Validators.required]
      // zoning_designation: [],
      google_address: ['']
    });
  }
  doc:any;
  addressCityName:any;
  patchFormValue() {
     for (let i = 0; i < this.currentApplication.response.application_document.length; i++) {
      const element = this.currentApplication.response.application_document[i];
      if(element.document_type == 1){
         this.doc = element.document
      }
      
     }
 
    this.locationForm.patchValue({
      location_type: this.currentApplication.response['location_type'],
      address: this.currentApplication.response['address'],
      zoning_designation: this.currentApplication.response['zoning_designation'],
      google_address: this.currentApplication.response['google_address'] == 'null' ? null : this.currentApplication.response['google_address'],
      postal_address: this.currentApplication.response['postal_address'],
      zip_code_business: this.currentApplication.response['business_zip_code'],
      gate: this.currentApplication.response['gate'],
      terminal:this.currentApplication.response['terminal'],
      document:this.doc,
      airport_address:this.currentApplication.response['airtport_address'],
    });
    this.selectedAddressId = this.currentApplication.response.address_id;
  }

  goToPrevious() {
    this.router.navigate(['user/application/types']);
  }

  searchAddress() {
    let search_string = this.locationForm.get("address").value;
    this.subscription.add(this.applicationService.searchAddress({ search_string, admin_id: this.selectedCity ? this.selectedCity : this.currentApplication.response.city_id }).subscribe(data => {
      this.showDropDown = true;
      this.addressList = data;
    }));
  }

  selectAddress(item) {
    console.log("lat val ===>",item.property_location)
    this.getLatLong(item.property_location);
    // if (value.lat) {
     
    // }
    // 
    this.googleAddressShow = false;
    
    this.locationForm.get('google_address').setValue('');
    this.locationForm.get('google_address').clearValidators();
    this.locationForm.get('google_address').setErrors(null);
    this.locationForm.get('address').setValidators(Validators.required);
    this.locationForm.get('address').setErrors({required: true});
    // 
    this.showDropDown = false;
    this.selectedAddressId = item.id;
    this.address = item.property_location
    // 
    this.locationForm.patchValue({
      address: item.property_location + ' ' + '[SBL - ' + (item.sbl ? item.sbl : '') + "] " + '[QUAL - ' + ((item.qual == "NULL" || (!item.qual)) ? 'REGULAR' : item.qual) + ']'
    });
  }
    lat:any
    lng:any
  getLatLong(addressforLatLong){
    this.geocoder.geocode({ address: addressforLatLong }, (results, status) => {
      if (status === google.maps.GeocoderStatus.OK) {
        const location = results[0].geometry.location;
        var latitude = location.lat();
        var longitude = location.lng();
        console.log(`Latitude: ${latitude}, Longitude: ${longitude}`);
      } else {
        console.log(`Geocoding failed: ${status}`);
      }
      console.log(`Latitude: ${latitude}, Longitude: ${longitude}`);
    this.cityName(latitude  ,longitude)
    this.lat = latitude;
    this.lng = longitude;
    });
  }

  cityName(lat,lng){
    let apiKey = 'AIzaSyAkq7DnUBTkddWXddoHAX02Srw6570ktx8'
    fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`)
  .then((response) => response.json())
  .then((data) =>{
    const city = data.results[0].address_components.find(component => component.types.includes('locality')).long_name;
  console.log("city name is ",city); 
  this.addressCityName = city  
})  
  }

  

  selectAirport(eve){
     let val = eve.target.value
     debugger;
     if(val == 1){
       let airportAddress = localStorage.getItem('airportAddress')
       if(airportAddress){
         this.locationForm.controls.airport_address.setValue(airportAddress); 
         this.getLatLong(airportAddress)
        }
        if(this.currentApplication.response.airtport_address){
          // this.locationForm.controls.airport_address.setValue(this.currentApplication.response.airtport_address); 
          this.locationForm.controls.airport_address.setValue(airportAddress); 
        }
        // 
      
      this.locationForm.controls.postal_address.clearValidators();
      this.locationForm.controls.postal_address.setErrors(null); 

      this.locationForm.controls.zip_code_business.clearValidators();
      this.locationForm.controls.zip_code_business.setErrors(null); 
       this.locationForm.controls.terminal.setValidators(Validators.required)
      //  this.locationForm.controls.terminal.setErrors({required: true})
       this.locationForm.controls.gate.setValidators(Validators.required)
       this.locationForm.get('google_address').clearValidators();
       this.locationForm.get('google_address').setErrors(null);
       this.locationForm.get('address').setValue(null);
       this.locationForm.get('google_address').setValue(null);
      //  
      //  
      //  
     }else if(val == 2) {
      this.locationForm.controls.terminal.clearValidators();
      this.locationForm.controls.terminal.setErrors(null);
      this.locationForm.controls.gate.clearValidators();
      this.locationForm.controls.gate.setErrors(null); 
      this.locationForm.controls.postal_address.setValidators(Validators.required)
      this.locationForm.controls.zip_code_business.setValidators(Validators.required)
      this.locationForm.get('address').setValue(null);
      this.locationForm.get('google_address').setValue(null);
      this.locationForm.get('airport_address').setValue(null);

      // 
      // 
      // 

      // this.locationForm.get('address').setValue(null);
      // this.locationForm.get('address').setValue(null);

      // this.locationForm.controls.document.setValidators(Validators.required)
      // this.locationForm.controls.document.setErrors({required: true})   
     }
  }

  onClickContinue(isSaveAndExit) {
    const formData = new FormData();
    debugger
    if (this.currentApplication && this.currentApplication.response && this.currentApplication.response.status == 4) {
      this.router.navigate(['user/application/ein']);
    } else {
      let payload : Object;
      this.isSubmit = true;
      
      if (this.locationForm.invalid) {
        return false;
      }

      if ((!this.selectedAddressId || this.selectedAddressId == '') && !this.googleAddressShow && this.locationForm.controls.location_type.value == 2) {
        // 
        this.toasterService.error("Please select address");
        return false;
      }
      if(this.currentApplication.response.id){
        formData.append('application_id',this.currentApplication.response.id)
      }
      
      // if(this.currentApplication.response.id){
      //   formData.append('application_id',this.currentApplication.response.id)
      // }

      if (this.currentApplication.response['location_type']) {
        // let tab = String(this.settingConfig.applicationTab[0].value)
        
      
         formData.append('tab', '3');
         if( this.currentApplication.response.address_id || this.selectedAddressId  ){
          formData.append('address_id', this.selectedAddressId ? this.selectedAddressId :'0');
        }
        if(this.addressCityName){
          formData.append('latitude',this.lat),
          formData.append('longitude', this.lng),
          formData.append('addressCityName', this.addressCityName),
          formData.append('color',this.color)
        }
        
        //  
        //  if(this.locationForm.value.address){
           formData.append('address', this.locationForm.value.address ? this.locationForm.value.address : null);
        //  }
        //  if(this.locationForm.value.google_address){
           formData.append('google_address', this.locationForm.value.google_address ? this.locationForm.value.google_address : null);
        //  }
         formData.append('zoning_designation', this.locationForm.value.zoning_designation);
         if(this.currentApplication.response.permit_number){
          formData.append('permit_number',this.currentApplication.response.permit_number)
         }
         formData.append('location_type', String(this.locationForm.value.location_type)),
         formData.append('license_type', this.currentApplication.response.license_type),
        // formData.append('sube_types',JSON.stringify(this.currentApplication.response.bl_sub_type))
         formData.append('standar_license', this.currentApplication.response.standar_license),
         formData.append('city_id', this.currentApplication.response.city_id ? this.currentApplication.response.city_id : this.selectedCity ),
         formData.append('license_no',this.currentApplication.response.license_no),
        //  formData.append('is_business_license',this.currentApplication.response.is_business_license),
        //  formData.append('document',this.locationDoc)
         formData.append('postal_address', this.locationForm.value.postal_address)
         formData.append('gate',this.locationForm.value.gate)
         if(this.locationForm.value.zip_code_business){
           formData.append('business_zip_code',this.locationForm.value.zip_code_business)
         }
         formData.append('terminal',this.locationForm.value.terminal)
        //  if(this.locationForm.value.airport_address){
           formData.append('airtport_address', this.locationForm.value.airport_address)
        //  }
      } else {
        // 
        // let tab = String(this.settingConfig.applicationTab[0].value)
        // 
        formData.append('tab','3'),
        formData.append('license_type', this.currentApplication.response.license_type),
        formData.append('sube_types',JSON.stringify(this.currentApplication.response.sube_types))
        if(this.addressCityName){
          formData.append('latitude',this.lat),
          formData.append('longitude', this.lng),
          formData.append('addressCityName', this.addressCityName),
          formData.append('color',this.color)
        }
        formData.append('standar_license', this.currentApplication.response.standar_license),
        formData.append('license_no',this.currentApplication.response.license_no),
        formData.append('type',this.currentApplication.response.type);
        if(this.currentApplication.response.permit_number){
          formData.append('permit_number',this.currentApplication.response.permit_number)
         }
         formData.append('city_id', this.currentApplication.response.city_id ? this.currentApplication.response.city_id : this.selectedCity ),
        // formData.append('is_business_license',this.currentApplication.response.is_business_license),
        formData.append('location_type',this.locationForm.value.location_type);
        formData.append('njbrc_number',this.currentApplication.response.njbrc_number);
        formData.append('ein',this.currentApplication.response.ein);

        // if(this.locationForm.value.address){
          formData.append('address', this.locationForm.value.address ? this.locationForm.value.address : null);
        // }
        // if(this.locationForm.value.google_address){
          formData.append( 'google_address',this.locationForm.value.google_address);
        // }
        formData.append( 'zoning_designation', this.locationForm.value.zoning_designation)
        // formData.append('document',this.locationDoc)
        formData.append('address_id', this.selectedAddressId ? this.selectedAddressId :'0');
        formData.append('postal_address', this.locationForm.value.postal_address);
        if(this.locationForm.value.zip_code_business){
          formData.append('business_zip_code', this.locationForm.value.zip_code_business)
        }
        // if(this.locationForm.value.airport_address){
          formData.append('airtport_address', this.locationForm.value.airport_address)
        // }
        formData.append('gate',this.locationForm.value.gate)
        formData.append('terminal',this.locationForm.value.terminal)
      }

      this.subscription.add(this.applicationService.callApplicationAPI(formData).subscribe((data) => {
        this.isSubmit = false;
        if (isSaveAndExit == 1) {
          this.router.navigate(['user/index']);
        } else if (isSaveAndExit == 2){
          this.userService.setCurrentApplication(data);
          this.applicationService.applicationData.next(data);
          this.router.navigate(['user/application/ein']);
        } else if (isSaveAndExit == 3) {
          this.userService.setCurrentApplication(data);
          this.applicationService.applicationData.next(data);
        }
        // this.subscription.unsubscribe();
      })
      );
    }
  }

  showSearchAddress() {
    this.showDropDown = false;
    if(this.locationForm.get('address')) {
      this.locationForm.get('address').setValue(null);
    }
    this.googleAddressShow = !this.googleAddressShow;
    if (this.googleAddressShow) {
      this.locationForm.get('address').clearValidators();
      this.locationForm.get('address').setErrors(null);
      this.locationForm.get('google_address').setValidators(Validators.required);
      this.locationForm.get('google_address').setErrors({required: true});
    } else {
      this.locationForm.get('google_address').clearValidators();
      this.locationForm.get('google_address').setErrors(null);
      this.locationForm.get('address').setValidators(Validators.required);
      this.locationForm.get('address').setErrors({required: true});
    }
    // 
    // 
    // 
  }

  googleAddress(event) {
    this.locationForm.get('google_address').setValue(event.formatted_address);
    console.log("google address=>",event.formatted_address)
    this.getLatLong(event.formatted_address);
    this.locationForm.get('address').setValue('');
    this.selectedAddressId = null;
  }

  openZoningLink() {
    window.open(this.zoningCity['zoning_map_link'], '_blank');
  }
  uploadFiles(event, value) {
    // 
    if (value == 1) {
      this.locationDoc = event.target.files[0];
      this.locationForm.controls.document.setValue(this.locationDoc.name);
    }
  }
  removeUploadedFile() {
      this.locationDoc = null;
      this.locationForm.controls.document.setValue(null);
  }
  getApplicationById() {
    this.subscription.add(this.userService.getApplicationById(this.currentApplication.response.id).subscribe(data => {
      this.currentApplication = data;
      this.userService.setCurrentApplication({response:this.currentApplication});
      
      this.currentApplication = this.userService.getCurrentApplication();
      // 
     
    }));
  }
  deleteDocument(id){
    let paylaod = {
      "application_id":this.currentApplication.response.id,
      "document_id":id
    }
    this.document_type = true
    this.userService.deleteDocument(paylaod).subscribe(()=>{
      this.getApplicationById()

    })
  }

  locationDocCheck(){
    if( this.currentApplication.response.application_document){
      this.currentApplication.response.application_document.map(ele=>{
        if( ele.document_type == 1){
          this.document_type = false
          // 
        }
      })
    }
   
  }


  zipCodeList(city_id){
    this.subscription.add(this.userService.zipCodeList(city_id).subscribe(data => {
      this.zipCodeLists =data;
    }));
  }


}
