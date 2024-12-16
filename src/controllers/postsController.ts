import { Request, Response } from 'express';
import { postsService } from '../services/postsService';
import { Post, translatePost, translatePosts } from '../models/post';
import { NewPost } from '../models/newpost';
import { AuthenticatedRequest } from '../middlewares/auth';
import { v4 as uuidv4 } from 'uuid';
import { citiesService } from '../services/citiesService';
import { eventService } from '../services/eventService';
import { QueryStringParser, QueryValueType } from '../utils/queryStringParser';
import { organizationService } from '../services/organizationService';
import eventCohostService from '../services/eventCohostService';
import { notificationsService } from '../services/notificationsService';
import userService from '../services/userService';
import config from '../config/config';

export class PostsController {
  async createCityPost(req: AuthenticatedRequest, res: Response) {
    try {
      const cityUuid = req.params.uuid;

      const city = await citiesService.getCityByUuid(cityUuid);

      if (!city) {
        return res.status(404).json({ error: 'City not found' });
      }

      const newPost: NewPost = req.body;

      const post: Partial<Post> = { text: newPost.text, userId: req.user!.uuid, photoId: newPost.photoId, photoBlurHash: newPost.photoBlurHash, cityId: city.id, postedOn: new Date(), postTypeId: 1, uuid: uuidv4(), parentId: null, eventId: null, organizationId: null };

      const createdPost = await postsService.createPost(post);

      if (createdPost) {
        res.status(201).json(await translatePost(createdPost, req.user?.uuid));
      } else {
        res.status(404).json({ error: 'Post not found' });
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to create post' });
    }
  }

  async createEventPost(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.uuid!
      const eventUuid = req.params.uuid;

      const eventId = await eventService.getEventIdByUuid(eventUuid);
      if (!eventId) {
        return res.status(404).json({ error: 'Event not found' });
      }
      const event = await eventService.getEvent(eventId);
      if (!event) {
        return res.status(404).json({ error: 'Event not found' });
      }
      const newPost: NewPost = req.body;

      console.log(newPost);

      const post: Partial<Post> = { text: newPost.text, userId: req.user!.uuid, photoId: newPost.photoId, photoBlurHash: newPost.photoBlurHash, cityId: event.cityId, postedOn: new Date(), postTypeId: 1, uuid: uuidv4(), parentId: null, eventId: eventId, organizationId: event.organizationId };

      const createdPost = await postsService.createPost(post);

      if(newPost.sendSMS) {


        console.log('sending sms');
        await notificationsService.createSMSQueueEntry({
          uuid: uuidv4(),
          eventId: eventUuid,
          message: `${req.user?.firstName} has sent a message about ${event.name}: ${newPost.text.length > 100 ? newPost.text.substring(0, 100) + '...' : newPost.text}\n\nRead more at Vently: https://${config.webdomain}/e/${event.shortUrl}#t`
        }
        )
      }

      if (createdPost) {
        res.status(201).json(await translatePost(createdPost, req.user?.uuid));
      } else {
        res.status(404).json({ error: 'Post not found' });
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to create post' });
    }
  }

  async createPostComment(req: AuthenticatedRequest, res: Response) {
    try {
      const postUuid = req.params.uuid;

      const parentPost = await postsService.getPostByUuid(postUuid);
      if (!parentPost) {
        return res.status(404).json({ error: 'Post not found' });
      }

      const newPost: NewPost = req.body;

      const post: Partial<Post> = { text: newPost.text, userId: req.user!.uuid, photoId: newPost.photoId, photoBlurHash: newPost.photoBlurHash, cityId: parentPost.cityId, postedOn: new Date(), postTypeId: 2, uuid: uuidv4(), parentId: parentPost.id, eventId: parentPost.eventId, organizationId: parentPost.organizationId };

      const createdPost = await postsService.createPost(post);
      if (createdPost) {
        res.status(201).json(await translatePost(createdPost, req.user?.uuid));
      } else {
        res.status(404).json({ error: 'Post not found' });
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to create post' });
    }
  }

  async createOrganizationPost(req: AuthenticatedRequest, res: Response) {
    try {
      const organizationUuid = req.params.uuid;
      const org = await organizationService.getOrganization(organizationUuid);
      if (!org) {
        return res.status(404).json({ error: 'Organization not found' });
      }
      const city = await citiesService.getCityByUuid(org.cityId!);
      if (!city) {
        return res.status(404).json({ error: 'City not found' });
      }

      const newPost: NewPost = req.body;

      const post: Partial<Post> = { text: newPost.text, userId: req.user!.uuid, photoId: newPost.photoId, photoBlurHash: newPost.photoBlurHash, cityId: city.id, postedOn: new Date(), postTypeId: 1, uuid: uuidv4(), parentId: null, organizationId: organizationUuid };

      const createdPost = await postsService.createPost(post);
      if (createdPost) {
        res.status(201).json(await translatePost(createdPost, req.user?.uuid));
      } else {
        res.status(404).json({ error: 'Post not found' });
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to create post' });
    }
  }

  async getPostsByOrganization(req: AuthenticatedRequest, res: Response) {
    try {
      const organizationUuid = req.params.uuid;
      const queryString = new QueryStringParser(req.query);
      const limit = queryString.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
      const offset = queryString.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);

      const posts = await postsService.getPostsByOrganization(
        organizationUuid,
        limit,
        offset
      );
      res.json(await translatePosts(posts, req.user?.uuid));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to retrieve posts' });
    }
  }

  async getPostById(req: AuthenticatedRequest, res: Response) {
    try {
      const post = await postsService.getPostByUuid(req.params.uuid);
      if (post) {
        res.json(translatePost(post, req.user?.uuid));
      } else {
        res.status(404).json({ error: 'Post not found' });
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to retrieve post' });
    }
  }

  async deletePost(req: AuthenticatedRequest, res: Response) {
    try {
      const post = await postsService.getPostByUuid(req.params.uuid);
      if (!post) {
        return res.status(404).json({ error: 'Post not found' });
      }
      if (post.userId !== req.user!.uuid) {
        return res.status(403).json({ error: 'You are not authorized to delete this post' });
      }
      const deletedCount = await postsService.deletePostByUuid(req.params.uuid);
      if (deletedCount > 0) {
        res.status(204).send();
      } else {
        res.status(404).json({ error: 'Post not found' });
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to delete post' });
    }
  }

  async getPostsByCity(req: AuthenticatedRequest, res: Response) {
    try {
      const queryString = new QueryStringParser(req.query);
      const limit = queryString.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
      const offset = queryString.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);
      const cityUuid = req.params.uuid;

      const city = await citiesService.getCityByUuid(cityUuid);
      if (!city) {
        return res.status(404).json({ error: 'City not found' });
      }

      const posts = await postsService.getPostsByCity(
        city.id,
        limit,
        offset
      );
      res.json(await translatePosts(posts, req.user?.uuid));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to retrieve posts' });
    }
  }

  async getPostsByEvent(req: AuthenticatedRequest, res: Response) {
    try {
      const eventUuid = req.params.uuid;
      const queryString = new QueryStringParser(req.query);
      const limit = queryString.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
      const offset = queryString.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);

      const eventId = await eventService.getEventIdByUuid(eventUuid);
      if (!eventId) {
        return res.status(404).json({ error: 'Event not found' });
      }
      const posts = await postsService.getPostsByEvent(
        eventId,
        limit,
        offset
      );
      res.json(await translatePosts(posts, req.user?.uuid));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to retrieve posts' });
    }
  }

  async getPostsByUser(req: AuthenticatedRequest, res: Response) {
    try {
      const userUuid = req.params.uuid;
      const queryString = new QueryStringParser(req.query);
      const limit = queryString.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
      const offset = queryString.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);

      const posts = await postsService.getPostsByUser(
        userUuid,
        limit,
        offset
      );
      res.json(await translatePosts(posts, req.user?.uuid));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to retrieve posts' });
    }
  }

  async likePost(req: AuthenticatedRequest, res: Response) {
    try {
      const postUuid = req.params.uuid;
      const postId = await postsService.getPostIdForUuid(postUuid);
      const likeCount = await postsService.likePost(postId, req.user!.uuid);
      res.json({ likeCount });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to like post' });
    }
  }

  async unlikePost(req: AuthenticatedRequest, res: Response) {
    try {
      const postUuid = req.params.uuid;
      const postId = await postsService.getPostIdForUuid(postUuid);
      const likeCount = await postsService.unlikePost(postId, req.user!.uuid);
      res.json({ likeCount });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to unlike post' });
    }
  }

  async getPostComments(req: AuthenticatedRequest, res: Response) {
    try {
      const postUuid = req.params.uuid;
      const { limit, offset } = req.query;
      const post = await postsService.getPostByUuid(postUuid);
      if (!post) {
        return res.status(404).json({ error: 'Post not found' });
      }
      await postsService.getPostComments(
        post.id,
        Number(limit) || 10,
        Number(offset) || 0
      ).then(async comments => {
        res.json(await translatePosts(comments, req.user?.uuid));
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to retrieve comments' });
    }
  }

  async getTrendingPostsByCity(req: AuthenticatedRequest, res: Response) {
    try {
      const queryString = new QueryStringParser(req.query);
      const limit = queryString.getAsWithDefault<number>('limit', QueryValueType.NUMBER, 10);
      const offset = queryString.getAsWithDefault<number>('offset', QueryValueType.NUMBER, 0);
      const cityUuid = req.params.uuid;

      const city = await citiesService.getCityByUuid(cityUuid);
      if (!city) {
        return res.status(404).json({ error: 'City not found' });
      }

      const posts = await postsService.getTrendingPostsByCity(
        city.id,
        limit,
        offset
      );
      res.json(await translatePosts(posts, req.user?.uuid));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to retrieve posts' });
    }
  }
}

export const postsController = new PostsController();