import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PermitIssuedComponent } from './permit-issued.component';

describe('PermitIssuedComponent', () => {
  let component: PermitIssuedComponent;
  let fixture: ComponentFixture<PermitIssuedComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PermitIssuedComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PermitIssuedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
