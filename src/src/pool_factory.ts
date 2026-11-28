
export type PoolTemplate<T,K extends keyof T & string> = {
    fields: (keyof T & string)[];
    id_field: K;
};

export function create_pool_template<T extends Record<string, any>, K extends keyof T & string>(template:T, id_field:K):PoolTemplate<T,K>{
    const fields = Object.keys(template) as (keyof T & string)[];

    return {
        fields,
        id_field
    }
}

export type Pool<T, K extends keyof T & string> = {
    data: {
        [P in keyof T]: T[P][]
    };

    indexByID: Map<T[K] & (string | number), number>;
    next_id: number;

    add(obj: T): number;
    remove(eid: number): boolean;
    has(eid: number): boolean;
    indexOf(eid: number): number;
    clear(): void;
    get(eid: number): T | null;
    create_id(): number;

    readonly size: number;
};

export function create_pool<T extends Record<string, any>, K extends keyof T & string>(fields: (keyof T)[], idField:K):Pool<T,K> {
    if (!fields.includes(idField)) {
        throw new Error(`[pool_factory:create_pool]:Missing ID field: ${String(idField)}`);
    }

    const data = Object.fromEntries(
        fields.map((field:any) => [field, []])
    );

    const indexByID = new Map();

    return {
        data,
        indexByID,
        next_id:0,

        add(obj:any):number {
            const id = obj[idField];

            if (indexByID.has(id)) {
                throw new Error(`[pool_factory:add]:Duplicate ID: ${id}`);
            }

            const index = data[idField].length;

            for (const field of fields) {
                if (!(field in obj)) {
                    throw new Error(`[pool_factory:add]:Missing field: ${String(field)}`);
                }

                data[field][index] = obj[field];
            }

            indexByID.set(id, index);

            return index;
        },

        remove(eid:number):boolean {
            const index = indexByID.get(eid);

            if (index === undefined) return false;

            const last = data[idField].length - 1;
            const lastId = data[idField][last];

            for (const field of fields) {
                data[field][index] = data[field][last];
                data[field].pop();
            }

            indexByID.delete(eid);

            if (index !== last) {
                indexByID.set(lastId, index);
            }

            return true;
        },

        has(eid:number):boolean {
            return indexByID.has(eid);
        },

        indexOf(eid:number):number {
            return indexByID.get(eid) ?? -1;
        },

        clear():void {
            for (const field of fields) {
                data[field].length = 0;
            }

            indexByID.clear();
        },

        get(eid:number): T | null {
            const index = indexByID.get(eid);

            if (index === undefined) return null;

            const obj:any = {};

            for (const field of fields) {
                obj[field] = data[field][index];
            }

            return obj;
        },
        create_id():number{
            return this.next_id++;
        },

        get size():number {
            return data[idField].length;
        }
    };
}
