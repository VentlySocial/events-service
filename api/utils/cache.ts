import { LRUCache } from 'lru-cache';

export const cache = new LRUCache<string, string[]>({
    max: 100000
});