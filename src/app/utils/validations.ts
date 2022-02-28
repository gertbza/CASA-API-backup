import { parsePhoneNumberFromString } from 'libphonenumber-js'
export class Validations {

  constructor() { }

  alphaOnly(event) {
    if ((event.keyCode >= 65 && event.keyCode <= 90) || (event.keyCode >= 97 && event.keyCode <= 122) || event.keyCode == 32 || event.keyCode == 46 || event.keyCode == 45 || event.keyCode == 189) {
      return true
    }
    else {
      return false
    }
  }

  isNumber(evt) {
    evt = (evt) ? evt : window.event;
    var charCode = (evt.which) ? evt.which : evt.keyCode;
    // if (charCode > 31 && (charCode < 48 || charCode > 57 )) {
    //     return false;
    // }
    if (charCode >= 48 && charCode <= 57 || charCode === 46)
      return true;

    return false;
  }
  phoneFormat(phoneNum) {
    if (phoneNum.length > 0) {
      let num = parsePhoneNumberFromString('Phone:  ' + phoneNum, 'ZA');
      phoneNum = num.formatInternational().trim();
     // phoneNum = 0 + intFormat.substring(intFormat.indexOf(' '))
    //  phoneNum = phoneNum.replace(/\s/g, '');
    }
    return phoneNum;
  }

  saIdValidation(idNum: any) {
    var idnumber = idNum;
    let invalid = 0;
    if (isNaN(idnumber)) {
      invalid++;
    }

    // check length of 13 digits
    if (idnumber.length != 13) {
      invalid++;
    }

    // check that YYMMDD group is a valid date
    var yy = idnumber.substring(0, 2),
      mm = idnumber.substring(2, 4),
      dd = idnumber.substring(4, 6);

    var dob = new Date(yy, (mm - 1), dd);

    // check values - add one to month because Date() uses 0-11 for months
    if (!(((dob.getFullYear() + '').substring(2, 4) == yy) && (dob.getMonth() == mm - 1) && (dob.getDate() == dd))) {
      invalid++;
    }

    // evaluate GSSS group for gender and sequence 
    var gender = parseInt(idnumber.substring(6, 10), 10) > 5000 ? "M" : "F";

    // ensure third to last digit is a 1 or a 0
    if (idnumber.substring(10, 11) > 1) {
      invalid++;
    } else {
      // determine citizenship from third to last digit (C)
      var saffer = parseInt(idnumber.substring(10, 11), 10) === 0 ? "C" : "F";
    }

    // ensure second to last digit is a 8 or a 9
    if (idnumber.substring(11, 12) < 8) {
      invalid++;
    }

    // calculate check bit (Z) using the Luhn algorithm
    var ncheck = 0,
      beven = false;

    for (var c = idnumber.length - 1; c >= 0; c--) {
      var cdigit = idnumber.charAt(c),
        ndigit = parseInt(cdigit, 10);

      if (beven) {
        if ((ndigit *= 2) > 9) ndigit -= 9;
      }

      ncheck += ndigit;
      beven = !beven;
    }

    if ((ncheck % 10) !== 0) {
      invalid++;
    }

    // if one or more checks fail, display details
    if (invalid > 0) {
    }

    return (ncheck % 10) === 0;
  }

}