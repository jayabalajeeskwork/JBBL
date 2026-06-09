import { Component, OnInit,OnDestroy } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-application',
  templateUrl: './application.component.html',
  styleUrls: ['./application.component.css']
})
export class ApplicationComponent implements OnInit,OnDestroy {
  private subscription: Subscription = new Subscription();
  public event:any;
  constructor(    private router: Router,

  ) { 
    this.subscription.add(this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationEnd) {
        this.event = event;
        this.event = event.url;
        this.event =this.event.split("/");
        this.event =this.event[this.event.length - 1];
        // console.log("router value is",this.event,this.event != 'basic-details')
      }
    }));
  }

  ngOnInit() {
  
  }
  ngOnDestroy(){
    this.subscription.unsubscribe();
  }
}
