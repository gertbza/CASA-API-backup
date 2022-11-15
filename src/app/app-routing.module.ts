import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@guards/auth.guard';

const routes: Routes = [
	{
		path: 'login',
		loadChildren: () => import('./pages/login/login.module').then((m) => m.LoginPageModule),
	},
	{
		path: 'register',
		loadChildren: () => import('./pages/register/register.module').then((m) => m.RegisterPageModule),
	},
	// {
	// 	path: 'privacy',
	// 	loadChildren: () => import('./pages/privacy/privacy.module').then((m) => m.PrivacyPageModule),
	// },
	{
		path: 'reset-password',
		loadChildren: () =>
			import('./pages/reset-password/reset-password.module').then((m) => m.ResetPasswordPageModule),
	},
	{
		path: 'app/tabs',
		// canActivate: [AuthGuard],
		loadChildren: () => import('./pages/tabs/tabs.module').then((m) => m.TabsPageModule),
	},

	{
		path: '**',
		redirectTo: 'login',
		pathMatch: 'full',
	},
//   {
//     path: 'payment-terms',
//     loadChildren: () => import('./pages/payment-terms/payment-terms.module').then( m => m.PaymentTermsPageModule)
//   },

];

@NgModule({
	imports: [
		RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules, relativeLinkResolution: 'legacy' }),
	],
	exports: [RouterModule],
})
export class AppRoutingModule {}
