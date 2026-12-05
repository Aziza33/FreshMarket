import { Routes } from '@angular/router';

import { Home } from './pages/home/home';
import { adminGuard } from './guards/admin-guard';

export const routes: Routes = [

  // ROUTES PUBLIQUES

  {
    path: '',
    component: Home,
    pathMatch: 'full'
  },

  {
    path: 'products',
    loadComponent: () =>
      import('./pages/products/products')
        .then(m => m.Products)
  },

  {
    path: 'products/:id',
    loadComponent: () =>
      import('./pages/product-details/product-details')
        .then(m => m.ProductDetails)
  },

  // PANIER

  {
    path: 'cart',
    loadComponent: () =>
      import('./pages/cart/cart')
        .then(m => m.Cart)
  },

  // AUTHENTIFICATION

  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login')
        .then(m => m.Login)
  },

  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register')
        .then(m => m.Register)
  },

  // ADMINISTRATION

  {
    path: 'admin',

    loadComponent: () =>
      import('./pages/admin/admin-layout/admin-layout')
        .then(m => m.AdminLayout),

    canActivate: [adminGuard],

    canActivateChild: [adminGuard],

    children: [

      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./pages/admin/dashboard/dashboard')
            .then(m => m.Dashboard)
      },

      {
        path: 'products/add',
        loadComponent: () =>
          import('./pages/admin/add-product/add-product')
            .then(m => m.AddProduct)
      },

      {
        path: 'products/edit/:id',
        loadComponent: () =>
          import('./pages/admin/edit-product/edit-product')
            .then(m => m.EditProduct)
      },

      {
        path: 'products',
        loadComponent: () =>
          import('./pages/admin/manage-products/manage-products')
            .then(m => m.ManageProducts)
      },

      {
        path: 'categories',
        loadComponent: () =>
          import('./pages/admin/manage-categories/manage-categories')
            .then(m => m.ManageCategories)
      }

    ]
  },

  // ROUTE INCONNUE

  {
    path: '**',
    redirectTo: ''
  }

];