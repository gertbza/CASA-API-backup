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

    constructor() {}
  };