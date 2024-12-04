import { Organization } from '../models/organization';
import sequelize from '../config/db';
import { LRUCache } from 'lru-cache';
import axios from 'axios';
import services from '../config/services';
import systemAuthToken from '../utils/systemAuthToken';
import { SimpleOrganization } from '../models/simpleOrganization';
import { SimpleUser } from '../models/simpleUser';

export class OrganizationService {
    private orgCache: LRUCache<string, SimpleOrganization>;

    constructor() {
        this.orgCache = new LRUCache<string, SimpleOrganization>({ max: 10000, ttl: 1000 * 60 * 1 });
    }

    async getOrganization(uuid: string): Promise<SimpleOrganization | null> {
        try {
        const cachedOrg = this.orgCache.get(uuid);
        if (cachedOrg) {
            return cachedOrg;
        }

        const response = await axios.get(`${services.userDataServiceUrl}/internal/organizations/${uuid}`, {
            headers: {
                Authorization: `Bearer ` + systemAuthToken
            }
        });
        if (!response || !response.data) {
            return null;
        }

        if (response.data) {
            const organization = response.data;
            this.orgCache.set(uuid, organization);
            return organization;
        }

        return null;
        } catch (error) {
            console.error('Error fetching organization:', error);
            return null;
        }
    }

    async followOrganization(userId: string, organizationId: string) {
        await axios.post(`${services.userDataServiceUrl}/internal/organizations/${organizationId}/followers`, {
            userId: userId
        }, {
            headers: {
                Authorization: `Bearer ` + systemAuthToken
            }
        });
    }

    async getOrganizationFollowers(organizationId: string): Promise<SimpleUser[]> {
        const response = await axios.get(`${services.userDataServiceUrl}/organizations/${organizationId}/followers?limit=100000&offset=0`, {
            headers: {
                Authorization: `Bearer ` + systemAuthToken
            }
        });
        return response.data;
    }
    
}

export const organizationService = new OrganizationService();
