export interface SubmitRatingsObj {
  ratingTitle: string,
  rating: number,
  byId: number,
  forId: number,
  contractId: number,
  clientRated?: boolean,
  contractorRated?: boolean
};
