import { cache } from './cache';
import { Event } from '../models/event';

export class uuids {
    static getIdForUUID(uuid: string): number | undefined {
        let ids = cache.get(uuid);
        if (ids && ids.length > 0) {
            return parseInt(ids[0]);
        }
        return undefined;
    }

    static setIdForUUID(uuid: string, id: number): void {
        cache.set(uuid, [id.toString()]);
    }
        
    static async lookupEventIdForUUID(uuid: string): Promise<number | null> {
        try {

            const id = this.getIdForUUID(uuid);
            if (id) {
                return id;
            }

            const event = await Event.findOne({ where: { uuid } });
            if (event) {
                this.setIdForUUID(uuid, event.id);
                return event.id;
            }
            return null;
        } catch (error: any) {
            throw new Error(`Error looking up event ID for UUID: ${error.message}`);
        }
    }
}