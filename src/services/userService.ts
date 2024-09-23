import axios from 'axios';
import NodeCache from 'node-cache';
import services from '../config/services';
import systemAuthToken from '../utils/systemAuthToken';
import { LRUCache } from 'lru-cache';
import { User } from '../models/user';
class UserService {
    private cache: NodeCache;

    constructor() {
        this.cache = new NodeCache({ stdTTL: 300 }); // Cache for 5 minutes
    } 

    

    async getUser(uuid: string) : Promise<User> {
        const cachedUser = this.cache.get<User>(uuid);
        if (cachedUser) {
            return cachedUser;
        }

        try {
            const response = await axios.get(`${services.userDataServiceUrl}/internal/users/${uuid}`, {
                headers: {
                    Authorization: `Bearer ` + systemAuthToken
                }
            });
            const user: User = response.data;
            this.cache.set(uuid, user);
            return user;
        } catch (error) {
            throw new Error(`Failed to fetch user: ${error}`);
        }
    }

    async cacheUsers(uuids: string[]) {
        const cachedUsers = this.cache.mget<User>(uuids);
        const uncachedUsers = uuids.filter(uuid => !cachedUsers[uuid]);

        if (uncachedUsers.length > 0) {
            const response = await axios.post(`${services.userDataServiceUrl}/internal/users/batch`, { uuids: uncachedUsers }, {
                headers: {
                    Authorization: `Bearer ` + systemAuthToken
                }
            });
            const users: User[] = response.data;
            const cacheEntries = users.map(user => ({ key: user.uuid, val: user }));
            this.cache.mset(cacheEntries);  
        }
    }
}

const userService = new UserService();
export default userService;
