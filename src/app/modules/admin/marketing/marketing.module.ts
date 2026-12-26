import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { SharedModule } from '../../../shared/shared.module';
import { DiscountsPageComponent } from './pages/discounts-page/discounts-page.component';
import { AnnouncementsPageComponent } from './pages/announcements-page/announcements-page.component';
import { HeroSlidesPageComponent } from './pages/hero-slides-page/hero-slides-page.component';
import { DepartmentBannersPageComponent } from './pages/department-banners-page/department-banners-page.component';
import { GalleryVideosPageComponent } from './pages/gallery-videos-page/gallery-videos-page.component';
import { ProductLabelsPageComponent } from './pages/product-labels-page/product-labels-page.component';

/** Marketing: product labels, sale discounts with banners, the announcement bar, the home page slider and banners, and the showroom page. Administrators only. */
const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'discounts' },
  { path: 'discounts', component: DiscountsPageComponent },
  { path: 'labels', component: ProductLabelsPageComponent },
  { path: 'announcements', component: AnnouncementsPageComponent },
  { path: 'hero-slides', component: HeroSlidesPageComponent },
  { path: 'department-banners', component: DepartmentBannersPageComponent },
  { path: 'gallery-videos', component: GalleryVideosPageComponent },
];

@NgModule({
  declarations: [DiscountsPageComponent, AnnouncementsPageComponent, HeroSlidesPageComponent, DepartmentBannersPageComponent, GalleryVideosPageComponent, ProductLabelsPageComponent],
  imports: [CommonModule, SharedModule, SelectModule, DatePickerModule, RouterModule.forChild(routes)],
})
export class MarketingModule {}
