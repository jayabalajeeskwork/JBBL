import { Component, OnInit,Input,OnDestroy,ViewChild,ElementRef} from '@angular/core';
import { AdminService } from 'src/app/core/services/admin/admin.service';
import { Subscription } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-time-line',
  templateUrl: './time-line.component.html',
  styleUrls: ['./time-line.component.css']
})
export class TimeLineComponent implements OnInit, OnDestroy {
  @ViewChild('timelineProperty', { static: false }) timelineProperty: ElementRef;
  @Input()

  public application_id:any;
  public applicationData:any;
  public isTrue = false
  private subscription: Subscription = new Subscription();
  constructor(private adminService: AdminService, private toasterService: ToastrService, ) { }
  ngOnInit() { }
  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
  

  getTimeLine(application_id){
    this.adminService.getTimeLine(application_id).subscribe(data => {
      this.applicationData = data.response;
      this.applicationData.map((timeline: any) => {
        timeline.applicationdetailLength = Object.keys(timeline.application_details).length
        Object.keys(data.timeline_application_status_config).map((status, i) => {
          if (timeline.application_status == i) {
            timeline.applicationKey = data.timeline_application_status_config[i]
          }
        })
      })
    })
  }
  downloadReceipt(receiptUrl) {
    if (receiptUrl) {
      window.open(receiptUrl, '_blank');
    }else {
      this.toasterService.error("Payment receipt not available");
    }
  }
  timeLine(){
    if(this.timelineProperty.nativeElement.getAttribute('aria-expanded') != "true"){
      this.getTimeLine(this.application_id)
    }
  }
}
