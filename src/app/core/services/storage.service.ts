import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { Preferences } from '@capacitor/preferences';
import { Capacitor } from '@capacitor/core';

@Injectable({
	providedIn: 'root',
})
export class StorageService {
	private _storage: Storage | null = null;

	constructor(private storage: Storage) {
		// this.init();
	}

	async init() {
		const storage = await this.storage.create();
		this._storage = storage;
	}

	// Create and expose methods that users of this service can
	// call, for example:
	public async set(key: string, value: any) {
		if (Capacitor.isNativePlatform()) {
			await Preferences.set({ key, value: JSON.stringify(value) });
		} else {
			await this._storage?.set(key, value);
		}
	}

	public async get(key: string) {
		if (Capacitor.isNativePlatform()) {
			let value = await Preferences.get({ key });
			return JSON.parse(value.value);
		} else {
			return await this._storage?.get(key);
		}
	}

	public async remove(key: string) {
		if (Capacitor.isNativePlatform()) {
			await Preferences.remove({ key });
		} else {
			await this._storage?.remove(key);
		}
	}

	public async clear() {
		if (Capacitor.isNativePlatform()) {
			await Preferences.clear();
		} else {
			await this._storage?.clear();
		}
	}

	public async keys() {
		if (Capacitor.isNativePlatform()) {
			return await Preferences.keys();
		} else {
			return await this._storage?.keys();
		}
	}

	public length(): Promise<any> {
		return this._storage?.length();
	}
}
