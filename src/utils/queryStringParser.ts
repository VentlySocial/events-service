import { ParsedQs } from 'qs';

export enum QueryValueType {
    STRING,
    NUMBER,
    BOOLEAN
}

export class QueryStringParser {
    constructor(private query: { [key: string]: undefined | string | string[] | ParsedQs | ParsedQs[]; }) {
        this.query = query;
    }

    public has(key: string): boolean {
        return this.query[key] !== undefined;
    }

    public get(key: string): string {
        const val = this.query[key];
        if (typeof val === 'string') {
            return val;
        } else if (Array.isArray(val)) {
            return val[0] as string;
        } else {
            return '';
        }
    }
    
    public getAs<T extends string | number | boolean>(key: string, type: QueryValueType): T {
        const val = this.query[key];
        if (type === QueryValueType.STRING) {
            return val as T;
        } else if (type === QueryValueType.NUMBER) {
            return parseInt(val as string) as T;
        } else if (type === QueryValueType.BOOLEAN) {
            if (val === undefined) {
                return false as T;
            }
            if ((val as string) === '') {
                return true as T;
            }
            return ((val as string).toLowerCase() === 'true') as T;
        }
        throw new Error(`Invalid type for key: ${key}`);
    }

    public getAsWithDefault<T extends string | number | boolean>(key: string, type: QueryValueType, defaultValue: T): T {
        if (this.has(key)) {
            return this.getAs<T>(key, type);
        }
        return defaultValue;
    }

    public getAsOrUndefined<T extends string | number | boolean>(key: string, type: QueryValueType): T | undefined {
        if (this.has(key)) {
            return this.getAs<T>(key, type);
        }
        return undefined;
    }
}