interface UserObj {
  fullName: string
  id: Number,
  fname: string,
  lname: string,
  email?: string,
  pwHash?: string,
  otp?: string,
  deviceUuid?: string,
  tAndCAccepted: boolean,
  privacyPolicyAccepted: boolean,
};



// export class UserObj {
//   iddbuser: number;
//   fname: string;
//   lname: string;
//   // pwHash: string;
//   // otp: string;
//   // deviceUuid: string;
//   // createTime: string;
//   // TODO - which of these are really necessary

//   constructor() {}
// };