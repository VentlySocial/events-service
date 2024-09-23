import express, { Express } from 'express';
import { postsController } from '../controllers/postsController';

export default function (app: Express) {

    app.post('/posts', postsController.createPost);
    app.get('/posts/:id', postsController.getPostById);
    app.put('/posts/:id', postsController.updatePost);
    app.delete('/posts/:id', postsController.deletePost);
    app.get('/city/:uuid/posts', postsController.getPostsByCity);
    app.get('/events/:uuid/posts', postsController.getPostsByEvent);
    app.get('/users/:uuid/posts', postsController.getPostsByUser);
    app.get('/posts/:uuid', postsController.getPostById);
    app.get('/posts/:uuid/comments', postsController.getPostComments);
    app.post('/posts/:uuid/likes', postsController.likePost);
    app.delete('/posts/:uuid/likes', postsController.unlikePost);

}