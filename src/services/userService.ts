import axios from 'axios';
import NodeCache from 'node-cache';
import services from '../config/services';
import systemAuthToken from '../utils/systemAuthToken';

class UserService {
    private cache: NodeCache;

    constructor() {
        this.cache = new NodeCache({ stdTTL: 300 }); // Cache for 5 minutes
    }

    async getUser(uuid: string) {
        const cachedUser = this.cache.get(uuid);
        if (cachedUser) {
            return cachedUser;
        }

        try {
            const response = await axios.get(`${services.userDataServiceUrl}/internal/users/${uuid}`, {
                headers: {
                    Authorization: `Bearer ` + systemAuthToken
                }
            });
            const user = response.data;
            this.cache.set(uuid, user);
            return user;
        } catch (error) {
            throw new Error(`Failed to fetch user: ${error}`);
        }
    }
}

const userService = new UserService();
export default userService;
