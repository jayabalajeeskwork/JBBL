import { Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { Component, OnDestroy, OnInit ,Input} from '@angular/core';
import { AdminService } from 'src/app/core/services/admin/admin.service';
import { AuthenticationService } from 'src/app/core/authentication/authentication.service';

@Component({
  selector: 'app-application-detail',
  templateUrl: './application-detail.component.html',
  styleUrls: ['./application-detail.component.css']
})
export class ApplicationDetailComponent implements OnInit, OnDestroy {
  @Input() 
  count:any; 


  public application_id = '';
  public currentApplication = null;
  public currentUser;

  private subscription: Subscription = new Subscription();

  constructor(
    private adminService: AdminService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    public authenticationService: AuthenticationService,
  ) { }

  ngOnInit() {
    // console.log("value is ===>",this.count)
    
    this.subscription.add(this.authenticationService.getUserInfo().subscribe(user => {
      this.currentUser = user ? user : null;
    })
    );
    this.activatedRoute.queryParams.subscribe(data => {
      this.application_id = data.id;
      if (!this.application_id) {
        this.router.navigate(['admin/index'], { queryParams: { type: 1 } });
      }
    });
    this.subscription.add(this.adminService.ApplicationDatas().subscribe(data => {
      // console.log("data is ===>",data)
      if(data){
        this.getApplicationById();
      }
      // data = false;
    }));
    this.getApplicationById();
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  getApplicationById() {
    this.subscription.add(this.adminService.getApplicationById(this.application_id).subscribe(data => {
      this.currentApplication = data;
      // console.log("data is ==>",this.currentApplication)
      this.adminService.setCurrentApplication(this.currentApplication);
    }));
  }



  goToIndex() {
    this.router.navigate(['admin/index'], { queryParams: { type: 1 } });
  }

}
