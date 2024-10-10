import express, { Express } from 'express';
import { postsController } from '../controllers/postsController';

export default function (app: Express) {
    app.get('/posts/:uuid', postsController.getPostById);
    app.delete('/posts/:uuid', postsController.deletePost);
    app.get('/city/:uuid/posts', postsController.getPostsByCity);
    app.post('/city/:uuid/posts', postsController.createCityPost);
    app.get('/events/:uuid/posts', postsController.getPostsByEvent);
    app.post('/events/:uuid/posts', postsController.createEventPost);
    app.get('/organizations/:uuid/posts', postsController.getPostsByOrganization);
    app.post('/organizations/:uuid/posts', postsController.createOrganizationPost);
    app.get('/users/:uuid/posts', postsController.getPostsByUser);
    app.get('/posts/:uuid', postsController.getPostById);
    app.get('/posts/:uuid/comments', postsController.getPostComments);
    app.post('/posts/:uuid/likes', postsController.likePost);
    app.delete('/posts/:uuid/likes', postsController.unlikePost);
    app.post('/posts/:uuid/comments', postsController.createPostComment);

}