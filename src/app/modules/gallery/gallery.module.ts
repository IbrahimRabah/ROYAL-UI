import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { GalleryPageComponent } from './pages/gallery-page/gallery-page.component';

const routes: Routes = [{ path: '', component: GalleryPageComponent }];

@NgModule({
  declarations: [GalleryPageComponent],
  imports: [CommonModule, SharedModule, RouterModule.forChild(routes)],
})
export class GalleryModule {}
