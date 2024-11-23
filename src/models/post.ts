import { Model, DataTypes, Sequelize } from 'sequelize';
import userService from '../services/userService';
import { eventService } from '../services/eventService';
import { citiesService } from '../services/citiesService';
import { postsService } from '../services/postsService';
import sequelize from '../config/db';
import eventCohostService from '../services/eventCohostService';
import { organizationService } from '../services/organizationService';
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
    public organizationId?: string | null;
}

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
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    sequelize,
    tableName: 'posts'
});

export async function translatePosts(posts: Post[], userId?: string): Promise<any[]> {

    let uuids = posts.map(post => post.uuid);
    uuids = Array.from(new Set(uuids));
    userService.cacheUsers(uuids);

    return await Promise.all(posts.map(post => translatePost(post, userId)));
}

export async function translatePost(post: Post, userId?: string): Promise<any> {

    const poster = await userService.getUser(post.userId);
    const city = await citiesService.getCityById(post.cityId);

    let organizationName = ""
    if (post.organizationId) {
        const organization = await organizationService.getOrganization(post.organizationId);
        if (organization) {
            organizationName = organization.name;
        }
    }

    let eventName = "";
    let eventUuid = "";
    let highlight = false;
    if (post.eventId) {
        const event = await eventService.getEvent(post.eventId);
        if (event) {
            eventName = event.name;
            eventUuid = event.uuid;
            highlight = await eventCohostService.isUserCohost(post.eventId, post.userId);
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
            eventId: eventUuid,
            eventName: eventName,
            cityId: city?.uuid,
            cityName: city?.name,
            hasLikedPost: userId ? await postsService.hasLikedPost(post.id, userId) : false,
            likeCount: await postsService.getPostLikeCount(post.id),
            highlight: highlight,
            organizationName: organizationName,
            organizationId: post.organizationId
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
            eventId: eventUuid,
            eventName: eventName,
            cityId: city?.uuid,
            cityName: city?.name,
            hasLikedPost: userId ? await postsService.hasLikedPost(post.id, userId) : false,
            likeCount: await postsService.getPostLikeCount(post.id),
            commentCount: await postsService.getChildPostCount(post.id),
            highlight: highlight,
            organizationName: organizationName,
            organizationId: post.organizationId
        };
    }
}

export default Post;