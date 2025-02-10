import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@guards/auth.guard';
import { CanDeactivateGuard } from '@guards/canDeactivate.guard';

const routes: Routes = [
	{
		path: 'login',
		loadChildren: () => import('./pages/login/login.module').then((m) => m.LoginPageModule),
	},
	{
		path: 'register',
		loadChildren: () => import('./pages/register/register.module').then((m) => m.RegisterPageModule),
	},
	{
		path: 'privacy',
		loadChildren: () => import('./pages/privacy/privacy.module').then((m) => m.PrivacyPageModule),
	},
	{
		path: 'support',
		loadChildren: () => import('./pages/support/support.module').then((m) => m.SupportPageModule),
	},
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
];

@NgModule({
	imports: [RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })],
	exports: [RouterModule],
})
export class AppRoutingModule {}
