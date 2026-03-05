"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.areIpsInSameSubnet = void 0;
const node_net_1 = require("node:net");
const getIPv4SubnetValue = (ip, prefixLength) => {
    const octets = ip.split('.').map((part) => Number(part));
    if (octets.length !== 4 ||
        octets.some((octet) => Number.isNaN(octet) || octet < 0 || octet > 255)) {
        return null;
    }
    const value = ((octets[0] << 24) >>> 0) |
        ((octets[1] << 16) >>> 0) |
        ((octets[2] << 8) >>> 0) |
        (octets[3] >>> 0);
    if (prefixLength <= 0) {
        return 0;
    }
    if (prefixLength >= 32) {
        return value;
    }
    const mask = (0xffffffff << (32 - prefixLength)) >>> 0;
    return value & mask;
};
const areIpsInSameSubnet = (expectedIp, incomingIp, prefixLength = 24) => {
    const expectedVersion = (0, node_net_1.isIP)(expectedIp);
    const incomingVersion = (0, node_net_1.isIP)(incomingIp);
    if (expectedVersion === 4 && incomingVersion === 4) {
        const expectedSubnet = getIPv4SubnetValue(expectedIp, prefixLength);
        const incomingSubnet = getIPv4SubnetValue(incomingIp, prefixLength);
        if (expectedSubnet === null || incomingSubnet === null) {
            return expectedIp === incomingIp;
        }
        return expectedSubnet === incomingSubnet;
    }
    if (expectedVersion === 6 && incomingVersion === 6) {
        return expectedIp === incomingIp;
    }
    return expectedIp === incomingIp;
};
exports.areIpsInSameSubnet = areIpsInSameSubnet;
//# sourceMappingURL=ip.util.js.map