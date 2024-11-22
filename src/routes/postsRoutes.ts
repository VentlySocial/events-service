import express, { Express } from 'express';
import { postsController } from '../controllers/postsController';
import authenticate, { optionalAuthenticate } from '../middlewares/auth';

export default function (app: Express) {
    app.get('/posts/:uuid', optionalAuthenticate, postsController.getPostById);
    app.delete('/posts/:uuid', authenticate, postsController.deletePost);
    app.get('/cities/:uuid/posts', optionalAuthenticate, postsController.getPostsByCity);
    app.post('/cities/:uuid/posts', authenticate, postsController.createCityPost);
    app.get('/cities/:uuid/posts/trending', authenticate, postsController.getTrendingPostsByCity);
    app.get('/events/:uuid/posts', optionalAuthenticate, postsController.getPostsByEvent);
    app.post('/events/:uuid/posts', authenticate, postsController.createEventPost);
    app.get('/organizations/:uuid/posts', optionalAuthenticate, postsController.getPostsByOrganization);
    app.post('/organizations/:uuid/posts', authenticate, postsController.createOrganizationPost);
    app.get('/users/:uuid/posts', optionalAuthenticate, postsController.getPostsByUser);
    app.get('/posts/:uuid', optionalAuthenticate, postsController.getPostById);
    app.get('/posts/:uuid/comments', optionalAuthenticate, postsController.getPostComments);
    app.post('/posts/:uuid/likes', authenticate, postsController.likePost);
    app.delete('/posts/:uuid/likes', authenticate, postsController.unlikePost);
    app.post('/posts/:uuid/comments', authenticate, postsController.createPostComment);

}