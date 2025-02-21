import { DecimalPipe } from '@angular/common';
import { Injectable } from '@angular/core';
import {
	AbstractControl,
	UntypedFormControl,
	UntypedFormGroup,
	ValidationErrors,
	Validator,
	ValidatorFn,
} from '@angular/forms';
import { CountryCode, parsePhoneNumber, isValidPhoneNumber } from 'libphonenumber-js';
import validator from 'validator';

@Injectable({
	providedIn: 'root',
})
export class ValidatorsService {
	// Standardized REGEX validators
	// REGEX_COMPANY_NAME = '^[a-zA-Z0-9 ().]*';
	// REGEX_COMPANY_NUMBER = '^[a-zA-Z0-9/ ]*';
	REGEX_NAME = '^[a-zA-Z0-9 .-]*';
	// // REGEX_EMAIL = '[^@ \t\r\n]+@[^@ \t\r\n]+.[^@ \t\r\n]+';
	// REGEX_EMAIL = /^([a-zA-Z0-9_\.\-])+\@(([a-zA-Z0-9\-])+\.)+([a-zA-Z0-9]{2,4})+$/;
	// REGEX_PASSWORD = '^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$';
	// REGEX_MOBILE = /^0(	6|7|8){1}[0-9]{1}[0-9]{7}$/;
	// REGEX_POSITIVE_INTEGER = '^[0-9+]*';
	// REGEX_ADDRESS = '^[a-zA-Z0-9 .,-]*';
	// REGEX_ID_NUMBER = '^[0-9 ]*';
	// REGEX_URL = new RegExp(
	// 	'(http(s)?:\\/\\/.)?(www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{2,256}\\.[a-z]{2,6}\\b([-a-zA-Z0-9@:%_\\+.~#?&//=]*)'
	// );
	// // http required  https?:\\/\\/(www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{2,256}\\.[a-z]{2,4}\\b([-a-zA-Z0-9@:%_\\+.~#?&//=]*)
	// // or if no http required (http(s)?:\\/\\/.)?(www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{2,256}\\.[a-z]{2,6}\\b([-a-zA-Z0-9@:%_\\+.~#?&//=]*)
	// REGEX_CURRENCY = new RegExp('^(0{1}|([1-9]{1}\\d{0,9}))(\\.\\d{1,2})?$');

	constructor(private decimalPipe: DecimalPipe) {}

	passwordsMatch(formGroup: UntypedFormGroup) {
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

	// validatePhoneNumber(inputMobile: string, countryCode: CountryCode = 'ZA'): boolean {
	// 	const phoneNumber = parsePhoneNumber(inputMobile, 'ZA');
	// 	return phoneNumber.isValid();
	// }

	// for ion input
	numberOnlyInput(event: KeyboardEvent) {
		const pattern = /[0-9.,]/;
		let inputChar = String.fromCharCode(event.charCode);

		if (!pattern.test(inputChar)) {
			// invalid character, prevent input
			event.preventDefault();
		}
	}

	intOnlyInput(event: KeyboardEvent) {
		const pattern = /[0-9]/;
		let inputChar = String.fromCharCode(event.charCode);

		if (!pattern.test(inputChar)) {
			// invalid character, prevent input
			event.preventDefault();
		}
	}

	//========================================= for currency correction =========================================
	roundCurrency(number: number) {
		return this.decimalPipe.transform(number, '1.2-2')?.replace(/,/g, '');
	}
	roundCurrencyForm(value: UntypedFormControl | AbstractControl) {
		value.setValue(this.decimalPipe.transform(value.value, '1.2-2')?.replace(/,/g, ''));
	}

	//========================================= angular form validators =========================================
	passwordStrengthValidator(
		options: validator.StrongPasswordOptions & {
			returnScore?: false;
		} = null
	): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			const value: string = control.value;

			if (!value) {
				return null;
			}

			if (!options) {
				options = {
					minLength: 8,
					minLowercase: 1,
					minUppercase: 1,
					minNumbers: 1,
					minSymbols: 1,
					//   returnScore: false,
					//   pointsPerUnique: 1,
					//   pointsPerRepeat: 0.5,
					//   pointsForContainingLower: 10,
					//   pointsForContainingUpper: 10,
					//   pointsForContainingNumber: 10,
					//   pointsForContainingSymbol: 10,
				};
			}

			const valid = validator.isStrongPassword(value, options);
			return valid ? null : { passwordStrengthValidationError: true };
		};
	}

	currencyValidator(options: validator.IsCurrencyOptions = null): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			const value: string = control.value;

			if (!value) {
				return null;
			}

			if (!options) {
				options = {
					symbol: 'R',
				};
			}

			const valid = validator.isCurrency(value?.toString(), options);
			return valid ? null : { currencyValidationError: true };
		};
	}

	booleanValidator(): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			const value: string = control.value;

			if (!value) {
				return null;
			}

			const valid = validator.isBoolean(value);
			return valid ? null : { booleanValidationError: true };
		};
	}

	isoDateValidator(options: validator.IsISO8601Options = null): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			const value: string = control.value;

			if (!value) {
				return null;
			}

			if (!options) {
				options = {};
			}

			const valid = validator.isISO8601(value, options);
			return valid ? null : { isoDateValidationError: true };
		};
	}

	isBeforeDateValidator(date: string = null): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			const value: string = control.value;

			if (!value) {
				return null;
			}

			// Check if date is provided
			let valid: Boolean;
			if (date) {
				valid = validator.isBefore(value, date);
			} else {
				valid = validator.isBefore(value);
			}

			return valid ? null : { isBeforeDateValidatorError: true };
		};
	}

	isAfterDateValidator(date: string = null): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			const value: string = control.value;

			if (!value) {
				return null;
			}

			// Check if date is provided
			let valid: Boolean;
			if (date) {
				valid = validator.isAfter(value, date);
			} else {
				valid = validator.isAfter(value);
			}

			return valid ? null : { isBeforeDateValidatorError: true };
		};
	}

	phoneNumberValidator(options: { countryCode: CountryCode } = null): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			const value: string = control.value;

			if (!value) {
				return null;
			}

			if (!options) {
				options = { countryCode: 'ZA' };
			}

			const valid = isValidPhoneNumber(value, options.countryCode);

			return valid ? null : { phoneNumberValidationError: true };
		};
	}

	urlValidator(options: validator.IsURLOptions = null): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			const value: string = control.value;

			if (!value) {
				return null;
			}

			if (!options) {
				options = {};
			}

			const valid = validator.isURL(value, options);
			return valid ? null : { urlValidationError: true };
		};
	}

	integerValidator(options: validator.IsIntOptions = null): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			const value: string | number = control.value;

			if (!value && value != 0) {
				return null;
			}

			if (!options) {
				options = {};
			}

			const valid = validator.isInt(value?.toString(), options);
			return valid ? null : { integerValidationError: true };
		};
	}
}
