import { Request, Response } from 'express';
import { postsService } from '../services/postsService';
import { Post, translatePost, translatePosts } from '../models/post';

export class PostsController {
  async createPost(req: Request, res: Response) {
    try {
      const post = await postsService.createPost(req.body);
      const createdPost = await postsService.getPostById(post.id);
      if (createdPost) {
        res.status(201).json(translatePost(createdPost));
      } else {
        res.status(404).json({ error: 'Post not found' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to create post' });
    }
  }

  async getPostById(req: Request, res: Response) {
    try {
      const post = await postsService.getPostById(Number(req.params.id));
      if (post) {
        res.json(translatePost(post));
      } else {
        res.status(404).json({ error: 'Post not found' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve post' });
    }
  }

  async updatePost(req: Request, res: Response) {
    try {
      const [updatedCount, updatedPosts] = await postsService.updatePost(Number(req.params.id), req.body);
      if (updatedCount > 0) {
        res.json(updatedPosts[0]);
      } else {
        res.status(404).json({ error: 'Post not found' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to update post' });
    }
  }

  async deletePost(req: Request, res: Response) {
    try {
      const deletedCount = await postsService.deletePost(Number(req.params.id));
      if (deletedCount > 0) {
        res.status(204).send();
      } else {
        res.status(404).json({ error: 'Post not found' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete post' });
    }
  }

  async getPostsByCity(req: Request, res: Response) {
    try {
      const { cityId, limit, offset } = req.query;
      const posts = await postsService.getPostsByCity(
        Number(cityId),
        Number(limit) || 10,
        Number(offset) || 0
      );
      res.json(translatePosts(posts));
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve posts' });
    }
  }

  async getPostsByEvent(req: Request, res: Response) {
    try {
      const { eventId, limit, offset } = req.query;
      const posts = await postsService.getPostsByEvent(
        Number(eventId),
        Number(limit) || 10,
        Number(offset) || 0
      );
      res.json(translatePosts(posts));
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve posts' });
    }
  }

  async getPostsByUser(req: Request, res: Response) {
    try {
      const { userId, limit, offset } = req.query;
      const posts = await postsService.getPostsByUser(
        Number(userId),
        Number(limit) || 10,
        Number(offset) || 0
      );
      res.json(translatePosts(posts));
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve posts' });
    }
  }

  async likePost(req: Request, res: Response) {
    try {
      const { postId, userId } = req.body;
      const likeCount = await postsService.likePost(postId, userId);
      res.json({ likeCount });
    } catch (error) {
      res.status(500).json({ error: 'Failed to like post' });
    }
  }

  async unlikePost(req: Request, res: Response) {
    try {
      const { postId, userId } = req.body;
      const likeCount = await postsService.unlikePost(postId, userId);
      res.json({ likeCount });
    } catch (error) {
      res.status(500).json({ error: 'Failed to unlike post' });
    }
  }

  async getPostComments(req: Request, res: Response) {
    try {
      const { postId, limit, offset } = req.query;
      const comments = await postsService.getPostComments(
        Number(postId),
        Number(limit) || 10,
        Number(offset) || 0
      ).then(comments => {
        res.json(translatePosts(comments));
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to retrieve comments' });
    }
  }
}

export const postsController = new PostsController();