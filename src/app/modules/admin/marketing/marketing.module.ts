import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { SharedModule } from '../../../shared/shared.module';
import { DiscountsPageComponent } from './pages/discounts-page/discounts-page.component';
import { AnnouncementsPageComponent } from './pages/announcements-page/announcements-page.component';
import { HeroSlidesPageComponent } from './pages/hero-slides-page/hero-slides-page.component';
import { GalleryVideosPageComponent } from './pages/gallery-videos-page/gallery-videos-page.component';

/** Marketing: sale discounts with banners, the announcement bar and the home page slider. Administrators only. */
const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'discounts' },
  { path: 'discounts', component: DiscountsPageComponent },
  { path: 'announcements', component: AnnouncementsPageComponent },
  { path: 'hero-slides', component: HeroSlidesPageComponent },
  { path: 'gallery-videos', component: GalleryVideosPageComponent },
];

@NgModule({
  declarations: [DiscountsPageComponent, AnnouncementsPageComponent, HeroSlidesPageComponent, GalleryVideosPageComponent],
  imports: [CommonModule, SharedModule, SelectModule, DatePickerModule, RouterModule.forChild(routes)],
})
export class MarketingModule {}
