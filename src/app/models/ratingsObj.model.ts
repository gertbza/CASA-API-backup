export interface RatingsObj {
  id: number,
  title: string,
  description: string,
  clientRated: boolean,
  contractorRated: boolean,
  client: {
    id: number,
    fname: string,
    lname: string,
  },
  contractor: {
    id: number,
    fname: string,
    lname: string,
  },
  skills: [{
    id: number,
    name: string,
  }],
};
