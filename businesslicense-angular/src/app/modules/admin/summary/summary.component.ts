import { Component, OnInit,ElementRef,ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AdminService } from 'src/app/core/services/admin/admin.service';
import { AuthenticationService } from 'src/app/core/authentication/authentication.service';
@Component({
  selector: 'app-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.css']
})
export class SummaryComponent implements OnInit {
  @ViewChild('selectMonths', { static: false }) selectMonths: ElementRef;
  @ViewChild('selectTypes', { static: true }) selectTypes: ElementRef;
  @ViewChild('selectSubType', { static: false }) selectSubType: ElementRef;
  @ViewChild('selectZipCodes', { static: false }) selectZipCodes: ElementRef;

  public typeList = [];
  public SUbTypeList = [];
  public paymentDetail;
  public filterType = 1;
  public totalAmount;
  public bsRangeValue = [];
  public zipCodeList =  [];
  public pagination = {
    page: 1,
    limit: 10,
    totalDocuments: 0,
  };
  public paymentObject = {
    type_id:null,
    subtype_id:null,
    paid: null,
    unpaid: null,
    from: null,
    to: null,
    search_query: null,
    airtport_address:null,
    page: null,
    zip_code:null,
    limit: 10,
    totalDocuments: 0
  }
  public currentUser;
  maxDate = new Date();
  minDate = new Date();
  private subscription: Subscription = new Subscription();
  constructor(private router: Router, private authenticationService: AuthenticationService, private adminService: AdminService, private toasterService: ToastrService, private fb: FormBuilder) { }

  ngOnInit() {
    this.subscription.add(this.authenticationService.getUserInfo().subscribe(user => {
      this.currentUser = user ? user : null;
    }));
    this.paymentList();
    this.getTypesList();
    this.zipCodeLists();

  }
  paymentList() {
    this.adminService.getPaymentDetail({}).subscribe(data => {
      this.pagination.page = data.pagination.page;
      this.pagination.limit = data.pagination.limit;
      this.pagination.totalDocuments = data.pagination.totalDocuments;
      this.paymentDetail = data.response;
      this.totalAmount = data.pagination.totalAmount;
    })
  }
 

  getDetail(type) {
    if (type == '2') {
      this.filterType = type;
      this.paymentObject.paid = 1;
      this.paymentObject.unpaid = null;
    } else if (type == '3') {
      this.filterType = type;
      this.paymentObject.unpaid = 1;
      this.paymentObject.paid = null;
    } else {
      this.filterType = type;
      this.paymentObject.unpaid = null;
      this.paymentObject.paid = null;
    }
    this.getPaymentList();
  }
  paginate(page) {
    this.paymentDetail = [];
    this.pagination['page'] = page;
    this.paymentObject.page = page;
    this.getPaymentList();
  }
  keyup(string) {
    if(!string)string = null
    this.paymentObject.search_query = string;
    this.paymentObject.page = this.pagination['page'];
    this.getPaymentList();
  }
  export() {
    let url = environment.host + "api/admin/export-payment-history/Excel?";
    let type_id = this.paymentObject.type_id;
    let subtype_id = this.paymentObject.subtype_id;
    let city_id = this.currentUser.id;
    let role = this.currentUser.role;
    let paid = this.paymentObject.paid;
    let unpaid = this.paymentObject.unpaid;
    let from = this.paymentObject.from;
    let to = this.paymentObject.to;
    let search_query = this.paymentObject.search_query;
    let page = this.paymentObject.page;
    let zip_code = this.paymentObject.zip_code;
    let airtport_address = this.paymentObject.airtport_address;
      // console.log("url is", zip_code + 'airtport_address=' + airtport_address)
      // return;
    window.open(url + '&' + 'city_id=' + city_id + '&' + 'type_id=' + type_id + '&' + 'zip_code=' + zip_code + '&'  + 'airtport_address=' + airtport_address + '&' + 'subtype_id=' + subtype_id + '&' + 'role=' + role + '&' + 'paid=' + paid + '&' + 'unpaid=' + unpaid + '&' + 'from=' + from + '&' + 'to=' + to + '&' + 'search_query=' + search_query + '&' + 'page=' + page);
  }
  getPaymentList() {
    this.adminService.getPaymentDetail(this.paymentObject).subscribe(data => {
      this.pagination.page = data.pagination.page;
      this.pagination.limit = data.pagination.limit;
      this.pagination.totalDocuments = data.pagination.totalDocuments;
      this.paymentDetail = data.response;
      this.totalAmount = data.pagination.totalAmount;
    })
  }
  handleDateRange(event) {
    if(event == null ){
      event = [];
    }
    if (event.length > 0  ) {
    this.paymentObject.from = new Date(event[0].getFullYear(), event[0].getMonth(), event[0].getDate(), event[0].getHours(), event[0].getMinutes() - event[0].getTimezoneOffset()).toISOString();
    this.paymentObject.to = new Date(event[1].getFullYear(), event[1].getMonth(), event[1].getDate(), event[1].getHours(), event[1].getMinutes() - event[1].getTimezoneOffset()).toISOString();
    this.getPaymentList();
    }
  }
  goToDasboard() {
    // this.router.navigate(['admin/index'], { queryParams: { type: 1 } });
    this.router.navigate(['admin/dasboard'])

  }
  openRecept(name){
    if(!name)return
    window.open(name)

  }

  getTypesList() {
    this.adminService.getTypesList().subscribe(data => {
  
       this.typeList = data
    })
  }
zipCodeLists() {
    this.adminService.zipCodeLists().subscribe(data => {
      this.zipCodeList = data;
      if(this.currentUser.airport_address){
        this.zipCodeList.unshift({zipcode:'Airport Address'})
      }
    })
  }
  selectZipCode(zipCode){
    if(zipCode == 'null'){
      this.paymentObject.zip_code = zipCode;
      this.paymentObject.airtport_address = null;
      this.getPaymentList();
    } else if(zipCode == 'Airport Address'){
      this.paymentObject.airtport_address = this.currentUser.airport_address;
      this.paymentObject.zip_code = null;
      this.getPaymentList();  
    }else{
      this.paymentObject.zip_code = zipCode;
      this.paymentObject.airtport_address = null;
      this.getPaymentList();
    }
    
  }
  selectType(id){
    if(id == 'null'){
      this.paymentObject.type_id = id
      this.paymentObject.subtype_id = null
      this.getPaymentList();
      this.SUbTypeList = [];
      return false;
    }
   else if(id){
     this.getSubTypeList(id)
     this.paymentObject.type_id = id
     this.getPaymentList();
   }
  }
  selectSubTypeType(SubType_id){
    if(SubType_id == 'null'){
      this.paymentObject.subtype_id = null
      this.getPaymentList();
      return false;
    }
   else if(SubType_id){
     this.paymentObject.subtype_id = SubType_id
     this.getPaymentList();
   }
  }

  getSubTypeList(id) {
    this.adminService.getSubTypesList(id).subscribe(data => {
      this.SUbTypeList = data
  
    })
  }
 
  resetSearch(){
    this.selectTypes.nativeElement.value = "";
    this.selectSubType.nativeElement.value = "";
    this.selectZipCodes.nativeElement.value = "";
    this.bsRangeValue = [];
    this.SUbTypeList = [];
    this.filterType = 1;
    this.paymentObject.subtype_id = null;
    this.paymentObject.type_id = null;
    this.paymentObject.paid = null;
    this.paymentObject.unpaid = null;
    this.paymentObject.from = null;
    this.paymentObject.to = null;
    this.paymentObject.zip_code = null;
    this.paymentObject.airtport_address = null;
    this.paymentObject.search_query = null;
    this.pagination['page'] = 1;
    this.getPaymentList();
  }
}
