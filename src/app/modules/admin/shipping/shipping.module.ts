import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { SharedModule } from '../../../shared/shared.module';

import { ShippingRoutingModule } from './shipping-routing.module';
import { ZonesPageComponent } from './pages/zones-page/zones-page.component';


@NgModule({
  declarations: [
    ZonesPageComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ShippingRoutingModule,
    SharedModule,
    InputNumberModule,
    SelectModule
  ]
})
export class ShippingModule { }
