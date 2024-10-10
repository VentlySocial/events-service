export class User {
  public id!: number;
  public uuid!: string;
  public phoneNumber!: string;
  public firstName?: string;
  public lastName?: string;
  public bio?: string;
  public profilePhotoId?: string;
  public profilePhotoBlurhash?: string;
  public isConfirmed!: boolean;
  public isActive!: boolean
}

export default User
