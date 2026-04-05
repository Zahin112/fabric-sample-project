const { Contract } = require('fabric-contract-api');
const { json } = require('node:stream/consumers');

class DPPContract extends Contract {

    // async createDPP(ctx, passportId, brand, batchNumber, manufacturer, sustainabilityJSON, certificatesJSON) {

    //     const exists = await ctx.stub.getState(passportId);

    //     if (exists && exists.length > 0) {
    //         throw new Error(`DPP ${passportId} already exists`);
    //     }

    //     const dpp = {
    //         passportId,
    //         brand,
    //         batchNumber,
    //         manufacturer,
    //         sustainability: JSON.parse(sustainabilityJSON),
    //         certificates: JSON.parse(certificatesJSON),
    //         suppliers: [],
    //         status: "CREATED",
    //         createdAt: new Date().toISOString()
    //     };

    //     await ctx.stub.putState(
    //         passportId,
    //         Buffer.from(JSON.stringify(dpp))
    //     );

    //     return JSON.stringify(dpp);
    // }

    async createDPPFull(ctx, passportId, jsonLDstring) {
        jsonLDResponse = JSON.parse(jsonLDstring);
        println('jsonLDResponse', jsonLDResponse);
        const exists = await ctx.stub.getState(passportId);
        println('Exists ' , exists);

        if (exists && exists.length > 0) {
            throw new Error(`DPP ${passportId} already exists`);
        }

        const asset = {
            passportId,
            jsonLD: jsonLDResponse,
            docType: "DPP",
            createdAt: jsonLDResponse.proof.createdAt
        };

        await ctx.stub.putState(
            passportId,
            Buffer.from(JSON.stringify(asset))
        );

        return JSON.stringify(asset);
    }

    async addSupplier(ctx, passportId, supplierName, tier) {

        const data = await ctx.stub.getState(passportId);

        if (!data || data.length === 0) {
            throw new Error(`DPP ${passportId} not found`);
        }

        const dpp = JSON.parse(data.toString());
        console.log('adding supplier to dpp', dpp);
        if (!dpp.suppliers) {
            dpp.suppliers = [];
        }
        dpp.suppliers.push({
            name: supplierName,
            tier: tier
        });

        await ctx.stub.putState(
            passportId, Buffer.from(JSON.stringify(dpp))
        );

        return JSON.stringify(dpp);
    }

    async updateStatus(ctx, passportId, newStatus) {

        const data = await ctx.stub.getState(passportId);

        const dpp = JSON.parse(data.toString());

        dpp.status = newStatus;

        await ctx.stub.putState(
            passportId,
            Buffer.from(JSON.stringify(dpp))
        );

        return JSON.stringify(dpp);
    }

    // async readDPP(ctx, passportId) {

    //     const data = await ctx.stub.getState(passportId);

    //     if (!data || data.length === 0) {
    //         throw new Error(`DPP ${passportId} not found`);
    //     }

    //     return data.toString();
    // }

    async readDPPFull(ctx, passportId) {

        const data = await ctx.stub.getState(passportId);

        if (!data || data.length === 0) {
            throw new Error(`DPP ${passportId} not found`);
        }

        return data.toString();
    }

    async getHistory(ctx, passportId) {

        const iterator = await ctx.stub.getHistoryForKey(passportId);

        const history = [];

        while (true) {

            const res = await iterator.next();

            if (res.value) {

                const record = {};

                record.txId = res.value.txId;
                record.timestamp = res.value.timestamp;

                if (res.value.isDelete) {
                    record.data = "DELETED";
                } else {
                    record.data = JSON.parse(res.value.value.toString());
                }

                history.push(record);
            }

            if (res.done) {
                await iterator.close();
                return JSON.stringify(history);
            }
        }
    }
}

module.exports = DPPContract;