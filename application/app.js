const { Gateway, Wallets } = require('fabric-network');
const path = require('path');
const fs = require('fs');

const dppApiResponse = { 
  "@context": [
    "https://www.w3.org/2018/credentials/v1"
  ],
  "type": [
    "VerifiablePresentation"
  ],
  "holder": "urn:dpp:platform",
  "verifiableCredential": [
    {
      "@context": [
        "https://www.w3.org/2018/credentials/v1"
      ],
      "id": "urn:uuid:ec764f42-4538-4875-905f-1dcbc8bd58b6",
      "type": [
        "VerifiableCredential",
        "DigitalProductPassportCredential"
      ],
      "issuer": "urn:dpp:company:833c1141-f5e9-48f2-bba6-a91b9e10f298",
      "issuanceDate": "2026-03-15T10:00:01.500Z",
      "credentialSubject": {
        "id": "urn:dpp:batch:7516a0c3-88eb-4bf2-8bb3-50fe920aeb51",
        "batchNumber": "Batch-0001",
        "productionDate": "2026-03-17",
        "numberOfPieces": 34234,
        "season": "hfggfgh",
        "weight": "254245",
        "color": "5v4wre",
        "gender": "Male",
        "batchSpecificNotes": "tertert",
        "productNameStyleCode": "560abc",
        "buyerBrandName": "asdfghj ",
        "manufacturerName": "ABC Garments Ltd.",
        "manufacturerCountry": "Bangladesh",
        "manufacturerType": "MANUFACTURER",
        "fabricComposition": "2342324323",
        "fabricSource": "3242234",
        "recycledPart": "wrtwrt wrtwrt",
        "threadType": "234234234",
        "electricity": 345345,
        "water": 4354,
        "waste": 345345,
        "suppliers": [
          {
            "name": "dfgd dhdhgh",
            "tier": "Tier 1",
            "country": "ghdhdhf dhdgh",
            "supplierId": "b51aa5de-aadd-42dd-8fc5-394ca262a73f",
            "supplierType": "FABRIC"
          }
        ],
        "traceabilityTimeline": [
          {
            "name": "asdfghj ",
            "role": "Brand",
            "tier": "Tier 0",
            "country": null
          },
          {
            "name": "ABC Garments Ltd.",
            "role": "Manufacturer",
            "tier": "Tier 1",
            "country": "Bangladesh"
          },
          {
            "name": "dfgd dhdhgh",
            "role": "Supplier",
            "tier": "Tier 2",
            "country": "ghdhdhf dhdgh"
          }
        ],
        "certificates": []
      },
      "proof": {
        "type": "Ed25519Signature2018",
        "created": "2026-03-15T10:00:01.500Z",
        "verificationMethod": "urn:dpp:company:833c1141-f5e9-48f2-bba6-a91b9e10f298#key-1",
        "proofPurpose": "assertionMethod",
        "jws": "eyJhbGciOiJFZERTQSIsImI2NCI6ZmFsc2UsImNyaXQiOlsiYjY0Il19..6kaUQ-nQJ0ZjAhaG3Fro9yhKL-VxPBLZeGdv705fBXtOmUAEA7SHuUCdofLJQAzdz7au3c0ecSfnCx_b1GchAg"
      }
    }
  ],
  "proof": {
    "type": "Ed25519Signature2018",
    "created": "2026-03-15T10:50:01.816Z",
    "verificationMethod": "urn:dpp:platform#key-1",
    "proofPurpose": "authentication",
    "jws": "eyJhbGciOiJFZERTQSIsImI2NCI6ZmFsc2UsImNyaXQiOlsiYjY0Il19..6CfK4tMpo6NoRQw_pxwu8wPUoxaiYnioMDxkaAkItOPCljub1wF0jArEU_N-vdRiW7uVmgdzTVqegwe1ByjjDA"
  }
};

async function main() {

    const ccpPath = path.resolve(
        '..',
        'fabric-samples',
        'test-network',
        'organizations',
        'peerOrganizations',
        'org1.example.com',
        'connection-org1.json'
    );

    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

    const wallet = await Wallets.newFileSystemWallet('./wallet');

    const gateway = new Gateway();

    await gateway.connect(ccp, {
        wallet,
        identity: 'appUser',
        discovery: { enabled: true, asLocalhost: true }
    });

    const network = await gateway.getNetwork('mychannel');

    const contract = network.getContract('asset');

    await contract.submitTransaction('createAsset', 'asset1', '500');

    const result = await contract.evaluateTransaction('readAsset', 'asset1');

    console.log(`Result: ${result.toString()}`);

    await gateway.disconnect();
}

// main();

// Converts the API response to a blockchain asset only keeping the necessary fields
function convertToBlockchainAsset(apiResponse) {

    const data = apiResponse.data;

    return {
        passportId: data.token,
        brand: data.buyerBrand.name,
        batchNumber: data.batch.batchNumber,
        manufacturer: data.manufacturer.name,
        suppliers: data.suppliers.map(s => ({
            name: s.name,
            tier: s.tier
        })),
        sustainability: data.sustainability,
        certificates: data.certificates.map(c => ({
            type: c.type,
            reference: c.reference
        })),
        status: data.status,
        createdAt: data.mintedAt
    };
}

async function fromJson() {

    const ccpPath = path.resolve(
        __dirname,
        '..',
        'fabric-samples',
        'test-network',
        'organizations',
        'peerOrganizations',
        'org1.example.com',
        'connection-org1.json'
    );

    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

    const walletPath = path.join(__dirname, 'wallet');
    const wallet = await Wallets.newFileSystemWallet(walletPath);

    const gateway = new Gateway();

    await gateway.connect(ccp, {
        wallet,
        identity: 'appUser',
        discovery: { enabled: true, asLocalhost: true }
    });

    const network = await gateway.getNetwork('mychannel');

    const contract = network.getContract('asset');

    console.log("\n--- Creating DPP from JSON-LD ---");
    const passportId =  dppApiResponse.verifiableCredential[0].credentialSubject.id;
    // await contract.submitTransaction(
    //     "createDPPFull",
    //     passportId,
    //     JSON.stringify(dppApiResponse)
    // );
    try {
        await contract.submitTransaction(
            "createDPPFull",
            passportId,
            JSON.stringify(dppApiResponse)
        );

        console.log("DPP stored successfully");
    } catch (error) {
        console.log("Skipping creation");
    }

    // console.log("DPP stored successfully");

    // console.log("\n--- Reading DPP ---");

    // const result = await contract.evaluateTransaction(
    //     "readDPPFull",
    //     passportId
    // );

    // const parsed = JSON.parse(result.toString());

    // console.log("\nStored JSON-LD:\n");
    // console.log(JSON.stringify(parsed.jsonLD, null, 2));
    console.log("--- Adding Supplier ---");

    await contract.submitTransaction(
        'addSupplier',
        passportId,
        'Hashem Fabric',
        'Tier1'
    );

    console.log("Supplier Added\n");

    console.log("--- Updating Status ---");

    await contract.submitTransaction(
        'updateStatus',
        passportId,
        'VERIFIED'
    );

    console.log("Status Updated\n");

    console.log("--- Querying DPP ---");

    const result = await contract.evaluateTransaction(
        'readDPPFull',
        passportId
    );

    console.log("DPP Data:\n", result.toString());
    console.log("\n--- DPP HISTORY ---");

    const history = await contract.evaluateTransaction(
        'getHistory',
        passportId
    );

    // console.log(history.toString());

    const parsed = JSON.parse(history.toString());

    parsed.forEach((item, index) => {
        console.log("\nSTEP", index + 1);
        console.log("TX:", item.txId);
        console.log("DATA:", item.data);
    });
    gateway.disconnect();
}

fromJson();



// await contract.submitTransaction(
//     'createDPP',
//     'DPP1001',
//     'Bashundhara Group',
//     'Batch-0003',
//     'Nasif Garments',
//     JSON.stringify({ electricity: 2500, water: 4200 }),
//     JSON.stringify([{ type: "GOTS", ref: "9517536" }])
// );

///////////////////////////////////////////////////////////////////////
// Converting the blockchain asset to JSON-LD dynamically
// function convertToJSONLD(asset) {
//     const context = {
//         "dpp": "https://example.org/dpp/"
//     };
//     const fieldMapping = {
//         brand: "dpp:brand",
//         manufacturer: "dpp:manufacturer",
//         batchNumber: "dpp:batchNumber",
//         sustainability: "dpp:sustainability",
//         certificates: "dpp:certificate",
//         suppliers: "dpp:supplier",
//         status: "dpp:status",
//         createdAt: "dpp:createdAt"
//     };

//     const jsonLD = {
//         "@context": context,
//         "@type": "DigitalProductPassport",
//         "@id": asset.passportId
//     };

//     for (const key in asset) {

//         if (key === "passportId") continue;

//         if (fieldMapping[key]) {
//             jsonLD[key] = asset[key];
//             jsonLD["@context"][key] = fieldMapping[key];
//         }
//         else {
//             // unknown fields automatically added
//             jsonLD[key] = asset[key];
//         }
//     }

//     return jsonLD;
// }
///////////////////////////////////////////////////////////////////////////////
// const dppApiResponse = {
//     "success": true,
//     "data": {
//         "token": "g3rkeyT2AN5gByo8Hysw",
//         "mintedAt": "2026-03-12T14:26:22.833Z",
//         "status": "VERIFIED",
//         "batch": {
//             "batchNumber": "Batch-0003"
//         },
//         "buyerBrand": {
//             "name": "Bashundhara Group & Ltd."
//         },
//         "manufacturer": {
//             "name": "Nasif Garments and Clothes"
//         },
//         "suppliers": [
//             {
//                 "name": "Hashem Fabric",
//                 "tier": "Tier 1"
//             }
//         ],
//         "sustainability": {
//             "electricity": 2500,
//             "water": 4200,
//             "waste": 82
//         },
//         "certificates": [
//             {
//                 "type": "GOTS",
//                 "reference": "9517536"
//             }
//         ]
//     }
// };
////////////////////////////////////////////////////////////////////////////// proper json-LD
// {
//   "@context": [
//     "https://www.w3.org/2018/credentials/v1",
//     {
//       "schema": "https://schema.org/",
//       "dpp": "https://example.org/dpp#",

//       "id": "@id",
//       "type": "@type",

//       "productName": "schema:name",
//       "manufacturer": "schema:manufacturer",
//       "countryOfOrigin": "schema:countryOfOrigin",
//       "productionDate": "schema:productionDate",

//       "material": "schema:material",
//       "color": "schema:color",
//       "weight": "schema:weight",

//       "hasPart": "schema:hasPart",
//       "supplyChain": "dpp:supplyChain",
//       "traceabilityEvent": "dpp:traceabilityEvent",

//       "sustainability": "dpp:sustainability",
//       "certification": "schema:hasCertification"
//     }
//   ],
//   "type": "VerifiablePresentation",
//   "holder": "urn:dpp:platform",

//   "verifiableCredential": [
//     {
//       "id": "urn:uuid:ec764f42-4538-4875-905f-1dcbc8bd58b6",
//       "type": [
//         "VerifiableCredential",
//         "DigitalProductPassportCredential"
//       ],
//       "issuer": "did:web:example.com:company:833c1141-f5e9-48f2-bba6-a91b9e10f298",
//       "issuanceDate": "2026-03-15T10:00:01.500Z",

//       "credentialSubject": {
//         "id": "urn:dpp:batch:7516a0c3-88eb-4bf2-8bb3-50fe920aeb51",

//         "productName": "560abc",
//         "batchNumber": "Batch-0001",
//         "productionDate": "2026-03-17",

//         "manufacturer": {
//           "type": "Organization",
//           "name": "ABC Garments Ltd.",
//           "location": {
//             "type": "Place",
//             "name": "Bangladesh"
//           }
//         },

//         "countryOfOrigin": "Bangladesh",
//         "numberOfItems": 34234,

//         "material": {
//           "type": "Text",
//           "description": "2342324323"
//         },

//         "color": "unspecified",
//         "intendedGender": "Male",

//         "weight": {
//           "type": "QuantitativeValue",
//           "value": 254245,
//           "unitCode": "GRM"
//         },

//         "sustainability": {
//           "electricityConsumption": {
//             "value": 345345,
//             "unit": "kWh",
//             "scope": "batch"
//           },
//           "waterUsage": {
//             "value": 4354,
//             "unit": "L",
//             "scope": "batch"
//           },
//           "wasteGenerated": {
//             "value": 345345,
//             "unit": "kg",
//             "scope": "batch"
//           },
//           "recycledContent": "wrtwrt wrtwrt"
//         },

//         "supplyChain": [
//           {
//             "type": "Organization",
//             "name": "dfgd dhdhgh",
//             "role": "Fabric Supplier",
//             "tier": "Tier 2",
//             "location": {
//               "type": "Place",
//               "name": "ghdhdhf dhdgh"
//             },
//             "identifier": "b51aa5de-aadd-42dd-8fc5-394ca262a73f"
//           }
//         ],

//         "traceabilityEvent": [
//           {
//             "type": "Event",
//             "name": "Brand Ownership",
//             "actor": {
//               "type": "Organization",
//               "name": "asdfghj "
//             },
//             "tier": "Tier 0"
//           },
//           {
//             "type": "Event",
//             "name": "Manufacturing",
//             "actor": {
//               "type": "Organization",
//               "name": "ABC Garments Ltd."
//             },
//             "location": "Bangladesh",
//             "tier": "Tier 1"
//           },
//           {
//             "type": "Event",
//             "name": "Fabric Supply",
//             "actor": {
//               "type": "Organization",
//               "name": "dfgd dhdhgh"
//             },
//             "tier": "Tier 2"
//           }
//         ],

//         "certification": [
//           {
//             "type": "Certification",
//             "name": "Self-declared (placeholder)",
//             "issuer": "ABC Garments Ltd.",
//             "validFrom": "2026-03-15"
//           }
//         ],

//         "additionalNotes": "tertert"
//       },

//       "proof": {
//         "type": "Ed25519Signature2018",
//         "created": "2026-03-15T10:00:01.500Z",
//         "verificationMethod": "did:web:example.com#key-1",
//         "proofPurpose": "assertionMethod",
//         "jws": "eyJhbGciOiJFZERTQSIsImI2NCI6ZmFsc2UsImNyaXQiOlsiYjY0Il19..6kaUQ-nQJ0ZjAhaG3Fro9yhKL-VxPBLZeGdv705fBXtOmUAEA7SHuUCdofLJQAzdz7au3c0ecSfnCx_b1GchAg"
//       }
//     }
//   ],

//   "proof": {
//     "type": "Ed25519Signature2018",
//     "created": "2026-03-15T10:50:01.816Z",
//     "verificationMethod": "did:web:example.com#platform-key-1",
//     "proofPurpose": "authentication",
//     "jws": "eyJhbGciOiJFZERTQSIsImI2NCI6ZmFsc2UsImNyaXQiOlsiYjY0Il19..6CfK4tMpo6NoRQw_pxwu8wPUoxaiYnioMDxkaAkItOPCljub1wF0jArEU_N-vdRiW7uVmgdzTVqegwe1ByjjDA"
//   }
// }