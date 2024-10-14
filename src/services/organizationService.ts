import { Organization } from '../models/organization';
import sequelize from '../config/db';
import { LRUCache } from 'lru-cache';
import axios from 'axios';
import services from '../config/services';
import systemAuthToken from '../utils/systemAuthToken';

export class OrganizationService {
    private orgCache: LRUCache<string, Organization>;

    constructor() {
        this.orgCache = new LRUCache<string, Organization>({ max: 10000, ttl: 1000 * 60 * 1 });
    }

    async getOrganization(uuid: string): Promise<Organization | null> {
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

        if (response.data.organization) {
            const organization = response.data.organization;
            this.orgCache.set(uuid, organization);
            return organization;
        }

        return null;
    }
    
}

export const organizationService = new OrganizationService();
