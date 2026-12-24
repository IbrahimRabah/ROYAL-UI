import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { PolicyPageComponent } from './pages/policy-page/policy-page.component';

/** /policies/*: the store policies a payment provider checks for. Each child names its text under «policies». */
const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'returns' },
  { path: 'returns', component: PolicyPageComponent, data: { policy: 'returns', seoKey: 'POLICY_RETURNS' } },
  { path: 'shipping', component: PolicyPageComponent, data: { policy: 'shipping', seoKey: 'POLICY_SHIPPING' } },
  { path: 'terms', component: PolicyPageComponent, data: { policy: 'terms', seoKey: 'POLICY_TERMS' } },
  { path: 'privacy', component: PolicyPageComponent, data: { policy: 'privacy', seoKey: 'POLICY_PRIVACY' } },
];

@NgModule({
  declarations: [PolicyPageComponent],
  imports: [CommonModule, SharedModule, RouterModule.forChild(routes)],
})
export class PoliciesModule {}
