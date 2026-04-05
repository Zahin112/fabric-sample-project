# Minimal Frontend Prompt for Fabric Sample Project

## Goal
Create a minimal web frontend for the existing Hyperledger Fabric `asset` chaincode project.

## Requirements
- Use JavaScript/TypeScript with React (or vanilla JS if preferred)
- Provide a simple UI with forms and result display
- Connect to backend APIs in `application` folder (assume Express endpoints or add new endpoints)
- Support these features:
  - Create asset (id, value)
  - Read asset by ID
  - Read DPP by passport/batch id
  - Show latest asset list or most recent query

## Backend assumptions
- `application/app.js` uses `fabric-network` to submit/evaluate chaincode.
- Existing operations: `createAsset`, `readAsset`, `createDPPFull`, `readDPPFull`.
- API path prefix: `/api` (e.g. `/api/assets`, `/api/assets/:id`, `/api/dpp/:id`).

## UI page spec
- Header: `Fabric Asset + DPP Dashboard`
- Form 1: `Create Asset`
  - Input: `assetId`, `value`
  - Button: `Create`
- Form 2: `Read Asset`
  - Input: `assetId`
  - Button: `Fetch`
- Form 3: `Read DPP`
  - Input: `passportId`
  - Button: `Fetch`
- Result panel: JSON pretty print + status message

## API call behavior
- `POST /api/assets` -> payload `{ assetId, value }`
- `GET /api/assets/:id` -> asset JSON
- `POST /api/dpp` -> payload `{ passportId }` or existing path
- `GET /api/dpp/:id` -> DPP JSON

## Deliverable
- Single-file minimal React component (`App.js` or `App.tsx`) or vanilla JS in `index.html`
- include fetch/axios calls + state management
- include error handling + loading states

## Additional instructions
1. Do not include deep styling; use basic layout and `pre` for JSON display.
2. Document where to wire backend endpoints in a brief comment.
3. Provide a short setup and run guide:
   - `npm install` in `application`
   - `node app.js` for backend
   - `npm start` in frontend

---

### Prompt for an AI developer
> Build a minimal frontend for an existing Hyperledger Fabric sample application. The backend exposes chaincode operations through REST endpoints in `application/app.js`. Focus on a single-page, single component app that can create and read assets, plus read the DPP structure. Keep it lightweight, avoid UI frameworks beyond React, and include instructions for connecting to the backend.
