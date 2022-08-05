export class UserBio {
    bio?: string;
    fname?: string;
    id?: number;
    lname?: string;
    profile?: {
        typDailyRate: number;
    };
    rating?: number;
    skills?: [
        {
            id: number;
            name: string;
        }
    ];
    tagline?: string;
    mobile_no?:string;
    office_no?:string;
    address?:string;

    constructor() {}
  };

//   export interface usersInterface {
// 	id: number;
// 	title: string;
// 	fname: string;
// 	lname: string;
// 	councilRegistrationNo: string;
// 	email: string;
// 	mobileNo: string;
// }