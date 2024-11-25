import { Post } from '../models/post';
import { Op, QueryTypes } from 'sequelize';
import { PostLike } from '../models/postLike';
import sequelize from '../config/db';
import { LRUCache } from 'lru-cache';

export class PostsService {

    private postLikeCountCache: LRUCache<number, number> = new LRUCache({ max: 100000 });
    //private childPostCountCache: LRUCache<number, number> = new LRUCache({ max: 100000 });
    private hasLikedPostCache: LRUCache<string, boolean> = new LRUCache({ max: 100000 });

    private postIdCache: { [key: string]: number} = {};

    async getPostIdForUuid(uuid: string): Promise<number> {
        if (this.postIdCache[uuid] !== undefined) {
            return this.postIdCache[uuid];
        }
        const post = await this.getPostByUuid(uuid);
        this.postIdCache[uuid] = post!.id;
        return post!.id;
    }

    async hasLikedPost(postId: number, userId: string): Promise<boolean> {
        const cacheKey = `${postId}-${userId}`;
        if (this.hasLikedPostCache.get(cacheKey)) {
            return this.hasLikedPostCache.get(cacheKey) as boolean;
        }

        try {
            const postLike = await PostLike.findOne({
                where: { postId, userId }
            });
            const result = postLike !== null;
            this.hasLikedPostCache.set(cacheKey, result);
            return result;
        } catch (error: any) {
            throw new Error(`Error checking if post is liked: ${error.message}`);
        }
    }


    async getPostLikeCount(postId: number): Promise<number> {
        const cachedCount = this.postLikeCountCache.get(postId);
        if (cachedCount) {
            return cachedCount;
        }

        try {
            const count = await PostLike.count({
                where: { postId }
            });
            this.postLikeCountCache.set(postId, count);
            return count;
        } catch (error: any) {
            throw new Error(`Error fetching like count: ${error.message}`);
        }
    }

    async likePost(postId: number, userId: string): Promise<number> {
        try {
            const postLike = await PostLike.create({ postId, userId });
            // Invalidate the cache for the post like count
            this.postLikeCountCache.delete(postId);
            this.hasLikedPostCache.delete(`${postId}-${userId}`);
            return this.getPostLikeCount(postId);
        } catch (error: any) {
            throw new Error(`Error liking post: ${error.message}`);
        }
    }

    async unlikePost(postId: number, userId: string): Promise<number> {
        try {
            const result = await PostLike.destroy({
                where: { postId, userId }
            });
            // Invalidate the cache for the post like count
            this.postLikeCountCache.delete(postId);
            this.hasLikedPostCache.delete(`${postId}-${userId}`);
            return this.getPostLikeCount(postId);
        } catch (error: any) {
            throw new Error(`Error unliking post: ${error.message}`);
        }
    }

    async getPostComments(postId: number, limit: number = 10, offset: number = 0): Promise<Post[]> {
        return await Post.findAll({
            where: { parentId: postId },
            limit,
            offset,
            order: [['postedOn', 'DESC']]
        });
    }
    

    async createPost(postData: Partial<Post>): Promise<Post> {

        //if (postData.parentId){
       //     this.childPostCountCache.delete(postData.parentId);
        //}

        return await Post.create(postData);
    }

    async getPostById(id: number): Promise<Post | null> {
        return await Post.findByPk(id);
    }

    async getPostByUuid(uuid: string): Promise<Post | null> {
        return await Post.findOne({ where: { uuid } });
    }

    async updatePost(id: number, updateData: Partial<Post>): Promise<[number, Post[]]> {
        return await Post.update(updateData, { where: { id }, returning: true });
    }

    async deletePost(id: number): Promise<number> {
        return await Post.destroy({ where: { id } });
    }

    async deletePostByUuid(uuid: string): Promise<number> {
        return await Post.destroy({ where: { uuid } });
    }

    async getPostsByUserId(userId: number, limit: number = 10, offset: number = 0): Promise<Post[]> {
        return await Post.findAll({
            where: { userId, parentId: null },
            limit,
            offset,
            order: [['postedOn', 'DESC']]
        });
    }

    async getPostsByEventId(eventId: number, limit: number = 10, offset: number = 0): Promise<Post[]> {
        return await Post.findAll({
            where: { eventId, parentId: null },
            limit,
            offset,
            order: [['postedOn', 'DESC']]
        });
    }

    async searchPosts(query: string, limit: number = 10, offset: number = 0): Promise<Post[]> {
        return await Post.findAll({
            where: {
                text: {
                    [Op.like]: `%${query}%`
                },
                parentId: null
            },
            limit,
            offset,
            order: [['postedOn', 'DESC']]
        });
    }



    async getPostsByCity(cityId: number, limit: number = 10, offset: number = 0): Promise<Post[]> {
        return await Post.findAll({
            where: { cityId, parentId: null },
            limit,
            offset,
            order: [['postedOn', 'DESC']]
        });
    }

    async getTrendingPostsByCity(cityId: number, limit: number = 10, offset: number = 0): Promise<Post[]> {
        const query = `
            SELECT p.id 
            FROM posts p
            LEFT JOIN (
                SELECT parentId, COUNT(*) as comment_count 
                FROM posts 
                WHERE parentId IS NOT NULL
                GROUP BY parentId
            ) comments ON p.id = comments.parentId
            WHERE p.cityId = :cityId AND p.parentId IS NULL
            ORDER BY COALESCE(comments.comment_count, 0) DESC 
            LIMIT :limit OFFSET :offset
        `
        const ids = await sequelize.query(query, {
            replacements: { cityId, limit, offset },
            type: QueryTypes.SELECT
        });

        return await Post.findAll({
            where: { id: { [Op.in]: ids.map((id: any) => id.id) } },
            limit,
            offset
        });
    }

    async getChildPostCount(postId: number): Promise<number> {

       // const cachedCount = this.childPostCountCache.get(postId);

        //if (cachedCount) {
        //    return cachedCount;
     //   }

        const count = await Post.count({ where: { parentId: postId } });
        //this.childPostCountCache.set(postId, count);
        return count;
    }

    async searchPostsByCity(cityId: number, query: string, limit: number = 10, offset: number = 0): Promise<Post[]> {
        return await Post.findAll({
            where: {
                cityId,
                text: {
                    [Op.like]: `%${query}%`
                },
                parentId: null
            },
            limit,
            offset,
            order: [['postedOn', 'DESC']]
        });
    }

    async getPostsByEvent(eventId: number, limit: number = 10, offset: number = 0): Promise<Post[]> {
        return await Post.findAll({
            where: { 
                eventId,
                parentId: null 
            },
            limit,
            offset,
            order: [['postedOn', 'DESC']]
        });
    }

    async getPostsByUser(userId: string, limit: number = 10, offset: number = 0): Promise<Post[]> {
        return await Post.findAll({
            where: { userId, parentId: null },
            limit,
            offset,
            order: [['postedOn', 'DESC']]
        });
    }

    async getPostsByOrganization(organizationId: string, limit: number = 10, offset: number = 0): Promise<Post[]> {
        return await Post.findAll({
            where: { organizationId, parentId: null },
            limit,
            offset,
            order: [['postedOn', 'DESC']]
        });
    }
}

export const postsService = new PostsService();