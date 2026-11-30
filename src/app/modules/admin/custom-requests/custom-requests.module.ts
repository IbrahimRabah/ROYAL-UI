import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';

import { SharedModule } from '../../../shared/shared.module';
import { AdminSharedModule } from '../shared/admin-shared.module';
import { RequestActionDialogComponent } from './components/request-action-dialog/request-action-dialog.component';
import { RequestDetailPageComponent } from './pages/request-detail-page/request-detail-page.component';
import { RequestListPageComponent } from './pages/request-list-page/request-list-page.component';

const routes: Routes = [
  { path: '', component: RequestListPageComponent },
  { path: ':id', component: RequestDetailPageComponent },
];

@NgModule({
  declarations: [RequestListPageComponent, RequestDetailPageComponent, RequestActionDialogComponent],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule.forChild(routes), SharedModule, AdminSharedModule, SelectModule, DatePickerModule],
})
export class CustomRequestsModule {}
