export interface IUserRegister {
  email: string;
  password: string;
  conformPassword: string;
  name: string;
  
}
export interface IUserLogin{
    email:string 
    conformPassword?:string
    password:string
}
