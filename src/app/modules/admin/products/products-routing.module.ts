import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProductListPageComponent } from './pages/product-list-page/product-list-page.component';
import { ProductFormPageComponent } from './pages/product-form-page/product-form-page.component';
import { ProductImportPageComponent } from './pages/product-import-page/product-import-page.component';
import { ProductImageImportPageComponent } from './pages/product-image-import-page/product-image-import-page.component';
import { BulkUpdatePageComponent } from './pages/bulk-update-page/bulk-update-page.component';
import { unsavedChangesGuard } from '../../../core/guards/unsaved-changes.guard';

const routes: Routes = [
  { path: '', component: ProductListPageComponent },
  { path: 'import', component: ProductImportPageComponent },
  { path: 'import-images', component: ProductImageImportPageComponent },
  { path: 'bulk-update', component: BulkUpdatePageComponent },
  { path: 'new', component: ProductFormPageComponent, canDeactivate: [unsavedChangesGuard] },
  { path: ':id', component: ProductFormPageComponent, canDeactivate: [unsavedChangesGuard] }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProductsRoutingModule { }
