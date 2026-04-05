const { Contract } = require('fabric-contract-api');

class AssetContract extends Contract {

    async createAsset(ctx, id, value) {
        const asset = {
            id,
            value
        };

        await ctx.stub.putState(id, Buffer.from(JSON.stringify(asset)));
        return JSON.stringify(asset);
    }

    async readAsset(ctx, id) {
        const assetJSON = await ctx.stub.getState(id);

        if (!assetJSON || assetJSON.length === 0) {
            throw new Error(`Asset ${id} does not exist`);
        }

        return assetJSON.toString();
    }
}

module.exports = AssetContract;