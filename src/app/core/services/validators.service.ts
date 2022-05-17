import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { parsePhoneNumber } from 'libphonenumber-js';

@Injectable({
	providedIn: 'root',
})
export class ValidatorsService {
	// Standardized REGEX validators
	REGEX_COMPANY_NAME = '^[a-zA-Z0-9 ().]*';
	REGEX_COMPANY_NUMBER = '^[a-zA-Z0-9/ ]*';
	REGEX_NAME = '^[a-zA-Z0-9 .-]*';
	// REGEX_EMAIL = '[^@ \t\r\n]+@[^@ \t\r\n]+.[^@ \t\r\n]+';
	REGEX_EMAIL = /^([a-zA-Z0-9_\.\-])+\@(([a-zA-Z0-9\-])+\.)+([a-zA-Z0-9]{2,4})+$/;
	REGEX_PASSWORD = '^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$';
	REGEX_MOBILE = /^0(	6|7|8){1}[0-9]{1}[0-9]{7}$/;
	REGEX_POSITIVE_INTEGER = '^[0-9+]*';
	REGEX_ADDRESS = '^[a-zA-Z0-9 .,-]*';
	REGEX_ID_NUMBER = '^[0-9 ]*';
	REGEX_URL = new RegExp(
		'(http(s)?:\\/\\/.)?(www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{2,256}\\.[a-z]{2,6}\\b([-a-zA-Z0-9@:%_\\+.~#?&//=]*)'
	);
	// http required  https?:\\/\\/(www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{2,256}\\.[a-z]{2,4}\\b([-a-zA-Z0-9@:%_\\+.~#?&//=]*)
	// or if no http required (http(s)?:\\/\\/.)?(www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{2,256}\\.[a-z]{2,6}\\b([-a-zA-Z0-9@:%_\\+.~#?&//=]*)
	REGEX_CURRENCY = new RegExp('^\\$?([0-9]{1,3},([0-9]{3},)*[0-9]{3}|[0-9]+)(.\\d{1,2})?$');

	constructor() {}

	passwordsMatch(formGroup: FormGroup) {
		const password = formGroup.get('password');
		const confirmPassword = formGroup.get('confirmPassword');

		if (!password || !confirmPassword || !password.value || !confirmPassword.value) {
			return null;
		}

		if (password.value !== confirmPassword.value) {
			confirmPassword.setErrors({ confirmPassword: true });
		} else {
			confirmPassword.setErrors(null);
		}
	}

	validateZaPhone(inputMobile: any): boolean {
		const phoneNumber = parsePhoneNumber(inputMobile, 'ZA');
		if (!phoneNumber.isValid()) return false;

		return true;
	}
}
