import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AdminService } from 'src/app/core/services/admin/admin.service';
import {Chart} from 'chart.js';
import {ProgressBarModule} from "angular-progress-bar"
import { MatProgressBarModule } from '@angular/material'; 

import * as am4maps from "@amcharts/amcharts4/maps";
import am4geodata_worldIndiaLow from "@amcharts/amcharts4-geodata/worldIndiaLow";
import am4themes_animated from "@amcharts/amcharts4/themes/animated";
import am4geodata_canadaLow from "@amcharts/amcharts4/themes/animated";
import { AgmCoreModule } from '@agm/core';

import * as am4core from '@amcharts/amcharts4/core';
import * as am4charts from '@amcharts/amcharts4/charts';
interface Marker {
  lat: number;
  lng: number;
  label?: string;
  draggable: boolean;
}
@Component({
  selector: 'app-dasboard',
  templateUrl: './dasboard.component.html',
  styleUrls: ['./dasboard.component.css']
})

export class DasboardComponent implements OnInit {
  private chart: am4charts.XYChart;

  markers: Marker[] = [
   
  ];


  public countData:any;
  pie_Chart:any = [];
  public zlat = 37.0902;
  public zlong = -95.7129;
  public zoomLavel = 3;
  public total_invites:number=10;
  public total_login:number=10;
  public total_progress:number=20;
  public trending_permit = [];
  public pie_chart = [];
  public bar_chart = [];
  public lineChart= [];
  public lineChart12= [];
  public monthLabel = [];
  public locationChart = [];
  public topTenCityLists = [];
  public value:number=6;
  public total_user:number=0;
  public isLineChart:boolean=true;
  constructor(private adminService: AdminService,private router:Router) { }
  private subscription: Subscription = new Subscription();


  ngOnInit() {
  

    

    // this.GetlatLong();
    // this.amCharts()
    // const geocoder = new google.maps.Geocoder();
    this.getAdminDasboard();
    this.lineChartData();

  }
  isTrueTrending = true;
  isTruePie = true

  latitude:any
  z:any
  worldmap(){



    
    am4core.useTheme(am4themes_animated);
// Themes end

// Create map instance
let chart = am4core.create("chartdiv", am4maps.MapChart);
chart.responsive.enabled = true;
chart.homeZoomLevel = 8;
chart.homeGeoPoint = {
  latitude:  42.536457,
  longitude: -110.985786

};

chart.propertyFields.fill = "color";
// chart.nonScaling = true;
chart.maxWidth = 1;
chart.width = 500;
chart.height = 400;
// chart.height = 1;


// var usa = chart.getPolygonById("US");var mapData = mapChart.geodata;
var mapData = chart.geodata;
// var usaPolygon = mapData.features.find(feature => feature.id === "US");

if(chart.logo ){
  chart.logo.disabled = true
}
// Set map definition
chart.geodata = am4geodata_worldIndiaLow;

// Set projection
chart.projection = new am4maps.projections.Miller();



// Create map polygon series
let polygonSeries = chart.series.push(new am4maps.MapPolygonSeries());
polygonSeries.mapPolygons.template.fill = am4core.color("#80dfff");

// Exclude Antartica
polygonSeries.exclude = ["AQ"];

// Make map load polygon (like country names) data from GeoJSON
polygonSeries.useGeodata = true;

// Configure series
let polygonTemplate = polygonSeries.mapPolygons.template;
polygonTemplate.tooltipText = "{name}";
polygonTemplate.polygon.fillOpacity = 0.6;


// Create hover state and set alternative fill color
let hs = polygonTemplate.states.create("hover");
hs.properties.fill = chart.colors.getIndex(0);

// Add image series
let imageSeries = chart.series.push(new am4maps.MapImageSeries());
imageSeries.mapImages.template.propertyFields.longitude = "longitude";
imageSeries.mapImages.template.propertyFields.latitude = "latitude";
imageSeries.mapImages.template.tooltipText = "{title}";
imageSeries.mapImages.template.propertyFields.url = "url";
// var circles = [];

let circle = imageSeries.mapImages.template.createChild(am4core.Circle);
// for (var i = 0; i < 6; i++) {
//   var circle =imageSeries.mapImages.template.createChild(am4core.Circle);
//   circle.radius = 1;
//   circles.push(circle);
// }
// circles[0].fill = am4core.color("#61FF33");
// circles[1].fill = am4core.color("#6E33FF");
// circles[2].fill = am4core.color("#540E44");
circle.radius = 3;
circle.propertyFields.fill = "color";
circle.nonScaling = true;
circle.width = 500;


let circle2 = imageSeries.mapImages.template.createChild(am4core.Circle);
circle2.radius = 3;
circle2.propertyFields.fill = "color";
circle2.maxWidth = 1;
circle2.width = 2;
circle2.height = 1;

circle2.events.on("inited", function(event){
  animateBullet(event.target);
})


function animateBullet(circle) {
    let animation = circle.animate([{ property: "scale", from: 1 / chart.zoomLevel, to: 5 / chart.zoomLevel }, { property: "opacity", from: 1, to: 0 }], 1000, am4core.ease.circleOut);
    animation.events.on("animationended", function(event){
      animateBullet(event.target.object);
    })
}


// circle.fill = am4core.color("#FF0000");
// // hs.properties.fill = chart.colors.getIndex(0);

circle.fill = am4core.color("#61FF33");

// circle.fill = am4core.color("#6E33FF");

// circle.fill = am4core.color("#540E44");

let colorSet = new am4core.ColorSet();

// if(this.locationChart.length > 0){
//   this.locationChart =  this.locationChart.map(item=>{
//     return{
//       title:  item.addressCityName,
//       latitude: parseFloat(item.latitude) ,
//       longitude: parseFloat(item.longitude),
//       count: parseFloat(item.count),
//        color: colorSet.next()
//     }
  
//    })
// }

console.log("data is",this.locationChart)

imageSeries.data = this.locationChart
  
  }

mapData(){
  if(this.locationChart.length > 0){
    this.locationChart =  this.locationChart.map(item=>{
      return{
        label:item.addressCityName,
        lat: parseFloat(item.latitude) ,
        lng: parseFloat(item.longitude),
        count: parseFloat(item.count),
        draggable: true
      }
     })
     this.locationChart.forEach((marker) => {
      this.markers.push(marker)
    });
    // this.topTenCityLists = [...this.locationChart]
    this.topTenCityList();
  }
  
}


getMarkerIconUrl(index: number): string {
  // Define an array of icon URLs for each marker
  const iconUrls = [
    'https://maps.google.com/mapfiles/ms/icons/blue-dot.png',
    'https://maps.google.com/mapfiles/ms/icons/green-dot.png',
    'https://maps.google.com/mapfiles/ms/icons/red-dot.png',
    // Add more icon URLs as needed
  ];

  // Return the icon URL for the marker at the specified index
  return iconUrls[index];
}
zipCodes:any;
  GetlatLong(){
    let apiUrl = 'https://api.zippopotam.us/us';

    fetch(apiUrl)
    .then(response => response.json())
    .then(data => {
            // this.latitude = data.results[0].geometry.location.lat;
        console.log('getting ZIP codes', data)

      // const latitude = data.results[0].geometry.lat;
      // const longitude = data.results[0].geometry.lng;
      console.log(`Latitude: ${this.latitude}`);
    })
    .catch(error => console.error(error));

    // this.adminService.getZipCodes().subscribe(
    //   (data: any) => {
    //     this.zipCodes = data.places.map(place => place['postal code']);
    //     console.log('getting ZIP codes', this.zipCodes)

    //   },
    //   (error: any) => 
    //   console.log('Error getting ZIP codes', error)
    // );
    // const zipcode = '07191';

    // const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${zipcode}&key=AIzaSyAkq7DnUBTkddWXddoHAX02Srw6570ktx8`;

    const zipCode = '07198';
    const apiKey = 'AIzaSyAkq7DnUBTkddWXddoHAX02Srw6570ktx8'; // Replace with your own API key
    
    const url = ` https://maps.googleapis.com/maps/api/geocode/json?key=AIzaSyAkq7DnUBTkddWXddoHAX02Srw6570ktx8&components=postal_code:07199`;
    https://maps.googleapis.com/maps/api/geocode/json?key=YOUR_API_KEY&components=postal_code:97403

    fetch(url)
      .then(response => response.json())
      .then(data => {
              this.latitude = data.results[0].geometry.location.lat;

        // const latitude = data.results[0].geometry.lat;
        // const longitude = data.results[0].geometry.lng;
        console.log(`Latitude: ${this.latitude}`);
      })
      .catch(error => console.error(error));


    // const zipcode = '07193'; // Replace with the zip code you want to lookup

    // const url = `https://nominatim.openstreetmap.org/search?q=${(zipcode)},USA&format=json&limit=1`;
    
    // fetch(url)
    //   .then(response => response.json())
    //   .then(data => {
    //     console.log("data is ==>",data)
    //     const latitude = data[0].lat;
    //     const longitude = data[0].lon;
    //     console.log(`Latitude: ${latitude}, Longitude: ${longitude}`);
    //     this.cityName(latitude,longitude);
    //   })
    //   .catch(error => {
    //     console.error('Error:', error);
    //   });

  



//     let apiKey = 'AIzaSyBlg_n_Iika9tpYMrEK8I1QFHl277ac4Y0'
//     let zipCode = '07193'
//     // https://maps.googleapis.com/maps/api/geocode/json?latlng=40.73570,-74.17250&sensor=true&key=AIzaSyBlg_n_Iika9tpYMrEK8I1QFHl277ac4Y0
//     fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${ parseInt(zipCode) }&key=${apiKey}`)
//   .then((response) => response.json())
//   .then((data) =>{
//     if (data.status === 'OK') {
//       this.latitude = data.results[0].geometry.location.lat;
//       this.z = data.results[0].geometry.location.lng;
//       // const citys =       this.latitude = data.results[0].geometry.location.long_name;
   

//     } else {
//       console.log('Error:', data.status);
//     }
//     setTimeout(() => {
      
//       // this.cityName(this.latitude,this.z);
//     }, 1000);

//     console.log(this.latitude,this.z)
// })  
  }
  selectCity(cityName){
    this.locationChart.filter(item=>{
      if(item.label == cityName){
        this.zlat =  item.lat
        this.zlong =  item.lng
        this.zoomLavel =  11
      }else if(cityName == 'null'){
        this.zlat =  37.0902;
        this.zlong =  -95.7129;
        this.zoomLavel =  3; 
      }
    })
  }

  cityName(lat,lng){
    let apiKey = 'AIzaSyAkq7DnUBTkddWXddoHAX02Srw6570ktx8'
    fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`)
  .then((response) => response.json())
  .then((data) =>{
      const components = data.results[0].address_components;
      const cityComponent = components.find(component => component.types.includes('administrative_area_level_2'));
     let cityNames = cityComponent ? cityComponent.long_name : null;
  
    const city = data.results[0].address_components.find(component => component.types.includes('locality')).long_name;
    console.log(city,cityNames) 
  // this.addressCityName = city  
})  
  }
  selectMonth(value){
    this.value = value
    this.lineChartData();
      // this.linChartAm();

    
  }
  line_Chart12 = [];
  line_Chart3 = [];
  line_ChartLast12 = [];
  isLineCgart:boolean=true;
  isLineChart12:boolean=false;
  isLineChartLast12:boolean=false;
  isLineChart3:boolean=false;
  lineChartAmp = [];
  lineChartData(){
    let payload = {
      date:this.value
    }
    this.lineChart  = [];
    let MonthLabel = [];
    this.monthLabel = [];
    let MonthData = [];
    this.subscription.add(this.adminService.getUserDataLineChart(payload).subscribe(data => { 
      
      this.lineChart =  data.last7dayRegistration;
      this.lineChartAmp =  data.last7dayRegistration;
      // this.linChartAm();

      this.total_user = data.total_user
     for (let i = 0; i < this.lineChart.length; i++) {
      const item = this.lineChart[i];
      MonthLabel.push(item.month);
      MonthData.push(item.count);
      // if(this.value == 6 && i == 5){
      //   break;
      // }
      // else if(this.value == 3 && i == 2){
      //   break;
      // }
      // else if(this.value == 12 && i == 11){
      //   break;
      // }      
     }
     
     let monthnameLable = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
     for(let i=0 ; i<MonthLabel.length; i++){
      // this.monthLabel.push(this.lineChart[i].month)
      this.monthLabel.push(monthnameLable[this.lineChart[i].month-1])
      console.log(monthnameLable[this.lineChart[i].month-1],this.monthLabel)
  }
  
  if(this.monthLabel.length > 0 && MonthData.length > 0 ){
    this.isLineChart = true;
    if(this.value == 6){
        this.isLineCgart=true;
        this.isLineChart12=false;
        this.isLineChartLast12=false;
        this.isLineChart3=false;
        setTimeout(() => {
          this.lineCgart(this.monthLabel,MonthData)
        }, 1000);
    }
    else if(this.value == 12){
      this.isLineChart12=true;
      this.isLineCgart=false;
      this.isLineChartLast12=false;
      this.isLineChart3=false;
      setTimeout(() => {
        this.lineCharts12(this.monthLabel,MonthData)
      }, 1000);
      
    }
    else if(this.value == 3){
      this.isLineCgart=false;
      this.isLineChart12=false;
      this.isLineChartLast12=false;
      this.isLineChart3=true;
      setTimeout(() => {
        this.lineCharts3(this.monthLabel,MonthData)
      }, 1000);
      
    }else if(this.value == 0){
      this.isLineCgart=false;
      this.isLineChart12=false;
      this.isLineChartLast12=true;
      this.isLineChart3=false;
      setTimeout(() => {
        this.lineChartsLast12(this.monthLabel,MonthData)
      }, 1000);
    }
    // const newData = [80, 90, 100, 110, 120, 130, 140];
    // this.lineChart.data.datasets[0].data = MonthData;
    // this.lineChart.update();
  }else{
    this.isLineChart = false;
  }

    }));
  }

  linChartAm(){
    console.log("data is ===>", this.lineChartAmp)
    this.chart = am4core.create("chartdivLine", am4charts.XYChart);
    // this.chart.width = 800
    let categoryAxis = this.chart.xAxes.push(new am4charts.CategoryAxis());
    // categoryAxis.dataFields.category = 'category';
    categoryAxis.renderer.labels.template.rotation = -60;  
    this.lineChartAmp = this.lineChartAmp.map(item=>{
      return{
        value:item.count,
        category:new Date(item.createdAt)
      }
    })
    // Add data
    this.chart.data =  this.chart.data = [
      { category: '1', value: 10 },
      { category: '2', value: 15 },
      { category: '3', value: 20 },
      { category: '4', value: 25 },
      { category: '5', value: 30 },
      { category: '6', value: 35 },
      { category: 'a', value: 10 },
      { category: 'b', value: 15 },
      { category: 'c', value: 20 },
      { category: 'd', value: 25 },
      { category: 'e', value: 30 },
      { category: 'f', value: 35 }
    ];
    let series = this.chart.series.push(new am4charts.LineSeries());
    series.dataFields.categoryX = 'category';
    series.dataFields.valueY = 'value';
    // Add cursor
    this.chart.cursor = new am4charts.XYCursor();
    var bullet = series.bullets.push(new am4charts.CircleBullet());
    bullet.fill = am4core.color("#FF0000"); // Set the fill color to red
    // bullet.strokeWidth = 4;
    bullet.stroke = am4core.color("#FFFFFF"); 
    // this.chart.paddingBottom = this.chart.data.length * categoryAxis.renderer.grid.template.location * 4;
    this.chart.paddingBottom = am4core.percent(10);

  }
  getAdminDasboard(){
    this.subscription.add(this.adminService.getAdminDasboard().subscribe(data => {
      console.log("data is ==>",data)
      this.countData = data;
      this.trending_permit = data.trending_permit;
      this.pie_chart = data.pie_chart;
      this.bar_chart =  data.bar_chart;
      this.locationChart = data.location_chart;
      this.locationChart = this.locationChart.sort((a, b) => {
        var c: any =a.count
        var d: any = b.count
        return d-c ;
      });
    
      if(this.locationChart){
        // this.worldmap();
        this.mapData();
      }
     if( this.trending_permit.length > 0){
      this.isTrueTrending
      for (let i = 0; i <= this.trending_permit.length; i++) {
        var type1 = this.trending_permit[0];
        var type2 = this.trending_permit[1];
        var type3 = this.trending_permit[2];
        var type4 = this.trending_permit[3];
        var type5=  this.trending_permit[4];
      }
      this.doughnutChart(type1,type2,type3,type4,type5)
     }else if(this.trending_permit.length == 0){
      this.isTrueTrending = false;
     }

     let totalPieCount = this.pie_chart.reduce((a,c)=>a+c.total_cnt,0);
     if(totalPieCount > 0){
      this.isTruePie = true;
      let submitted = null
      let denied  = null
      let issued = null
      let reviewed =0;
      let approved =null;
      this.pie_chart.filter(item => {
        {
          if(item.status == 3){
            item.label = 'Reviewed'
            reviewed = item
          }else if(item.status == 4){
            item.label = 'Submitted'
            submitted = item
          }else if(item.status == 6){
            item.label = 'Denied'
            denied = item
          }else if(item.status == 7){
            item.label = 'Issued'
            issued = item
          }else if(item.status == 5){
            item.label = 'Approved'
            approved = item
          }
        }
     });
     this.pieChart(approved,submitted,denied,issued,reviewed)
     }else{
       this.isTruePie = false;
     }

     if( this.bar_chart.length > 0){
      let zoning = null;
      let payroll = null
      let police = null
      let licensing  = null
      let zoningDenied = null
      let payrollDenied =null;
      let policeDenied =null;
      let licensingDenied =null;

      this.bar_chart.filter(item => {
        {
          if(item.zoning_status == 5){
            item.label = 'Approved'
            zoning = item
          }else if(item.zoning_status == 6){
            item.label = 'Denied'
            zoningDenied = item
          }
          else if(item.payroll_status == 5){
            item.label = 'Approved'
            payroll = item
          }else if(item.payroll_status == 6){
            item.label = 'Denied'
            payrollDenied = item
          }else if(item.police_status == 5){
            item.label = 'Approved'
            police = item
          }else if(item.police_status == 6){
            item.label = 'Denied'
            policeDenied = item
          }else if(item.licensing_status == 5){
            item.label = 'Approved'
            licensing = item
          }else if(item.licensing_status == 6){
            item.label = 'Denied'
            licensingDenied = item
          }
        }
     });
     console.log("data zoning is ==>",zoning,zoningDenied)
    //  reviewed = incomplete.total_cnt+accepted.total_cnt
     this.barChart(zoning,zoningDenied,payroll,payrollDenied,police,policeDenied,licensing,licensingDenied)
     }


    }))
  }
  topTenCityList(){
   for (let i = 0; i < this.locationChart.length; i++) {
    this.topTenCityLists.push(this.locationChart[i])
    if(i== 9){
      break;
    }
   }
  }
  pieChart(approved,submitted,denied,issued,reviewed){
    this.pie_Chart = new Chart('invitesChart', {
      type: 'pie',
      data: {
          labels: [approved.label,submitted.label,denied.label,issued.label,reviewed.label ],
          datasets: [{
              label: '# of Votes',
              data: [approved.total_cnt,submitted.total_cnt,denied.total_cnt,issued.total_cnt,reviewed.total_cnt],
              backgroundColor: [
                  'rgb(52, 88, 6)',
                  '#94DCF7',
                  'red',
                  '#C0DD78',
                  '#F5CD6F'
              ],
              borderColor: [
                'rgb(52, 88, 6)',
                '#94DCF7',
                'red',
                '#C0DD78',
                '#F5CD6F'
              ],
              borderWidth: 0
          }]
      },
      options : {
        // legend: {position: 'right'},
        // cutoutPercentage: 62,
        // font: {
        //   size: 100,
        // },
        minBarLength: 5,
        label: {display: true, text: '# of votes'},
          scales: {
              y: {
                  beginAtZero: true,
              }
          }
      }
    });
  }
  filterData(label) {
    // var data = [10, 20, 30];
    var filteredData = this.trending_permit.filter(function(value, index) {
      console.log("data is==>",value,+"lable index"+this.pie_Chart.data.labels[index],index)
        return this.pie_Chart.data.labels[index] === label;
    });
    return filteredData;
  }
  doughnutChart(type1,type2,type3,type4,type5){
    console.log("dad",type1,type2,type3,type4,type5)
   let typebl1 = type1 ? type1.bl_type : null;
   let type1Name = type1 ? typebl1.name : 'Not Present';

   let typebl2 = type2 ? type2.bl_type : null;
   let type2Name = type2 ? typebl2.name : 'Not Present';

   let typebl3 = type3 ? type3.bl_type : null;
   let type3Name = typebl3 ? typebl3.name : 'Not Present';

   let typeebl4= type4 ? type4.bl_type : null;
   let type4Name = type4 ? typeebl4.name: 'Not Present';

   let typebl5 = type5 ? type5.bl_type : null;
   let type5Name = type5 ? typebl5.name : 'Not Present';



    // type1.bl_type.name type1.bl_type.name
    this.pie_Chart = new Chart('doughnutChart', {
      type: 'doughnut',
      data: {
          labels: [type1Name, type2Name, type3Name,type4Name,type5Name],
          datasets: [{
              // label: '# of Votes',
              data: [type1?type1.total_cnt:0,type2?type2.total_cnt:0,type3?type3.total_cnt:0,type4?type4.total_cnt:0,type5?type5.total_cnt:0],
              backgroundColor: [
                  'rgba(255, 0, 0, 0.3)',
                  'rgba(0,255,0,0.7)',
                  'rgba(0,0,255,0.2)',
                  'rgb(255, 77, 77)',
                  'rgb(255, 153, 204)',
              ],
              borderColor: [
                  'rgba(255,165,0,0.7)',
                  'rgba(0,255,0,0.7)',
                  'rgba(0,0,255, 0.7)',
                  'rgba(0,0,25,0.2)',
                  'rgba(0,385,0,0.7)',
              ],
              borderWidth: 0
          }]
      },
      options: {
        legend: {
            display: false
        },
        beforeDraw: function(chart) {
            var data = this.filterData(this.data.labels[0]);
            console.log("data is pi",this.data.labels[0])
            chart.config.data.datasets[0].data = data;
            chart.config.data.labels.forEach(function(label, i) {
              console.log("data is pi loop",label,i)

                var meta = chart.getDatasetMeta(0).data[i];
                meta.hidden = !data.includes(meta._model.value);
            });
        },
        // legend: {position: 'bottom',display: true,},
        spacing:100,
        cutoutPercentage: 80,
    }

      // options : {
      //   legend: {position: 'bottom',display: true,},
      //   spacing:100,
      //   cutoutPercentage: 80,
      //   font: {
      //     size: 100,
      //   },
      //   label: {display: false, text: '# of votes'},
      //     scales: {
      //         y: {
      //             beginAtZero: true,
      //         }
      //     }
      // }
    });
  }
  barChart(zoning,zoningDenied,payroll,payrollDenied,police,policeDenied,licensing,licensingDenied){
    this.pie_Chart = new Chart('barChart', {
      type: 'bar',
      data: {
        labels: ['Zoning','payroll','Police','Licensing'],
        datasets: [
          {
          label: 'Approved',
          data: [zoning.total_cnt,payroll.total_cnt,police.total_cnt,licensing.total_cnt,0],
          backgroundColor: [
          'rgba(25, 59, 132, 0.2)',
          'rgba(25, 59, 132, 0.2)',
          'rgba(25, 59, 132, 0.2)',
          'rgba(25, 59, 132, 0.2)',

          ],
              maxBarThickness: 40,
              borderWidth: 0.5,
              minBarLength: 5
          },
          {
            label: 'Denied',
            data: [zoningDenied.total_cnt,payrollDenied.total_cnt,policeDenied.total_cnt,licensingDenied.total_cnt,0],
            maxBarThickness: 40,
            borderWidth: 0.5,
            minBarLength: 5
          },
          ],
      },

      options: {
        scales: {
          y: {
            beginAtZero: true,

          },

          xAxes: [{
            barPercentage: 0.8
         }],
          yAxes: [
            {
              ticks: {
                beginAtZero: true
              }
            },
          ],
        },
      },

    });
  }
  lineCgart(MonthLabel,MonthData){
    this.pie_Chart = new Chart('lineChart', {
      type: 'line',
      data: {
          labels: MonthLabel,
          datasets: [{  
              label: '',
              data: MonthData,
              borderColor: 'rgba(255, 99, 132, 1)',
              borderWidth: 2,
              // pointRadius: 6, // set the data point radius to 6 pixels
              // pointHoverRadius: 8, 
              tension: 0,
              fill: false

          }]
      },
      options: {
        responsive: true,
        height: 300,
          // rotation: -0.5 * Math.PI, // rotates the chart by 90 degrees
          scales: {
              yAxes: [{
                  ticks: {
                      beginAtZero: true
                  }
              }]
          }
      }

    });
  }
   lineCharts12(MonthLabel,MonthData){
    this.line_Chart12 = new Chart('line_Chart12', {
      type: 'line',
      data: {
          labels: MonthLabel,
          datasets: [{  
              label: '',
              data: MonthData,
              borderColor: 'rgba(255, 99, 132, 1)',
              borderWidth: 2,
              // pointRadius: 6, // set the data point radius to 6 pixels
              // pointHoverRadius: 8, 
              tension: 0,
              fill: false

          }]
      },
      options: {
        responsive: true,
        height: 300,
          // rotation: -0.5 * Math.PI, // rotates the chart by 90 degrees
          scales: {
              yAxes: [{
                  ticks: {
                      beginAtZero: true
                  }
              }]
          }
      }

    });
  }
  lineCharts3(MonthLabel,MonthData){
    this.line_Chart3 = new Chart('line_Chart3', {
      type: 'line',
      data: {
          labels: MonthLabel,
          datasets: [{  
              label: '',
              data: MonthData,
              borderColor: 'rgba(255, 99, 132, 1)',
              borderWidth: 2,
              // pointRadius: 6, // set the data point radius to 6 pixels
              // pointHoverRadius: 8, 
              tension: 0,
              fill: false

          }]
      },
      options: {
        responsive: true,
        height: 300,
          // rotation: -0.5 * Math.PI, // rotates the chart by 90 degrees
          scales: {
              yAxes: [{
                  ticks: {
                      beginAtZero: true
                  }
              }]
          }
      }

    });
  }
  lineChartsLast12(MonthLabel,MonthData){
    this.line_ChartLast12 = new Chart('line_ChartLast12', {
      type: 'line',
      data: {
          labels: MonthLabel,
          datasets: [{  
              label: '',
              data: MonthData,
              borderColor: 'rgba(255, 99, 132, 1)',
              borderWidth: 2,
              // pointRadius: 6, // set the data point radius to 6 pixels
              // pointHoverRadius: 8, 
              tension: 0,
              fill: false

          }]
      },
      options: {
        responsive: true,
        height: 300,
          // rotation: -0.5 * Math.PI, // rotates the chart by 90 degrees
          scales: {
              yAxes: [{
                  ticks: {
                      beginAtZero: true
                  }
              }]
          }
      }

    });
  }
  goToSummary() {
    this.router.navigate(['/admin/summary'])
  }
  goToReport(){
    this.router.navigate(['/admin/report'])
  }
  goToIndex(){
    this.router.navigate(['/admin/index'])
  }
  goToDeniedPermit(){
    this.router.navigate(['/admin/denied-permit'])
  }
  goToIssuedPermit(){
    this.router.navigate(['/admin/issued-permit'])
  }


amCharts(){
  /**
 * ---------------------------------------
 * This demo was created using amCharts 4.
 *
 * For more information visit:
 * https://www.amcharts.com/
 *
 * Documentation is available at:
 * https://www.amcharts.com/docs/v4/
 * ---------------------------------------
 */

// Create map instance
var chart = am4core.create("chartdiv", am4maps.MapChart);
let stateSeries = chart.series.push(new am4maps.MapPolygonSeries());
stateSeries.geodata = am4geodata_canadaLow;
stateSeries.mapPolygons.template.fillOpacity = 0;
stateSeries.mapPolygons.template.strokeWidth = 2;
stateSeries.mapPolygons.template.stroke = am4core.color("#528745");
stateSeries.mapPolygons.template.interactionsEnabled = false;
// Set map definition

// Set projection
chart.projection = new am4maps.projections.Miller();

// Create county series
// var countySeries = chart.series.push(new am4maps.MapPolygonSeries());
// countySeries.geodata = am4geodata_region_canada_canadaCountiesLow;
// countySeries.mapPolygons.template.tooltipText = "{name}";
// countySeries.mapPolygons.template.fill = am4core.color("#74B266");
// var hs = countySeries.mapPolygons.template.states.create("hover");
// hs.properties.fill = am4core.color("#367B25");

// // Create state boundary series
// var stateSeries = chart.series.push(new am4maps.MapPolygonSeries());
// stateSeries.geodata = am4geodata_canadaLow;
// stateSeries.mapPolygons.template.fillOpacity = 0;
// stateSeries.mapPolygons.template.strokeWidth = 2;
// stateSeries.mapPolygons.template.stroke = am4core.color("#528745");
// stateSeries.mapPolygons.template.interactionsEnabled = false;

}


}