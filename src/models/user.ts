import { SimpleUser } from "./simpleUser";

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
  public isActive!: boolean;
  public isAdmin!: boolean;
  public roles?: number[];
}

export function transformToSimpleUser(user: User) : SimpleUser {
    return {
        uuid: user.uuid,
        name: user.firstName + " " + user.lastName,
        profilePicture: user.profilePhotoId,
        profilePictureBlurhash: user.profilePhotoBlurhash,
    }
}

export default User
