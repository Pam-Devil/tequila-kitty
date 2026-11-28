
export function create_pool(fields:any, idField:string) {
    if (!fields.includes(idField)) {
        throw new Error(`[pool_factory:create_pool]:Missing ID field: ${idField}`);
    }

    const data = Object.fromEntries(
        fields.map((field:any) => [field, []])
    );

    const indexByID = new Map();

    return {
        data,
        indexByID,
        next_id:0,

        add(obj:any) {
            const id = obj[idField];

            if (indexByID.has(id)) {
                throw new Error(`[pool_factory:add]:Duplicate ID: ${id}`);
            }

            const index = data[idField].length;

            for (const field of fields) {
                if (!(field in obj)) {
                    throw new Error(`[pool_factory:add]:Missing field: ${field}`);
                }

                data[field][index] = obj[field];
            }

            indexByID.set(id, index);

            return index;
        },

        remove(eid:number) {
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

        has(eid:number) {
            return indexByID.has(eid);
        },

        indexOf(eid:number) {
            return indexByID.get(eid);
        },

        clear() {
            for (const field of fields) {
                data[field].length = 0;
            }

            indexByID.clear();
        },

        get(eid:number) {
            const index = indexByID.get(eid);

            if (index === undefined) return null;

            const obj:any = {};

            for (const field of fields) {
                obj[field] = data[field][index];
            }

            return obj;
        },
        create_id(){
            return this.next_id++;
        },

        get size() {
            return data[idField].length;
        }
    };
}
