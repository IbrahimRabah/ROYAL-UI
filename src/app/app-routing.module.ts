import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { CustomerLayoutComponent } from './layout/customer-layout/customer-layout.component';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { NotFoundComponent } from './layout/components/not-found/not-found.component';
import { ForbiddenComponent } from './layout/components/forbidden/forbidden.component';
import { adminGuard } from './core/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: CustomerLayoutComponent,
    children: [
      { path: '', data: { seoKey: 'HOME' }, loadChildren: () => import('./modules/home/home.module').then(m => m.HomeModule) },
      { path: 'products', data: { seoKey: 'PRODUCTS' }, loadChildren: () => import('./modules/catalog/catalog.module').then(m => m.CatalogModule) },
      { path: 'wishlist', loadChildren: () => import('./modules/wishlist/wishlist.module').then(m => m.WishlistModule) },
      { path: 'cart', loadChildren: () => import('./modules/cart/cart.module').then(m => m.CartModule) },
      { path: 'checkout', loadChildren: () => import('./modules/checkout/checkout.module').then(m => m.CheckoutModule) },
      { path: 'about', data: { seoKey: 'ABOUT' }, loadChildren: () => import('./modules/about/about.module').then(m => m.AboutModule) },
      { path: 'portfolio', data: { seoKey: 'PORTFOLIO' }, loadChildren: () => import('./modules/portfolio/portfolio.module').then(m => m.PortfolioModule) },
      { path: 'custom-request', data: { seoKey: 'CUSTOM_REQUEST' }, loadChildren: () => import('./modules/custom-request/custom-request.module').then(m => m.CustomRequestModule) },
      { path: 'contact', data: { seoKey: 'CONTACT' }, loadChildren: () => import('./modules/contact/contact.module').then(m => m.ContactModule) },
      { path: 'faq', data: { seoKey: 'FAQ' }, loadChildren: () => import('./modules/faq/faq.module').then(m => m.FaqModule) },
      { path: 'gallery', data: { seoKey: 'GALLERY' }, loadChildren: () => import('./modules/gallery/gallery.module').then(m => m.GalleryModule) },
      { path: 'policies', loadChildren: () => import('./modules/policies/policies.module').then(m => m.PoliciesModule) },
      { path: 'auth', loadChildren: () => import('./modules/auth/auth.module').then(m => m.AuthModule) },
      {
        path: 'me',
        canActivateChild: [authGuard],
        loadChildren: () => import('./modules/account/account.module').then(m => m.AccountModule)
      }
    ]
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    canActivateChild: [adminGuard],
    loadChildren: () => import('./modules/admin/admin.module').then(m => m.AdminModule)
  },
  { path: '403', component: ForbiddenComponent },
  { path: '**', component: NotFoundComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'disabled' })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
