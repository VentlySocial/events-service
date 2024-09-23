import { Model, DataTypes, Sequelize } from 'sequelize';
import userService from '../services/userService';
import { eventService } from '../services/eventService';
import { citiesService } from '../services/citiesService';
import { postsService } from '../services/postsService';
export class Post extends Model {
    public id!: number;
    public parentId?: number | null;
    public uuid!: string;
    public userId!: string;
    public postedOn!: Date;
    public text!: string;
    public photoId?: string | null;
    public photoBlurHash?: string | null;
    public postTypeId!: number;
    public eventId?: number | null;
    public cityId!: number;
    public organizationId?: number | null;
}

export function initPostModel(sequelize: Sequelize): void {
    Post.init({
        id: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true
        },
        parentId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: true
        },
        uuid: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            allowNull: false,
            unique: true
        },
        userId: {
            type: DataTypes.STRING,
            allowNull: false
        },
        postedOn: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        },
        text: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        photoId: {
            type: DataTypes.STRING,
            allowNull: true
        },
        photoBlurHash: {
            type: DataTypes.STRING,
            allowNull: true
        },
        postTypeId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false
        },
        eventId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: true
        },
        cityId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false
        },
        organizationId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: true
        }
    }, {
        sequelize,
        tableName: 'posts',
        indexes: [
            {
                fields: ['eventId']
            },
            {
                fields: ['cityId']
            },
            {
                fields: ['userId']
            }
        ]
    });
}

export async function translatePosts(posts: Post[]): Promise<any[]> {

    let uuids = posts.map(post => post.uuid);
    uuids = Array.from(new Set(uuids));
    userService.cacheUsers(uuids);

    return await Promise.all(posts.map(post => translatePost(post)));
}

export async function translatePost(post: Post): Promise<any> {

    const poster = await userService.getUser(post.userId);
    const city = await citiesService.getCityById(post.cityId);

    let eventName = "";
    if (post.eventId) {
        const event = await eventService.getEvent(post.eventId);
        if (event) {
            eventName = event.name;
        }
    }

    if (post.parentId) {
        return {
            uuid: post.uuid,
            userId: post.userId,
            postedBy: poster.firstName + " " + poster.lastName,
            postedByPhotoId: poster.profilePhotoId,
            postedByPhotoBlurHash: poster.profilePhotoBlurhash,
            postedOn: post.postedOn.toISOString(),
            text: post.text,
            photoId: post.photoId,
            photoBlurHash: post.photoBlurHash,
            postTypeId: post.postTypeId,
            eventId: post.uuid,
            eventName: eventName,
            cityId: post.uuid,
            cityName: city?.name,
            hasLikedPost: await postsService.hasLikedPost(post.id, post.userId),
            likeCount: await postsService.getPostLikeCount(post.id),
        };
    } else {
        return {
            uuid: post.uuid,
            userId: post.userId,
            postedBy: poster.firstName + " " + poster.lastName,
            postedByPhotoId: poster.profilePhotoId,
            postedByPhotoBlurHash: poster.profilePhotoBlurhash,
            postedOn: post.postedOn.toISOString(),
            text: post.text,
            photoId: post.photoId,
            photoBlurHash: post.photoBlurHash,
            postTypeId: post.postTypeId,
            eventId: post.uuid,
            eventName: eventName,
            cityId: post.uuid,
            cityName: city?.name,
            hasLikedPost: await postsService.hasLikedPost(post.id, post.userId),
            likeCount: await postsService.getPostLikeCount(post.id),
            commentCount: await postsService.getChildPostCount(post.id)
        };
    }
}

export default Post;