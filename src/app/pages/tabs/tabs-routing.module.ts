import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from '@guards/auth.guard';

import { TabsPage } from './tabs.page';

const routes: Routes = [
	{
		path: '',
		component: TabsPage,
		children: [
			{
				path: 'home',
				canActivate: [AuthGuard], // TODO - remove for launch
				loadChildren: () => import('../home/home.module').then((m) => m.HomePageModule),
			},
			{
				path: 'messages',
				loadChildren: () => import('../messages/messages.module').then((m) => m.MessagesPageModule),
			},
			{
				path: 'events',
				loadChildren: () => import('../events/events.module').then((m) => m.EventsPageModule),
			},
			// {
			//     path: 'events/event-detail',
			//     loadChildren: () => import('../events/event-detail/event-detail.module').then( m => m.EventDetailPageModule)
			// },
			{
				path: 'event-configuration',
				loadChildren: () =>
					import('../event-configuration/event-configuration.module').then(
						(m) => m.EventConfigurationPageModule
					),
			},
			{
				path: 'store',
				loadChildren: () => import('../store/store.module').then((m) => m.StorePageModule),
			},
			{
				path: 'members',
				loadChildren: () => import('../members/members.module').then((m) => m.MembersPageModule),
			},

			{
				path: 'support',
				loadChildren: () => import('../support/support.module').then((m) => m.SupportPageModule),
			},
			{
				path: 'profile',
				loadChildren: () => import('../profile/profile.module').then((m) => m.ProfilePageModule),
			},
			{
				path: 'settings',
				loadChildren: () => import('../settings/settings.module').then((m) => m.SettingsPageModule),
			},
			{
				path: 'about',
				loadChildren: () => import('../about/about.module').then((m) => m.AboutPageModule),
			},
			{
				path: 'terms',
				loadChildren: () => import('../terms/terms.module').then((m) => m.TermsPageModule),
			},
			{
				path: 'privacy',
				loadChildren: () => import('../privacy/privacy.module').then((m) => m.PrivacyPageModule),
			},
			{
				path: 'help',
				loadChildren: () => import('../help/help.module').then((m) => m.HelpPageModule),
			},
			{
				path: 'signout',
				loadChildren: () => import('../signout/signout.module').then((m) => m.SignoutPageModule),
			},
		],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TabsPageRoutingModule {}
