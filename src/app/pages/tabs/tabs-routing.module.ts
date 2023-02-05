import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from '@guards/auth.guard';
import { CanDeactivateGuard } from '@guards/canDeactivate.guard';
import { PaymentPage } from '@pages/payment/payment.page';

import { TabsPage } from './tabs.page';

const routes: Routes = [
	{
		path: '',
		component: TabsPage,
		children: [
			{
				path: 'home',
				canActivate: [AuthGuard],
				loadChildren: () => import('../home/home.module').then((m) => m.HomePageModule),
			},
			{
				path: 'messages',
				canActivate: [AuthGuard],
				loadChildren: () => import('../messages/messages.module').then((m) => m.MessagesPageModule),
			},
			{
				path: 'events',
				canActivate: [AuthGuard],
				loadChildren: () => import('../events/events.module').then((m) => m.EventsPageModule),
			},
			{
				path: 'event-configuration',
				canActivate: [AuthGuard],
				loadChildren: () =>
					import('../event-configuration/event-configuration.module').then(
						(m) => m.EventConfigurationPageModule
					),
			},
			{
				path: 'store',
				canActivate: [AuthGuard],
				loadChildren: () => import('../store/store.module').then((m) => m.StorePageModule),
			},
			{
				path: 'members',
				canActivate: [AuthGuard],
				loadChildren: () => import('../members/members.module').then((m) => m.MembersPageModule),
			},

			{
				path: 'support',
				canActivate: [AuthGuard],
				loadChildren: () => import('../support/support.module').then((m) => m.SupportPageModule),
			},
			{
				path: 'profile',
				canActivate: [AuthGuard],
				loadChildren: () => import('../profile/profile.module').then((m) => m.ProfilePageModule),
			},
			{
				path: 'settings',
				canActivate: [AuthGuard],

				loadChildren: () => import('../settings/settings.module').then((m) => m.SettingsPageModule),
			},
			{
				path: 'about',
				canActivate: [AuthGuard],
				loadChildren: () => import('../about/about.module').then((m) => m.AboutPageModule),
			},
			{
				path: 'terms',
				canActivate: [AuthGuard],
				loadChildren: () => import('../terms/terms.module').then((m) => m.TermsPageModule),
			},
			{
				path: 'privacy',
				canActivate: [AuthGuard],
				loadChildren: () => import('../privacy/privacy.module').then((m) => m.PrivacyPageModule),
			},
			{
				path: 'payment-terms',
				canActivate: [AuthGuard],
				loadChildren: () =>
					import('../payment-terms/payment-terms.module').then((m) => m.PaymentTermsPageModule),
			},
			{
				path: 'help',
				canActivate: [AuthGuard],
				loadChildren: () => import('../help/help.module').then((m) => m.HelpPageModule),
			},
			{
				path: 'signout',
				canActivate: [AuthGuard],
				loadChildren: () => import('../signout/signout.module').then((m) => m.SignoutPageModule),
			},
			{
				path: 'payment',
				canActivate: [AuthGuard],
				// canDeactivate: [CanDeactivateGuard],
				// component: PaymentPage,
				loadChildren: () => import('../payment/payment.module').then((m) => m.PaymentPageModule),
			},
		],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TabsPageRoutingModule {}
