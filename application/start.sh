#!/bin/bash

set -e  # stop on error

echo " Bringing network down..."
cd ../fabric-samples/test-network
./network.sh down

echo " Starting network with CA..."
./network.sh up createChannel -ca

echo " Deploying chaincode..."
./network.sh deployCC -ccn asset -ccp ../../chaincode/asset-transfer -ccl javascript

echo " Returning to application folder..."
cd ../../fabric_sample_project/application

echo " Cleaning wallet..."
rm -rf wallet

echo " Enrolling admin..."
node enrolladmin.js

echo " Registering user..."
node registeruser.js

echo " Setup complete!"