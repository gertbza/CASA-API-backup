export interface iBaseMessage{
    statusCode: number;
    body: iBodyResponse; 
   } 

interface iBodyResponse{ 
        message: string;
        errors: iErrors[];
        content: any ;
    }
   
interface iErrors{
       name:string; 
       description :string;
   }



export interface iContract{
    contract:iContracts
}
export interface iContracts{
    id: number;
    title: string;
    description: string;
    value: number;
    startDate: string;
    endDate: string;
    signedDate:string;
    totalDays: number;
    ownEquipment: boolean;
    ownPpe: boolean;
    minRating: number;
    suburb: {
        id: number;
        name: string
    };
    payschedule: {
        id: number;
        name: string
    };
    contractstatustype: {
        id: number;
        name: string
    };
    skills: iSkills[];
    client: {
        id: number;
        fname: string;
        lname: string
    };
    contractor: {
        id: number;
        fname: string;
        lname: string
    }
}
export interface iSkills {
    id: number;
    name: string; 
} 
export interface iProfile{
    name:string
    surname:string
}
 


   