import {FormControl, FormGroup, ValidatorFn} from '@angular/forms'

export class ValidationFunctions{


    static noNeg: ValidatorFn = (fc: FormControl) => {
        if(fc.value < 0){
          return {range:true};
        }
        else {
          fc.setErrors({noNeg:true});
          return null;
        }
    }
}