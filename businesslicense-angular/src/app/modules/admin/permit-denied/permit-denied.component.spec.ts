import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PermitDeniedComponent } from './permit-denied.component';

describe('PermitDeniedComponent', () => {
  let component: PermitDeniedComponent;
  let fixture: ComponentFixture<PermitDeniedComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PermitDeniedComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PermitDeniedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
