import { Point } from "./point";

export interface SimpleOrganization {
    uuid: string,
    name: string,
    bio?: string,
    profilePhotoId?: string,
    profilePhotoBlurhash?: string,
    cityId?: string, 
    followerCount?: number,
    isOwner?: boolean,
    isFollowing?: boolean,
    socials?: any[],
    address?: string,
    location?: Point
}