import axios from 'axios';
import NodeCache from 'node-cache';
import services from '../config/services';
import systemAuthToken from '../utils/systemAuthToken';
import { LRUCache } from 'lru-cache';
import { User } from '../models/user';
import { normalizePhoneNumber } from '../utils/phoneNumber';
import { SimpleUser } from '../models/simpleUser';
class UserService {
    private userCache: LRUCache<string, User>;
    private organizationsForUserCache: LRUCache<string, string[]>;

    constructor() {
        this.userCache = new LRUCache<string, User>({ max: 10000, ttl: 1000 * 60 * 1 });
        this.organizationsForUserCache = new LRUCache<string, string[]>({ max: 100000, ttl: 1000 * 60 * 1 });
    }

    async getUserFollowers(uuid: string): Promise<SimpleUser[]> {
        const response = await axios.get(`${services.userDataServiceUrl}/users/${uuid}/followers?limit=100000&offset=0`, {
            headers: {
                Authorization: `Bearer ` + systemAuthToken
            }
        });
        return response.data;
    }



    async getUserOrganizationIds(uuid: string): Promise<string[]> {
        const cachedOrganizationIds = this.organizationsForUserCache.get(uuid);
        if (cachedOrganizationIds) {
            return cachedOrganizationIds;
        }
        const response = await axios.get(`${services.userDataServiceUrl}/internal/users/${uuid}/organizations`, {
            headers: {
                Authorization: `Bearer ` + systemAuthToken
            }
        });
        if (!response || !response.data) {
            return [];
        }
        const organizationIds = response.data.map((organization: any) => organization.uuid);
        this.organizationsForUserCache.set(uuid, organizationIds);
        return organizationIds;
    }

    async getUser(uuid: string): Promise<User> {
        const cachedUser = this.userCache.get(uuid);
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
            this.userCache.set(uuid, user);
            return user;
        } catch (error) {
            throw new Error(`Failed to fetch user: ${error}`);
        }
    }

    getCachedUser(uuid: string): User | undefined {
        return this.userCache.get(uuid);
    }

    getSimpleUser(user: User): SimpleUser {
        return {
            uuid: user.uuid,
            name: user.firstName + ' ' + user.lastName,
            profilePicture: user.profilePhotoId,
            profilePictureBlurhash: user.profilePhotoBlurhash
        } as SimpleUser;
    }
    async getUsers(uuids: string[]): Promise<SimpleUser[]> {
        const users: SimpleUser[] = [];
        const idsToFetch: string[] = [];
        for (const uuid of uuids) {
            const cachedUser = this.getCachedUser(uuid);
            if (cachedUser) {
                users.push(this.getSimpleUser(cachedUser));
            } else {
                idsToFetch.push(uuid);
            }
        }

        try {
            const response = await axios.post(`${services.userDataServiceUrl}/internal/users/batch`, { uuids: idsToFetch }, {
                headers: {
                    Authorization: `Bearer ` + systemAuthToken
                }
            });
            const responseUsers: User[] = response.data;
            for (const user of responseUsers) {
                this.userCache.set(user.uuid, user);
                users.push(this.getSimpleUser(user));
            }

            return users;
        } catch (error) {
            throw new Error(`Failed to fetch user: ${error}`);
        }
    }

    async getUserByPhoneNumber(phoneNumber: string): Promise<User> {
        const normalizedPhoneNumber = normalizePhoneNumber(phoneNumber);
        const response = await axios.get(`${services.userDataServiceUrl}/internal/users?phoneNumber=${normalizedPhoneNumber}`, {
            headers: {
                Authorization: `Bearer ` + systemAuthToken
            }
        });
        return response.data.user;
    }

    async createUserForPhoneNumber(phoneNumber: string, firstName?: string, lastName?: string): Promise<User> {
        const normalizedPhoneNumber = normalizePhoneNumber(phoneNumber);
        const response = await axios.post(`${services.userDataServiceUrl}/internal/users`, {
            phoneNumber: normalizedPhoneNumber,
            firstName: firstName,
            lastName: lastName
        }, {
            headers: {
                Authorization: `Bearer ` + systemAuthToken
            }
        });
        return response.data;
    }

    async isOwnerOfOrganization(userId: string, organizationId: string) {
        const organizations = await this.getUserOrganizationIds(userId);
        if(organizations.includes(organizationId)) {
            return true;
        } else {
            return false;
        }
    }

    async followUser(userId: string, userToFollowId: string) {
        await axios.post(`${services.userDataServiceUrl}/internal/users/${userToFollowId}/followers`, {
            followerId: userId
        }, {
            headers: {
                Authorization: `Bearer ` + systemAuthToken
            }
        });
    }

    async cacheUsers(uuids: string[]) {

        const cachedUsers: { [key: string]: User } = {};
        for (const uuid of uuids) {
            const cachedUser = this.userCache.get(uuid);
            if (cachedUser) {
                cachedUsers[uuid] = cachedUser;
            }
        }

        const uncachedUsers = uuids.filter(uuid => !cachedUsers[uuid]);

        if (uncachedUsers.length > 0) {
            const response = await axios.post(`${services.userDataServiceUrl}/internal/users/batch`, { uuids: uncachedUsers }, {
                headers: {
                    Authorization: `Bearer ` + systemAuthToken
                }
            });
            const users: User[] = response.data;
            users.map(user => { this.userCache.set(user.uuid, user); });
        }
    }

    async getBatchFollowingStatus(userId: string, uuids: string[]) : Promise<{ id: string, isFollowing: boolean }[]> {
        const response = await axios.post(`${services.userDataServiceUrl}/internal/followers`, { userId, uuids }, {
            headers: {
                Authorization: `Bearer ` + systemAuthToken
            }
        });
        return response.data;
    }
}

const userService = new UserService();
export default userService;
