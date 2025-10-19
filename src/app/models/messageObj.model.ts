export interface MessageObj {
	id: number;
	dateTimePosted: string;
	text: string;
	messagetype: {
		id: number;
		type: string;
	};
	from: {
		id: number;
		fname: string;
		lname: string;
		systemUser?: boolean;
	};
	to: {
		id: number;
		fname: string;
		lname: string;
		systemUser?: boolean;
	};
}
