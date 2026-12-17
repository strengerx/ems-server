import assert from "node:assert/strict";
import { test } from "node:test";
import { once } from "node:events";
import { randomBytes } from "node:crypto";

process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/ems-test";
process.env.JWT_SECRET = randomBytes(48).toString("base64url");

const { default: app } = await import("../src/app.js");
const { default: Employee } = await import("../src/models/employee.model.js");
const { default: Device } = await import("../src/models/device.model.js");
const { default: Activity } = await import("../src/models/activity.model.js");
const { signToken } = await import("../src/tokens/jwt.js");
const { generateDeviceToken, hashDeviceToken } = await import("../src/middlewares/deviceAuth.js");
const adminId = "aaaaaaaaaaaaaaaaaaaaaaaa";
const employeeId = "bbbbbbbbbbbbbbbbbbbbbbbb";
const deviceMongoId = "cccccccccccccccccccccccc";
const deviceId = "test-device";
const token = generateDeviceToken();
const employee = { _id: employeeId, role: "employee", active: true };
const admin = { _id: adminId, role: "admin", active: true };
const device = { _id: deviceMongoId, deviceId, employeeId, monitoringConsent: true, isActive: true, credentialHash: hashDeviceToken(token) };
const query = value => ({ then: (resolve, reject) => Promise.resolve(value).then(resolve, reject), select: () => ({ lean: async () => value }), lean: async () => value });
const adminToken = signToken({ payload: { id: adminId, role: "admin" } });
const employeeToken = signToken({ payload: { id: employeeId, role: "admin" } }); // forged/stale role claim cannot grant access

const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
const url = `http://127.0.0.1:${server.address().port}`;
const request = (path, method = "GET", credential, body) => fetch(url + path, {
    method, headers: { ...(credential ? { authorization: `Bearer ${credential}` } : {}),
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
});
const originals = {
    employee: Employee.findById, device: Device.findOne, createDevice: Device.create,
    updateDevice: Device.findOneAndUpdate, findDevice: Device.findById,
    insert: Activity.insertMany, create: Activity.create,
};
Employee.findById = id => query(String(id) === adminId ? admin : String(id) === employeeId ? employee : null);
Device.findOne = filter => query(filter.credentialHash === device.credentialHash && device.isActive && device.monitoringConsent ? device : null);
const sample = { deviceId, appName: "Editor", startedAt: "2026-01-01T10:00:00Z", endedAt: "2026-01-01T10:00:10Z", duration: 10 };

try {
    test("anonymous callers cannot read or mutate EMS resources", async () => {
        for (const [method, route] of [
            ["GET","/api/employees"], ["POST","/api/employees"], ["GET","/api/departments"],
            ["PATCH","/api/departments/id"], ["GET","/api/devices"], ["POST","/api/devices/register"],
            ["GET","/api/devices/self"], ["POST","/api/devices/heartbeat"],
            ["DELETE","/api/devices/id"], ["GET","/api/activities"], ["GET","/api/activities/device/id"],
            ["POST","/api/activities"], ["POST","/api/activities/bulk"], ["POST","/api/auth/register"],
        ]) {
            assert.equal((await request(route, method)).status, 401, route);
        }
    });
    test("employee role in database takes precedence over token role; disabled account denied", async () => {
        assert.equal((await request("/api/employees", "GET", employeeToken)).status, 403);
        assert.equal((await request("/api/devices/register", "POST", employeeToken, {})).status, 403);
        employee.active = false;
        assert.equal((await request("/api/employees", "GET", employeeToken)).status, 401);
        employee.active = true;
    });
    test("device credential cannot be used as an administrator or vice versa", async () => {
        assert.equal((await request("/api/activities", "GET", token)).status, 401);
        assert.equal((await request("/api/devices/self", "GET", adminToken)).status, 401);
        const self = await request("/api/devices/self", "GET", token);
        assert.equal(self.status, 200);
        assert.deepEqual((await self.json()).data, { deviceId });
    });
    test("device activation requires consent and active employee; raw credentials are never stored", async () => {
        let stored;
        Device.create = async input => {
            stored = input;
            return { toObject: () => ({ ...input, _id: deviceMongoId }) };
        };
        const enrollment = { employeeId, hostname: "Test desktop", username: "test-user",
            ipAddress: "127.0.0.1", macAddress: "test-only-mac", monitoringConsent: true };
        assert.equal((await request("/api/devices/register","POST",adminToken,{...enrollment,monitoringConsent:false})).status, 400);
        employee.active = false;
        assert.equal((await request("/api/devices/register","POST",adminToken,enrollment)).status, 403);
        employee.active = true;
        const response = await request("/api/devices/register","POST",adminToken,enrollment);
        assert.equal(response.status, 201);
        assert.equal(response.headers.get("cache-control"), "no-store");
        const result = (await response.json()).data;
        assert.match(result.token, /^[A-Za-z0-9_-]{43}$/);
        assert.equal(stored.credentialHash, hashDeviceToken(result.token));
        assert.equal(result.device.credentialHash, undefined);
        assert.equal(result.device.monitoringConsent, true);
        Device.create = originals.createDevice;
    });
    test("device heartbeat uses credential-bound identity and cannot spoof another device", async () => {
        let filterUsed;
        Device.findOneAndUpdate = (filter) => {
            filterUsed = filter;
            return query(device);
        };
        assert.equal((await request("/api/devices/heartbeat","POST",token,{deviceId:"other",status:"online"})).status,403);
        assert.equal((await request("/api/devices/heartbeat","POST",token,{deviceId,status:"online"})).status,200);
        assert.equal(filterUsed._id, deviceMongoId);
        assert.equal(filterUsed.credentialHash, hashDeviceToken(token));
        Device.findOneAndUpdate = originals.updateDevice;
    });
    test("activity writes are scoped to current employee and device and reject sensitive fields", async () => {
        let persisted;
        Activity.insertMany = async records => {
            persisted = records;
            return records.map(record => ({ toObject: () => record }));
        };
        assert.equal((await request("/api/activities/bulk","POST",token,[{...sample,deviceId:"other"}])).status,403);
        assert.equal((await request("/api/activities/bulk","POST",token,[{...sample,employeeId:adminId}])).status,403);
        assert.equal((await request("/api/activities/bulk","POST",token,[{...sample,windowTitle:"private"}])).status,400);
        assert.equal((await request("/api/activities/bulk","POST",token,[sample])).status,201);
        assert.equal(persisted[0].deviceId,deviceId);
        assert.equal(persisted[0].employeeId,employeeId);
        assert.equal(persisted[0].syncStatus,1);
        Activity.insertMany = originals.insert;
    });
    test("revoked, rotated or inactive credentials are rejected", async () => {
        device.monitoringConsent = false;
        assert.equal((await request("/api/devices/self","GET",token)).status,401);
        device.monitoringConsent = true;
        device.isActive = false;
        assert.equal((await request("/api/devices/self","GET",token)).status,401);
        device.isActive = true;
        employee.active = false;
        assert.equal((await request("/api/devices/self","GET",token)).status,403);
        employee.active = true;
        device.credentialHash = hashDeviceToken(generateDeviceToken());
        assert.equal((await request("/api/devices/self","GET",token)).status,401);
        device.credentialHash = hashDeviceToken(token);
    });
    test("admin token rotation and consent withdrawal invalidate the old credentials", async () => {
        const originalHash = device.credentialHash;
        const oldFind = Device.findById;
        const oldUpdate = Device.findByIdAndUpdate;
        Device.findById = () => query(device);
        Device.findOneAndUpdate = (filter, updates) => {
            assert.equal(filter._id, deviceMongoId);
            device.credentialHash = updates.credentialHash;
            return query(device);
        };
        Device.findByIdAndUpdate = (id, update) => {
            assert.equal(id, deviceMongoId);
            Object.assign(device, update.$set);
            if (update.$unset?.credentialHash) delete device.credentialHash;
            return query(device);
        };
        Activity.create = async value => ({ toObject: () => value });
        try {
            const rotate = await request(`/api/devices/${deviceMongoId}/rotate-token`,"POST",adminToken);
            assert.equal(rotate.status,200);
            const {token: nextToken} = (await rotate.json()).data;
            assert.equal(device.credentialHash,hashDeviceToken(nextToken));
            assert.notEqual(device.credentialHash,originalHash);
            assert.equal((await request("/api/devices/self","GET",token)).status,401);
            assert.equal((await request("/api/devices/self","GET",nextToken)).status,200);
            assert.equal((await request(`/api/devices/${deviceMongoId}`,"PATCH",adminToken,{monitoringConsent:false})).status,200);
            assert.equal(device.credentialHash,undefined);
            assert.equal((await request("/api/devices/self","GET",nextToken)).status,401);
        } finally {
            device.credentialHash = originalHash;
            device.monitoringConsent = true;
            Device.findById = oldFind;
            Device.findByIdAndUpdate = oldUpdate;
            Device.findOneAndUpdate = originals.updateDevice;
            Activity.create = originals.create;
        }
    });
    test("health endpoint does not expose host, database names or process internals", async () => {
        const response = await request("/health");
        assert.equal(response.status,503);
        assert.deepEqual((await response.json()).data,{ready:false});
    });
} finally {
    // node:test queues top-level tests; cleanup is registered after their completion.
    test.after(async () => {
        Employee.findById = originals.employee;
        Device.findOne = originals.device;
        Device.create = originals.createDevice;
        Device.findOneAndUpdate = originals.updateDevice;
        Device.findById = originals.findDevice;
        Activity.insertMany = originals.insert;
        Activity.create = originals.create;
        await new Promise(resolve => server.close(resolve));
    });
}
