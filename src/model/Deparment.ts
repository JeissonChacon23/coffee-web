export interface Department{
    id?: string;
    name: string;
    code: string;
    region: string;
    capital: string;
    active: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}